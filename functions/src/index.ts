import * as functions from 'firebase-functions'
import * as admin from 'firebase-admin'
import axios from 'axios'

// Initialize Firebase Admin
admin.initializeApp()

const db = admin.firestore()

// Slack credentials from environment
const SLACK_CLIENT_ID = process.env.SLACK_CLIENT_ID
const SLACK_CLIENT_SECRET = process.env.SLACK_CLIENT_SECRET
const SLACK_SIGNING_SECRET = process.env.SLACK_SIGNING_SECRET

/**
 * Cloud Function to sync Gmail messages for a user
 * Triggered by HTTPS request from frontend
 */
export const syncGmail = functions.https.onCall(
  async (data: { accessToken: string }, context) => {
    // Check authentication
    if (!context.auth || !context.auth.uid) {
      throw new functions.https.HttpsError(
        'unauthenticated',
        'User must be logged in'
      )
    }

    const userId = context.auth.uid
    const accessToken = data.accessToken

    try {
      // Fetch messages from Gmail API
      const response = await axios.get(
        'https://www.googleapis.com/gmail/v1/users/me/messages',
        {
          headers: { Authorization: `Bearer ${accessToken}` },
          params: {
            maxResults: 20,
            q: 'category:primary -category:promotions -category:social',
          },
        }
      )

      const messages = response.data.messages || []
      const activities: any[] = []

      // Fetch full message details
      for (const msg of messages.slice(0, 10)) {
        try {
          const msgDetails = await axios.get(
            `https://www.googleapis.com/gmail/v1/users/me/messages/${msg.id}`,
            {
              headers: { Authorization: `Bearer ${accessToken}` },
              params: { format: 'full' },
            }
          )

          const headers = msgDetails.data.payload?.headers || []
          const subject =
            headers.find((h: any) => h.name === 'Subject')?.value || 'No Subject'
          const from =
            headers.find((h: any) => h.name === 'From')?.value || 'Unknown'
          const dateStr = headers.find((h: any) => h.name === 'Date')?.value

          activities.push({
            id: `gmail-${msg.id}`,
            type: 'email',
            title: subject,
            content: `From: ${from}`,
            timestamp: admin.firestore.Timestamp.fromDate(
              dateStr ? new Date(dateStr) : new Date()
            ),
            source: 'Gmail',
            threadId: msg.threadId,
          })
        } catch (e) {
          console.error(`Failed to fetch message ${msg.id}:`, e)
        }
      }

      // Save activities to Firestore
      const batch = db.batch()
      activities.forEach((activity) => {
        const ref = db.collection('users').doc(userId).collection('activities').doc(activity.id)
        batch.set(ref, activity, { merge: true })
      })
      await batch.commit()

      return { success: true, count: activities.length }
    } catch (error) {
      console.error('Gmail sync failed:', error)
      throw new functions.https.HttpsError(
        'internal',
        'Failed to sync Gmail messages'
      )
    }
  }
)

/**
 * Cloud Function to sync Slack messages
 */
export const syncSlack = functions.https.onCall(
  async (data: { accessToken: string }, context) => {
    if (!context.auth || !context.auth.uid) {
      throw new functions.https.HttpsError(
        'unauthenticated',
        'User must be logged in'
      )
    }

    const userId = context.auth.uid
    const accessToken = data.accessToken

    try {
      // Get list of conversations
      const convsResponse = await axios.post(
        'https://slack.com/api/conversations.list',
        {},
        {
          headers: { Authorization: `Bearer ${accessToken}` },
          params: { types: 'public_channel,private_channel' },
        }
      )

      const conversations = convsResponse.data.channels || []
      const activities: any[] = []

      // Fetch messages from conversations
      for (const conv of conversations.slice(0, 5)) {
        try {
          const messagesResponse = await axios.post(
            'https://slack.com/api/conversations.history',
            {},
            {
              headers: { Authorization: `Bearer ${accessToken}` },
              params: { channel: conv.id, limit: 10 },
            }
          )

          const messages = messagesResponse.data.messages || []

          messages.forEach((msg: any) => {
            if (msg.type === 'message' && msg.text) {
              activities.push({
                id: `slack-${conv.id}-${msg.ts}`,
                type: 'slack',
                title: msg.text.substring(0, 100),
                content: `Channel: ${conv.name}`,
                timestamp: admin.firestore.Timestamp.fromDate(
                  new Date(parseInt(msg.ts) * 1000)
                ),
                source: 'Slack',
                threadId: conv.id,
              })
            }
          })
        } catch (e) {
          console.error(`Failed to fetch from ${conv.name}:`, e)
        }
      }

      // Save to Firestore
      const batch = db.batch()
      activities.forEach((activity) => {
        const ref = db.collection('users').doc(userId).collection('activities').doc(activity.id)
        batch.set(ref, activity, { merge: true })
      })
      await batch.commit()

      return { success: true, count: activities.length }
    } catch (error) {
      console.error('Slack sync failed:', error)
      throw new functions.https.HttpsError(
        'internal',
        'Failed to sync Slack messages'
      )
    }
  }
)

/**
 * Cloud Function to sync Google Calendar events
 */
