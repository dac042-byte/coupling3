import db from './db';
import { User, UserWithoutPassword, removePassword } from './auth';
import { v4 as uuidv4 } from 'uuid';

export interface CreateUserInput {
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
}

export function createUser(input: CreateUserInput & { password: string }): User {
  const id = uuidv4();
  const now = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO users (
      id, email, password, name, country, university, userType, bio,
      projectIdea, projectTimeline, equityOffering, willingToPay,
      skills, previousProjects, rating, createdAt, updatedAt
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id,
    input.email,
    input.password,
    input.name,
    input.country,
    input.university,
    input.userType,
    input.bio || null,
    input.projectIdea || null,
    input.projectTimeline || null,
    input.equityOffering || null,
    input.willingToPay ? 1 : 0,
    input.skills ? JSON.stringify(input.skills) : null,
    input.previousProjects ? JSON.stringify(input.previousProjects) : null,
    0,
    now,
    now
  );

  return getUserById(id)!;
}

export function getUserById(id: string): User | null {
  const stmt = db.prepare('SELECT * FROM users WHERE id = ?');
  const user = stmt.get(id) as any;
  if (!user) return null;
  return parseUser(user);
}

export function getUserByEmail(email: string): User | null {
  const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
  const user = stmt.get(email) as any;
  if (!user) return null;
  return parseUser(user);
}

export function getAllUsers(): User[] {
  const stmt = db.prepare('SELECT * FROM users');
  const users = stmt.all() as any[];
  return users.map(parseUser);
}

export function getUsersForSwiping(userId: string, userType: string): UserWithoutPassword[] {
  // Get opposite type users that haven't been swiped by current user
  const oppositeType = userType === 'technical' ? 'non-technical' : 'technical';

  const stmt = db.prepare(`
    SELECT * FROM users
    WHERE userType = ?
    AND id != ?
    AND id NOT IN (
      SELECT swipedId FROM swipes WHERE swiperId = ?
    )
    ORDER BY RANDOM()
    LIMIT 50
  `);

  const users = stmt.all(oppositeType, userId, userId) as any[];
  return users.map(user => removePassword(parseUser(user)));
}

export function updateUser(id: string, updates: Partial<User>): User | null {
  const user = getUserById(id);
  if (!user) return null;

  const fields: string[] = [];
  const values: any[] = [];

  Object.entries(updates).forEach(([key, value]) => {
    if (key !== 'id' && key !== 'createdAt') {
      fields.push(`${key} = ?`);
      if (key === 'skills' || key === 'previousProjects') {
        values.push(Array.isArray(value) ? JSON.stringify(value) : value);
      } else if (key === 'willingToPay') {
        values.push(value ? 1 : 0);
      } else {
        values.push(value);
      }
    }
  });

  fields.push('updatedAt = ?');
  values.push(new Date().toISOString());
  values.push(id);

  const stmt = db.prepare(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`);
  stmt.run(...values);

  return getUserById(id);
}

function parseUser(row: any): User {
  return {
    ...row,
    willingToPay: row.willingToPay === 1,
    skills: row.skills ? JSON.parse(row.skills) : [],
    previousProjects: row.previousProjects ? JSON.parse(row.previousProjects) : [],
  };
}
