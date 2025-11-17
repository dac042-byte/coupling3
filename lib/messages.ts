import db from './db';
import { v4 as uuidv4 } from 'uuid';

export interface Message {
  id: string;
  matchId: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: string;
  read: boolean;
}

export function createMessage(matchId: string, senderId: string, receiverId: string, content: string): Message {
  const id = uuidv4();
  const now = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO messages (id, matchId, senderId, receiverId, content, createdAt, read)
    VALUES (?, ?, ?, ?, ?, ?, 0)
  `);

  stmt.run(id, matchId, senderId, receiverId, content, now);

  return {
    id,
    matchId,
    senderId,
    receiverId,
    content,
    createdAt: now,
    read: false,
  };
}

export function getMessagesForMatch(matchId: string): Message[] {
  const stmt = db.prepare(`
    SELECT * FROM messages
    WHERE matchId = ?
    ORDER BY createdAt ASC
  `);

  const messages = stmt.all(matchId) as any[];
  return messages.map(m => ({
    ...m,
    read: m.read === 1,
  }));
}

export function markMessageAsRead(messageId: string): void {
  const stmt = db.prepare('UPDATE messages SET read = 1 WHERE id = ?');
  stmt.run(messageId);
}

export function markAllMessagesAsRead(matchId: string, userId: string): void {
  const stmt = db.prepare(`
    UPDATE messages
    SET read = 1
    WHERE matchId = ? AND receiverId = ? AND read = 0
  `);
  stmt.run(matchId, userId);
}

export function getUnreadMessageCount(userId: string): number {
  const stmt = db.prepare(`
    SELECT COUNT(*) as count
    FROM messages
    WHERE receiverId = ? AND read = 0
  `);

  const result = stmt.get(userId) as any;
  return result.count;
}
