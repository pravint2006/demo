import axios from 'axios';

/**
 * Slack API integration utilities
 */

const SLACK_API_BASE = 'https://slack.com/api';

export interface SlackMessage {
  type: string;
  user: string;
  text: string;
  ts: string;
  thread_ts?: string;
  channel: string;
  edited?: { user: string; ts: string };
}

export interface SlackUser {
  id: string;
  name: string;
  profile: {
    display_name: string;
    real_name: string;
  };
}

/**
 * Fetch Slack conversations (channels/DMs)
 */
export const fetchSlackConversations = async (accessToken: string) => {
  try {
    const response = await axios.get(`${SLACK_API_BASE}/conversations.list`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      params: { exclude_archived: true, limit: 100 },
    });

    if (!response.data.ok) {
      throw new Error(response.data.error);
    }

    return response.data.channels || [];
  } catch (error) {
    console.error('Failed to fetch Slack conversations:', error);
    return [];
  }
};

/**
 * Fetch messages from a Slack channel
 */
export const fetchSlackMessages = async (
  accessToken: string,
  channelId: string,
  limit: number = 50
) => {
  try {
    const response = await axios.get(`${SLACK_API_BASE}/conversations.history`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      params: { channel: channelId, limit },
    });

    if (!response.data.ok) {
      throw new Error(response.data.error);
    }

    return response.data.messages || [];
  } catch (error) {
    console.error(`Failed to fetch messages from ${channelId}:`, error);
    return [];
  }
};

/**
 * Parse Slack message for task indicators
 */
export const parseSlackForTasks = (message: SlackMessage): string[] => {
  const taskKeywords = [
    'action item',
    'todo',
    'task',
    'deadline',
    'due',
    'assigned to',
    '@here',
    '@channel',
    'blocked',
    'help needed',
  ];

  const text = message.text.toLowerCase();
  const potentialTasks: string[] = [];

  if (taskKeywords.some((k) => text.includes(k))) {
    potentialTasks.push(message.text.substring(0, 100)); // First 100 chars
  }

  return potentialTasks;
};

/**
 * Get current Slack user info
 */
export const fetchSlackUserInfo = async (accessToken: string) => {
  try {
    const response = await axios.get(`${SLACK_API_BASE}/auth.test`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!response.data.ok) {
      throw new Error(response.data.error);
    }

    return {
      userId: response.data.user_id,
      teamId: response.data.team_id,
      userName: response.data.user,
    };
  } catch (error) {
    console.error('Failed to fetch Slack user info:', error);
    return null;
  }
};
