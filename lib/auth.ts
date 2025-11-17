import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  country: string;
  university: string;
  userType: 'technical' | 'non-technical';
  bio?: string;
  projectIdea?: string;
  projectTimeline?: string;
  equityOffering?: string;
  willingToPay?: boolean;
  skills?: string[];
  previousProjects?: string[];
  rating?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserWithoutPassword extends Omit<User, 'password'> {}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateToken(userId: string): string {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): { userId: string } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: string };
  } catch {
    return null;
  }
}

export function removePassword(user: User): UserWithoutPassword {
  const { password, ...userWithoutPassword } = user;
  return userWithoutPassword;
}
