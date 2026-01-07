import { db } from '@/firebase'
import {
  collection,
  doc,
  setDoc,
  getDoc,
  query,
  where,
  getDocs,
  Timestamp,
  WriteBatch,
  writeBatch,
} from 'firebase/firestore'
import { WorkThread, Activity, Task, Insight } from '@/types'

// Collection references
export const workThreadsCollection = collection(db, 'workThreads')
export const activitiesCollection = collection(db, 'activities')
export const tasksCollection = collection(db, 'tasks')
export const insightsCollection = collection(db, 'insights')

// Create or update a work thread
export async function saveWorkThread(userId: string, thread: WorkThread) {
  const threadRef = doc(db, 'users', userId, 'workThreads', thread.id)
  await setDoc(threadRef, {
    ...thread,
    deadline: thread.deadline ? Timestamp.fromDate(thread.deadline) : null,
    lastActivityAt: Timestamp.fromDate(thread.lastActivityAt),
  })
}

// Get all work threads for a user
export async function getUserWorkThreads(userId: string): Promise<WorkThread[]> {
  try {
    const threadsRef = collection(db, 'users', userId, 'workThreads')
    const q = query(threadsRef)
    const snapshot = await getDocs(q)
    return snapshot.docs.map((doc) => {
      const data = doc.data()
      return {
        ...data,
        deadline: data.deadline?.toDate(),
        lastActivityAt: data.lastActivityAt?.toDate(),
        id: doc.id,
      } as WorkThread
    })
  } catch (error) {
    console.error('Error getting work threads:', error)
    return []
  }
}

// Create activity
export async function saveActivity(userId: string, activity: Activity) {
  const activityRef = doc(db, 'users', userId, 'activities', activity.id)
  await setDoc(activityRef, {
    ...activity,
    timestamp: Timestamp.fromDate(activity.timestamp),
  })
}

// Create task
export async function saveTask(userId: string, task: Task) {
  const taskRef = doc(db, 'users', userId, 'tasks', task.id)
  await setDoc(taskRef, {
    ...task,
    dueDate: task.dueDate ? Timestamp.fromDate(task.dueDate) : null,
    lastActivityAt: Timestamp.fromDate(task.lastActivityAt),
  })
}

// Create insight
export async function saveInsight(userId: string, insight: Insight) {
  const insightRef = doc(db, 'users', userId, 'insights', insight.id)
  await setDoc(insightRef, {
    ...insight,
    timestamp: Timestamp.fromDate(insight.timestamp),
  })
}

// Get insights for user
export async function getUserInsights(userId: string): Promise<Insight[]> {
  try {
    const insightsRef = collection(db, 'users', userId, 'insights')
    const q = query(insightsRef)
    const snapshot = await getDocs(q)
    return snapshot.docs.map((doc) => {
      const data = doc.data()
      return {
        ...data,
        timestamp: data.timestamp?.toDate(),
        id: doc.id,
      } as Insight
    })
  } catch (error) {
    console.error('Error getting insights:', error)
    return []
  }
}

// Batch update operations
export async function batchUpdateWorkData(
  userId: string,
  operations: {
    threads?: WorkThread[]
    activities?: Activity[]
    tasks?: Task[]
  }
) {
  const batch = writeBatch(db)

  if (operations.threads) {
    operations.threads.forEach((thread) => {
      const threadRef = doc(db, 'users', userId, 'workThreads', thread.id)
      batch.set(threadRef, {
        ...thread,
        deadline: thread.deadline ? Timestamp.fromDate(thread.deadline) : null,
        lastActivityAt: Timestamp.fromDate(thread.lastActivityAt),
      })
    })
  }

  if (operations.activities) {
    operations.activities.forEach((activity) => {
      const activityRef = doc(db, 'users', userId, 'activities', activity.id)
      batch.set(activityRef, {
        ...activity,
        timestamp: Timestamp.fromDate(activity.timestamp),
      })
    })
  }

  if (operations.tasks) {
    operations.tasks.forEach((task) => {
      const taskRef = doc(db, 'users', userId, 'tasks', task.id)
      batch.set(taskRef, {
        ...task,
        dueDate: task.dueDate ? Timestamp.fromDate(task.dueDate) : null,
        lastActivityAt: Timestamp.fromDate(task.lastActivityAt),
      })
    })
  }

  await batch.commit()
}
