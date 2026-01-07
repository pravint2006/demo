import axios from 'axios';

/**
 * Gmail API integration utilities
 */

const GMAIL_API_BASE = 'https://www.googleapis.com/gmail/v1';

export interface GmailMessage {
  id: string;
  threadId: string;
  labelIds: string[];
  snippet: string;
  internalDate: string;
  payload?: {
    headers: Array<{ name: string; value: string }>;
    body?: { data: string };
  };
}

export const fetchGmailMessages = async (
  accessToken: string,
  query: string = 'is:unread',
  maxResults: number = 10
) => {
  try {
    const response = await axios.get(`${GMAIL_API_BASE}/users/me/messages`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      params: { q: query, maxResults },
    });

    const messages = response.data.messages || [];

    // Fetch full message details
    const fullMessages = await Promise.all(
      messages.map((msg: { id: string }) =>
        axios.get(`${GMAIL_API_BASE}/users/me/messages/${msg.id}`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        })
      )
    );

    return fullMessages.map((res) => res.data as GmailMessage);
  } catch (error) {
    console.error('Failed to fetch Gmail messages:', error);
    return [];
  }
};

/**
 * Parse email to extract task keywords
 */
export const parseGmailForTasks = (message: GmailMessage): string[] => {
  const subject = message.payload?.headers?.find((h) => h.name === 'Subject')?.value || '';
  const snippet = message.snippet || '';

  const taskKeywords = [
    'action item',
    'todo',
    'task',
    'deadline',
    'due',
    'needs',
    'requires',
    'must',
    'should',
    'follow up',
    'check',
    'review',
  ];

  const text = `${subject} ${snippet}`.toLowerCase();
  const potentialTasks: string[] = [];

  if (taskKeywords.some((k) => text.includes(k))) {
    potentialTasks.push(subject);
  }

  return potentialTasks;
};

/**
 * Get Gmail label list
 */
export const fetchGmailLabels = async (accessToken: string) => {
  try {
    const response = await axios.get(`${GMAIL_API_BASE}/users/me/labels`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return response.data.labels || [];
  } catch (error) {
    console.error('Failed to fetch Gmail labels:', error);
    return [];
  }
};
