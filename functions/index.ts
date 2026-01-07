/**
 * Firebase Cloud Functions for Monocle
 * Handles API integrations, task extraction, and recommendation logic
 */

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import axios from 'axios';

admin.initializeApp();

const db = admin.firestore();

/**
 * Sync Gmail data for a user
 */
export const syncGmail = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError(
      'unauthenticated',
      'User must be authenticated'
    );
  }

  const userId = context.auth.uid;

  try {
    // Get user's Gmail token from Firestore
    const integrationDoc = await db
      .collection('integrations')
      .where('userId', '==', userId)
      .where('service', '==', 'gmail')
      .limit(1)
      .get();

    if (integrationDoc.empty) {
      throw new functions.https.HttpsError(
        'not-found',
        'Gmail integration not found'
      );
    }

    const integration = integrationDoc.docs[0].data();
    const accessToken = integration.accessToken;

    // Fetch messages
    const messages = await fetchGmailMessages(accessToken);

    // Process and store activities
    for (const message of messages) {
      const activity = {
        userId,
        source: 'gmail',
        title: extractEmailSubject(message),
        content: message.snippet,
        timestamp: admin.firestore.Timestamp.now(),
        sourceId: message.id,
        threadId: generateThreadId(message),
        metadata: {
          messageId: message.id,
          threadId: message.threadId,
          labels: message.labelIds,
        },
      };

      await db.collection('activities').add(activity);

      // Extract tasks from email
      const tasks = extractTasksFromEmail(message);
      for (const taskTitle of tasks) {
        await db.collection('tasks').add({
          userId,
          title: taskTitle,
          source: 'gmail',
          threadId: activity.threadId,
          urgencyScore: calculateEmailUrgency(message),
          lastActivityAt: admin.firestore.Timestamp.now(),
          completed: false,
          extractedFrom: message.id,
          createdAt: admin.firestore.Timestamp.now(),
          updatedAt: admin.firestore.Timestamp.now(),
        });
      }
    }

    return { success: true, messagesProcessed: messages.length };
  } catch (error) {
    console.error('Gmail sync failed:', error);
    throw new functions.https.HttpsError(
      'internal',
      'Failed to sync Gmail data'
    );
  }
});

/**
 * Sync Slack data for a user
 */
export const syncSlack = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError(
      'unauthenticated',
      'User must be authenticated'
    );
  }

  const userId = context.auth.uid;

  try {
    const integrationDoc = await db
      .collection('integrations')
      .where('userId', '==', userId)
      .where('service', '==', 'slack')
      .limit(1)
      .get();

    if (integrationDoc.empty) {
      throw new functions.https.HttpsError(
        'not-found',
        'Slack integration not found'
      );
    }

    const integration = integrationDoc.docs[0].data();
    const accessToken = integration.accessToken;

    // Fetch conversations
    const conversations = await fetchSlackConversations(accessToken);

    let messagesProcessed = 0;

    for (const conversation of conversations) {
      const messages = await fetchSlackMessages(accessToken, conversation.id);

      for (const message of messages) {
        const activity = {
          userId,
          source: 'slack',
          title: message.text.substring(0, 100),
          content: message.text,
          timestamp: admin.firestore.Timestamp.fromDate(
            new Date(parseInt(message.ts) * 1000)
          ),
          sourceId: `${conversation.id}-${message.ts}`,
          threadId: generateSlackThreadId(conversation.id, message),
          metadata: {
            channelId: conversation.id,
            channelName: conversation.name,
            userId: message.user,
            ts: message.ts,
          },
        };

        await db.collection('activities').add(activity);

        // Extract tasks from message
        const tasks = extractTasksFromSlack(message);
        for (const taskTitle of tasks) {
          await db.collection('tasks').add({
            userId,
            title: taskTitle,
            source: 'slack',
            threadId: activity.threadId,
            urgencyScore: calculateSlackUrgency(message),
            lastActivityAt: admin.firestore.Timestamp.now(),
            completed: false,
            extractedFrom: activity.sourceId,
            createdAt: admin.firestore.Timestamp.now(),
            updatedAt: admin.firestore.Timestamp.now(),
          });
        }

        messagesProcessed++;
      }
    }

    return { success: true, messagesProcessed };
  } catch (error) {
    console.error('Slack sync failed:', error);
    throw new functions.https.HttpsError(
      'internal',
      'Failed to sync Slack data'
    );
  }
});

/**
 * Sync Google Calendar data for a user
 */
