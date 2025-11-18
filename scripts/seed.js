const bcrypt = require('bcryptjs');
const Database = require('better-sqlite3');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');

const dbPath = path.join(process.cwd(), 'coupling.db');
const db = new Database(dbPath);

db.pragma('foreign_keys = ON');

// Initialize database tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    country TEXT NOT NULL,
    university TEXT NOT NULL,
    userType TEXT NOT NULL,
    bio TEXT,
    projectIdea TEXT,
    projectTimeline TEXT,
    equityOffering TEXT,
    willingToPay INTEGER DEFAULT 0,
    skills TEXT,
    previousProjects TEXT,
    rating REAL DEFAULT 0,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
    updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS matches (
    id TEXT PRIMARY KEY,
    user1Id TEXT NOT NULL,
    user2Id TEXT NOT NULL,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user1Id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (user2Id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE(user1Id, user2Id)
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS swipes (
    id TEXT PRIMARY KEY,
    swiperId TEXT NOT NULL,
    swipedId TEXT NOT NULL,
    direction TEXT NOT NULL,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (swiperId) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE(swiperId, swipedId)
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    matchId TEXT NOT NULL,
    senderId TEXT NOT NULL,
    receiverId TEXT NOT NULL,
    content TEXT NOT NULL,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
    read INTEGER DEFAULT 0,
    FOREIGN KEY (matchId) REFERENCES matches(id) ON DELETE CASCADE,
    FOREIGN KEY (senderId) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (receiverId) REFERENCES users(id) ON DELETE CASCADE
  )
`);

function createUserInDB(input) {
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
    input.rating || 0,
    now,
    now
  );
}

async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

async function seed() {
  console.log('🌱 Starting database seed...\n');

  // Load user data from JSON file
  const dataPath = path.join(process.cwd(), 'data', 'users.json');
  const userData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

  const password = await hashPassword('password123');

  // Create technical users
  console.log('👨‍💻 Creating technical users...');
  for (const user of userData.technical) {
    try {
      createUserInDB({
        ...user,
        password,
        userType: 'technical',
      });
      console.log(`  ✓ ${user.name} (${user.university})`);
    } catch (error) {
      console.error(`  ✗ Failed to create ${user.name}:`, error.message);
    }
  }

  console.log('');

  // Create non-technical users
  console.log('💡 Creating non-technical users...');
  for (const user of userData.nonTechnical) {
    try {
      createUserInDB({
        ...user,
        password,
        userType: 'non-technical',
      });
      console.log(`  ✓ ${user.name} (${user.university})`);
    } catch (error) {
      console.error(`  ✗ Failed to create ${user.name}:`, error.message);
    }
  }

  console.log('\n✅ Seed completed!\n');
  console.log('📊 Database Summary:');
  console.log(`  • ${userData.technical.length} technical users`);
  console.log(`  • ${userData.nonTechnical.length} non-technical users`);
  console.log(`  • Total: ${userData.technical.length + userData.nonTechnical.length} users`);
  console.log('\n🔑 All users have password: password123\n');
  console.log('🚀 Sample login credentials:');
  console.log('  Technical user:');
  console.log(`    Email: ${userData.technical[0].email}`);
  console.log('    Password: password123');
  console.log('  Non-technical user:');
  console.log(`    Email: ${userData.nonTechnical[0].email}`);
  console.log('    Password: password123\n');

  db.close();
}

seed().catch(error => {
  console.error('❌ Seed failed:', error);
  process.exit(1);
});
