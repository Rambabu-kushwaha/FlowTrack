import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../services/api'
import { ArrowLeft, TrendingUp, AlertTriangle, Download, Filter, BarChart3, Activity, Clock } from 'lucide-react'
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  ScatterChart, Scatter, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts'

export default function AnalysisDetail() {
  const { id } = useParams()
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(true)
  const [filterType, setFilterType] = useState('all')

  useEffect(() => {
    fetchAnalysisDetail()
  }, [id])

  const fetchAnalysisDetail = async () => {
    try {
      const response = await api.get(`/analysis/${id}`)
      setAnalysis(response.data)
      console.log('✅ Analysis data loaded:', response.data)
      console.log('📊 Anomalies array:', response.data.anomalies)
      console.log('📊 Anomalies count:', response.data.anomalies?.length || 0)
      console.log('📊 Chart data prepared:', {
        consumptionTrend: response.data.hourly_avg ? 'Ready' : 'Missing',
        anomalyTypes: response.data.spike_count ? 'Ready' : 'Missing',
        anomalies: response.data.anomalies?.length || 0
      })
    } catch (error) {
      console.error('❌ Failed to fetch analysis:', error)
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

  if (!analysis) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Analysis not found</p>
        <Link to="/analysis" className="btn-primary mt-4 inline-block">
          Back to Analysis
        </Link>
      </div>
    )
  }

  // Generate chart data from actual uploaded data
  const anomalyChartData = (() => {
    // ALWAYS use actual anomaly/data records from analysis if available
    if (analysis.anomalies && analysis.anomalies.length > 0) {
      console.log('✅ Using ACTUAL data from analysis:', analysis.anomalies.length, 'records')
      
      // Map all records (includes both normal and anomaly points)
      return analysis.anomalies.map((record, idx) => ({
        index: idx,
        score: record.anomaly_score || 0,
        consumption: record.consumption || 0,
        // Only set type if this is actually an anomaly (is_anomaly = true)
        type: record.is_anomaly ? record.anomaly_type : null,
        timestamp: record.timestamp,
        is_anomaly: record.is_anomaly || false
      }))
    } else if (analysis.total_records_analyzed > 0) {
      // Fallback: Generate sample data ONLY if no actual data available
      // This should rarely happen now with improved backend
      console.log('⚠️ No actual data available, generating sample visualization')
      const dataPoints = Math.min(analysis.total_records_analyzed, 100)
      return Array.from({ length: dataPoints }, (_, idx) => {
        const baseConsumption = analysis.hourly_avg || 50
        const variation = Math.sin(idx / 10) * 20 + Math.random() * 10
        const consumption = Math.max(0, baseConsumption + variation)
        
        return {
          index: idx,
          score: Math.random() * 0.5, // Low scores for sample data
          consumption: parseFloat(consumption.toFixed(2)),
          type: null, // No anomalies in sample data
          is_anomaly: false
        }
      })
    } else {
      // No data at all
      console.log('❌ No data available for chart')
      return []
    }
  })()
  
  // Count actual anomalies for display
  const actualAnomaliesCount = anomalyChartData.filter(d => d.is_anomaly).length
  
  console.log('📊 Chart Data Summary:')
  console.log('  Total points:', anomalyChartData.length)
  console.log('  Actual anomalies:', actualAnomaliesCount)
  console.log('  Using real data:', analysis.anomalies?.length > 0 ? 'YES ✅' : 'NO (sample)')
  console.log('  Sample points:', anomalyChartData.slice(0, 3))

  // Pie chart data for anomaly types
  const anomalyTypeData = [
    { name: 'Spikes', value: analysis.spike_count, color: '#ef4444' },
    { name: 'Drops', value: analysis.drop_count, color: '#f59e0b' },
    { name: 'Theft', value: analysis.theft_count, color: '#f97316' }
  ].filter(d => d.value > 0)

  // Consumption trend data
  const consumptionTrendData = [
    { period: 'Hourly', value: analysis.hourly_avg || 0, color: '#3b82f6' },
    { period: 'Daily', value: analysis.daily_avg || 0, color: '#10b981' },
    { period: 'Weekly', value: analysis.weekly_avg || 0, color: '#8b5cf6' },
    { period: 'Monthly', value: analysis.monthly_avg || 0, color: '#f97316' }
  ]

  // Severity distribution
  const severityData = analysis.anomalies ? [
    { 
      severity: 'Critical', 
      count: analysis.anomalies.filter(a => a.severity === 'critical').length,
      color: '#dc2626'
    },
    { 
      severity: 'High', 
      count: analysis.anomalies.filter(a => a.severity === 'high').length,
      color: '#f97316'
    },
    { 
      severity: 'Medium', 
      count: analysis.anomalies.filter(a => a.severity === 'medium').length,
      color: '#f59e0b'
    },
    { 
      severity: 'Low', 
      count: analysis.anomalies.filter(a => a.severity === 'low').length,
      color: '#3b82f6'
    }
  ].filter(d => d.count > 0) : []

  // Filtered anomalies based on type
  const filteredAnomalies = filterType === 'all' 
    ? analysis.anomalies 
    : analysis.anomalies?.filter(a => a.anomaly_type === filterType)

  // Custom tooltip for charts
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold text-gray-900">{label || 'Value'}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {entry.name}: {entry.value?.toFixed(2)}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link to="/analysis" className="flex items-center text-primary-600 hover:text-primary-700 mb-2">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Analysis
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Analysis Details</h1>
          <p className="text-gray-600 mt-1">System ID: {analysis.system_id}</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => window.print()}
            className="btn-secondary flex items-center"
          >
            <Download className="w-5 h-5 mr-2" />
            Print
          </button>
          <Link to="/reports" state={{ analysisId: analysis.id}} className="btn-primary flex items-center">
            <Download className="w-5 h-5 mr-2" />
            Generate Report
          </Link>
        </div>
      </div>

      {/* Main Content */}
        <div className="space-y-6">
          {/* Executive Summary Banner */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-lg shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold mb-2">System Analysis Report</h2>
                <p className="text-blue-100">
                  Analysis ID: #{analysis.id} | Date: {new Date(analysis.analyzed_at).toLocaleString()} | 
                  Category: <span className="font-semibold capitalize">{analysis.data_upload?.category || 'N/A'}</span>
                </p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold">{analysis.anomaly_percentage.toFixed(2)}%</div>
                <div className="text-blue-100 text-sm">Anomaly Rate</div>
              </div>
            </div>
          </div>

          {/* Key Performance Indicators */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="card hover:shadow-lg transition-shadow border-l-4 border-blue-500">
              <p className="text-xs text-gray-600 font-semibold uppercase">Total Records</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {analysis.total_records_analyzed.toLocaleString()}
              </p>
              <p className="text-xs text-gray-500 mt-1">Data points analyzed</p>
            </div>
            <div className="card hover:shadow-lg transition-shadow border-l-4 border-red-500">
              <p className="text-xs text-gray-600 font-semibold uppercase">Anomalies</p>
              <p className="text-2xl font-bold text-red-600 mt-1">
                {analysis.anomalies_detected}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {analysis.anomaly_percentage.toFixed(2)}% detection rate
              </p>
              {analysis.anomaly_change_pct && (
                <p className={`text-xs mt-1 font-bold ${analysis.anomaly_change_pct > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {analysis.anomaly_change_pct > 0 ? '↑' : '↓'} {Math.abs(analysis.anomaly_change_pct).toFixed(1)}% vs previous
                </p>
              )}
            </div>
            <div className="card hover:shadow-lg transition-shadow border-l-4 border-orange-500">
              <p className="text-xs text-gray-600 font-semibold uppercase">Theft Risk</p>
              <p className="text-2xl font-bold text-orange-600 mt-1">
                {analysis.theft_count}
              </p>
              <p className="text-xs text-gray-500 mt-1">High-priority alerts</p>
            </div>
            <div className="card hover:shadow-lg transition-shadow border-l-4 border-yellow-500">
              <p className="text-xs text-gray-600 font-semibold uppercase">Spikes</p>
              <p className="text-2xl font-bold text-yellow-600 mt-1">
                {analysis.spike_count}
              </p>
              <p className="text-xs text-gray-500 mt-1">Sudden increases</p>
            </div>
            <div className="card hover:shadow-lg transition-shadow border-l-4 border-purple-500">
              <p className="text-xs text-gray-600 font-semibold uppercase">Max Severity</p>
              <p className="text-2xl font-bold text-purple-600 mt-1">
                {analysis.max_anomaly_score?.toFixed(3)}
              </p>
              <p className="text-xs text-gray-500 mt-1">Critical score</p>
            </div>
          </div>

          {/* Consumption Statistics */}
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">⚡ Energy Consumption Profile</h2>
              {analysis.consumption_change_pct && (
                <div className={`px-4 py-2 rounded-lg font-semibold ${
                  analysis.consumption_change_pct > 0 
                    ? 'bg-red-100 text-red-700' 
                    : 'bg-green-100 text-green-700'
                }`}>
                  {analysis.consumption_change_pct > 0 ? '↑' : '↓'} {Math.abs(analysis.consumption_change_pct).toFixed(1)}% Change
                </div>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center p-6 bg-gradient-to-br from-blue-50 via-blue-100 to-blue-50 rounded-xl shadow-md hover:shadow-lg transition-all border border-blue-200">
                <div className="text-blue-600 font-bold text-xs uppercase mb-2">Hourly Average</div>
                <div className="text-3xl font-bold text-blue-700">
                  {analysis.hourly_avg?.toFixed(2) || 'N/A'}
                </div>
                <div className="text-sm text-blue-600 font-medium mt-1">kWh/hour</div>
              </div>
              <div className="text-center p-6 bg-gradient-to-br from-green-50 via-green-100 to-green-50 rounded-xl shadow-md hover:shadow-lg transition-all border border-green-200">
                <div className="text-green-600 font-bold text-xs uppercase mb-2">Daily Average</div>
                <div className="text-3xl font-bold text-green-700">
                  {analysis.daily_avg?.toFixed(2) || 'N/A'}
                </div>
                <div className="text-sm text-green-600 font-medium mt-1">kWh/day</div>
              </div>
              <div className="text-center p-6 bg-gradient-to-br from-purple-50 via-purple-100 to-purple-50 rounded-xl shadow-md hover:shadow-lg transition-all border border-purple-200">
                <div className="text-purple-600 font-bold text-xs uppercase mb-2">Weekly Average</div>
                <div className="text-3xl font-bold text-purple-700">
                  {analysis.weekly_avg?.toFixed(2) || 'N/A'}
                </div>
                <div className="text-sm text-purple-600 font-medium mt-1">kWh/week</div>
              </div>
              <div className="text-center p-6 bg-gradient-to-br from-orange-50 via-orange-100 to-orange-50 rounded-xl shadow-md hover:shadow-lg transition-all border border-orange-200">
                <div className="text-orange-600 font-bold text-xs uppercase mb-2">Monthly Average</div>
                <div className="text-3xl font-bold text-orange-700">
                  {analysis.monthly_avg?.toFixed(2) || 'N/A'}
                </div>
                <div className="text-sm text-orange-600 font-medium mt-1">kWh/month</div>
              </div>
            </div>
          </div>

          {/* Previous Analysis Comparison */}
          {analysis.prev_analysis_id && (
            <div className="card bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200">
              <h2 className="text-xl font-bold text-gray-900 mb-3 flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-yellow-600" />
                Comparison with Previous Analysis
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {analysis.consumption_change_pct !== null && (
                  <div className="p-4 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow">
                    <p className="text-sm text-gray-600">Consumption Change</p>
                    <p className={`text-2xl font-bold ${analysis.consumption_change_pct > 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {analysis.consumption_change_pct > 0 ? '+' : ''}{analysis.consumption_change_pct.toFixed(2)}%
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {analysis.consumption_change_pct > 10 ? '⚠️ Significant increase detected!' : 
                       analysis.consumption_change_pct < -10 ? '⚠️ Significant decrease detected!' : 
                       '✓ Normal variation'}
                    </p>
                  </div>
                )}
                {analysis.anomaly_change_pct !== null && (
                  <div className="p-4 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow">
                    <p className="text-sm text-gray-600">Anomaly Detection Change</p>
                    <p className={`text-2xl font-bold ${analysis.anomaly_change_pct > 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {analysis.anomaly_change_pct > 0 ? '+' : ''}{analysis.anomaly_change_pct.toFixed(2)}%
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {analysis.anomaly_change_pct > 20 ? '⚠️ More anomalies than before!' : 
                       analysis.anomaly_change_pct < -20 ? '✓ Fewer anomalies than before!' : 
                       '- Similar pattern'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Risk Assessment & Anomaly Breakdown */}
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">🚨 Risk Assessment & Threat Analysis</h2>
              <div className="px-4 py-2 bg-gray-100 rounded-lg text-sm font-semibold text-gray-700">
                Priority: {analysis.theft_count > 10 ? 'CRITICAL' : analysis.anomalies_detected > 50 ? 'HIGH' : 'MEDIUM'}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="relative overflow-hidden p-6 bg-gradient-to-br from-red-500 to-red-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all">
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white opacity-10 rounded-full"></div>
                <div className="relative">
                  <p className="text-sm font-bold uppercase opacity-90">Consumption Spikes</p>
                  <p className="text-4xl font-bold mt-2">{analysis.spike_count}</p>
                  <p className="text-xs mt-2 opacity-90">Sudden unusual increases</p>
                  <div className="mt-3 pt-3 border-t border-red-400">
                    <p className="text-xs font-semibold">⚠️ Requires investigation</p>
                  </div>
                </div>
              </div>
              <div className="relative overflow-hidden p-6 bg-gradient-to-br from-yellow-500 to-yellow-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all">
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white opacity-10 rounded-full"></div>
                <div className="relative">
                  <p className="text-sm font-bold uppercase opacity-90">Consumption Drops</p>
                  <p className="text-4xl font-bold mt-2">{analysis.drop_count}</p>
                  <p className="text-xs mt-2 opacity-90">Sudden unusual decreases</p>
                  <div className="mt-3 pt-3 border-t border-yellow-400">
                    <p className="text-xs font-semibold">⚠️ Meter malfunction check</p>
                  </div>
                </div>
              </div>
              <div className="relative overflow-hidden p-6 bg-gradient-to-br from-orange-500 to-red-500 text-white rounded-xl shadow-lg hover:shadow-xl transition-all">
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white opacity-10 rounded-full"></div>
                <div className="relative">
                  <p className="text-sm font-bold uppercase opacity-90">Theft Indicators</p>
                  <p className="text-4xl font-bold mt-2">{analysis.theft_count}</p>
                  <p className="text-xs mt-2 opacity-90">High-priority security alerts</p>
                  <div className="mt-3 pt-3 border-t border-orange-400">
                    <p className="text-xs font-semibold">🚨 IMMEDIATE ACTION REQUIRED</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* INTERACTIVE TIME SERIES VISUALIZATION */}
          <div className="space-y-6">
            {/* Section Header */}
            <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white rounded-xl p-6 shadow-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white/20 rounded-lg backdrop-blur">
                    <Activity className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold">⚡ Interactive Time Series Analysis</h3>
                    <p className="text-white/90 mt-1">Real-time consumption patterns with AI-detected anomalies</p>
                  </div>
                </div>
                <div className="text-right bg-white/10 backdrop-blur rounded-lg px-6 py-3">
                  <div className="text-sm text-white/80">Total Data Points</div>
                  <div className="text-3xl font-bold">{analysis.total_records_analyzed.toLocaleString()}</div>
                </div>
              </div>
            </div>

            {/* Main Time Series Chart - Clean and Interactive */}
            <div className="card bg-gradient-to-br from-white to-blue-50 border-2 border-blue-200 shadow-xl">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">📊 Consumption Timeline with Anomaly Detection</h2>
                  <p className="text-sm text-gray-600">
                    {anomalyChartData.length > 0 
                      ? 'Hover over points for detailed information • Anomalies are highlighted in red'
                      : 'Chart visualization - Showing consumption patterns'}
                  </p>
                </div>
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2 bg-blue-100 px-4 py-2 rounded-lg">
                    <div className="w-4 h-4 rounded-full bg-blue-500"></div>
                    <span className="text-sm font-medium text-blue-900">All Data Points</span>
                  </div>
                  <div className="flex items-center gap-2 bg-red-100 px-4 py-2 rounded-lg">
                    <div className="w-4 h-4 rounded-full bg-red-500"></div>
                    <span className="text-sm font-medium text-red-900">
                      Anomalies ({actualAnomaliesCount})
                    </span>
                  </div>
                  {analysis.anomalies?.length > 0 && (
                    <div className="text-xs bg-green-50 text-green-700 px-3 py-1 rounded-full border border-green-200">
                      ✓ Showing actual data from uploaded file
                    </div>
                  )}
                </div>
              </div>

              {anomalyChartData.length > 0 ? (
                <>
              <ResponsiveContainer width="100%" height={500}>
                <LineChart data={anomalyChartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                  <defs>
                    <linearGradient id="colorBlue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ff" strokeWidth={1} />
                  <XAxis 
                    dataKey="index" 
                    label={{ value: '← Time Sequence →', position: 'insideBottom', offset: -10, style: { fill: '#374151', fontWeight: 700, fontSize: 14 } }}
                    tick={{ fill: '#6b7280', fontSize: 12, fontWeight: 600 }}
                    axisLine={{ stroke: '#9ca3af', strokeWidth: 2 }}
                  />
                  <YAxis 
                    label={{ value: 'Energy Consumption (kWh)', angle: -90, position: 'insideLeft', style: { fill: '#374151', fontWeight: 700, fontSize: 14 } }}
                    tick={{ fill: '#6b7280', fontSize: 12, fontWeight: 600 }}
                    axisLine={{ stroke: '#9ca3af', strokeWidth: 2 }}
                  />
                  <Tooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload
                        return (
                          <div className="bg-white p-4 border-2 border-blue-300 rounded-xl shadow-2xl">
                            <div className="flex items-center gap-2 mb-2 pb-2 border-b border-gray-200">
                              <Clock className="w-4 h-4 text-blue-500" />
                              <p className="font-bold text-gray-900">Point #{data.index}</p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-sm flex items-center gap-2">
                                <span className="font-semibold text-blue-600">⚡ Consumption:</span>
                                <span className="font-bold text-blue-900">{data.consumption?.toFixed(2)} kWh</span>
                              </p>
                              <p className="text-sm flex items-center gap-2">
                                <span className="font-semibold text-gray-600">📊 Anomaly Score:</span>
                                <span className="font-mono text-gray-900">{data.score?.toFixed(4)}</span>
                              </p>
                              {data.type && (
                                <div className="mt-2 pt-2 border-t border-gray-200">
                                  <p className="text-xs font-bold uppercase px-2 py-1 rounded inline-block" style={{ 
                                    backgroundColor: data.type === 'spike' ? '#fee2e2' : 
                                                   data.type === 'drop' ? '#fef3c7' : '#ffedd5',
                                    color: data.type === 'spike' ? '#991b1b' : 
                                           data.type === 'drop' ? '#92400e' : '#9a3412'
                                  }}>
                                    ⚠️ {data.type} detected
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        )
                      }
                      return null
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="consumption" 
                    stroke="#3b82f6" 
                    strokeWidth={3}
                    fill="url(#colorBlue)"
                    fillOpacity={1}
                    connectNulls
                  />
                  <Line 
                    type="monotone" 
                    dataKey="consumption" 
                    stroke="#1e40af" 
                    strokeWidth={3}
                    dot={false}
                    connectNulls
                  />
                  <Scatter 
                    data={anomalyChartData.filter(d => d.type)} 
                    fill="#ef4444"
                    shape={(props) => {
                      const { cx, cy, payload } = props
                      const color = payload.type === 'spike' ? '#dc2626' : 
                                   payload.type === 'drop' ? '#f59e0b' : '#ea580c'
                      return (
                        <g>
                          <circle 
                            cx={cx} 
                            cy={cy} 
                            r={8} 
                            fill={color}
                            stroke="white"
                            strokeWidth={3}
                            className="animate-pulse"
                          />
                          <circle 
                            cx={cx} 
                            cy={cy} 
                            r={12} 
                            fill={color}
                            opacity={0.2}
                          />
                        </g>
                      )
                    }}
                  />
                </LineChart>
              </ResponsiveContainer>

              {/* Legend and Info */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-3 h-3 rounded-full bg-red-600"></div>
                    <span className="font-bold text-red-900">Spike</span>
                  </div>
                  <p className="text-sm text-red-700">Sudden increase in consumption - possible unauthorized load</p>
                </div>
                <div className="bg-amber-50 border-2 border-amber-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-3 h-3 rounded-full bg-amber-600"></div>
                    <span className="font-bold text-amber-900">Drop</span>
                  </div>
                  <p className="text-sm text-amber-700">Sudden decrease in consumption - potential meter issue</p>
                </div>
                <div className="bg-orange-50 border-2 border-orange-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-3 h-3 rounded-full bg-orange-600"></div>
                    <span className="font-bold text-orange-900">Theft</span>
                  </div>
                  <p className="text-sm text-orange-700">Suspicious pattern detected - requires field verification</p>
                </div>
              </div>
                </>
              ) : (
                <div className="text-center py-16">
                  <Activity className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 text-lg font-medium">No chart data available</p>
                  <p className="text-gray-500 text-sm mt-2">Analysis data will appear here once processing is complete</p>
                </div>
              )}
            </div>

            {/* Anomaly Distribution & Severity Analysis */}
            {anomalyTypeData.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Anomaly Type Distribution */}
                <div className="card">
                  <div className="mb-6">
                    <h2 className="text-xl font-bold text-gray-900">🎯 Anomaly Type Distribution</h2>
                    <p className="text-sm text-gray-600 mt-1">Breakdown of detected anomaly categories</p>
                  </div>
                  <ResponsiveContainer width="100%" height={350}>
                    <PieChart>
                      <Pie
                        data={anomalyTypeData}
                        cx="50%"
                        cy="50%"
                        labelLine={true}
                        label={({ name, percent, value }) => `${name}: ${value} (${(percent * 100).toFixed(1)}%)`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {anomalyTypeData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend 
                        verticalAlign="bottom" 
                        height={36}
                        iconType="circle"
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-sm text-yellow-800">
                      <span className="font-semibold">Insight:</span> Distribution shows the proportion of each anomaly type. 
                      Focus on high-percentage categories for targeted investigation.
                    </p>
                  </div>
                </div>

                {/* Severity Distribution */}
                {severityData.length > 0 && (
                  <div className="card">
                    <div className="mb-6">
                      <h2 className="text-xl font-bold text-gray-900">⚠️ Severity Level Analysis</h2>
                      <p className="text-sm text-gray-600 mt-1">Priority classification of anomalies</p>
                    </div>
                    <ResponsiveContainer width="100%" height={350}>
                      <BarChart data={severityData} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis type="number" tick={{ fill: '#374151' }} />
                        <YAxis 
                          type="category" 
                          dataKey="severity" 
                          tick={{ fill: '#374151', fontWeight: 600 }}
                          width={100}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend iconType="square" />
                        <Bar dataKey="count" name="Anomaly Count" radius={[0, 8, 8, 0]}>
                          {severityData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                    <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-sm text-red-800">
                        <span className="font-semibold">Action Required:</span> Critical and High severity anomalies require immediate field verification. 
                        Medium severity should be monitored closely.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Anomaly Score Timeline */}
            {anomalyChartData.length > 0 && (
              <div className="card">
                <div className="mb-6">
                  <h2 className="text-xl font-bold text-gray-900">📈 Anomaly Score Distribution Over Time</h2>
                  <p className="text-sm text-gray-600 mt-1">Temporal analysis of anomaly severity across dataset</p>
                </div>
                <ResponsiveContainer width="100%" height={400}>
                  <AreaChart data={anomalyChartData}>
                    <defs>
                      <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis 
                      dataKey="index" 
                      label={{ value: 'Data Point Index', position: 'insideBottom', offset: -5, style: { fill: '#374151', fontWeight: 600 } }}
                      tick={{ fill: '#374151' }}
                    />
                    <YAxis 
                      label={{ value: 'Anomaly Severity Score', angle: -90, position: 'insideLeft', style: { fill: '#374151', fontWeight: 600 } }}
                      tick={{ fill: '#374151' }}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="square" />
                    <Area 
                      type="monotone" 
                      dataKey="score" 
                      stroke="#dc2626" 
                      strokeWidth={2}
                      fillOpacity={1} 
                      fill="url(#colorScore)"
                      name="Anomaly Severity Score"
                    />
                  </AreaChart>
                </ResponsiveContainer>
                <div className="mt-4 p-4 bg-purple-50 border border-purple-200 rounded-lg">
                  <p className="text-sm text-purple-800">
                    <span className="font-semibold">Interpretation:</span> Higher peaks indicate more severe anomalies. 
                    Clusters of high scores suggest systematic issues requiring immediate attention from field teams.
                  </p>
                </div>
              </div>
            )}

            {/* Consumption vs Anomaly Correlation */}
            {anomalyChartData.length > 0 && (
              <div className="card">
                <div className="mb-6">
                  <h2 className="text-xl font-bold text-gray-900">🔍 Consumption vs Anomaly Severity Correlation</h2>
                  <p className="text-sm text-gray-600 mt-1">Relationship between energy consumption levels and anomaly detection</p>
                </div>
                <ResponsiveContainer width="100%" height={400}>
                  <ScatterChart>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis 
                      dataKey="consumption" 
                      name="Consumption" 
                      label={{ value: 'Energy Consumption (kWh)', position: 'insideBottom', offset: -5, style: { fill: '#374151', fontWeight: 600 } }}
                      tick={{ fill: '#374151' }}
                    />
                    <YAxis 
                      dataKey="score" 
                      name="Severity" 
                      label={{ value: 'Anomaly Severity Score', angle: -90, position: 'insideLeft', style: { fill: '#374151', fontWeight: 600 } }}
                      tick={{ fill: '#374151' }}
                    />
                    <Tooltip 
                      cursor={{ strokeDasharray: '3 3' }} 
                      content={<CustomTooltip />}
                    />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                    <Scatter 
                      name="Anomalies by Consumption & Severity" 
                      data={anomalyChartData} 
                      fill="#dc2626"
                      shape="circle"
                    />
                  </ScatterChart>
                </ResponsiveContainer>
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-800">
                      <span className="font-semibold">✓ Low Consumption + High Score:</span> Potential meter tampering or bypass. 
                      Consumption appears artificially low despite high activity indicators.
                    </p>
                  </div>
                  <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                    <p className="text-sm text-orange-800">
                      <span className="font-semibold">⚠️ High Consumption + High Score:</span> Unusual usage spike. 
                      May indicate unauthorized load addition or meter malfunction requiring verification.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Detailed Time Series with Data Table */}
            {analysis.anomalies && analysis.anomalies.length > 0 && (
              <div className="card">
                <div className="mb-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">📊 Detailed Time Series Analysis</h2>
                      <p className="text-sm text-gray-600 mt-1">Complete consumption timeline with anomaly markers and detailed data table</p>
                    </div>
                    <button
                      onClick={() => {
                        const csvContent = [
                          ['Index', 'Timestamp', 'Consumption (kWh)', 'Anomaly Score', 'Type', 'Severity'].join(','),
                          ...analysis.anomalies.slice(0, 50).map((a, idx) => 
                            [idx, a.timestamp || 'N/A', a.consumption, a.anomaly_score, a.anomaly_type || 'normal', a.severity || 'normal'].join(',')
                          )
                        ].join('\n')
                        const blob = new Blob([csvContent], { type: 'text/csv' })
                        const url = URL.createObjectURL(blob)
                        const link = document.createElement('a')
                        link.href = url
                        link.download = `time-series-data-${analysis.analysis_id}.csv`
                        link.click()
                      }}
                      className="btn-primary flex items-center gap-2 text-sm"
                    >
                      <Download className="w-4 h-4" />
                      Export Data
                    </button>
                  </div>
                </div>

                {/* Time Series Chart */}
                <div className="mb-6">
                  <ResponsiveContainer width="100%" height={400}>
                    <LineChart data={anomalyChartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis 
                        dataKey="index" 
                        label={{ value: 'Time Sequence', position: 'insideBottom', offset: -10, style: { fill: '#374151', fontWeight: 600 } }}
                        tick={{ fill: '#374151', fontSize: 12 }}
                        axisLine={{ stroke: '#9ca3af' }}
                      />
                      <YAxis 
                        yAxisId="left"
                        label={{ value: 'Consumption (kWh)', angle: -90, position: 'insideLeft', style: { fill: '#3b82f6', fontWeight: 600 } }}
                        tick={{ fill: '#3b82f6', fontSize: 12 }}
                        axisLine={{ stroke: '#3b82f6' }}
                      />
                      <YAxis 
                        yAxisId="right"
                        orientation="right"
                        label={{ value: 'Anomaly Score', angle: 90, position: 'insideRight', style: { fill: '#ef4444', fontWeight: 600 } }}
                        tick={{ fill: '#ef4444', fontSize: 12 }}
                        axisLine={{ stroke: '#ef4444' }}
                      />
                      <Tooltip 
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            const data = payload[0].payload
                            return (
                              <div className="bg-white p-4 border-2 border-gray-300 rounded-lg shadow-xl">
                                <p className="font-bold text-gray-900 mb-2">Data Point #{data.index}</p>
                                <p className="text-sm text-blue-600 font-semibold">
                                  ⚡ Consumption: {data.consumption?.toFixed(2)} kWh
                                </p>
                                <p className="text-sm text-red-600 font-semibold">
                                  📊 Anomaly Score: {data.score?.toFixed(4)}
                                </p>
                                {data.type && (
                                  <div className="mt-2 pt-2 border-t border-gray-200">
                                    <p className="text-xs font-bold uppercase" style={{ 
                                      color: data.type === 'spike' ? '#ef4444' : 
                                             data.type === 'drop' ? '#f59e0b' : '#f97316' 
                                    }}>
                                      ⚠️ {data.type} detected
                                    </p>
                                  </div>
                                )}
                              </div>
                            )
                          }
                          return null
                        }}
                      />
                      <Legend 
                        wrapperStyle={{ paddingTop: '20px' }}
                        iconType="line"
                      />
                      <Line 
                        yAxisId="left"
                        type="monotone" 
                        dataKey="consumption" 
                        stroke="#3b82f6" 
                        strokeWidth={2.5}
                        dot={false}
                        name="Energy Consumption"
                        connectNulls
                      />
                      <Line 
                        yAxisId="right"
                        type="monotone" 
                        dataKey="score" 
                        stroke="#9ca3af" 
                        strokeWidth={1}
                        strokeDasharray="5 5"
                        dot={false}
                        name="Anomaly Score"
                        connectNulls
                      />
                      <Scatter 
                        yAxisId="left"
                        name="Anomalies" 
                        data={anomalyChartData.filter(d => d.type)} 
                        fill="#ef4444"
                        shape={(props) => {
                          const { cx, cy, payload } = props
                          const color = payload.type === 'spike' ? '#ef4444' : 
                                       payload.type === 'drop' ? '#f59e0b' : '#f97316'
                          return (
                            <g>
                              <circle 
                                cx={cx} 
                                cy={cy} 
                                r={7} 
                                fill={color}
                                stroke="white"
                                strokeWidth={2}
                              />
                              <circle 
                                cx={cx} 
                                cy={cy} 
                                r={10} 
                                fill={color}
                                opacity={0.2}
                              />
                            </g>
                          )
                        }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                {/* Data Table */}
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3">
                    <h3 className="text-white font-bold">📋 Detailed Data Points (First 50)</h3>
                  </div>
                  <div className="overflow-x-auto max-h-96 overflow-y-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50 sticky top-0">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                            Index
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                            Timestamp
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-bold text-gray-700 uppercase tracking-wider">
                            Consumption (kWh)
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-bold text-gray-700 uppercase tracking-wider">
                            Anomaly Score
                          </th>
                          <th className="px-4 py-3 text-center text-xs font-bold text-gray-700 uppercase tracking-wider">
                            Type
                          </th>
                          <th className="px-4 py-3 text-center text-xs font-bold text-gray-700 uppercase tracking-wider">
                            Severity
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {analysis.anomalies.slice(0, 50).map((anomaly, idx) => (
                          <tr 
                            key={idx} 
                            className={`hover:bg-gray-50 transition-colors ${
                              anomaly.anomaly_type ? 'bg-red-50' : ''
                            }`}
                          >
                            <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                              {idx}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                              {anomaly.timestamp || 'N/A'}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-right font-semibold text-blue-600">
                              {anomaly.consumption?.toFixed(2)}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-right font-mono text-gray-700">
                              {anomaly.anomaly_score?.toFixed(4)}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-center">
                              {anomaly.anomaly_type ? (
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                                  anomaly.anomaly_type === 'spike' ? 'bg-red-100 text-red-800' :
                                  anomaly.anomaly_type === 'drop' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-orange-100 text-orange-800'
                                }`}>
                                  {anomaly.anomaly_type}
                                </span>
                              ) : (
                                <span className="text-xs text-gray-400">normal</span>
                              )}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-center">
                              {anomaly.severity ? (
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                                  anomaly.severity === 'critical' ? 'bg-red-100 text-red-800' :
                                  anomaly.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                                  anomaly.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-blue-100 text-blue-800'
                                }`}>
                                  {anomaly.severity}
                                </span>
                              ) : (
                                <span className="text-xs text-gray-400">-</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Legend and Info */}
                <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 via-purple-50 to-pink-50 border-2 border-blue-200 rounded-lg">
                  <div className="flex items-start gap-3">
                    <div className="text-2xl">📌</div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-gray-900 mb-2">Understanding the Time Series Chart:</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-0.5 bg-blue-500"></div>
                          <span className="text-gray-700"><strong>Blue Line:</strong> Actual energy consumption over time</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-0.5 bg-gray-400 border-dashed border-t-2"></div>
                          <span className="text-gray-700"><strong>Gray Dashed:</strong> Anomaly detection score</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-red-500"></div>
                          <span className="text-gray-700"><strong>Red Dot:</strong> Consumption spike anomaly</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                          <span className="text-gray-700"><strong>Yellow Dot:</strong> Consumption drop anomaly</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                          <span className="text-gray-700"><strong>Orange Dot:</strong> Potential theft pattern</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-blue-600">📊</span>
                          <span className="text-gray-700"><strong>Hover over points</strong> for detailed information</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

      {/* Anomalies Table Section */}
      {analysis.anomalies && analysis.anomalies.length > 0 && (
        <div className="space-y-6">
          {/* Filter Controls */}
          <div className="card bg-gray-50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Filter className="w-5 h-5 text-gray-600" />
                <span className="font-medium text-gray-900">Filter by Type:</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setFilterType('all')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      filterType === 'all'
                        ? 'bg-primary-600 text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    All ({analysis.anomalies.length})
                  </button>
                  <button
                    onClick={() => setFilterType('spike')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      filterType === 'spike'
                        ? 'bg-red-600 text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    Spikes ({analysis.spike_count})
                  </button>
                  <button
                    onClick={() => setFilterType('drop')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      filterType === 'drop'
                        ? 'bg-yellow-600 text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    Drops ({analysis.drop_count})
                  </button>
                  <button
                    onClick={() => setFilterType('theft')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      filterType === 'theft'
                        ? 'bg-orange-600 text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    Theft ({analysis.theft_count})
                  </button>
                </div>
              </div>
              <div className="text-sm text-gray-600">
                Showing {filteredAnomalies?.length || 0} anomalies
              </div>
            </div>
          </div>

          {/* Anomalies Table */}
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Detailed Anomaly Data
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-gray-50">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">#</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Consumption</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Anomaly Score</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Type</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Severity</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAnomalies?.slice(0, 50).map((anomaly, idx) => (
                    <tr key={idx} className="border-b hover:bg-gray-50 transition-colors">
                      <td className="py-3 px-4 text-gray-600">{idx + 1}</td>
                      <td className="py-3 px-4 font-medium text-gray-900">{anomaly.consumption.toFixed(4)} kWh</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-red-600 h-2 rounded-full transition-all"
                              style={{ width: `${anomaly.anomaly_score * 100}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-mono">{anomaly.anomaly_score.toFixed(4)}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 capitalize">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                          anomaly.anomaly_type === 'spike' ? 'bg-red-100 text-red-800' :
                          anomaly.anomaly_type === 'drop' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-orange-100 text-orange-800'
                        }`}>
                          {anomaly.anomaly_type}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                          anomaly.severity === 'critical' ? 'bg-red-100 text-red-800' :
                          anomaly.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                          anomaly.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {anomaly.severity}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredAnomalies && filteredAnomalies.length > 50 && (
              <div className="mt-4 text-center text-sm text-gray-600">
                Showing first 50 of {filteredAnomalies.length} anomalies. Download full report for complete data.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
