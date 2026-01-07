import React from 'react'
import { WorkThread } from '@/types'

interface IgnoredWorkAlertProps {
  threads: WorkThread[]
}

export default function IgnoredWorkAlert({ threads }: IgnoredWorkAlertProps) {
  if (threads.length === 0) return null

  return (
    <div className="bg-white rounded-2xl p-4 shadow-md border border-yellow-100">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 mt-1">
          <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-700">
            ⚠️
          </div>
        </div>

        <div className="flex-1">
          <h3 className="font-bold text-gray-900 mb-1">{threads.length} Work Thread{threads.length !== 1 ? 's' : ''} At Risk</h3>
          <p className="text-sm text-gray-600 mb-3">These threads have upcoming deadlines but little or no recent progress. Give them attention to avoid falling behind.</p>

          <div className="grid gap-3">
            {threads.map((thread) => {
              const daysUntilDue = thread.deadline
                ? Math.ceil((thread.deadline.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
                : null

              const daysSinceActivity = thread.lastActivityAt
                ? Math.ceil((new Date().getTime() - thread.lastActivityAt.getTime()) / (1000 * 60 * 60 * 24))
                : null

              return (
                <div key={thread.id} className="bg-yellow-50 rounded-lg p-3 border border-yellow-100 flex items-center justify-between">
                  <div>
                    <div className="font-medium text-gray-900">{thread.title}</div>
                    <div className="text-xs text-gray-600 mt-1">
                      {daysUntilDue !== null ? `Due in ${daysUntilDue} day${daysUntilDue !== 1 ? 's' : ''}` : 'No deadline'} • {daysSinceActivity !== null ? `No activity for ${daysSinceActivity} day${daysSinceActivity !== 1 ? 's' : ''}` : 'No activity info'}
                    </div>
                  </div>
                  <div className="text-sm text-yellow-800 font-semibold">{daysUntilDue !== null && daysUntilDue <= 3 ? 'Urgent' : 'At Risk'}</div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
