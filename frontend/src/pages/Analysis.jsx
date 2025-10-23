import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import toast from 'react-hot-toast'
import { Play, FileText, Clock, CheckCircle, XCircle, Activity, TrendingUp, AlertTriangle, Sliders, Settings, BarChart3, Download, MapPin, Filter, Search } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Scatter, ScatterChart, BarChart, Bar, Cell, AreaChart, Area } from 'recharts'

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
  "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
  "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"
]

export default function Analysis() {
  const location = useLocation()
  const { user, isAdmin } = useAuth()
  const [uploads, setUploads] = useState([])
  const [analyses, setAnalyses] = useState([])
  const [selectedUpload, setSelectedUpload] = useState(location.state?.uploadId || '')
  const [modelConfig, setModelConfig] = useState({
    model_type: 'ensemble',
    isolation_forest_weight: 0.4,
    lstm_weight: 0.6
  })
  const [loading, setLoading] = useState(false)
  
  // Admin Analytics State
  const [viewMode, setViewMode] = useState('uploads') // uploads, state, meter
  const [selectedState, setSelectedState] = useState('')
  const [meterId, setMeterId] = useState('')
  const [analyticsData, setAnalyticsData] = useState(null)
  const [timeSeriesData, setTimeSeriesData] = useState([])
  const [loadingAnalytics, setLoadingAnalytics] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])
  
  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      if (isAdmin) {
        // Admin fetches all uploads from all members
        const uploadsRes = await api.get('/admin/all-uploads')
        setUploads(uploadsRes.data)
      } else {
        // Members fetch their own data
        const [uploadsRes, analysesRes] = await Promise.all([
          api.get('/upload/my-uploads'),
          api.get('/analysis/my-analyses')
        ])
        setUploads(uploadsRes.data)
        setAnalyses(analysesRes.data)
      }
    } catch (error) {
      console.error('Failed to fetch data:', error)
    }
  }

  const fetchStateAnalytics = async () => {
    if (!selectedState) return
    
    setLoadingAnalytics(true)
    try {
      const response = await api.get(`/admin/analytics/state/${selectedState}`)
      setAnalyticsData(response.data)
      
      // Fetch time series data for the state
      const timeSeriesRes = await api.get(`/admin/analytics/state/${selectedState}/timeseries`)
      setTimeSeriesData(timeSeriesRes.data || [])
    } catch (error) {
      console.error('Error fetching state analytics:', error)
      toast.error('Failed to load state analytics')
    } finally {
      setLoadingAnalytics(false)
    }
  }

  const fetchMeterAnalytics = async () => {
    if (!meterId) {
      toast.error('Please enter a meter ID')
      return
    }

    setLoadingAnalytics(true)
    try {
      const response = await api.get('/admin/analytics/meter', {
        params: { meter_id: meterId }
      })
      setAnalyticsData(response.data)
      setTimeSeriesData(response.data.time_series || [])
    } catch (error) {
      console.error('Error fetching meter analytics:', error)
      toast.error(error.response?.data?.detail || 'Failed to load meter analytics')
    } finally {
      setLoadingAnalytics(false)
    }
  }

  const handleDownloadReport = async (analysisId, systemId) => {
    try {
      toast.loading('Generating report...')
      const response = await api.get(`/reports/generate/${analysisId}`, {
        responseType: 'blob'
      })
      
      // Create blob link to download
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `Analysis_Report_${systemId}_${new Date().toISOString().split('T')[0]}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      
      toast.dismiss()
      toast.success('Report downloaded successfully!')
    } catch (error) {
      toast.dismiss()
      console.error('Failed to download report:', error)
      toast.error('Failed to generate report')
    }
  }

  const handleRunAnalysis = async () => {
    if (!selectedUpload) {
      toast.error('Please select an upload')
      return
    }

    setLoading(true)

    try {
      await api.post('/analysis/', {
        upload_id: parseInt(selectedUpload),
        ...modelConfig
      })

      toast.success('Analysis started!')
      
      // Refresh analyses after a delay
      setTimeout(fetchData, 2000)
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to start analysis')
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status) => {
    const badges = {
      completed: 'badge-success',
      processing: 'badge-warning',
      failed: 'badge-danger'
    }
    return badges[status] || 'badge-info'
  }

  const getStatusIcon = (status) => {
    const icons = {
      completed: CheckCircle,
      processing: Clock,
      failed: XCircle
    }
    const Icon = icons[status] || Clock
    return <Icon className="w-5 h-5" />
  }

  return (
    <div className="space-y-6">
      {/* Professional Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl shadow-lg p-8 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-4 bg-white/20 rounded-xl backdrop-blur">
              <Activity className="w-10 h-10" />
            </div>
            <div>
              <h1 className="text-4xl font-bold">AI-Powered Analysis Center</h1>
              <p className="text-purple-100 mt-2 text-lg">Run advanced anomaly detection on electricity consumption data</p>
            </div>
          </div>
          <div className="text-right hidden lg:block">
            <div className="text-sm text-purple-200">ML Models</div>
            <div className="text-2xl font-bold">Ensemble AI</div>
          </div>
        </div>
      </div>

      {/* Admin Analytics Dashboard */}
      {isAdmin && (
        <>
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Member Data Analytics</h2>
            
            {/* View Mode Selector */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Analysis View
                </label>
                <select
                  value={viewMode}
                  onChange={(e) => {
                    setViewMode(e.target.value)
                    setAnalyticsData(null)
                    setTimeSeriesData([])
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="uploads">All Member Uploads</option>
                  <option value="state">State-wise Analysis</option>
                  <option value="meter">Individual Meter Analysis</option>
                </select>
              </div>

              {viewMode === 'state' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <MapPin className="w-4 h-4 inline mr-1" />
                    Select State
                  </label>
                  <select
                    value={selectedState}
                    onChange={(e) => setSelectedState(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Choose a state...</option>
                    {INDIAN_STATES.map(state => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                  </select>
                </div>
              )}

              {viewMode === 'meter' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Meter ID
                  </label>
                  <input
                    type="text"
                    value={meterId}
                    onChange={(e) => setMeterId(e.target.value)}
                    placeholder="Enter meter ID (e.g., MTR-001)"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}

              {(viewMode === 'state' || viewMode === 'meter') && (
                <div className="flex items-end">
                  <button
                    onClick={viewMode === 'state' ? fetchStateAnalytics : fetchMeterAnalytics}
                    disabled={loadingAnalytics || (viewMode === 'state' && !selectedState) || (viewMode === 'meter' && !meterId)}
                    className="w-full px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    <Filter className="w-4 h-4 mr-2" />
                    {loadingAnalytics ? 'Loading...' : 'Analyze'}
                  </button>
                </div>
              )}
            </div>

            {/* Analytics Stats Cards */}
            {analyticsData && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-600 font-medium">Total Readings</p>
                  <p className="text-2xl font-bold text-blue-900 mt-1">{analyticsData.total_readings || 0}</p>
                </div>
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-sm text-red-600 font-medium">Anomalies</p>
                  <p className="text-2xl font-bold text-red-900 mt-1">{analyticsData.total_anomalies || 0}</p>
                  <p className="text-xs text-red-600 mt-1">{analyticsData.anomaly_percentage || 0}%</p>
                </div>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-sm text-yellow-600 font-medium">Open Tickets</p>
                  <p className="text-2xl font-bold text-yellow-900 mt-1">{analyticsData.open_tickets || 0}</p>
                </div>
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <p className="text-sm text-purple-600 font-medium">Total Meters</p>
                  <p className="text-2xl font-bold text-purple-900 mt-1">{analyticsData.total_meters || 0}</p>
                </div>
              </div>
            )}

            {/* Interactive Time Series Chart */}
            {timeSeriesData && timeSeriesData.length > 0 && (
              <div className="mt-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  📊 Time Series - Consumption & Anomalies
                  {viewMode === 'meter' && analyticsData && (
                    <span className="text-sm font-normal text-gray-600 ml-2">
                      ({analyticsData.customer_name} - {analyticsData.meter_id})
                    </span>
                  )}
                </h3>
                <ResponsiveContainer width="100%" height={400}>
                  <AreaChart data={timeSeriesData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorConsumption" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis 
                      dataKey="timestamp" 
                      label={{ value: 'Time', position: 'insideBottom', offset: -5 }}
                      tick={{ fontSize: 11 }}
                    />
                    <YAxis 
                      label={{ value: 'Consumption (kWh)', angle: -90, position: 'insideLeft' }}
                      tick={{ fontSize: 11 }}
                    />
                    <Tooltip 
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload
                          return (
                            <div className="bg-white p-3 border-2 border-gray-300 rounded-lg shadow-xl">
                              <p className="font-bold text-gray-900">{data.timestamp}</p>
                              <p className="text-sm text-blue-600 font-semibold">⚡ {data.consumption} kWh</p>
                              {data.is_anomaly && (
                                <p className="text-sm font-bold text-red-600 mt-1">
                                  ⚠️ ANOMALY
                                </p>
                              )}
                            </div>
                          )
                        }
                        return null
                      }}
                    />
                    <Legend />
                    <Area 
                      type="monotone" 
                      dataKey="consumption" 
                      stroke="#3b82f6" 
                      fillOpacity={1}
                      fill="url(#colorConsumption)"
                      name="Consumption (kWh)"
                    />
                    <Scatter 
                      name="Anomalies" 
                      data={timeSeriesData.filter(d => d.is_anomaly)} 
                      fill="#ef4444"
                      shape={(props) => {
                        const { cx, cy } = props
                        return (
                          <circle 
                            cx={cx} 
                            cy={cy} 
                            r={6} 
                            fill="#ef4444"
                            stroke="white"
                            strokeWidth={2}
                          />
                        )
                      }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </>
      )}

      {/* Member Run New Analysis Section */}
      {!isAdmin && (
        <>
          {/* Run New Analysis */}
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Run New Analysis</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Upload
            </label>
            <select
              value={selectedUpload}
              onChange={(e) => setSelectedUpload(e.target.value)}
              className="input-field"
            >
              <option value="">Choose an upload...</option>
              {uploads.map((upload) => (
                <option key={upload.id} value={upload.id}>
                  {upload.system_id} - {upload.filename} ({new Date(upload.uploaded_at).toLocaleDateString()})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Model Type
            </label>
            <select
              value={modelConfig.model_type}
              onChange={(e) => setModelConfig({ ...modelConfig, model_type: e.target.value })}
              className="input-field"
            >
              <option value="ensemble">Ensemble (Recommended)</option>
              <option value="isolation_forest">Isolation Forest Only</option>
              <option value="lstm">LSTM Only</option>
            </select>
          </div>

          {modelConfig.model_type === 'ensemble' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Isolation Forest Weight ({modelConfig.isolation_forest_weight})
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={modelConfig.isolation_forest_weight}
                  onChange={(e) => setModelConfig({
                    ...modelConfig,
                    isolation_forest_weight: parseFloat(e.target.value),
                    lstm_weight: 1 - parseFloat(e.target.value)
                  })}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  LSTM Weight ({modelConfig.lstm_weight.toFixed(1)})
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={modelConfig.lstm_weight}
                  onChange={(e) => setModelConfig({
                    ...modelConfig,
                    lstm_weight: parseFloat(e.target.value),
                    isolation_forest_weight: 1 - parseFloat(e.target.value)
                  })}
                  className="w-full"
                />
              </div>
            </>
          )}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={handleRunAnalysis}
            disabled={loading || !selectedUpload}
            className="btn-primary disabled:opacity-50 flex items-center"
          >
            <Play className="w-5 h-5 mr-2" />
            {loading ? 'Starting Analysis...' : 'Run Analysis'}
          </button>
        </div>
      </div>

      {/* Analysis History */}
      <div className="card">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Analysis History</h2>

        {analyses.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">System ID</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Model</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Records</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Anomalies</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {analyses.map((analysis) => (
                  <tr key={analysis.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{analysis.system_id}</td>
                    <td className="py-3 px-4 capitalize text-sm">{analysis.model_type}</td>
                    <td className="py-3 px-4">{analysis.total_records_analyzed.toLocaleString()}</td>
                    <td className="py-3 px-4">
                      <span className={`font-semibold ${
                        analysis.anomaly_percentage > 10 ? 'text-red-600' :
                        analysis.anomaly_percentage > 5 ? 'text-yellow-600' :
                        'text-green-600'
                      }`}>
                        {analysis.anomalies_detected} ({analysis.anomaly_percentage.toFixed(1)}%)
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`badge ${getStatusBadge(analysis.status)} flex items-center w-fit`}>
                        {getStatusIcon(analysis.status)}
                        <span className="ml-1">{analysis.status}</span>
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {new Date(analysis.started_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
                      {analysis.status === 'completed' && (
                        <div className="flex items-center gap-3">
                          <Link
                            to={`/analysis/${analysis.id}`}
                            className="text-primary-600 hover:text-primary-700 font-medium text-sm flex items-center"
                          >
                            <FileText className="w-4 h-4 mr-1" />
                            View Details
                          </Link>
                          <button
                            onClick={() => handleDownloadReport(analysis.id, analysis.system_id)}
                            className="text-green-600 hover:text-green-700 font-medium text-sm flex items-center"
                          >
                            <Download className="w-4 h-4 mr-1" />
                            Download Report
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No analyses yet</p>
            <p className="text-sm text-gray-500 mt-1">
              Select an upload above and run your first analysis
            </p>
          </div>
        )}
      </div>
        </>
      )}
    </div>
  )
}
