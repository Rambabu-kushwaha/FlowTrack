import { useState, useEffect } from 'react'
import api from '../services/api'
import { Settings, TrendingUp, Activity, AlertTriangle, Info, Save, RotateCcw } from 'lucide-react'
import {
  LineChart, Line, BarChart, Bar, ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  ReferenceLine, Area, AreaChart
} from 'recharts'

export default function AnomalyConfig() {
  // Threshold settings
  const [anomalyThreshold, setAnomalyThreshold] = useState(0.6)
  const [spikeThreshold, setSpikeThreshold] = useState(2.5)
  const [dropThreshold, setDropThreshold] = useState(0.3)
  const [ifWeight, setIfWeight] = useState(0.4)
  const [lstmWeight, setLstmWeight] = useState(0.6)

  // Sample data for visualization
  const [sampleData, setSampleData] = useState([])
  const [detectedAnomalies, setDetectedAnomalies] = useState(0)
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)

  // Default values
  const defaults = {
    anomalyThreshold: 0.6,
    spikeThreshold: 2.5,
    dropThreshold: 0.3,
    ifWeight: 0.4,
    lstmWeight: 0.6
  }

  useEffect(() => {
    generateSampleData()
  }, [anomalyThreshold, spikeThreshold, dropThreshold, ifWeight, lstmWeight])

  const generateSampleData = () => {
    // Generate sample consumption data with some anomalies
    const data = []
    const baseConsumption = 150
    
    for (let i = 0; i < 100; i++) {
      let consumption = baseConsumption + Math.sin(i / 10) * 30 + Math.random() * 20
      
      // Add some spikes
      if (i === 25 || i === 50 || i === 75) {
        consumption = baseConsumption * 2.8 // Spike
      }
      
      // Add some drops
      if (i === 35 || i === 65) {
        consumption = baseConsumption * 0.2 // Drop
      }
      
      // Calculate rolling mean and std
      const window = data.slice(Math.max(0, i - 24), i)
      const rollingMean = window.length > 0
        ? window.reduce((sum, d) => sum + d.consumption, 0) / window.length
        : baseConsumption
      
      const rollingStd = window.length > 1
        ? Math.sqrt(window.reduce((sum, d) => sum + Math.pow(d.consumption - rollingMean, 2), 0) / window.length)
        : 20

      // Calculate anomaly score (simplified)
      const zScore = Math.abs(consumption - rollingMean) / (rollingStd || 1)
      let ifScore = Math.min(zScore / 5, 1) // Normalize to 0-1
      let lstmScore = Math.random() * 0.3 + (zScore > 2 ? 0.4 : 0.1)
      
      // Ensemble score
      const anomalyScore = ifWeight * ifScore + lstmWeight * lstmScore
      
      // Classify anomaly type
      let anomalyType = null
      let isAnomaly = anomalyScore >= anomalyThreshold
      
      if (isAnomaly) {
        if (consumption > rollingMean + spikeThreshold * rollingStd) {
          anomalyType = 'spike'
        } else if (consumption < rollingMean * dropThreshold) {
          anomalyType = 'drop'
        } else {
          anomalyType = 'unusual'
        }
      }

      data.push({
        index: i,
        consumption: parseFloat(consumption.toFixed(2)),
        rollingMean: parseFloat(rollingMean.toFixed(2)),
        anomalyScore: parseFloat(anomalyScore.toFixed(3)),
        isAnomaly,
        anomalyType,
        color: isAnomaly ? '#ef4444' : '#3b82f6'
      })
    }

    setSampleData(data)
    setDetectedAnomalies(data.filter(d => d.isAnomaly).length)
  }

  const handleSave = async () => {
    setLoading(true)
    try {
      // In a real implementation, this would save to backend
      await new Promise(resolve => setTimeout(resolve, 1000))
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (error) {
      console.error('Failed to save settings:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setAnomalyThreshold(defaults.anomalyThreshold)
    setSpikeThreshold(defaults.spikeThreshold)
    setDropThreshold(defaults.dropThreshold)
    setIfWeight(defaults.ifWeight)
    setLstmWeight(defaults.lstmWeight)
  }

  // Prepare data for different visualizations
  const anomalyData = sampleData.filter(d => d.isAnomaly)
  const typeDistribution = [
    { name: 'Spikes', value: anomalyData.filter(d => d.anomalyType === 'spike').length, color: '#ef4444' },
    { name: 'Drops', value: anomalyData.filter(d => d.anomalyType === 'drop').length, color: '#f59e0b' },
    { name: 'Unusual', value: anomalyData.filter(d => d.anomalyType === 'unusual').length, color: '#8b5cf6' }
  ].filter(d => d.value > 0)

  // Score distribution histogram
  const scoreRanges = [
    { range: '0.0-0.2', min: 0, max: 0.2, count: 0, color: '#10b981' },
    { range: '0.2-0.4', min: 0.2, max: 0.4, count: 0, color: '#3b82f6' },
    { range: '0.4-0.6', min: 0.4, max: 0.6, count: 0, color: '#f59e0b' },
    { range: '0.6-0.8', min: 0.6, max: 0.8, count: 0, color: '#ef4444' },
    { range: '0.8-1.0', min: 0.8, max: 1.0, count: 0, color: '#dc2626' }
  ]

  sampleData.forEach(d => {
    const range = scoreRanges.find(r => d.anomalyScore >= r.min && d.anomalyScore < r.max)
    if (range) range.count++
  })

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white p-3 border border-gray-300 rounded-lg shadow-lg">
          <p className="font-semibold text-gray-900">Index: {data.index}</p>
          <p className="text-sm text-gray-700">Consumption: {data.consumption} kWh</p>
          <p className="text-sm text-gray-700">Score: {data.anomalyScore}</p>
          {data.isAnomaly && (
            <p className="text-sm font-semibold text-red-600">
              ⚠️ Anomaly: {data.anomalyType}
            </p>
          )}
        </div>
      )
    }
    return null
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-700 to-purple-700 text-white rounded-lg p-8 shadow-xl">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-4 bg-white/20 rounded-lg backdrop-blur">
            <Settings className="w-10 h-10" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Anomaly Detection Configuration</h1>
            <p className="text-indigo-100 mt-1">Adjust thresholds and see real-time impact on detection</p>
          </div>
        </div>
        <div className="flex items-center gap-8 mt-6">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            <span className="text-sm">Sample Data: 100 records</span>
          </div>
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            <span className="text-sm font-bold">Detected: {detectedAnomalies} anomalies</span>
          </div>
        </div>
      </div>

      {/* Info Banner */}
      <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-blue-600 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm text-blue-900">
              <strong>Interactive Configuration:</strong> Adjust the sliders below to see how different threshold values
              affect anomaly detection. The graphs update in real-time to show you the impact.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT: Configuration Controls */}
        <div className="lg:col-span-1 space-y-6">
          {/* Anomaly Threshold */}
          <div className="card">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              Anomaly Threshold
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-red-600">{anomalyThreshold.toFixed(2)}</span>
                <span className="text-sm text-gray-600">Base detection level</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="0.9"
                step="0.05"
                value={anomalyThreshold}
                onChange={(e) => setAnomalyThreshold(parseFloat(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-red-600"
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>0.1 (Sensitive)</span>
                <span>0.9 (Strict)</span>
              </div>
              <p className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
                Lower = More anomalies detected (may include false positives)<br/>
                Higher = Fewer, more confident anomalies
              </p>
            </div>
          </div>

          {/* Spike Threshold */}
          <div className="card">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
              Spike Threshold
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-orange-600">{spikeThreshold.toFixed(1)}×</span>
                <span className="text-sm text-gray-600">Std deviations</span>
              </div>
              <input
                type="range"
                min="1.5"
                max="4.0"
                step="0.1"
                value={spikeThreshold}
                onChange={(e) => setSpikeThreshold(parseFloat(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-orange-600"
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>1.5× (Sensitive)</span>
                <span>4.0× (Strict)</span>
              </div>
              <p className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
                Consumption spikes above rolling_mean + (threshold × rolling_std)
              </p>
            </div>
          </div>

          {/* Drop Threshold */}
          <div className="card">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              Drop Threshold
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-yellow-600">{dropThreshold.toFixed(2)}</span>
                <span className="text-sm text-gray-600">Multiplier</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="0.6"
                step="0.05"
                value={dropThreshold}
                onChange={(e) => setDropThreshold(parseFloat(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-yellow-600"
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>0.1 (Strict)</span>
                <span>0.6 (Lenient)</span>
              </div>
              <p className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
                Consumption drops below rolling_mean × threshold
              </p>
            </div>
          </div>

          {/* Model Weights */}
          <div className="card">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
              Model Ensemble Weights
            </h3>
            
            <div className="space-y-6">
              {/* Isolation Forest Weight */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-gray-700">Isolation Forest</span>
                  <span className="text-lg font-bold text-purple-600">{(ifWeight * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={ifWeight}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value)
                    setIfWeight(val)
                    setLstmWeight(parseFloat((1 - val).toFixed(2)))
                  }}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
                />
              </div>

              {/* LSTM Weight */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-gray-700">LSTM Autoencoder</span>
                  <span className="text-lg font-bold text-purple-600">{(lstmWeight * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={lstmWeight}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value)
                    setLstmWeight(val)
                    setIfWeight(parseFloat((1 - val).toFixed(2)))
                  }}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
                />
              </div>

              <p className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
                Total weight must equal 100%. Adjust the balance between the two detection models.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleSave}
              disabled={loading}
              className="flex-1 btn-primary flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Saving...
                </>
              ) : saved ? (
                <>
                  <Save className="w-5 h-5" />
                  Saved!
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Save Settings
                </>
              )}
            </button>
            <button
              onClick={handleReset}
              className="btn-secondary flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-5 h-5" />
              Reset
            </button>
          </div>
        </div>

        {/* RIGHT: Visualizations */}
        <div className="lg:col-span-2 space-y-6">
          {/* Consumption with Anomalies */}
          <div className="card">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Consumption Pattern with Detected Anomalies
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={sampleData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="index"
                  label={{ value: 'Time Index', position: 'insideBottom', offset: -5 }}
                />
                <YAxis
                  label={{ value: 'Consumption (kWh)', angle: -90, position: 'insideLeft' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="consumption"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={false}
                  name="Consumption"
                />
                <Line
                  type="monotone"
                  dataKey="rollingMean"
                  stroke="#10b981"
                  strokeWidth={1}
                  strokeDasharray="5 5"
                  dot={false}
                  name="Rolling Mean"
                />
                {sampleData.filter(d => d.isAnomaly).map((point, idx) => (
                  <ReferenceLine
                    key={idx}
                    x={point.index}
                    stroke="#ef4444"
                    strokeWidth={2}
                    label=""
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
            <div className="mt-4 flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span>Consumption</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span>Rolling Mean</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-1 bg-red-500"></div>
                <span>Anomaly Detected</span>
              </div>
            </div>
          </div>

          {/* Anomaly Score Distribution */}
          <div className="card">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Anomaly Score Distribution
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={sampleData}>
                <defs>
                  <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="index" />
                <YAxis domain={[0, 1]} />
                <Tooltip />
                <ReferenceLine
                  y={anomalyThreshold}
                  stroke="#dc2626"
                  strokeWidth={2}
                  strokeDasharray="3 3"
                  label={{ value: `Threshold: ${anomalyThreshold}`, position: 'right', fill: '#dc2626', fontWeight: 'bold' }}
                />
                <Area
                  type="monotone"
                  dataKey="anomalyScore"
                  stroke="#ef4444"
                  fillOpacity={1}
                  fill="url(#scoreGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
            <p className="text-sm text-gray-600 mt-3">
              Scores above the red threshold line ({anomalyThreshold}) are classified as anomalies.
              <strong className="text-red-600"> {detectedAnomalies} anomalies detected</strong> in this sample.
            </p>
          </div>

          {/* Score Range Histogram */}
          <div className="card">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Score Range Distribution
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={scoreRanges}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="range" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" name="Number of Records" radius={[8, 8, 0, 0]}>
                  {scoreRanges.map((entry, index) => (
                    <Bar key={`bar-${index}`} dataKey="count" fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-3 grid grid-cols-5 gap-2 text-xs">
              {scoreRanges.map((range, idx) => (
                <div key={idx} className="text-center">
                  <div className="w-full h-2 rounded" style={{ backgroundColor: range.color }}></div>
                  <p className="mt-1 font-semibold">{range.count} records</p>
                </div>
              ))}
            </div>
          </div>

          {/* Scatter Plot: Consumption vs Score */}
          <div className="card">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Consumption vs Anomaly Score
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="consumption"
                  name="Consumption"
                  label={{ value: 'Consumption (kWh)', position: 'insideBottom', offset: -5 }}
                />
                <YAxis
                  dataKey="anomalyScore"
                  name="Score"
                  domain={[0, 1]}
                  label={{ value: 'Anomaly Score', angle: -90, position: 'insideLeft' }}
                />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                <Legend />
                <ReferenceLine
                  y={anomalyThreshold}
                  stroke="#dc2626"
                  strokeWidth={2}
                  strokeDasharray="3 3"
                />
                <Scatter
                  name="Normal"
                  data={sampleData.filter(d => !d.isAnomaly)}
                  fill="#3b82f6"
                />
                <Scatter
                  name="Anomaly"
                  data={sampleData.filter(d => d.isAnomaly)}
                  fill="#ef4444"
                />
              </ScatterChart>
            </ResponsiveContainer>
            <p className="text-sm text-gray-600 mt-3">
              Points above the red line are classified as anomalies. Notice how extreme consumption values
              typically have higher anomaly scores.
            </p>
          </div>

          {/* Statistics Summary */}
          <div className="grid grid-cols-3 gap-4">
            <div className="card bg-green-50 border-green-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-700 font-semibold">Normal Records</p>
                  <p className="text-3xl font-bold text-green-600">{100 - detectedAnomalies}</p>
                </div>
                <div className="p-3 bg-green-200 rounded-lg">
                  <TrendingUp className="w-8 h-8 text-green-700" />
                </div>
              </div>
              <p className="text-xs text-green-700 mt-2">{((100 - detectedAnomalies) / 100 * 100).toFixed(1)}% of data</p>
            </div>

            <div className="card bg-red-50 border-red-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-red-700 font-semibold">Anomalies</p>
                  <p className="text-3xl font-bold text-red-600">{detectedAnomalies}</p>
                </div>
                <div className="p-3 bg-red-200 rounded-lg">
                  <AlertTriangle className="w-8 h-8 text-red-700" />
                </div>
              </div>
              <p className="text-xs text-red-700 mt-2">{(detectedAnomalies / 100 * 100).toFixed(1)}% of data</p>
            </div>

            <div className="card bg-purple-50 border-purple-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-700 font-semibold">Avg Score</p>
                  <p className="text-3xl font-bold text-purple-600">
                    {(sampleData.reduce((sum, d) => sum + d.anomalyScore, 0) / sampleData.length).toFixed(3)}
                  </p>
                </div>
                <div className="p-3 bg-purple-200 rounded-lg">
                  <Activity className="w-8 h-8 text-purple-700" />
                </div>
              </div>
              <p className="text-xs text-purple-700 mt-2">All records average</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
