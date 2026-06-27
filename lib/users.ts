import bcrypt from "bcryptjs";
import fs from "fs/promises";
import path from "path";

export type User = {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: string;
};

const USERS_FILE = path.join(process.cwd(), "data", "users.json");

async function ensureUsersFile() {
  const dir = path.dirname(USERS_FILE);
  await fs.mkdir(dir, { recursive: true });
  try {
    await fs.access(USERS_FILE);
  } catch {
    await fs.writeFile(USERS_FILE, "[]", "utf-8");
  }
}

async function readUsers(): Promise<User[]> {
  await ensureUsersFile();
  const raw = await fs.readFile(USERS_FILE, "utf-8");
  return JSON.parse(raw) as User[];
}

async function writeUsers(users: User[]) {
  await ensureUsersFile();
  await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2), "utf-8");
}

export async function findUserByEmail(email: string): Promise<User | null> {
  const users = await readUsers();
  return users.find((u) => u.email === email.toLowerCase()) ?? null;
}

export async function createUser(
  email: string,
  password: string
): Promise<User> {
  const normalized = email.toLowerCase().trim();
  const users = await readUsers();

  if (users.some((u) => u.email === normalized)) {
    throw new Error("An account with this email already exists");
  }

  const user: User = {
    id: crypto.randomUUID(),
    email: normalized,
    passwordHash: await bcrypt.hash(password, 10),
    createdAt: new Date().toISOString(),
  };

  users.push(user);
  await writeUsers(users);
  return user;
}

export async function verifyPassword(
  user: User,
  password: string
): Promise<boolean> {
  return bcrypt.compare(password, user.passwordHash);
}
