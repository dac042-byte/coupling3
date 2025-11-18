# Seed Data

This directory contains the seed data for the Coupling database.

## Structure

### `users.json`

Contains user data organized by type:

```json
{
  "technical": [...],
  "nonTechnical": [...]
}
```

### Technical User Format

```json
{
  "name": "Full Name",
  "email": "email@university.edu",
  "country": "Country Name",
  "university": "University Name",
  "bio": "Short bio about the user",
  "skills": ["Skill 1", "Skill 2", "Skill 3"],
  "previousProjects": [
    "Description of project 1",
    "Description of project 2"
  ],
  "rating": 4.8
}
```

### Non-Technical User Format

```json
{
  "name": "Full Name",
  "email": "email@university.edu",
  "country": "Country Name",
  "university": "University Name",
  "bio": "Short bio about the user",
  "projectIdea": "Detailed description of their project idea",
  "projectTimeline": "Expected timeline (e.g., '3-4 months')",
  "equityOffering": "Equity percentage (e.g., '15-20%')",
  "willingToPay": true/false
}
```

## Adding More Users

1. Edit `users.json`
2. Add new user objects to either the `technical` or `nonTechnical` array
3. Run `npm run seed:clean` to reset the database with the new data

## Notes

- All seeded users will have the password: `password123`
- Email addresses must be unique
- Rating for technical users is on a scale of 0-5
- Skills and previousProjects should be arrays of strings
