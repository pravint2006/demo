# Monocle Project Setup Guide

## Quick Start

### 1. Install Dependencies
```bash
# Install frontend dependencies
npm install --legacy-peer-deps

# Install Cloud Functions dependencies
cd functions
npm install
cd ..
```

### 2. Configure Firebase
Update `firebase.json` with your Firebase project ID:
```json
{
  "projectId": "your-firebase-project-id"
}
```

### 3. Update Environment Variables
Edit `.env.local` with your Firebase credentials:
```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 4. Start Development Server
```bash
npm run dev
```

The app will open at `http://localhost:3000`

## Project Structure

```
monocle/
├── src/
│   ├── components/           # React components
│   │   ├── Dashboard.tsx     # Main dashboard
│   │   ├── LoginPage.tsx     # Auth login
│   │   ├── WorkThreadCard.tsx
│   │   ├── NextActionCard.tsx
│   │   ├── CognitiveLoadMeter.tsx
│   │   └── IgnoredWorkAlert.tsx
│   ├── lib/
│   │   ├── scoring.ts        # Task scoring logic
│   │   ├── firestore-schema.ts
│   │   ├── gmail-integration.ts
│   │   ├── slack-integration.ts
│   │   └── calendar-integration.ts
│   ├── types/
│   │   └── index.ts          # TypeScript types
│   ├── firebase.ts           # Firebase initialization
│   ├── App.tsx               # Root component
│   ├── main.tsx              # Entry point
│   └── index.css             # Global styles
├── functions/
│   ├── index.ts              # Cloud Functions
│   ├── package.json
│   └── tsconfig.json
├── firebase.json             # Firebase config
├── vite.config.ts            # Vite config
├── tailwind.config.js        # Tailwind CSS config
└── README.md
```

## Features Implemented

### ✅ Frontend
- React 19 + TypeScript + Tailwind CSS
- Firebase Authentication with Google OAuth
- Dashboard with:
  - Work Threads display
  - Next Action recommendation card
  - Cognitive Load meter
  - Ignored Work alerts
  - Task overview
- Responsive UI with Lucide icons
- Tab filtering (all, at-risk, upcoming)

### ✅ Backend (Cloud Functions)
- Gmail API integration (fetch, parse, extract tasks)
- Slack API integration (fetch conversations, detect action items)
- Google Calendar API integration (fetch events, detect deadlines)
- Task extraction and scoring
- Recommendation generation
- Ignored work detection

### ✅ Data Logic
- Rule-based task urgency scoring
- Deadline proximity calculation
- Inactivity detection
- Work thread status determination
- Cognitive load calculation

### ✅ Database (Firestore)
- User documents
- WorkThread collection
- Activity collection
- Task collection
- Insight collection
- Integration credentials

## Demo Data

The Dashboard loads with mock data to demonstrate functionality:

```typescript
- 3 work threads (Product Release, Client Presentation, Team Onboarding)
- 3 tasks with different urgency levels
- 1 cognitive load metric showing medium load
- 1 ignored work alert
- 1 next action recommendation
```

## API Integration Setup

### Gmail API
1. Go to Google Cloud Console
2. Enable "Gmail API"
3. Create OAuth 2.0 Client ID
4. Add redirect URI: `https://localhost:3000/auth/callback`

**Scopes:**
```
https://www.googleapis.com/auth/gmail.readonly
https://www.googleapis.com/auth/userinfo.profile
```

### Slack API
1. Create app at https://api.slack.com/apps
2. Configure OAuth scopes
3. Get OAuth token

**Scopes:**
```
conversations:read
users:read
```

### Google Calendar API
1. Go to Google Cloud Console
2. Enable "Google Calendar API"
3. Use same OAuth client as Gmail

**Scopes:**
```
https://www.googleapis.com/auth/calendar.readonly
https://www.googleapis.com/auth/userinfo.profile
```

## Firestore Security Rules

Add to Firestore:
```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only access their own data
    match /users/{uid} {
      allow read, write: if request.auth.uid == uid;
    }
    
    match /workThreads/{doc=**} {
      allow read, write: if request.auth.uid == resource.data.userId;
    }
    
    match /activities/{doc=**} {
      allow read, write: if request.auth.uid == resource.data.userId;
    }
    
    match /tasks/{doc=**} {
      allow read, write: if request.auth.uid == resource.data.userId;
    }
    
    match /insights/{doc=**} {
      allow read, write: if request.auth.uid == resource.data.userId;
    }
    
    match /integrations/{doc=**} {
      allow read, write: if request.auth.uid == resource.data.userId;
    }
  }
}
```

## Deployment

### Deploy Frontend
```bash
npm run build
firebase deploy --only hosting
```

### Deploy Cloud Functions
```bash
cd functions
npm run build
firebase deploy --only functions
```

### Deploy Everything
```bash
npm run deploy
```

## Scoring Algorithm

Tasks are scored 0-100 based on:

1. **Deadline Proximity (0-40 points)**
   - Overdue: 40
   - Due today/tomorrow: 35
   - Due this week: 25
   - Due next week: 15
   - Due later: 5

2. **Inactivity (0-30 points)**
   - No activity ≥7 days: 30
   - No activity ≥3 days: 20
   - No activity ≥1 day: 10
   - Recent activity: 0

3. **Thread Status (0-30 points)**
   - At-risk: 30
   - Upcoming: 15
   - Active: 10

## Recommendation Logic

Next action is determined by:
1. Calculate urgency score for all incomplete tasks
2. Sort by urgency (highest first)
3. Select top task as recommendation
4. Generate explanation based on:
   - Deadline proximity
   - Days since activity
   - Thread status

## Cognitive Load Calculation

Load level determined by:
- Number of active work threads
- Task switching frequency
- Simple formula: `load = threads + (switchFrequency * 0.5)`

Levels:
- Low: ≤5
- Medium: 5-12
- High: >12

## Future Enhancements

- [ ] LLM-based explanation generation
- [ ] Custom work thread templates
- [ ] Task collaboration
- [ ] Mobile app
- [ ] Browser extensions
- [ ] More integrations (Asana, Monday, Jira)
- [ ] Analytics dashboard
- [ ] Bulk operations
- [ ] Archived work threads
- [ ] Team workspaces

## Troubleshooting

### Build Issues
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
```

### Firebase Connection Issues
- Check `.env.local` configuration
- Verify Firebase project is active
- Check Firestore security rules

### API Integration Errors
- Verify API keys in Google Cloud Console
- Check OAuth consent screen is configured
- Ensure redirect URIs match

## Development Tips

1. **Hot Reload**: Changes to React components auto-reload
2. **TypeScript**: Run `tsc` to check types
3. **Firestore Emulator**: Use `firebase emulators:start` for local testing
4. **Mock Data**: Edit `Dashboard.tsx` `loadData()` function to add/modify demo data

## License

MIT
