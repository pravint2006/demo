# Monocle - Work Management Dashboard

## Overview
Monocle is an AI-powered work management dashboard that analyzes Gmail, Slack, Google Calendar, and internal tasks to provide clear next-action recommendations.

## Features

### 1. Unified Dashboard
- Single view of all work from Gmail, Slack, Google Calendar
- Auto-grouped into "Work Threads" (logical projects)
- Real-time status: Active, Upcoming, At-Risk, or Completed

### 2. Automatic Task Detection
- Tasks extracted from email subjects, Slack messages, calendar events
- No manual task creation needed
- Auto-linked to relevant work threads

### 3. Work Threads
- Each thread represents a real project or responsibility
- Groups related emails, messages, meetings, and tasks
- Dynamically updated as new data arrives

### 4. Next Action Recommendation
- One clear recommendation on what to work on next
- Decision factors:
  - Deadlines (Calendar)
  - Urgency keywords (Email/Slack)
  - Inactivity duration
- Every recommendation includes clear explanation

### 5. Ignored Work Detection
- Detects at-risk work threads:
  - Upcoming deadlines
  - Mentioned repeatedly
  - No recent progress
- Highlighted prominently on dashboard

### 6. Cognitive Load Meter
- Visual indicator based on:
  - Number of active work threads
  - Frequency of task switching
- Includes disclaimer: "This indicator reflects workload complexity, not medical advice"

## Tech Stack

- **Frontend**: React 19 + TypeScript + Tailwind CSS
- **Authentication**: Firebase Auth + Google OAuth
- **Database**: Firestore
- **Backend Logic**: Firebase Cloud Functions
- **APIs**: Gmail API, Slack API, Google Calendar API

## Getting Started

### Prerequisites
- Node.js 18+
- Firebase CLI
- Google Cloud project with Firebase enabled

### Installation

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your Firebase config

# Start dev server
npm run dev

# Build for production
npm run build

# Deploy to Firebase
npm run deploy
```

### Environment Setup

Create a `.env.local` file:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

## Project Structure

```
src/
  components/
    LoginPage.tsx          # Google OAuth login
    Dashboard.tsx          # Main application
    WorkThreadCard.tsx     # Thread display
    NextActionCard.tsx     # Top recommendation
    CognitiveLoadMeter.tsx # Load indicator
    IgnoredWorkAlert.tsx   # At-risk work warning
  lib/
    firebase.ts            # Firebase initialization
    firestore-schema.ts    # Firestore operations
    scoring.ts             # Task urgency calculation
    gmail-integration.ts   # Gmail API integration
    slack-integration.ts   # Slack API integration
    calendar-integration.ts # Google Calendar API integration
  types/
    index.ts               # TypeScript interfaces
  App.tsx                  # Root component
  main.tsx                 # Entry point
  
functions/
  index.ts                 # Cloud Functions backend

firebase.json              # Firebase configuration
firestore.rules            # Firestore security rules
```

## Data Model

### WorkThread
- `id`: Unique identifier
- `title`: Thread name/project
- `description`: Details
- `deadline`: Due date
- `status`: active | upcoming | at-risk | completed
- `activities`: Linked emails, messages, events
- `tasks`: Extracted tasks
- `lastActivityAt`: Most recent activity

### Activity
- `id`: Unique identifier
- `type`: email | slack | calendar
- `title`: Subject/message/event title
- `content`: Body/excerpt
- `timestamp`: When it occurred
- `source`: Gmail | Slack | Google Calendar
- `threadId`: Associated work thread

### Task
- `id`: Unique identifier
- `title`: Task name
- `description`: Details
- `dueDate`: When it's due
- `urgencyScore`: 0-100 calculated score
- `status`: pending | in-progress | completed
- `lastActivityAt`: Most recent touch
- `threadId`: Associated thread

### Insight
- `id`: Unique identifier
- `type`: nextAction | ignoredWork | load
- `title`: Recommendation title
- `explanation`: Why this is recommended
- `relatedThreadId/relatedTaskId`: What it's about
- `confidence`: 0-1 confidence level

## Scoring Logic

Task urgency is calculated as:
- **Deadline Factor** (0-40 pts): Overdue tasks score 40, tasks due today/tomorrow score 35
- **Urgency Keywords** (0-30 pts): Count mentions of "urgent", "critical", "asap", etc.
- **Inactivity Duration** (0-20 pts): No activity for 14+ days scores 20
- **Frequency** (0-10 pts): Mentioned in multiple places gets bonus points

Total: 0-100 score

## API Integrations

### Gmail
- Scope: `gmail.readonly`
- Fetches primary inbox emails (excludes promotions/social)
- Extracts task patterns: "please...", "can you...", "action required"

### Slack
- Scope: Full conversations read access
- Fetches messages from public/private channels
- Pattern matching: "todo:", "action:", task mentions

### Google Calendar
- Scope: `calendar.readonly`
- Fetches upcoming events (30-day window)
- Treats meeting titles as implicit tasks/deadlines

## Privacy & Security

- ✅ Access only necessary metadata and fields
- ✅ Respect OAuth scopes strictly
- ✅ Users can revoke integrations anytime
- ✅ No background tracking beyond granted permissions
- ✅ Firestore rules enforce user data isolation

## Testing Checklist

- [ ] Google OAuth login works
- [ ] Dashboard loads demo data on first visit
- [ ] All tabs filter threads correctly
- [ ] Next action card displays with explanation
- [ ] Cognitive load meter shows
- [ ] Ignored work alerts appear
- [ ] No TypeScript errors
- [ ] Build succeeds
- [ ] Responsive on mobile

## Deployment

```bash
# Deploy to Firebase Hosting + Functions
npm run build
npm run deploy

# Or separately:
npm run deploy:hosting    # Frontend only
npm run deploy:functions  # Cloud Functions only
```

## Notes

- OAuth tokens are stored encrypted in Firestore
- All Cloud Functions check `request.auth.uid` for security
- Demo data loads on first visit (no real API calls)
- Replace with real API integrations when ready
- Tokens should be refreshed before API calls (handled by Firebase Auth)

## Future Enhancements

- LLM-based explanation generation
- Custom work thread grouping
- Integration with more services (Jira, GitHub, etc.)
- Slack slash commands for task creation
- Email reply automation
- Trend analysis and insights

---

Built with ❤️ as a hackathon project
