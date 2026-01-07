import React from 'react'
import { WorkThread } from '@/types'

interface WorkThreadCardProps {
  thread: WorkThread
}

export default function WorkThreadCard({ thread }: WorkThreadCardProps) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return { bg: 'from-green-100 to-green-200', text: 'text-green-800' }
      case 'upcoming':
        return { bg: 'from-blue-100 to-blue-200', text: 'text-blue-800' }
      case 'at-risk':
        return { bg: 'from-red-100 to-red-200', text: 'text-red-800' }
      case 'completed':
        return { bg: 'from-gray-100 to-gray-200', text: 'text-gray-800' }
      default:
        return { bg: 'from-gray-100 to-gray-200', text: 'text-gray-800' }
    }
  }

  const daysUntilDeadline = thread.deadline
    ? Math.ceil((thread.deadline.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    : null

  const emailCount = thread.activities.filter((a) => a.type === 'email').length
  const slackCount = thread.activities.filter((a) => a.type === 'slack').length
  const calendarCount = thread.activities.filter((a) => a.type === 'calendar').length

  const badge = getStatusBadge(thread.status)

  return (
    <div className="bg-white rounded-2xl p-5 shadow-md hover:shadow-xl transition-all border border-gray-100">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-lg text-gray-900" style={{ fontFamily: 'Space Grotesk' }}>
            {thread.title}
          </h3>
          {thread.description && (
            <p className="text-sm text-gray-600 mt-2 line-clamp-2">{thread.description}</p>
          )}
        </div>

        <div className="flex-shrink-0 text-right">
          <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold ${badge.text}`}>
            <span className={`inline-block w-2 h-2 rounded-full bg-gradient-to-tr ${badge.bg}`}></span>
            {thread.status.charAt(0).toUpperCase() + thread.status.slice(1)}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-5 mt-4 mb-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <div className="p-2 bg-blue-50 rounded-md">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="4" width="20" height="16" rx="2"></rect>
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
            </svg>
          </div>
          <div>{emailCount} emails</div>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-600">
          <div className="p-2 bg-purple-50 rounded-md">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
          </div>
          <div>{slackCount} messages</div>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-600">
          <div className="p-2 bg-pink-50 rounded-md">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2"></rect>
              <path d="M9 9h6M9 13h6"></path>
            </svg>
          </div>
          <div>{calendarCount} events</div>
        </div>

        <div className="flex-1 text-right text-sm text-gray-600">
          {thread.tasks.length > 0 && <div>{thread.tasks.length} tasks</div>}
        </div>
      </div>

      <div className="flex items-center justify-between mt-2 text-sm">
        <div className="text-gray-700">
          {daysUntilDeadline !== null
            ? daysUntilDeadline >= 0
              ? `Due in ${daysUntilDeadline} day${daysUntilDeadline !== 1 ? 's' : ''}`
              : 'Overdue'
            : 'No deadline'}
        </div>
        {thread.deadline && (
          <div className="text-xs text-gray-500">{new Date(thread.deadline).toLocaleDateString()}</div>
        )}
      </div>
    </div>
  )
}