export const syncCalendar = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError(
      'unauthenticated',
      'User must be authenticated'
    );
  }

  const userId = context.auth.uid;

  try {
    const integrationDoc = await db
      .collection('integrations')
      .where('userId', '==', userId)
      .where('service', '==', 'calendar')
      .limit(1)
      .get();

    if (integrationDoc.empty) {
      throw new functions.https.HttpsError(
        'not-found',
        'Calendar integration not found'
      );
    }

    const integration = integrationDoc.docs[0].data();
    const accessToken = integration.accessToken;

    // Fetch events
    const events = await fetchCalendarEvents(accessToken);

    for (const event of events) {
      const activity = {
        userId,
        source: 'calendar',
        title: event.summary,
        content: event.description || event.summary,
        timestamp: admin.firestore.Timestamp.fromDate(
          new Date(event.start.dateTime || event.start.date || '')
        ),
        sourceId: event.id,
        threadId: generateCalendarThreadId(event),
        metadata: {
          eventId: event.id,
          startTime: event.start,
          endTime: event.end,
          attendees: event.attendees?.length || 0,
        },
      };

      await db.collection('activities').add(activity);

      // Extract tasks from calendar event
      const tasks = extractTasksFromCalendar(event);
      for (const taskTitle of tasks) {
        await db.collection('tasks').add({
          userId,
          title: taskTitle,
          source: 'calendar',
          dueDate: admin.firestore.Timestamp.fromDate(
            new Date(event.start.dateTime || event.start.date || '')
          ),
          threadId: activity.threadId,
          urgencyScore: calculateCalendarUrgency(event),
          lastActivityAt: admin.firestore.Timestamp.now(),
          completed: false,
          extractedFrom: event.id,
          createdAt: admin.firestore.Timestamp.now(),
          updatedAt: admin.firestore.Timestamp.now(),
        });
      }
    }

    return { success: true, eventsProcessed: events.length };
  } catch (error) {
    console.error('Calendar sync failed:', error);
    throw new functions.https.HttpsError(
      'internal',
      'Failed to sync calendar data'
    );
  }
});

/**
 * Generate recommendations and insights
 */
export const generateRecommendations = functions.https.onCall(
  async (data, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError(
        'unauthenticated',
        'User must be authenticated'
      );
    }

    const userId = context.auth.uid;

    try {
      // Fetch user's tasks and threads
      const tasksSnapshot = await db
        .collection('tasks')
        .where('userId', '==', userId)
        .where('completed', '==', false)
        .get();

      const tasks = tasksSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      const threadsSnapshot = await db
        .collection('workThreads')
        .where('userId', '==', userId)
        .get();

      const threads = new Map(
        threadsSnapshot.docs.map((doc) => [doc.id, doc.data()])
      );

      // Score tasks
      const scoredTasks = tasks.map((task) => ({
        ...task,
        score: calculateTaskUrgency(task, threads.get(task.threadId)),
      }));

      scoredTasks.sort((a, b) => b.score - a.score);

      // Create next action insight
      if (scoredTasks.length > 0) {
        const nextTask = scoredTasks[0];
        const reason = generateRecommendationReason(nextTask);

        await db.collection('insights').add({
          userId,
          type: 'nextAction',
          explanation: reason,
          relatedThreadId: nextTask.threadId,
          confidence: Math.min(nextTask.score / 100, 1),
          createdAt: admin.firestore.Timestamp.now(),
          ttl: admin.firestore.Timestamp.fromDate(
            new Date(Date.now() + 24 * 60 * 60 * 1000)
          ),
        });
      }

      // Detect ignored work
      const ignoredThreads = Array.from(threads.values()).filter((thread) =>
        isIgnoredWorkThread(thread)
      );

      for (const thread of ignoredThreads) {
        await db.collection('insights').add({
          userId,
          type: 'ignoredWork',
          explanation: `"${thread.title}" has no recent activity but has an upcoming deadline`,
          relatedThreadId: thread.id,
          confidence: 0.85,
          createdAt: admin.firestore.Timestamp.now(),
          ttl: admin.firestore.Timestamp.fromDate(
            new Date(Date.now() + 24 * 60 * 60 * 1000)
          ),
        });
      }

      return { success: true, recommendationsGenerated: true };
    } catch (error) {
      console.error('Recommendation generation failed:', error);
      throw new functions.https.HttpsError(
        'internal',
        'Failed to generate recommendations'
      );
    }
  }
);

// ===== Helper functions =====

async function fetchGmailMessages(accessToken: string): Promise<any[]> {
  try {
    const response = await axios.get(
      'https://www.googleapis.com/gmail/v1/users/me/messages',
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        params: { q: 'is:unread', maxResults: 10 },
      }
    );

    const messageIds = response.data.messages || [];
    const messages = await Promise.all(
      messageIds.map((msg: any) =>
        axios.get(
          `https://www.googleapis.com/gmail/v1/users/me/messages/${msg.id}`,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          }
        )
      )
    );

    return messages.map((res) => res.data);
  } catch (error) {
    console.error('Gmail fetch error:', error);
    return [];
  }
}

async function fetchSlackConversations(accessToken: string): Promise<any[]> {
  try {
    const response = await axios.get('https://slack.com/api/conversations.list', {
      headers: { Authorization: `Bearer ${accessToken}` },
      params: { exclude_archived: true, limit: 100 },
    });
    return response.data.channels || [];
  } catch (error) {
    console.error('Slack conversations fetch error:', error);
    return [];
  }
}

async function fetchSlackMessages(
  accessToken: string,
  channelId: string
): Promise<any[]> {
  try {
    const response = await axios.get('https://slack.com/api/conversations.history', {
      headers: { Authorization: `Bearer ${accessToken}` },
      params: { channel: channelId, limit: 50 },
    });
    return response.data.messages || [];
  } catch (error) {
    console.error('Slack messages fetch error:', error);
    return [];
  }
}

