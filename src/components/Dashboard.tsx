import React, { useEffect, useState } from 'react'
import { WorkThread, Task, Insight } from '@/types'
import { getUserWorkThreads, getUserInsights, batchUpdateWorkData } from '@/lib/firestore-schema'
import { getTopTasks, calculateUrgencyScore, isAtRiskThread, generateScoreExplanation } from '@/lib/scoring'
import { fetchGmailMessages, extractTasksFromGmail } from '@/lib/gmail-integration'
import { fetchSlackMessages, extractTasksFromSlack } from '@/lib/slack-integration'
import { fetchCalendarEvents, extractTasksFromCalendar } from '@/lib/calendar-integration'
import WorkThreadCard from './WorkThreadCard'
import NextActionCard from './NextActionCard'
import CognitiveLoadMeter from './CognitiveLoadMeter'
import IgnoredWorkAlert from './IgnoredWorkAlert'
import './Dashboard.css'

interface DashboardProps {
  user: any
  onLogout: () => void
}

export default function Dashboard({ user, onLogout }: DashboardProps) {
  const [threads, setThreads] = useState<WorkThread[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [insights, setInsights] = useState<Insight[]>([])
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'upcoming' | 'at-risk'>('all')

  // Load demo data
  useEffect(() => {
    loadData()
  }, [user])

  const loadData = async () => {
    setLoading(true)
    try {
      // Load from Firestore
      const userThreads = await getUserWorkThreads(user.uid)
      const userInsights = await getUserInsights(user.uid)

      // If no data yet, load demo data
      if (userThreads.length === 0) {
        const demoData = getDemoData()
        setThreads(demoData.threads)
        setTasks(demoData.tasks)
        setInsights(demoData.insights)
      } else {
        setThreads(userThreads)
        setInsights(userInsights)

        // Extract all tasks from threads
        const allTasks = userThreads.flatMap((t) => t.tasks)
        setTasks(allTasks)
      }
    } catch (error) {
      console.error('Failed to load data:', error)
      // Fall back to demo data
      const demoData = getDemoData()
      setThreads(demoData.threads)
      setTasks(demoData.tasks)
      setInsights(demoData.insights)
    } finally {
      setLoading(false)
    }
  }

  const syncData = async () => {
    setSyncing(true)
    try {
      // This would call Cloud Functions to sync with real APIs
      // For now, refresh demo data
      await new Promise((resolve) => setTimeout(resolve, 1500))
      await loadData()
    } catch (error) {
      console.error('Sync failed:', error)
    } finally {
      setSyncing(false)
    }
  }

  const filteredThreads = threads.filter((thread) => {
    if (activeTab === 'all') return true
    return thread.status === activeTab
  })

  const atRiskThreads = threads.filter(
    (t) => t.status === 'at-risk'
  )

  const topTasks = getTopTasks(tasks, 3)

  const getLoadScore = () => {
    return Math.min(
      (threads.length / 10) * 100 + (tasks.length / 20) * 100,
      100
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-gray-300"></div>
          <p className="mt-4 text-gray-600">Loading your work...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b-2 border-gray-100 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent" style={{ fontFamily: 'Space Grotesk' }}>
              Monocle
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              {user.displayName || 'Welcome'} • {new Date().toLocaleDateString()}
            </p>
          </div>
          <div className="flex items-center gap-3">
              <button
              onClick={syncData}
              disabled={syncing}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-100 to-purple-100 text-blue-700 hover:from-blue-200 hover:to-purple-200 font-semibold rounded-lg transition-all disabled:opacity-50"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={syncing ? 'animate-spin' : ''}>
                <path d="M23 4v6h-6"></path>
                <path d="M20.49 15a9 9 0 1 1-2-8.83"></path>
              </svg>
              {syncing ? 'Syncing...' : 'Sync'}
            </button>
            <button
              onClick={onLogout}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors font-semibold"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Alert Section */}
        {atRiskThreads.length > 0 && (
          <div className="mb-8">
            <IgnoredWorkAlert threads={atRiskThreads} />
          </div>
        )}

        {/* Next Action Card */}
        <div className="mb-8">
          {topTasks.length > 0 ? (
            <NextActionCard task={topTasks[0]} />
          ) : (
            <div className="bg-white rounded-2xl p-8 border-2 border-gray-100 shadow-lg">
              <p className="text-gray-600 text-lg">✨ No tasks to work on right now. Great job!</p>
            </div>
          )}
        </div>

        {/* Cognitive Load Meter */}
        <div className="mb-8">
          <CognitiveLoadMeter score={getLoadScore()} threadCount={threads.length} />
        </div>

        {/* Work Threads Section */}
        <div className="bg-white rounded-2xl border-2 border-gray-100 p-8 shadow-lg">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Space Grotesk' }}>
              Work Threads
            </h2>
            <div className="flex gap-2">
              {(['all', 'active', 'upcoming', 'at-risk'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-lg font-bold transition-all ${
                    activeTab === tab
                      ? 'bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  {tab === 'at-risk' && atRiskThreads.length > 0 && (
                    <span className="ml-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full font-bold">
                      {atRiskThreads.length}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {filteredThreads.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredThreads.map((thread) => (
                <WorkThreadCard key={thread.id} thread={thread} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-600 mb-4">No {activeTab !== 'all' ? activeTab : ''} work threads found.</p>
              <button
                onClick={syncData}
                className="text-primary hover:underline font-medium"
              >
                Sync to load work from Gmail, Slack & Calendar
              </button>
            </div>
          )}
        </div>

        {/* Top Tasks */}
        <div className="mt-8 bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-2xl font-bold text-accent mb-6" style={{ fontFamily: 'Space Grotesk' }}>
            Top Tasks by Urgency
          </h2>
          {topTasks.length > 0 ? (
            <div className="space-y-4">
              {topTasks.map((task) => (
                <div key={task.id} className="border border-gray-200 rounded-lg p-4 hover:border-primary transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg text-accent">{task.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                    </div>
                    <div className="ml-4">
                      <div className="text-right">
                        <div className="text-2xl font-bold text-primary">
                          {Math.round(task.urgencyScore)}
                        </div>
                        <div className="text-xs text-gray-500">urgency</div>
                      </div>
                    </div>
                  </div>
                  {task.dueDate && (
                    <div className="mt-3 text-sm text-gray-600">
                      Due: {new Date(task.dueDate).toLocaleDateString()}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600">No tasks yet. Start syncing to extract tasks from your emails, Slack, and calendar.</p>
          )}
        </div>
      </main>
    </div>
  )
}

function getDemoData() {
  const now = new Date()
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000)
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
  const inTwoWeeks = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000)

  const tasks: Task[] = [
    {
      id: 'task-1',
      title: 'URGENT: Q1 Planning Review',
      description: 'Complete quarterly planning review - high priority',
      dueDate: tomorrow,
      urgencyScore: 92,
      status: 'pending',
      lastActivityAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      threadId: 'thread-1',
      extractedFrom: ['email-1', 'slack-1'],
    },
    {
      id: 'task-2',
      title: 'Fix critical bug in auth flow',
      description: 'User reports cannot login on mobile',
      dueDate: nextWeek,
      urgencyScore: 78,
      status: 'pending',
      lastActivityAt: new Date(now.getTime() - 3 * 60 * 60 * 1000),
      threadId: 'thread-2',
      extractedFrom: ['email-2'],
    },
    {
      id: 'task-3',
      title: 'Update API documentation',
      description: 'Add new endpoints to OpenAPI spec',
      dueDate: inTwoWeeks,
      urgencyScore: 45,
      status: 'pending',
      lastActivityAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      threadId: 'thread-3',
      extractedFrom: ['email-3'],
    },
  ]

  const threads: WorkThread[] = [
    {
      id: 'thread-1',
      title: 'Q1 Planning & Strategy',
      description: 'Quarterly planning review and roadmap alignment',
      deadline: tomorrow,
      status: 'active',
      activities: [
        {
          id: 'email-1',
          type: 'email',
          title: 'Q1 Planning Meeting Tomorrow - URGENT',
          content: 'From: manager@company.com',
          timestamp: now,
          source: 'Gmail',
          threadId: 'thread-1',
        },
      ],
      tasks: [tasks[0]],
      lastActivityAt: now,
      userId: 'user-1',
    },
    {
      id: 'thread-2',
      title: 'Mobile App Bug Fixes',
      description: 'Tracking reported bugs and critical fixes',
      deadline: nextWeek,
      status: 'active',
      activities: [
        {
          id: 'email-2',
          type: 'email',
          title: 'Critical: Mobile auth broken',
          content: 'From: support@company.com',
          timestamp: new Date(now.getTime() - 3 * 60 * 60 * 1000),
          source: 'Gmail',
          threadId: 'thread-2',
        },
      ],
      tasks: [tasks[1]],
      lastActivityAt: new Date(now.getTime() - 3 * 60 * 60 * 1000),
      userId: 'user-1',
    },
    {
      id: 'thread-3',
      title: 'API Documentation Update',
      description: 'Documentation for new API features',
      deadline: inTwoWeeks,
      status: 'at-risk',
      activities: [
        {
          id: 'email-3',
          type: 'email',
          title: 'Update API docs - action required',
          content: 'From: tech-lead@company.com',
          timestamp: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
          source: 'Gmail',
          threadId: 'thread-3',
        },
      ],
      tasks: [tasks[2]],
      lastActivityAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      userId: 'user-1',
    },
  ]

  const insights: Insight[] = [
    {
      id: 'insight-1',
      type: 'nextAction',
      title: 'Q1 Planning Review - Your Next Action',
      explanation: 'This task is due tomorrow and marked as urgent in emails. Focus on completing the quarterly planning review first.',
      relatedTaskId: 'task-1',
      confidence: 0.95,
      timestamp: now,
      userId: 'user-1',
    },
    {
      id: 'insight-2',
      type: 'ignoredWork',
      title: 'At-Risk: API Documentation',
      explanation: 'You have not made progress on API documentation for 5 days, but it is due in 2 weeks. This task needs attention soon.',
      relatedThreadId: 'thread-3',
      confidence: 0.88,
      timestamp: now,
      userId: 'user-1',
    },
  ]

  return { threads, tasks, insights }
}
