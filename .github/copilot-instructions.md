# Monocle Development Guide

## Project Overview

Monocle is a work management dashboard that analyzes Gmail, Slack, Google Calendar, and internal tasks to provide clear next action recommendations.

**Stack:**
- Frontend: React 19 + TypeScript + Tailwind CSS
- Backend: Firebase Cloud Functions
- Database: Firestore
- Auth: Firebase + Google OAuth

## Architecture

### Frontend Components
- **LoginPage**: Google OAuth sign-in
- **Dashboard**: Main interface with real-time data
- **WorkThreadCard**: Thread display card
- **NextActionCard**: Top recommendation with explanation
- **CognitiveLoadMeter**: Workload indicator
- **IgnoredWorkAlert**: At-risk work warning

### Cloud Functions
1. `syncGmail` - Fetch and parse Gmail messages
2. `syncSlack` - Sync Slack conversations
3. `syncCalendar` - Fetch calendar events
4. `generateRecommendations` - Create insights and recommendations

### Data Model
- **WorkThread**: Groups related activities (id, title, deadline, status, activities, tasks)
- **Activity**: Individual email/message/event
- **Task**: Extracted with urgency score (0-100)
- **Insight**: Recommendations and alerts

## Key Features

1. **Unified Dashboard** - Single view of all work
2. **Automatic Task Detection** - Extract from emails, Slack, calendar (no manual creation)
3. **Work Threads** - Group related work activities dynamically
4. **Next Action Recommendation** - AI recommendation with explainable reasoning
5. **Ignored Work Detection** - Alert for at-risk work threads
6. **Cognitive Load Meter** - Visual workload indicator with disclaimer

## Important Files

- [src/App.tsx](src/App.tsx) - Root component
- [src/components/Dashboard.tsx](src/components/Dashboard.tsx) - Main dashboard
- [src/lib/scoring.ts](src/lib/scoring.ts) - Task urgency calculation
- [functions/src/index.ts](functions/src/index.ts) - Cloud Functions
- [firebase.json](firebase.json) - Firebase config

## Development Commands

```bash
npm run dev           # Start dev server
npm run build         # Build for production
npm run deploy        # Deploy to Firebase
firebase emulators:start  # Local Firebase emulator
```

## When Making Changes

1. **UI Changes**: Edit components in `src/components/`
2. **Scoring Logic**: Update `src/lib/scoring.ts`
3. **API Integration**: Edit files in `src/lib/*-integration.ts`
4. **Backend Logic**: Update `functions/index.ts`
5. **Database Schema**: Update `src/lib/firestore-schema.ts`

## Testing Checklist

Before deploying:
- [ ] Login with Google OAuth works
- [ ] Dashboard loads mock data
- [ ] All tabs filter correctly
- [ ] Next action displays with reason
- [ ] Cognitive load meter shows
- [ ] Ignored work alerts appear
- [ ] No TypeScript errors
- [ ] Build succeeds

## Common Tasks

### Adding a New Work Thread Filter
1. Update `activeTab` state in Dashboard
2. Add new tab button
3. Update `filteredThreads` filter logic

### Modifying Task Scoring
1. Edit `calculateUrgencyScore()` in `src/lib/scoring.ts`
2. Adjust point thresholds
3. Update both frontend and Cloud Function versions

### Adding New Integration
1. Create `src/lib/new-service-integration.ts`
2. Add Cloud Function in `functions/index.ts`
3. Update Firestore schema
4. Add UI components as needed

## Demo Data Location

Edit `Dashboard.tsx` → `loadData()` function to modify mock data shown on first load.

## Notes

- Tokens for APIs should be encrypted in Firestore
- All functions check `request.auth.uid` for security
- Mock data is for demo purposes only
- Replace with real API calls once integrated
