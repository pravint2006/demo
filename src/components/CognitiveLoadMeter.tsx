import React from 'react'

interface CognitiveLoadMeterProps {
  score: number
  threadCount: number
}

export default function CognitiveLoadMeter({ score, threadCount }: CognitiveLoadMeterProps) {
  const getLoadLevel = (score: number) => {
    if (score >= 80) return { label: 'High', color: 'bg-red-500', textColor: 'text-red-600' }
    if (score >= 60) return { label: 'Moderate', color: 'bg-yellow-400', textColor: 'text-yellow-600' }
    if (score >= 40) return { label: 'Medium', color: 'bg-blue-500', textColor: 'text-blue-600' }
    return { label: 'Low', color: 'bg-green-500', textColor: 'text-green-600' }
  }

  const load = getLoadLevel(score)

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900" style={{ fontFamily: 'Space Grotesk' }}>Cognitive Load</h2>
          <p className="text-sm text-gray-600">Work complexity based on active threads and tasks</p>
        </div>
        <div className={`${load.textColor} text-right`}> 
          <div className="text-3xl font-extrabold">{Math.round(score)}</div>
          <div className="text-sm font-semibold uppercase">{load.label}</div>
        </div>
      </div>

      <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
        <div className={`${load.color} h-3 rounded-full transition-all`} style={{ width: `${Math.min(score, 100)}%` }} />
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="text-sm font-semibold text-gray-700">Active Projects</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">{threadCount}</div>
        </div>
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="text-sm font-semibold text-gray-700">Impact</div>
          <div className="text-lg font-semibold mt-1 text-gray-900">
            {score >= 80 ? 'Critical' : score >= 60 ? 'High' : score >= 40 ? 'Medium' : 'Low'}
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 text-xs text-blue-800">
        <strong>Disclaimer:</strong> This reflects workload complexity only and is not medical advice.
      </div>
    </div>
  )
}
