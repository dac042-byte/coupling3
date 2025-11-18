# Coupling - Student Collaboration Matching Platform

A Tinder-like matching platform that connects ambitious students to build projects together. Technical students can find innovative ideas, and non-technical students can find the technical talent to bring their ideas to life.

## Features

- **Smart Matching**: Technical users can only match with non-technical users and vice versa
- **Beautiful UI**: Modern, cozy design with dark (purplish) and light (pinkish) themes
- **Swipe Interface**: Tinder-style swipe right to like, left to pass
- **Real-time Chat**: Message your matches to collaborate
- **Detailed Profiles**:
  - **Technical users**: Skills, previous projects, ratings
  - **Non-technical users**: Project ideas, timelines, equity offerings
- **Authentication**: Secure sign up and sign in system
- **University-based**: Connect with students from your university or others

## Tech Stack

- **Frontend & Backend**: Next.js 16 (unified full-stack)
- **Database**: SQLite with better-sqlite3
- **Authentication**: JWT tokens with bcryptjs
- **Styling**: Tailwind CSS with custom theme system
- **TypeScript**: Full type safety

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd coupling3
```

2. Install dependencies:
```bash
npm install
```

3. Seed the database with sample users:
```bash
npm run seed
```

This will create 20 realistic placeholder users (10 technical, 10 non-technical) with the password `password123`.

**To reset the database and re-seed:**
```bash
npm run seed:clean
```

### Running the Application

**Development mode:**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

**Production build:**
```bash
npm run build
npm start
```

## Sample Login Credentials

After seeding the database, you can log in with:

**Technical User:**
- Email: alex.chen@stanford.edu
- Password: password123

**Non-Technical User:**
- Email: jessica.lee@yale.edu
- Password: password123

All seeded users have the password: `password123`

## Project Structure

```
coupling3/
├── app/
│   ├── api/               # API routes
│   │   ├── auth/         # Authentication endpoints
│   │   ├── matches/      # Match management
│   │   ├── messages/     # Chat functionality
│   │   ├── swipe/        # Swipe actions
│   │   └── users/        # User discovery
│   ├── app/              # Main app pages
│   │   ├── chat/         # Chat interface
│   │   └── matches/      # Matches list
│   ├── context/          # React contexts (Auth, Theme)
│   ├── signin/           # Sign in page
│   ├── signup/           # Sign up page
│   └── page.tsx          # Landing page
├── data/
│   ├── users.json        # Seed data for users (editable!)
│   └── README.md         # Data structure documentation
├── lib/
│   ├── auth.ts           # Authentication utilities
│   ├── db.ts             # Database initialization
│   ├── matches.ts        # Match and swipe logic
│   ├── messages.ts       # Message handling
│   └── users.ts          # User management
├── scripts/
│   ├── seed.js           # Database seeding script (JavaScript)
│   └── seed.ts           # Database seeding script (TypeScript - legacy)
└── coupling.db           # SQLite database (created on first run)
```

## How It Works

1. **Sign Up**: Create an account and specify if you're technical or non-technical
   - Technical users add their skills and previous projects
   - Non-technical users describe their project idea and timeline

2. **Swipe**: Browse through potential matches
   - Technical users see non-technical users with project ideas
   - Non-technical users see technical users with relevant skills
   - Swipe right to like, left to pass

3. **Match**: When two users like each other, it's a match!

4. **Chat**: Message your matches to discuss collaboration

5. **Build**: Work together to bring ideas to life!

## Database Schema

### Users
- Profile information (name, email, university, country)
- User type (technical/non-technical)
- Technical: skills, previous projects, rating
- Non-technical: project idea, timeline, equity offering

### Matches
- Tracks successful matches between users
- Both users must swipe right to create a match

### Swipes
- Records all swipe actions
- Prevents duplicate swipes on the same user

### Messages
- Chat messages between matched users
- Read/unread status

## Theme System

The app features two beautiful themes:

- **Dark Mode (Purplish)**: Deep purples and dark backgrounds
- **Light Mode (Pinkish)**: Soft pinks and light backgrounds

Toggle between themes using the button in the top right corner.

## Customizing Seed Data

The seed data is stored in `data/users.json` and is fully customizable!

### Adding More Users

1. Open `data/users.json`
2. Add new user objects to either the `technical` or `nonTechnical` array
3. Run `npm run seed:clean` to reset the database

**Example Technical User:**
```json
{
  "name": "Your Name",
  "email": "you@university.edu",
  "country": "Your Country",
  "university": "Your University",
  "bio": "Your bio...",
  "skills": ["Skill 1", "Skill 2"],
  "previousProjects": ["Project 1", "Project 2"],
  "rating": 4.5
}
```

**Example Non-Technical User:**
```json
{
  "name": "Your Name",
  "email": "you@university.edu",
  "country": "Your Country",
  "university": "Your University",
  "bio": "Your bio...",
  "projectIdea": "Your project idea...",
  "projectTimeline": "3-4 months",
  "equityOffering": "15%",
  "willingToPay": true
}
```

See `data/README.md` for detailed documentation on the data format.

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new user
- `POST /api/auth/signin` - Sign in
- `GET /api/auth/me` - Get current user

### Matching
- `GET /api/users` - Get users to swipe on
- `POST /api/swipe` - Swipe left or right
- `GET /api/matches` - Get all matches

### Messaging
- `GET /api/messages?matchId=<id>` - Get messages for a match
- `POST /api/messages` - Send a message

## Future Enhancements

- Swipe limits and premium features
- "See who likes you" feature
- Rating system for technical users
- Advanced filtering (by skills, university, etc.)
- Email notifications
- Mobile app version
- Video chat integration
- Project collaboration tools

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
