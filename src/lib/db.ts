import initSqlJs from "sql.js";
import sqlWasmUrl from "sql.js/dist/sql-wasm.wasm?url";
import { sampleEntries } from "@/data/sampleEntries";
import type { EntryRecord } from "@/types";

type SqlJsDatabase = {
  run: (sql: string, params?: unknown[] | Record<string, unknown>) => void;
  prepare: (sql: string) => {
    bind: (params?: unknown[] | Record<string, unknown>) => void;
    run: (params?: unknown[] | Record<string, unknown>) => void;
    step: () => boolean;
    getAsObject: () => Record<string, unknown>;
    free: () => void;
  };
  exec: (sql: string) => Array<{ columns: string[]; values: unknown[][] }>;
  export: () => Uint8Array;
};

type SqlJsModule = {
  Database: new (data?: Uint8Array) => SqlJsDatabase;
};

const STORAGE_KEY = "agmgcal.sqlite";

let storePromise: Promise<EntryStore> | null = null;

export interface EntryStore {
  listEntries: () => Promise<EntryRecord[]>;
  saveEntry: (entry: EntryRecord) => Promise<void>;
  deleteEntry: (id: string) => Promise<void>;
  clearAll: () => Promise<void>;
}

export async function getEntryStore(): Promise<EntryStore> {
  if (!storePromise) {
    storePromise = createStore();
  }

  return storePromise;
}

async function createStore(): Promise<EntryStore> {
  const SQL = (await initSqlJs({
    locateFile: () => sqlWasmUrl,
  })) as SqlJsModule;

  const db = loadDatabase(SQL);
  ensureSchema(db);

  if (getMetaValue(db, "seeded") !== "true") {
    seedDatabase(db, sampleEntries);
    setMetaValue(db, "seeded", "true");
  }

  persistDatabase(db);

  return {
    listEntries: async () => readEntries(db),
    saveEntry: async (entry) => {
      upsertEntry(db, entry);
      persistDatabase(db);
    },
    deleteEntry: async (id) => {
      db.run("DELETE FROM entries WHERE id = ?", [id]);
      persistDatabase(db);
    },
    clearAll: async () => {
      db.run("DELETE FROM entries");
      persistDatabase(db);
    },
  };
}

function loadDatabase(SQL: SqlJsModule): SqlJsDatabase {
  const bytes = readStoredDatabaseBytes();
  return bytes ? new SQL.Database(bytes) : new SQL.Database();
}

function ensureSchema(db: SqlJsDatabase) {
  db.run(`
    CREATE TABLE IF NOT EXISTS entries (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      date TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      created_by TEXT NOT NULL,
      total_amount REAL NOT NULL DEFAULT 0,
      paid_by_anil REAL NOT NULL DEFAULT 0,
      paid_by_manish REAL NOT NULL DEFAULT 0,
      loan_principal REAL NOT NULL DEFAULT 0,
      emi_amount REAL NOT NULL DEFAULT 0,
      transfer_from TEXT NOT NULL DEFAULT '',
      transfer_to TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )
  `);
}

function readEntries(db: SqlJsDatabase): EntryRecord[] {
  const statement = db.prepare(
    `SELECT *
     FROM entries
     ORDER BY date DESC, updated_at DESC, created_at DESC`,
  );

  const entries: EntryRecord[] = [];
  while (statement.step()) {
    const row = statement.getAsObject();
    entries.push(rowToEntry(row));
  }
  statement.free();

  return entries;
}

function upsertEntry(db: SqlJsDatabase, entry: EntryRecord) {
  db.run(
    `INSERT OR REPLACE INTO entries (
      id,
      type,
      date,
      description,
      category,
      notes,
      created_by,
      total_amount,
      paid_by_anil,
      paid_by_manish,
      loan_principal,
      emi_amount,
      transfer_from,
      transfer_to,
      created_at,
      updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
    )`,
    [
      entry.id,
      entry.type,
      entry.date,
      entry.description,
      entry.category,
      entry.notes,
      entry.createdBy,
      entry.totalAmount,
      entry.paidByAnil,
      entry.paidByManish,
      entry.loanPrincipal,
      entry.emiAmount,
      entry.transferFrom,
      entry.transferTo,
      entry.createdAt,
      entry.updatedAt,
    ],
  );
}

function seedDatabase(db: SqlJsDatabase, entries: EntryRecord[]) {
  for (const entry of entries) {
    db.run(
      `INSERT INTO entries (
        id,
        type,
        date,
        description,
        category,
        notes,
        created_by,
        total_amount,
        paid_by_anil,
        paid_by_manish,
        loan_principal,
        emi_amount,
        transfer_from,
        transfer_to,
        created_at,
        updated_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
      )`,
      [
        entry.id,
        entry.type,
        entry.date,
        entry.description,
        entry.category,
      entry.notes,
      entry.createdBy,
      entry.totalAmount,
      entry.paidByAnil,
      entry.paidByManish,
      entry.loanPrincipal,
      entry.emiAmount,
      entry.transferFrom,
        entry.transferTo,
        entry.createdAt,
        entry.updatedAt,
      ],
    );
  }
}

function rowToEntry(row: Record<string, unknown>): EntryRecord {
  return {
    id: String(row.id ?? ""),
    type: row.type as EntryRecord["type"],
    date: String(row.date ?? ""),
    description: String(row.description ?? ""),
    category: String(row.category ?? ""),
    notes: String(row.notes ?? ""),
    createdBy: row.created_by as EntryRecord["createdBy"],
    totalAmount: Number(row.total_amount ?? 0),
    paidByAnil: Number(row.paid_by_anil ?? 0),
    paidByManish: Number(row.paid_by_manish ?? 0),
    loanPrincipal: Number(row.loan_principal ?? 0),
    emiAmount: Number(row.emi_amount ?? 0),
    transferFrom: (row.transfer_from as EntryRecord["transferFrom"]) || "",
    transferTo: (row.transfer_to as EntryRecord["transferTo"]) || "",
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? ""),
  };
}

function persistDatabase(db: SqlJsDatabase) {
  const bytes = db.export();
  writeStoredDatabaseBytes(bytes);
}

function getMetaValue(db: SqlJsDatabase, key: string): string | null {
  const statement = db.prepare("SELECT value FROM meta WHERE key = ?");
  statement.bind([key]);
  const hasRow = statement.step();
  const value = hasRow ? String(statement.getAsObject().value ?? "") : null;
  statement.free();
  return value;
}

function setMetaValue(db: SqlJsDatabase, key: string, value: string) {
  db.run(
    "INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)",
    [key, value],
  );
}

function readStoredDatabaseBytes(): Uint8Array | null {
  const storage = getStorage();
  if (!storage) {
    return null;
  }

  const encoded = storage.getItem(STORAGE_KEY);
  if (!encoded) {
    return null;
  }

  const binary = atob(encoded);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

function writeStoredDatabaseBytes(bytes: Uint8Array) {
  const storage = getStorage();
  if (!storage) {
    return;
  }

  let binary = "";
  for (let index = 0; index < bytes.length; index += 1) {
    binary += String.fromCharCode(bytes[index]);
  }

  storage.setItem(STORAGE_KEY, btoa(binary));
}

function getStorage(): Storage | null {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage;
}
