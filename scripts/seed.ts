// @ts-nocheck
import bcrypt from 'bcryptjs';
import Database from 'better-sqlite3';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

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

function createUserInDB(input: any): void {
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

async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

const technicalUsers = [
  {
    name: 'Alex Chen',
    email: 'alex.chen@stanford.edu',
    country: 'United States',
    university: 'Stanford University',
    bio: 'Full-stack developer passionate about building scalable web applications. Love working with React and Node.js.',
    skills: ['React', 'Node.js', 'TypeScript', 'MongoDB', 'AWS'],
    previousProjects: [
      'Built a social media analytics dashboard for local businesses',
      'Developed an AI-powered study planner app with 10k+ users',
      'Created a real-time collaboration tool for remote teams',
    ],
    rating: 4.8,
  },
  {
    name: 'Sarah Martinez',
    email: 'sarah.m@mit.edu',
    country: 'United States',
    university: 'MIT',
    bio: 'Machine learning enthusiast and data science nerd. Always looking for interesting problems to solve with AI.',
    skills: ['Python', 'TensorFlow', 'PyTorch', 'Data Analysis', 'ML Ops'],
    previousProjects: [
      'Developed predictive models for healthcare diagnostics',
      'Built a recommendation system for e-learning platform',
      'Created an NLP chatbot for customer support',
    ],
    rating: 4.9,
  },
  {
    name: 'David Kim',
    email: 'dkim@berkeley.edu',
    country: 'United States',
    university: 'UC Berkeley',
    bio: 'Mobile developer specializing in iOS and cross-platform development. UI/UX design is my passion.',
    skills: ['Swift', 'React Native', 'Flutter', 'UI/UX Design', 'Firebase'],
    previousProjects: [
      'Published 3 apps on the App Store with 50k+ downloads',
      'Developed a fitness tracking app with gamification features',
      'Built a language learning mobile platform',
    ],
    rating: 4.7,
  },
  {
    name: 'Emily Johnson',
    email: 'emily.j@harvard.edu',
    country: 'United States',
    university: 'Harvard University',
    bio: 'Backend engineer who loves designing robust APIs and database architectures. Security-first mindset.',
    skills: ['Java', 'Spring Boot', 'PostgreSQL', 'Docker', 'Kubernetes'],
    previousProjects: [
      'Architected microservices for fintech startup',
      'Built a secure payment processing system',
      'Developed an enterprise resource planning platform',
    ],
    rating: 4.6,
  },
  {
    name: 'Marcus Thompson',
    email: 'mthompson@gatech.edu',
    country: 'United States',
    university: 'Georgia Institute of Technology',
    bio: 'DevOps engineer and cloud infrastructure specialist. I make deployments smooth and systems reliable.',
    skills: ['AWS', 'Terraform', 'CI/CD', 'Linux', 'Python'],
    previousProjects: [
      'Set up automated deployment pipelines for SaaS products',
      'Reduced infrastructure costs by 40% through optimization',
      'Built monitoring and alerting systems for production apps',
    ],
    rating: 4.5,
  },
  {
    name: 'Priya Patel',
    email: 'priya.p@columbia.edu',
    country: 'United States',
    university: 'Columbia University',
    bio: 'Frontend developer with a keen eye for animations and interactions. I bring designs to life.',
    skills: ['React', 'Vue.js', 'CSS', 'Three.js', 'Animation'],
    previousProjects: [
      'Created an interactive portfolio website for a design agency',
      'Built a web-based 3D product configurator',
      'Developed an animated storytelling platform',
    ],
    rating: 4.8,
  },
];

const nonTechnicalUsers = [
  {
    name: 'Jessica Lee',
    email: 'jessica.lee@yale.edu',
    country: 'United States',
    university: 'Yale University',
    bio: 'Economics major with a passion for solving real-world problems through technology. I have great ideas but need technical help!',
    projectIdea: 'A platform that connects college students with local volunteer opportunities, featuring a reward system and social impact tracking. Think Tinder meets volunteering with gamification.',
    projectTimeline: '4-5 months',
    equityOffering: '15-20%',
    willingToPay: false,
  },
  {
    name: 'Michael Rodriguez',
    email: 'mrod@upenn.edu',
    country: 'United States',
    university: 'University of Pennsylvania',
    bio: 'Pre-med student who sees inefficiencies in healthcare communication. Want to build something that helps people.',
    projectIdea: 'Mobile app that helps patients track medications, get reminders, and communicate with doctors. Includes medication interaction warnings and health tips based on conditions.',
    projectTimeline: '3-4 months',
    equityOffering: '20%',
    willingToPay: true,
  },
  {
    name: 'Amanda Foster',
    email: 'afoster@northwestern.edu',
    country: 'United States',
    university: 'Northwestern University',
    bio: 'Marketing major who understands student needs. I have validated my idea through surveys with 500+ students.',
    projectIdea: 'A marketplace for students to buy and sell used textbooks, rent items, and find subleases. Includes verified user system and integrated payment processing.',
    projectTimeline: '5-6 months',
    equityOffering: '10-15%',
    willingToPay: false,
  },
  {
    name: 'Ryan Cooper',
    email: 'rcooper@duke.edu',
    country: 'United States',
    university: 'Duke University',
    bio: 'Business student passionate about sustainability. Looking to make eco-friendly choices easier for everyone.',
    projectIdea: 'App that gamifies sustainable living - track carbon footprint, get rewards for eco-friendly choices, compete with friends. Partner with local green businesses for discounts.',
    projectTimeline: '4 months',
    equityOffering: '18%',
    willingToPay: true,
  },
  {
    name: 'Sophie Anderson',
    email: 'sanderson@cornell.edu',
    country: 'United States',
    university: 'Cornell University',
    bio: 'Psychology major interested in mental health technology. Want to create tools that actually help students.',
    projectIdea: 'Mental wellness platform for college students with mood tracking, guided meditation, peer support groups, and crisis resources. Focus on accessibility and privacy.',
    projectTimeline: '6 months',
    equityOffering: '15%',
    willingToPay: false,
  },
  {
    name: 'James Wilson',
    email: 'jwilson@uchicago.edu',
    country: 'United States',
    university: 'University of Chicago',
    bio: 'Finance major who sees opportunities in making investing accessible to students. Have connections with potential investors.',
    projectIdea: 'Investment education and micro-investing platform for college students. Features include fractional shares, educational content, virtual trading competitions, and budget planning tools.',
    projectTimeline: '5 months',
    equityOffering: '12%',
    willingToPay: true,
  },
];

async function seed() {
  console.log('Starting database seed...');

  const password = await hashPassword('password123');

  // Create technical users
  console.log('Creating technical users...');
  for (const user of technicalUsers) {
    try {
      createUserInDB({
        ...user,
        email: user.email,
        password,
        userType: 'technical',
      });
      console.log(`Created technical user: ${user.name}`);
    } catch (error) {
      console.error(`Failed to create ${user.name}:`, error);
    }
  }

  // Create non-technical users
  console.log('Creating non-technical users...');
  for (const user of nonTechnicalUsers) {
    try {
      createUserInDB({
        ...user,
        email: user.email,
        password,
        userType: 'non-technical',
      });
      console.log(`Created non-technical user: ${user.name}`);
    } catch (error) {
      console.error(`Failed to create ${user.name}:`, error);
    }
  }

  console.log('\n✅ Seed completed! All users have password: password123');
  console.log('\nSample login credentials:');
  console.log('Technical user: alex.chen@stanford.edu / password123');
  console.log('Non-technical user: jessica.lee@yale.edu / password123');

  db.close();
}

seed();