async function fetchCalendarEvents(accessToken: string): Promise<any[]> {
  try {
    const response = await axios.get(
      'https://www.googleapis.com/calendar/v3/calendars/primary/events',
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        params: {
          timeMin: new Date().toISOString(),
          maxResults: 25,
          singleEvents: true,
          orderBy: 'startTime',
        },
      }
    );
    return response.data.items || [];
  } catch (error) {
    console.error('Calendar fetch error:', error);
    return [];
  }
}

function extractEmailSubject(message: any): string {
  const headers = message.payload?.headers || [];
  const subjectHeader = headers.find((h: any) => h.name === 'Subject');
  return subjectHeader?.value || 'Untitled';
}

function extractTasksFromEmail(message: any): string[] {
  const subject = extractEmailSubject(message);
  const keywords = ['action', 'task', 'todo', 'deadline', 'follow up'];

  if (keywords.some((k) => subject.toLowerCase().includes(k))) {
    return [subject];
  }

  return [];
}

function extractTasksFromSlack(message: any): string[] {
  const keywords = ['action', 'task', 'todo', 'follow up', 'blocked'];

  if (keywords.some((k) => message.text.toLowerCase().includes(k))) {
    return [message.text.substring(0, 100)];
  }

  return [];
}

function extractTasksFromCalendar(event: any): string[] {
  const keywords = ['action', 'deliverable', 'review', 'follow up'];

  if (keywords.some((k) => event.summary.toLowerCase().includes(k))) {
    return [event.summary];
  }

  return [];
}

function calculateEmailUrgency(message: any): number {
  const subject = extractEmailSubject(message);
  const urgent = ['urgent', 'asap', 'critical', 'emergency'];

  if (urgent.some((k) => subject.toLowerCase().includes(k))) {
    return 85;
  }

  return 45;
}

function calculateSlackUrgency(message: any): number {
  const urgent = ['urgent', 'asap', 'critical', '@here', '@channel'];

  if (urgent.some((k) => message.text.toLowerCase().includes(k))) {
    return 85;
  }

  return 45;
}

function calculateCalendarUrgency(event: any): number {
  const daysUntilEvent = Math.ceil(
    (new Date(event.start.dateTime || event.start.date).getTime() - Date.now()) /
      (1000 * 60 * 60 * 24)
  );

  if (daysUntilEvent <= 1) return 90;
  if (daysUntilEvent <= 3) return 75;
  if (daysUntilEvent <= 7) return 55;

  return 35;
}

function calculateTaskUrgency(task: any, thread: any): number {
  let score = 0;

  // Deadline proximity
  if (task.dueDate) {
    const daysUntilDue = Math.ceil(
      (task.dueDate.toDate().getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );

    if (daysUntilDue <= 0) score += 40;
    else if (daysUntilDue <= 1) score += 35;
    else if (daysUntilDue <= 7) score += 20;
    else score += 5;
  }

  // Inactivity
  if (task.lastActivityAt) {
    const daysSinceActivity = Math.ceil(
      (Date.now() - task.lastActivityAt.toDate().getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysSinceActivity >= 7) score += 30;
    else if (daysSinceActivity >= 3) score += 20;
    else if (daysSinceActivity >= 1) score += 10;
  }

  // Base urgency
  score += task.urgencyScore || 30;

  return Math.min(score, 100);
}

function generateRecommendationReason(task: any): string {
  const reasons: string[] = [];

  if (task.dueDate) {
    const daysUntilDue = Math.ceil(
      (task.dueDate.toDate().getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );

    if (daysUntilDue <= 0) reasons.push('This task is overdue');
    else if (daysUntilDue <= 1) reasons.push('This task is due today/tomorrow');
    else if (daysUntilDue <= 7) reasons.push(`This task is due in ${daysUntilDue} days`);
  }

  if (task.urgencyScore >= 75) reasons.push('High urgency markers detected');

  return reasons.length > 0
    ? `This is recommended because: ${reasons.join(', ')}`
    : 'This is your highest priority task';
}

function generateThreadId(message: any): string {
  // Create a thread ID from email subject
  const subject = extractEmailSubject(message).toLowerCase().replace(/\s+/g, '-');
  return `thread-${subject.substring(0, 30)}`;
}

function generateSlackThreadId(channelId: string, message: any): string {
  // Create a thread ID from channel and first words
  const text = message.text.toLowerCase().replace(/\s+/g, '-').substring(0, 30);
  return `slack-${channelId}-${text}`;
}

function generateCalendarThreadId(event: any): string {
  // Create a thread ID from event title
  const title = event.summary.toLowerCase().replace(/\s+/g, '-');
  return `calendar-${title.substring(0, 30)}`;
}

function isIgnoredWorkThread(thread: any): boolean {
  const daysSinceActivity = Math.ceil(
    (Date.now() - thread.lastActivityAt.toDate().getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    daysSinceActivity >= 5 && (thread.status === 'at-risk' || thread.status === 'upcoming')
  );
}
