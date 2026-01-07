import React from 'react'
import { Task } from '@/types'
import { calculateUrgencyScore } from '@/lib/scoring'

interface NextActionCardProps {
  task: Task
}

export default function NextActionCard({ task }: NextActionCardProps) {
  const score = Math.round(calculateUrgencyScore(task))
  const daysUntilDue = task.dueDate
    ? Math.ceil((task.dueDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    : null

  const getUrgencyLabel = (score: number) => {
    if (score >= 80) return 'Critical'
    if (score >= 60) return 'High'
    if (score >= 40) return 'Medium'
    return 'Low'
  }

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
      <div className="flex items-start gap-6">
        <div className="w-28 flex-shrink-0 flex flex-col items-center justify-center">
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-white text-2xl font-bold shadow-md">
            {score}
          </div>
          <div className="text-xs text-gray-500 mt-2">Urgency</div>
        </div>

        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold text-gray-900">Your Next Action</h2>
            <div className="text-sm text-gray-500">{getUrgencyLabel(score)}</div>
          </div>

          <h3 className="text-2xl font-bold text-gray-900 mb-2" style={{ fontFamily: 'Space Grotesk' }}>{task.title}</h3>

          {task.description && <p className="text-gray-700 mb-4">{task.description}</p>}

          <div className="flex items-center gap-6 mt-4">
            {daysUntilDue !== null && (
              <div>
                <div className={`text-2xl font-bold ${daysUntilDue <= 1 ? 'text-red-600' : 'text-gray-900'}`}>{daysUntilDue >= 0 ? daysUntilDue : '0'}</div>
                <div className="text-xs text-gray-500 uppercase tracking-wide">{daysUntilDue <= 1 ? 'Days Left' : 'Days Until Due'}</div>
              </div>
            )}

            <div>
              <div className="text-sm text-gray-600">Due:</div>
              {task.dueDate && (
                <div className="text-sm font-medium text-gray-800">{new Date(task.dueDate).toLocaleDateString()}</div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 bg-gray-50 rounded-lg p-4 border border-gray-100">
        <div className="text-sm font-semibold text-gray-700 mb-2">Why This Task?</div>
        <p className="text-sm text-gray-700 leading-relaxed">
          {score >= 80 && daysUntilDue && daysUntilDue <= 1
            ? `This is your most critical task — due ${daysUntilDue === 0 ? 'today' : 'tomorrow'}. Start now.`
            : score >= 60
              ? `This task shows elevated urgency based on deadline and indicators.`
              : `This task keeps your project moving forward.`}
        </p>
      </div>
    </div>
  )
}
