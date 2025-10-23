import { useState, useEffect } from 'react'
import { Wifi, WifiOff } from 'lucide-react'
import api from '../services/api'

export default function NetworkStatus() {
  const [isOnline, setIsOnline] = useState(true)
  const [checking, setChecking] = useState(false)

  useEffect(() => {
    const checkConnection = async () => {
      setChecking(true)
      try {
        await api.get('/health', { timeout: 3000 })
        setIsOnline(true)
      } catch (error) {
        console.error('Network check failed:', error)
        setIsOnline(false)
      } finally {
        setChecking(false)
      }
    }

    // Check immediately
    checkConnection()

    // Check every 30 seconds
    const interval = setInterval(checkConnection, 30000)

    return () => clearInterval(interval)
  }, [])

  if (checking) {
    return (
      <div className="fixed top-4 right-4 z-50 bg-yellow-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2">
        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
        <span className="text-sm font-medium">Checking connection...</span>
      </div>
    )
  }

  if (!isOnline) {
    return (
      <div className="fixed top-4 right-4 z-50 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 animate-pulse">
        <WifiOff className="w-5 h-5" />
        <span className="text-sm font-medium">Network Error - Backend not reachable</span>
      </div>
    )
  }

  return (
    <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2">
      <Wifi className="w-5 h-5" />
      <span className="text-sm font-medium">System Active</span>
    </div>
  )
}
