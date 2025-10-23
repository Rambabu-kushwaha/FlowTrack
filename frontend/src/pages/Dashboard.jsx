import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import { 
  TrendingUp, 
  AlertTriangle, 
  FileText, 
  Activity,
  ArrowRight,
  Upload as UploadIcon
} from 'lucide-react'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [analysesRes, uploadsRes] = await Promise.all([
        api.get('/analysis/my-analyses?limit=5'),
        api.get('/upload/my-uploads?limit=5')
      ])

      const analyses = analysesRes.data
      const totalAnomalies = analyses
        .filter(a => a.status === 'completed')
        .reduce((sum, a) => sum + a.anomalies_detected, 0)

      setStats({
        total_uploads: uploadsRes.data.length,
        total_analyses: analyses.length,
        total_anomalies: totalAnomalies,
        recent_analyses: analyses
      })
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  const StatCard = ({ title, value, icon: Icon, color, link }) => (
    <Link to={link} className="group">
      <div className="card hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border-l-4" style={{ borderLeftColor: color.replace('bg-', '#').replace('-500', '') }}>
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-sm text-gray-600 font-semibold uppercase tracking-wide">{title}</p>
            <p className="text-4xl font-bold text-gray-900 mt-3">{value.toLocaleString()}</p>
            <p className="text-xs text-gray-500 mt-2">Click to view details →</p>
          </div>
          <div className={`p-5 rounded-2xl ${color} group-hover:scale-110 transition-transform duration-300`}>
            <Icon className="w-10 h-10 text-white" />
          </div>
        </div>
      </div>
    </Link>
  )

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 rounded-xl shadow-lg p-8 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -mb-4 -ml-4 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
        <div className="relative z-10">
          <h1 className="text-4xl font-bold mb-2">Electricity Authority Dashboard</h1>
          <p className="text-blue-100 text-lg">Real-time monitoring and anomaly detection system</p>
          <div className="mt-6 flex items-center space-x-6">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-sm">System Active</span>
            </div>
            <div className="flex items-center space-x-2">
              <Activity className="w-5 h-5" />
              <span className="text-sm">Live Monitoring</span>
            </div>
            <div className="text-sm">Last Updated: {new Date().toLocaleString()}</div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Uploads"
          value={stats?.total_uploads || 0}
          icon={TrendingUp}
          color="bg-blue-500"
          link="/upload"
        />
        <StatCard
          title="Total Analyses"
          value={stats?.total_analyses || 0}
          icon={Activity}
          color="bg-green-500"
          link="/analysis"
        />
        <StatCard
          title="Anomalies Detected"
          value={stats?.total_anomalies || 0}
          icon={AlertTriangle}
          color="bg-red-500"
          link="/analysis"
        />
        <StatCard
          title="Reports Generated"
          value={stats?.total_reports || 0}
          icon={FileText}
          color="bg-purple-500"
          link="/reports"
        />
      </div>

      {/* Recent Analyses */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">📊 Recent Analysis Reports</h2>
            <p className="text-sm text-gray-600 mt-1">Latest anomaly detection results from your system</p>
          </div>
          <Link to="/analysis" className="flex items-center text-blue-600 hover:text-blue-700 font-semibold px-4 py-2 bg-blue-50 rounded-lg hover:bg-blue-100 transition">
            View All Reports <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </div>

        {stats?.recent_analyses?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b-2 border-gray-200">
                  <th className="text-left py-4 px-6 font-bold text-gray-700 uppercase text-xs">System ID</th>
                  <th className="text-left py-4 px-6 font-bold text-gray-700 uppercase text-xs">Model Type</th>
                  <th className="text-center py-4 px-6 font-bold text-gray-700 uppercase text-xs">Anomalies</th>
                  <th className="text-center py-4 px-6 font-bold text-gray-700 uppercase text-xs">Anomaly %</th>
                  <th className="text-center py-4 px-6 font-bold text-gray-700 uppercase text-xs">Status</th>
                  <th className="text-left py-4 px-6 font-bold text-gray-700 uppercase text-xs">Analysis Date</th>
                  <th className="text-center py-4 px-6 font-bold text-gray-700 uppercase text-xs">Action</th>
                </tr>
              </thead>
              <tbody>
                {stats.recent_analyses.map((analysis) => (
                  <tr key={analysis.id} className="border-b hover:bg-blue-50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-bold text-gray-900">{analysis.system_id}</div>
                      {analysis.data_upload?.meter_name && (
                        <div className="text-xs text-gray-500">{analysis.data_upload.meter_name}</div>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-semibold uppercase">
                        {analysis.model_type}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-center">
                      <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full font-bold text-lg ${
                        analysis.anomalies_detected > 100 ? 'bg-red-100 text-red-700' :
                        analysis.anomalies_detected > 50 ? 'bg-yellow-100 text-yellow-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {analysis.anomalies_detected}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-center">
                      <span className={`font-bold text-lg ${
                        analysis.anomaly_percentage > 15 ? 'text-red-600' :
                        analysis.anomaly_percentage > 5 ? 'text-yellow-600' :
                        'text-green-600'
                      }`}>
                        {analysis.anomaly_percentage?.toFixed(2)}%
                      </span>
                    </td>
                    <td className="py-4 px-6 text-center">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                        analysis.status === 'completed' ? 'bg-green-100 text-green-700' :
                        analysis.status === 'processing' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {analysis.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-gray-600">
                      <div className="text-sm font-medium">{new Date(analysis.started_at).toLocaleDateString()}</div>
                      <div className="text-xs text-gray-500">{new Date(analysis.started_at).toLocaleTimeString()}</div>
                    </td>
                    <td className="py-4 px-6 text-center">
                      <Link 
                        to={`/analysis/${analysis.id}`}
                        className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold text-sm"
                      >
                        View Report
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 bg-gray-50 rounded-lg">
            <Activity className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">No Analyses Yet</h3>
            <p className="text-gray-600 mb-6">Start by uploading electricity consumption data</p>
            <Link to="/upload" className="btn-primary inline-flex items-center">
              <UploadIcon className="w-5 h-5 mr-2" />
              Upload Data to Get Started
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
