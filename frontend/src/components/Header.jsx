import { useAuth } from '../context/AuthContext'
import { LogOut, Bell, Shield, Activity } from 'lucide-react'

export default function Header() {
  const { logout, user } = useAuth()

  return (
    <header className="bg-gradient-to-r from-slate-800 to-slate-900 border-b-4 border-blue-600 px-6 py-4 shadow-lg">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 px-4 py-2 bg-white/10 rounded-lg backdrop-blur">
            <Shield className="w-6 h-6 text-blue-400" />
            <div>
              <h2 className="text-xl font-bold text-white">
                Electricity Authority Portal
              </h2>
              <p className="text-xs text-blue-200">
                AI-Powered Theft Detection & Monitoring System
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          {/* System Status */}
          <div className="flex items-center space-x-2 px-4 py-2 bg-green-500/20 rounded-lg border border-green-400">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-sm font-semibold text-green-100">System Active</span>
          </div>

          {/* User Info */}
          <div className="flex items-center space-x-3 px-4 py-2 bg-white/10 rounded-lg backdrop-blur">
            <div className="text-right">
              <div className="text-sm font-semibold text-white">{user?.full_name || 'Admin User'}</div>
              <div className="text-xs text-blue-200">{user?.email || 'admin@flowtrack.com'}</div>
            </div>
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
              {(user?.full_name || 'A').charAt(0).toUpperCase()}
            </div>
          </div>

          {/* Notifications */}
          <button className="p-3 hover:bg-white/10 rounded-lg relative group">
            <Bell className="w-5 h-5 text-white group-hover:text-blue-300 transition" />
            <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-slate-800 animate-pulse"></span>
          </button>

          {/* Logout */}
          <button
            onClick={logout}
            className="flex items-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition shadow-md hover:shadow-lg text-white font-semibold"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  )
}
