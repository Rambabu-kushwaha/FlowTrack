import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import api from '../services/api'
import toast from 'react-hot-toast'
import { FileText, Download, Trash2 } from 'lucide-react'

export default function Reports() {
  const location = useLocation()
  const [analyses, setAnalyses] = useState([])
  const [selectedAnalysis, setSelectedAnalysis] = useState(location.state?.analysisId || '')
  const [reportType, setReportType] = useState('pdf')
  const [reports, setReports] = useState([])
  const [generating, setGenerating] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const analysesRes = await api.get('/analysis/my-analyses')
      const completedAnalyses = analysesRes.data.filter(a => a.status === 'completed')
      setAnalyses(completedAnalyses)
      
      if (selectedAnalysis) {
        fetchReports(selectedAnalysis)
      }
    } catch (error) {
      console.error('Failed to fetch data:', error)
    }
  }

  const fetchReports = async (analysisId) => {
    try {
      const response = await api.get(`/reports/analysis/${analysisId}`)
      setReports(response.data)
    } catch (error) {
      console.error('Failed to fetch reports:', error)
    }
  }

  const handleGenerateReport = async () => {
    if (!selectedAnalysis) {
      toast.error('Please select an analysis')
      return
    }

    setGenerating(true)

    try {
      await api.post('/reports/', {
        analysis_id: parseInt(selectedAnalysis),
        report_type: reportType
      })

      toast.success('Report generated successfully!')
      fetchReports(selectedAnalysis)
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to generate report')
    } finally {
      setGenerating(false)
    }
  }

  const handleDownloadReport = async (reportId, filename) => {
    try {
      const response = await api.get(`/reports/download/${reportId}`, {
        responseType: 'blob'
      })

      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', filename)
      document.body.appendChild(link)
      link.click()
      link.remove()
      
      toast.success('Report downloaded!')
    } catch (error) {
      toast.error('Failed to download report')
    }
  }

  const handleDeleteReport = async (reportId) => {
    if (!confirm('Are you sure you want to delete this report?')) return

    try {
      await api.delete(`/reports/${reportId}`)
      toast.success('Report deleted')
      fetchReports(selectedAnalysis)
    } catch (error) {
      toast.error('Failed to delete report')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Reports</h1>
        <p className="text-gray-600 mt-1">Generate and download analysis reports</p>
      </div>

      {/* Generate Report */}
      <div className="card">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Generate New Report</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Analysis
            </label>
            <select
              value={selectedAnalysis}
              onChange={(e) => {
                setSelectedAnalysis(e.target.value)
                if (e.target.value) {
                  fetchReports(e.target.value)
                }
              }}
              className="input-field"
            >
              <option value="">Choose an analysis...</option>
              {analyses.map((analysis) => (
                <option key={analysis.id} value={analysis.id}>
                  {analysis.system_id} - {new Date(analysis.started_at).toLocaleDateString()} 
                  ({analysis.anomalies_detected} anomalies)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Report Type
            </label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="input-field"
            >
              <option value="pdf">PDF Report</option>
              <option value="csv">CSV (Anomalies Only)</option>
              <option value="json">JSON (Complete Data)</option>
            </select>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={handleGenerateReport}
            disabled={generating || !selectedAnalysis}
            className="btn-primary disabled:opacity-50 flex items-center"
          >
            <FileText className="w-5 h-5 mr-2" />
            {generating ? 'Generating...' : 'Generate Report'}
          </button>
        </div>
      </div>

      {/* Reports List */}
      {selectedAnalysis && (
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Generated Reports</h2>

          {reports.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">File Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Type</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Size</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Generated</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((report) => (
                    <tr key={report.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium">{report.filename}</td>
                      <td className="py-3 px-4">
                        <span className="badge badge-info uppercase">{report.report_type}</span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {(report.file_size / 1024).toFixed(2)} KB
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {new Date(report.generated_at).toLocaleString()}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleDownloadReport(report.id, report.filename)}
                            className="text-primary-600 hover:text-primary-700 p-2 rounded hover:bg-primary-50"
                            title="Download"
                          >
                            <Download className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDeleteReport(report.id)}
                            className="text-red-600 hover:text-red-700 p-2 rounded hover:bg-red-50"
                            title="Delete"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No reports generated yet</p>
              <p className="text-sm text-gray-500 mt-1">
                Generate a report for this analysis using the form above
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
