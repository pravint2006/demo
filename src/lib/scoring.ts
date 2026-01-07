import { Task, ScoringFactors } from '@/types'

// Urgency keywords that increase task priority
const URGENCY_KEYWORDS = [
  'urgent',
  'asap',
  'critical',
  'important',
  'high priority',
  'deadline',
  'due',
  'today',
  'immediately',
  'emergency',
  'blocked',
  'waiting',
]

// Calculate urgency score for a task (0-100)
export function calculateUrgencyScore(task: Task, now: Date = new Date()): number {
  let score = 0
  const factors: ScoringFactors = {
    deadline: 0,
    urgencyKeywords: 0,
    inactivityDuration: 0,
    frequency: 0,
  }

  // Deadline factor (0-40 points)
  if (task.dueDate) {
    const daysUntilDue = (task.dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    if (daysUntilDue < 0) {
      factors.deadline = 40 // Overdue
    } else if (daysUntilDue <= 1) {
      factors.deadline = 35 // Due today/tomorrow
    } else if (daysUntilDue <= 7) {
      factors.deadline = 25 // Due this week
    } else if (daysUntilDue <= 14) {
      factors.deadline = 15 // Due next week
    } else {
      factors.deadline = 5 // Future deadline
    }
  }

  // Urgency keywords factor (0-30 points)
  const titleLower = task.title.toLowerCase()
  const descLower = task.description?.toLowerCase() || ''
  const combinedText = `${titleLower} ${descLower}`

  const foundKeywords = URGENCY_KEYWORDS.filter((keyword) =>
    combinedText.includes(keyword.toLowerCase())
  )
  factors.urgencyKeywords = Math.min(foundKeywords.length * 5, 30)

  // Inactivity duration factor (0-20 points)
  const daysSinceActivity =
    (now.getTime() - task.lastActivityAt.getTime()) / (1000 * 60 * 60 * 24)
  if (daysSinceActivity > 14) {
    factors.inactivityDuration = 20
  } else if (daysSinceActivity > 7) {
    factors.inactivityDuration = 15
  } else if (daysSinceActivity > 3) {
    factors.inactivityDuration = 10
  } else if (daysSinceActivity > 1) {
    factors.inactivityDuration = 5
  }

  // Frequency factor (0-10 points) - mentioned multiple times
  if (task.extractedFrom && task.extractedFrom.length > 1) {
    factors.frequency = Math.min(task.extractedFrom.length * 3, 10)
  }

  score = Object.values(factors).reduce((a, b) => a + b, 0)
  return Math.min(Math.max(score, 0), 100)
}

// Determine if a work thread is "at-risk" (has deadline but no recent progress)
export function isAtRiskThread(
  title: string,
  activities: any[],
  deadline?: Date,
  now: Date = new Date()
): boolean {
  if (!deadline) return false

  const daysUntilDue = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)

  // Must have an upcoming deadline
  if (daysUntilDue <= 0 || daysUntilDue > 30) return false

  // Check for recent activity
  const lastActivity = activities.length > 0 ? new Date(activities[0].timestamp) : null
  if (!lastActivity) return true

  const daysSinceActivity =
    (now.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24)

  // At-risk if no activity in the last week and deadline is soon
  return daysSinceActivity > 7 && daysUntilDue <= 14
}

// Get top N tasks by urgency
export function getTopTasks(tasks: Task[], count: number = 5): Task[] {
  return tasks
    .map((task) => ({
      ...task,
      urgencyScore: calculateUrgencyScore(task),
    }))
    .sort((a, b) => b.urgencyScore - a.urgencyScore)
    .slice(0, count)
}

// Generate explanation for why a task is recommended
export function generateScoreExplanation(task: Task, factors: ScoringFactors): string {
  const reasons: string[] = []

  if (factors.deadline > 20) {
    const daysUntilDue = task.dueDate
      ? (task.dueDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
      : null
    if (daysUntilDue !== null) {
      if (daysUntilDue < 0) {
        reasons.push('This task is overdue')
      } else if (daysUntilDue <= 1) {
        reasons.push('This task is due today or tomorrow')
      } else if (daysUntilDue <= 7) {
        reasons.push('This task is due soon (within a week)')
      }
    }
  }

  if (factors.urgencyKeywords > 0) {
    reasons.push('The task contains urgency keywords (urgent, critical, etc.)')
  }

  if (factors.inactivityDuration > 10) {
    reasons.push('There has been no recent activity on this task')
  }

  if (factors.frequency > 5) {
    reasons.push('This task has been mentioned multiple times')
  }

  return reasons.length > 0
    ? reasons.join('. ') + '.'
    : 'This task needs attention soon.'
}
