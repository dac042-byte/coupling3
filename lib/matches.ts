import db from './db';
import { v4 as uuidv4 } from 'uuid';
import { getUserById } from './users';
import { UserWithoutPassword, removePassword } from './auth';

export interface Match {
  id: string;
  user1Id: string;
  user2Id: string;
  createdAt: string;
}

export interface Swipe {
  id: string;
  swiperId: string;
  swipedId: string;
  direction: 'left' | 'right';
  createdAt: string;
}

export function createSwipe(swiperId: string, swipedId: string, direction: 'left' | 'right'): Swipe {
  const id = uuidv4();
  const now = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO swipes (id, swiperId, swipedId, direction, createdAt)
    VALUES (?, ?, ?, ?, ?)
  `);

  stmt.run(id, swiperId, swipedId, direction, now);

  // Check if it's a match (both users swiped right on each other)
  if (direction === 'right') {
    checkAndCreateMatch(swiperId, swipedId);
  }

  return { id, swiperId, swipedId, direction, createdAt: now };
}

function checkAndCreateMatch(user1Id: string, user2Id: string): Match | null {
  // Check if the other user also swiped right
  const stmt = db.prepare(`
    SELECT * FROM swipes
    WHERE swiperId = ? AND swipedId = ? AND direction = 'right'
  `);

  const reciprocalSwipe = stmt.get(user2Id, user1Id);

  if (reciprocalSwipe) {
    // Create a match
    return createMatch(user1Id, user2Id);
  }

  return null;
}

function createMatch(user1Id: string, user2Id: string): Match {
  const id = uuidv4();
  const now = new Date().toISOString();

  // Ensure consistent ordering (smaller ID first)
  const [firstId, secondId] = [user1Id, user2Id].sort();

  const stmt = db.prepare(`
    INSERT OR IGNORE INTO matches (id, user1Id, user2Id, createdAt)
    VALUES (?, ?, ?, ?)
  `);

  stmt.run(id, firstId, secondId, now);

  return { id, user1Id: firstId, user2Id: secondId, createdAt: now };
}

export function getUserMatches(userId: string): Array<{ match: Match; otherUser: UserWithoutPassword }> {
  const stmt = db.prepare(`
    SELECT * FROM matches
    WHERE user1Id = ? OR user2Id = ?
    ORDER BY createdAt DESC
  `);

  const matches = stmt.all(userId, userId) as Match[];

  return matches.map(match => {
    const otherUserId = match.user1Id === userId ? match.user2Id : match.user1Id;
    const otherUser = getUserById(otherUserId);
    return {
      match,
      otherUser: otherUser ? removePassword(otherUser) : null as any,
    };
  }).filter(m => m.otherUser);
}

export function getMatchBetweenUsers(user1Id: string, user2Id: string): Match | null {
  const [firstId, secondId] = [user1Id, user2Id].sort();

  const stmt = db.prepare(`
    SELECT * FROM matches
    WHERE (user1Id = ? AND user2Id = ?) OR (user1Id = ? AND user2Id = ?)
  `);

  return stmt.get(firstId, secondId, secondId, firstId) as Match | null;
}
