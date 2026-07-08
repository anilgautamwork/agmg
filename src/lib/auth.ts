import type { AuthSession, Person } from "@/types";

const USERS: Record<Person, string> = {
  anil: "anil",
  manish: "manish",
};

export function authenticate(username: string, password: string): AuthSession | null {
  if (username === "anil" && password === USERS.anil) {
    return { username: "anil" };
  }

  if (username === "manish" && password === USERS.manish) {
    return { username: "manish" };
  }

  return null;
}

export function getUserDisplayName(username: Person): string {
  return username === "anil" ? "Anil" : "Manish";
}

export const demoUsers = [
  { username: "anil", password: "anil", label: "Anil" },
  { username: "manish", password: "manish", label: "Manish" },
] as const;
