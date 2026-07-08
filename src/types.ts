export type Person = "anil" | "manish";

export type EntryType =
  | "shared_purchase"
  | "home_expense"
  | "loan"
  | "transfer";

export interface EntryRecord {
  id: string;
  type: EntryType;
  date: string;
  description: string;
  category: string;
  notes: string;
  createdBy: Person;
  totalAmount: number;
  paidByAnil: number;
  paidByManish: number;
  loanPrincipal: number;
  emiAmount: number;
  transferFrom: Person | "";
  transferTo: Person | "";
  createdAt: string;
  updatedAt: string;
}

export interface EntryView extends EntryRecord {
  anilShare: number;
  manishShare: number;
  settlementDelta: number;
  settlementLabel: string;
}

export interface FilterState {
  type: "all" | EntryType;
  category: string;
  fromDate: string;
  toDate: string;
}

export interface AuthSession {
  username: Person;
}

export interface EntryFormState {
  id?: string;
  type: EntryType;
  date: string;
  description: string;
  category: string;
  notes: string;
  createdBy: Person;
  totalAmount: string;
  paidByAnil: string;
  paidByManish: string;
  homePaidBy: Person | "";
  loanPrincipal: string;
  emiAmount: string;
  transferFrom: Person | "";
  transferTo: Person | "";
}
