import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Upload from './pages/Upload'
import Analysis from './pages/Analysis'
import AnalysisDetail from './pages/AnalysisDetail'
import AdminSearch from './pages/AdminSearch'
import PendingRegistrations from './pages/admin/PendingRegistrations'
import ApprovedMembers from './pages/admin/ApprovedMembers'
import AnalyticsDashboard from './pages/admin/AnalyticsDashboard'
import TicketManagement from './pages/admin/TicketManagement'
import AnomalyReporting from './pages/AnomalyReporting'
import Settings from './pages/Settings'
import AnomalyConfig from './pages/AnomalyConfig'
import Customers from './pages/Customers'
import NotFound from './pages/NotFound'

function PrivateRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth()
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }
  
  if (!user) {
    return <Navigate to="/login" />
  }
  
  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/dashboard" />
  }
  
  return children
}

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Private Routes */}
        <Route path="/" element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }>
          <Route index element={<Navigate to="/dashboard" />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="upload" element={<Upload />} />
          <Route path="analysis" element={<Analysis />} />
          <Route path="analysis/:id" element={<AnalysisDetail />} />
          <Route path="customers" element={<Customers />} />
          <Route path="anomaly-config" element={<AnomalyConfig />} />
          <Route path="anomaly-reporting" element={<AnomalyReporting />} />
          <Route path="settings" element={<Settings />} />
          
          {/* Admin Only Routes */}
          <Route path="admin/analytics" element={
            <PrivateRoute adminOnly>
              <AnalyticsDashboard />
            </PrivateRoute>
          } />
          <Route path="admin/tickets" element={
            <PrivateRoute adminOnly>
              <TicketManagement />
            </PrivateRoute>
          } />
          <Route path="admin/pending-registrations" element={
            <PrivateRoute adminOnly>
              <PendingRegistrations />
            </PrivateRoute>
          } />
          <Route path="admin/approved-members" element={
            <PrivateRoute adminOnly>
              <ApprovedMembers />
            </PrivateRoute>
          } />
          <Route path="admin/search" element={
            <PrivateRoute adminOnly>
              <AdminSearch />
            </PrivateRoute>
          } />
        </Route>
        
        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  )
}

export default App
