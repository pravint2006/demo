import React from 'react'

interface LoginPageProps {
  onLogin: () => void
}

export default function LoginPage({ onLogin }: LoginPageProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-[420px] bg-white rounded-xl shadow-lg p-6">
        <div className="mb-4 text-center">
          <div className="mx-auto w-12 h-12 rounded-lg bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center text-white mb-3">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="12" cy="12" r="10" stroke="white" />
              <circle cx="12" cy="12" r="5" stroke="rgba(255,255,255,0.85)" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-gray-900">Connect Your Work Apps</h2>
          <p className="text-xs text-gray-500 mt-1">Bring Gmail, Slack, and Calendar into one AI-powered workspace.</p>
        </div>

        {/* Integration Buttons */}
        <div className="space-y-2 mb-4">
          <button className="w-full flex items-center gap-3 px-3 py-2 rounded-md border border-gray-200 hover:bg-gray-50 transition text-sm">
            <div className="w-6 h-6 flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M21 8.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-2.5" />
                <path d="M3 7l9 6 9-6" />
              </svg>
            </div>
            <span className="flex-1 text-left">Connect Gmail</span>
          </button>

          <button className="w-full flex items-center gap-3 px-3 py-2 rounded-md border border-gray-200 hover:bg-gray-50 transition text-sm">
            <div className="w-6 h-6 flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 1 1-2.6-11.3L21 11.5z" />
              </svg>
            </div>
            <span className="flex-1 text-left">Connect Slack</span>
          </button>

          <button className="w-full flex items-center gap-3 px-3 py-2 rounded-md border border-gray-200 hover:bg-gray-50 transition text-sm">
            <div className="w-6 h-6 flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4" />
                <path d="M8 2v4" />
              </svg>
            </div>
            <span className="flex-1 text-left">Connect Calendar</span>
          </button>
        </div>

        {/* Primary Google CTA */}
        <button
          onClick={onLogin}
          className="w-full flex items-center justify-center gap-3 py-3 rounded-md bg-blue-600 text-white font-semibold hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-200 transition mb-2"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          <span>Continue with Google</span>
        </button>

        <p className="text-center text-xs text-gray-400">🔒 Read-only access. Your data stays private.</p>

        {/* Features Grid */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-md bg-gray-100 flex items-center justify-center text-gray-700">
              ⚡
            </div>
            <div>
              <div className="text-sm font-semibold text-gray-900">Smart Prioritization</div>
              <div className="text-xs text-gray-500">AI-recommended next actions</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-md bg-gray-100 flex items-center justify-center text-gray-700">
              🎯
            </div>
            <div>
              <div className="text-sm font-semibold text-gray-900">Risk Detection</div>
              <div className="text-xs text-gray-500">Spot at-risk work</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-md bg-gray-100 flex items-center justify-center text-gray-700">
              📊
            </div>
            <div>
              <div className="text-sm font-semibold text-gray-900">Unified View</div>
              <div className="text-xs text-gray-500">All your work in one place</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-md bg-gray-100 flex items-center justify-center text-gray-700">
              🧠
            </div>
            <div>
              <div className="text-sm font-semibold text-gray-900">Load Awareness</div>
              <div className="text-xs text-gray-500">Track workload complexity</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
