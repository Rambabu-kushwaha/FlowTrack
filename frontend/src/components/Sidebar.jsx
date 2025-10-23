import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useState, useEffect } from 'react'
import api from '../services/api'
import { 
  LayoutDashboard, 
  Upload, 
  BarChart3, 
  FileText, 
  Search,
  Settings,
  Zap,
  Shield,
  Activity,
  Sliders,
  UserCheck,
  Users,
  AlertTriangle,
  TrendingUp,
  Ticket,
  UserPlus
} from 'lucide-react'

export default function Sidebar() {
  const { user, isAdmin } = useAuth()
  const [pendingCount, setPendingCount] = useState(0)

  useEffect(() => {
    if (isAdmin) {
      fetchPendingCount()
      // Refresh count every 30 seconds
      const interval = setInterval(fetchPendingCount, 30000)
      return () => clearInterval(interval)
    }
  }, [isAdmin])

  const fetchPendingCount = async () => {
    try {
      const response = await api.get('/admin/pending-registrations')
      setPendingCount(response.data.length)
    } catch (error) {
      console.error('Error fetching pending count:', error)
    }
  }

  // Main menu items - different for admin and members
  const navItems = isAdmin ? [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, color: 'blue' },
    { name: 'Customers', path: '/customers', icon: Users, color: 'indigo' },
    { name: 'Settings', path: '/settings', icon: Settings, color: 'gray' },
  ] : [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, color: 'blue' },
    { name: 'Upload Data', path: '/upload', icon: Upload, color: 'green' },
    { name: 'Analysis', path: '/analysis', icon: BarChart3, color: 'purple' },
    { name: 'Customers', path: '/customers', icon: Users, color: 'indigo' },
    { name: 'Settings', path: '/settings', icon: Settings, color: 'gray' },
  ]

  const memberNavItems = [
    { name: 'Anomaly Reporting', path: '/anomaly-reporting', icon: AlertTriangle, color: 'orange' },
  ]

  const adminNavItems = [
    { name: 'Analytics Dashboard', path: '/admin/analytics', icon: TrendingUp, color: 'blue' },
    { name: 'Ticket Management', path: '/admin/tickets', icon: Ticket, color: 'purple' },
    { name: 'Pending Approvals', path: '/admin/pending-registrations', icon: UserCheck, color: 'yellow' },
    { name: 'Approved Members', path: '/admin/approved-members', icon: UserPlus, color: 'green' },
    { name: 'Admin Search', path: '/admin/search', icon: Search, color: 'red' },
  ]

  return (
    <div className="w-72 h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white flex flex-col shadow-2xl overflow-hidden">
      {/* Logo */}
      <div className="p-6 border-b border-slate-700 bg-gradient-to-r from-blue-600 to-indigo-600">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-white/20 rounded-xl backdrop-blur">
            <Zap className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">FlowTrack</h1>
            <p className="text-xs text-blue-100">Authority Portal v1.0</p>
          </div>
        </div>
      </div>

      {/* User Info */}
      <div className="p-5 border-b border-slate-700 bg-slate-800/50">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg">
            {(user?.name || 'A').charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <p className="font-bold text-sm text-white">{user?.name || 'Administrator'}</p>
            <div className="flex items-center space-x-1 mt-1">
              <Shield className="w-3 h-3 text-blue-400" />
              <p className="text-xs text-blue-300 capitalize font-semibold">{user?.role || 'admin'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* System Status */}
      <div className="px-5 py-3 bg-green-500/10 border-b border-slate-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Activity className="w-4 h-4 text-green-400" />
            <span className="text-xs font-semibold text-green-300">System Status</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-xs text-green-400 font-bold">Online</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        <div className="mb-2">
          <p className="px-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Main Menu</p>
        </div>
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `group flex items-center space-x-3 px-4 py-3.5 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/50 scale-105'
                  : 'text-gray-300 hover:bg-slate-700/50 hover:text-white hover:translate-x-1'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className={`p-2 rounded-lg ${isActive ? 'bg-white/20' : 'bg-slate-700/50 group-hover:bg-slate-600'}`}>
                  <item.icon className="w-5 h-5" />
                </div>
                <span className="font-semibold">{item.name}</span>
                {isActive && (
                  <div className="ml-auto w-2 h-2 bg-white rounded-full"></div>
                )}
              </>
            )}
          </NavLink>
        ))}

        {!isAdmin && user?.role === 'member' && (
          <>
            <div className="pt-6 pb-2">
              <p className="px-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Member Actions</p>
            </div>
            {memberNavItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `group flex items-center space-x-3 px-4 py-3.5 rounded-xl transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-orange-600 to-orange-700 text-white shadow-lg shadow-orange-500/50 scale-105'
                      : 'text-gray-300 hover:bg-slate-700/50 hover:text-white hover:translate-x-1'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div className={`p-2 rounded-lg ${isActive ? 'bg-white/20' : 'bg-slate-700/50 group-hover:bg-slate-600'}`}>
                      <item.icon className="w-5 h-5" />
                    </div>
                    <span className="font-semibold">{item.name}</span>
                    {isActive && (
                      <div className="ml-auto w-2 h-2 bg-white rounded-full"></div>
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </>
        )}

        {isAdmin && (
          <>
            <div className="pt-6 pb-2">
              <p className="px-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Administrator</p>
            </div>
            {adminNavItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `group flex items-center space-x-3 px-4 py-3.5 rounded-xl transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-red-600 to-red-700 text-white shadow-lg shadow-red-500/50 scale-105'
                      : 'text-gray-300 hover:bg-slate-700/50 hover:text-white hover:translate-x-1'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div className={`p-2 rounded-lg ${isActive ? 'bg-white/20' : 'bg-slate-700/50 group-hover:bg-slate-600'}`}>
                      <item.icon className="w-5 h-5" />
                    </div>
                    <span className="font-semibold flex-1">{item.name}</span>
                    {item.path === '/admin/pending-registrations' && pendingCount > 0 && (
                      <div className="ml-auto bg-yellow-500 text-yellow-900 text-xs font-bold px-2 py-1 rounded-full animate-pulse">
                        {pendingCount}
                      </div>
                    )}
                    {isActive && !item.path.includes('pending-registrations') && (
                      <div className="ml-auto w-2 h-2 bg-white rounded-full"></div>
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </>
        )}
      </nav>

      {/* Footer */}
      <div className="p-5 border-t border-slate-700 bg-slate-800/50">
        <div className="text-center">
          <p className="text-xs text-slate-400 font-semibold">
            © 2025 FlowTrack System
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Electricity Authority Edition
          </p>
        </div>
      </div>
    </div>
  )
}
