export interface WorkThread {
  id: string;
  title: string;
  description?: string;
  deadline?: Date;
  status: 'active' | 'upcoming' | 'at-risk' | 'completed';
  activities: Activity[];
  tasks: Task[];
  lastActivityAt?: Date;
  userId?: string;
}

export interface Activity {
  id: string;
  type: 'email' | 'slack' | 'calendar';
  title: string;
  content?: string;
  timestamp: Date;
  source?: string;
  threadId: string;
  metadata?: Record<string, any>;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate?: Date;
  urgencyScore: number;
  lastActivityAt: Date;
  threadId: string;
  source?: string;
  completed?: boolean;
  status?: 'pending' | 'done' | 'cancelled';
  extractedFrom?: string[];
}

// Optional fields used by scoring and extraction
export interface TaskExtras {
  description?: string;
  extractedFrom?: string[];
}

export type TaskFull = Task & TaskExtras

export interface Insight {
  id: string;
  type: 'nextAction' | 'ignoredWork' | 'load';
  explanation: string;
  relatedThreadId?: string;
  createdAt?: Date;
  confidence?: number;
  // Firestore timestamp when saved
  timestamp?: Date;
  // Optional fields used in demo data
  title?: string;
  relatedTaskId?: string;
  userId?: string;
}

export interface ScoringFactors {
  deadline: number
  urgencyKeywords: number
  inactivityDuration: number
  frequency: number
}

export interface CognitiveLoadMetrics {
  activeThreads: number;
  taskSwitchFrequency: number;
  loadLevel: 'low' | 'medium' | 'high';
}
