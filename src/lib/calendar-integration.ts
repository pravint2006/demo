import axios from 'axios';

/**
 * Google Calendar API integration utilities
 */

const CALENDAR_API_BASE = 'https://www.googleapis.com/calendar/v3';

export interface CalendarEvent {
  id: string;
  summary: string;
  description?: string;
  start: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  end: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  attendees?: Array<{ email: string; displayName: string }>;
  conferenceData?: {
    entryPoints: Array<{ uri: string }>;
  };
}

/**
 * Fetch upcoming calendar events
 */
export const fetchCalendarEvents = async (
  accessToken: string,
  timeMin?: string,
  maxResults: number = 25
) => {
  try {
    const response = await axios.get(
      `${CALENDAR_API_BASE}/calendars/primary/events`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        params: {
          timeMin: timeMin || new Date().toISOString(),
          maxResults,
          singleEvents: true,
          orderBy: 'startTime',
        },
      }
    );

    return response.data.items || [];
  } catch (error) {
    console.error('Failed to fetch calendar events:', error);
    return [];
  }
};

/**
 * Parse calendar event for task indicators
 */
export const parseCalendarForTasks = (event: CalendarEvent): string[] => {
  const taskKeywords = [
    'action item',
    'todo',
    'task',
    'deliverable',
    'follow up',
    'discuss',
    'review',
  ];

  const text = `${event.summary} ${event.description || ''}`.toLowerCase();
  const potentialTasks: string[] = [];

  if (taskKeywords.some((k) => text.includes(k))) {
    potentialTasks.push(event.summary);
  }

  return potentialTasks;
};

/**
 * Get calendar list
 */
export const fetchCalendarList = async (accessToken: string) => {
  try {
    const response = await axios.get(`${CALENDAR_API_BASE}/users/me/calendarList`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    return response.data.items || [];
  } catch (error) {
    console.error('Failed to fetch calendar list:', error);
    return [];
  }
};

/**
 * Check for upcoming deadlines
 */
export const findUpcomingDeadlines = (
  events: CalendarEvent[],
  daysAhead: number = 7
): CalendarEvent[] => {
  const now = Date.now();
  const futureDate = now + daysAhead * 24 * 60 * 60 * 1000;

  return events.filter((event) => {
    const startTime = new Date(
      event.start.dateTime || event.start.date || ''
    ).getTime();
    return startTime >= now && startTime <= futureDate;
  });
};