export const syncCalendar = functions.https.onCall(
  async (data: { accessToken: string }, context) => {
    if (!context.auth || !context.auth.uid) {
      throw new functions.https.HttpsError(
        'unauthenticated',
        'User must be logged in'
      )
    }

    const userId = context.auth.uid
    const accessToken = data.accessToken

    try {
      const now = new Date()
      const oneMonthLater = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)

      const response = await axios.get(
        'https://www.googleapis.com/calendar/v3/calendars/primary/events',
        {
          headers: { Authorization: `Bearer ${accessToken}` },
          params: {
            timeMin: now.toISOString(),
            timeMax: oneMonthLater.toISOString(),
            singleEvents: true,
            orderBy: 'startTime',
            maxResults: 20,
          },
        }
      )

      const events = response.data.items || []
      const activities: any[] = []

      events.forEach((event: any) => {
        const startTime = event.start?.dateTime || event.start?.date
        activities.push({
          id: `calendar-${event.id}`,
          type: 'calendar',
          title: event.summary,
          content: event.description || `Organizer: ${event.organizer?.email}`,
          timestamp: admin.firestore.Timestamp.fromDate(
            startTime ? new Date(startTime) : new Date()
          ),
          source: 'Google Calendar',
          threadId: event.id,
          metadata: {
            eventId: event.id,
            startTime,
          },
        })
      })

      // Save to Firestore
      const batch = db.batch()
      activities.forEach((activity) => {
        const ref = db.collection('users').doc(userId).collection('activities').doc(activity.id)
        batch.set(ref, activity, { merge: true })
      })
      await batch.commit()

      return { success: true, count: activities.length }
    } catch (error) {
      console.error('Calendar sync failed:', error)
      throw new functions.https.HttpsError(
        'internal',
        'Failed to sync calendar events'
      )
    }
  }
)

/**
 * Cloud Function to generate next action recommendations
 */
export const generateRecommendations = functions.https.onCall(
  async (data: {}, context) => {
    if (!context.auth || !context.auth.uid) {
      throw new functions.https.HttpsError(
        'unauthenticated',
        'User must be logged in'
      )
    }

    const userId = context.auth.uid

    try {
      // Get all tasks for user
      const tasksSnapshot = await db
        .collection('users')
        .doc(userId)
        .collection('tasks')
        .get()

      const tasks = tasksSnapshot.docs.map((doc) => doc.data())

      // Calculate urgency scores (backend version of scoring.ts logic)
      const scoredTasks = tasks.map((task: any) => {
        let score = 0

        // Deadline factor (0-40)
        if (task.dueDate) {
          const daysUntilDue =
            (task.dueDate.toDate().getTime() - new Date().getTime()) /
            (1000 * 60 * 60 * 24)
          if (daysUntilDue < 0) score += 40
          else if (daysUntilDue <= 1) score += 35
          else if (daysUntilDue <= 7) score += 25
          else if (daysUntilDue <= 14) score += 15
          else score += 5
        }

        // Urgency keywords (0-30)
        const urgencyKeywords = [
          'urgent',
          'critical',
          'asap',
          'important',
          'deadline',
        ]
        const text = `${task.title} ${task.description || ''}`.toLowerCase()
        const keywordMatches = urgencyKeywords.filter((kw) =>
          text.includes(kw)
        ).length
        score += Math.min(keywordMatches * 5, 30)

        // Inactivity (0-20)
        const daysSinceActivity =
          (new Date().getTime() - task.lastActivityAt.toDate().getTime()) /
          (1000 * 60 * 60 * 24)
        if (daysSinceActivity > 14) score += 20
        else if (daysSinceActivity > 7) score += 15
        else if (daysSinceActivity > 3) score += 10
        else if (daysSinceActivity > 1) score += 5

        return { ...task, score: Math.min(score, 100) }
      })

      // Get top task
      const topTask = scoredTasks.sort((a, b) => b.score - a.score)[0]

      if (!topTask) {
        return { success: true, recommendation: null }
      }

      // Create insight
      const insight = {
        id: `insight-${Date.now()}`,
        type: 'nextAction',
        title: `${topTask.title} - Your Next Action`,
        explanation: generateExplanation(topTask),
        relatedTaskId: topTask.id,
        confidence: Math.min(topTask.score / 100, 1),
        timestamp: admin.firestore.Timestamp.now(),
        userId,
      }

      // Save insight
      await db
        .collection('users')
        .doc(userId)
        .collection('insights')
        .doc(insight.id)
        .set(insight)

      return { success: true, recommendation: insight }
    } catch (error) {
      console.error('Recommendation generation failed:', error)
      throw new functions.https.HttpsError(
        'internal',
        'Failed to generate recommendations'
      )
    }
  }
)

function generateExplanation(task: any): string {
  const reasons: string[] = []

  if (task.dueDate) {
    const daysUntilDue =
      (task.dueDate.toDate().getTime() - new Date().getTime()) /
      (1000 * 60 * 60 * 24)
    if (daysUntilDue < 0) {
      reasons.push('This task is overdue')
    } else if (daysUntilDue <= 1) {
      reasons.push('This task is due today or tomorrow')
    } else if (daysUntilDue <= 7) {
      reasons.push('This task is due soon')
    }
  }

  const text = `${task.title} ${task.description || ''}`.toLowerCase()
  if (
    text.includes('urgent') ||
    text.includes('critical') ||
    text.includes('asap')
  ) {
    reasons.push('Contains urgency keywords')
  }

  const daysSinceActivity =
    (new Date().getTime() - task.lastActivityAt.toDate().getTime()) /
    (1000 * 60 * 60 * 24)
  if (daysSinceActivity > 7) {
    reasons.push('No recent progress')
  }

  return reasons.length > 0
    ? reasons.join('. ') + '. Focus on this task next.'
    : 'This task needs your attention.'
}
