import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import toast from 'react-hot-toast'
import { Upload as UploadIcon, FileText, X, CheckCircle, Activity, MapPin } from 'lucide-react'

export default function Upload() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [formData, setFormData] = useState({
    system_id: '',
    meter_name: '',
    meter_address: '',
    category: 'household',
    zip_code: ''
  })
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0]
      if (droppedFile.name.endsWith('.csv')) {
        setFile(droppedFile)
      } else {
        toast.error('Please upload a CSV file')
      }
    }
  }

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!file) {
      toast.error('Please select a file')
      return
    }

    if (!formData.system_id) {
      toast.error('Please enter System ID')
      return
    }

    if (!formData.zip_code) {
      toast.error('Please enter ZIP Code')
      return
    }

    setUploading(true)

    try {
      const uploadFormData = new FormData()
      uploadFormData.append('file', file)
      uploadFormData.append('system_id', formData.system_id)
      uploadFormData.append('category', formData.category)
      uploadFormData.append('zip_code', formData.zip_code)
      if (formData.meter_name) uploadFormData.append('meter_name', formData.meter_name)
      if (formData.meter_address) uploadFormData.append('meter_address', formData.meter_address)

      const response = await api.post('/upload/', uploadFormData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          setUploadProgress(percentCompleted)
        }
      })

      toast.success('File uploaded successfully!')
      
      // Navigate to analysis page to run analysis on this upload
      navigate('/analysis', { state: { uploadId: response.data.id } })
    } catch (error) {
      console.error('Upload error:', error)
      console.error('Error response:', error.response?.data)
      const message = error.response?.data?.detail || error.message || 'Upload failed'
      toast.error(message)
    } finally {
      setUploading(false)
      setUploadProgress(0)
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-green-600 to-teal-600 rounded-xl shadow-lg p-8 text-white">
        <div className="flex items-center space-x-4">
          <div className="p-4 bg-white/20 rounded-xl backdrop-blur">
            <UploadIcon className="w-10 h-10" />
          </div>
          <div>
            <h1 className="text-4xl font-bold">Data Upload Center</h1>
            <p className="text-green-100 mt-2 text-lg">Upload electricity consumption data for AI-powered anomaly detection</p>
          </div>
        </div>
      </div>

      {/* Instructions Card */}
      <div className="card bg-blue-50 border-2 border-blue-200">
        <div className="flex items-start space-x-4">
          <div className="p-3 bg-blue-600 rounded-lg">
            <FileText className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-blue-900 text-lg mb-2">📋 Data Upload Guidelines</h3>
            <ul className="space-y-2 text-sm text-blue-800">
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span><strong>File Format:</strong> CSV files only (.csv extension required)</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span><strong>File Size:</strong> No limit - system can handle datasets of any size (MB to GB)</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span><strong>Required Columns:</strong> Must include timestamp and consumption/usage columns</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span><strong>System ID:</strong> Unique identifier for the meter or monitoring point</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span><strong>Category:</strong> Select appropriate consumer category for better analysis</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span><strong>Large Files:</strong> Files over 100MB are automatically processed in optimized chunks</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span><strong>Data Quality:</strong> Missing values are handled automatically during preprocessing</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* File Upload Area */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Energy Data File (CSV)
            </label>
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`border-3 border-dashed rounded-xl p-12 text-center transition-all duration-300 ${
                dragActive 
                  ? 'border-green-500 bg-green-50 scale-105' 
                  : 'border-gray-300 hover:border-green-400 hover:bg-gray-50'
              }`}
            >
              {file ? (
                <div className="flex items-center justify-center space-x-6">
                  <div className="p-4 bg-green-100 rounded-xl">
                    <FileText className="w-12 h-12 text-green-600" />
                  </div>
                  <div className="text-left flex-1">
                    <p className="font-bold text-gray-900 text-lg">{file.name}</p>
                    <p className="text-sm text-gray-600 mt-1">
                      Size: {(file.size / 1024).toFixed(2)} KB | Type: CSV
                    </p>
                    <div className="mt-2 flex items-center space-x-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <span className="text-xs text-green-600 font-semibold">Ready to upload</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFile(null)}
                    className="p-3 hover:bg-red-50 rounded-xl transition group"
                  >
                    <X className="w-6 h-6 text-gray-500 group-hover:text-red-600" />
                  </button>
                </div>
              ) : (
                <div>
                  <div className="w-24 h-24 bg-gradient-to-br from-green-100 to-teal-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <UploadIcon className="w-12 h-12 text-green-600" />
                  </div>
                  <p className="text-gray-900 font-bold text-xl mb-2">
                    Drop your CSV file here
                  </p>
                  <p className="text-sm text-gray-600 mb-6">or click below to browse</p>
                  <label className="btn-primary cursor-pointer inline-flex items-center px-8 py-3 text-lg font-semibold">
                    <FileText className="w-5 h-5 mr-2" />
                    Select CSV File
                    <input
                      type="file"
                      accept=".csv"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                  </label>
                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <p className="text-xs text-gray-500">
                      Supported: .csv files only | No size limit - can handle any dataset size | Secure upload with encryption
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* System Information Section */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">📍 System Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  System ID (Meter ID) <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  value={formData.system_id}
                  onChange={(e) => setFormData({ ...formData, system_id: e.target.value })}
                  className="input-field"
                  placeholder="e.g., METER-12345"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">Unique identifier for tracking</p>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Consumer Category <span className="text-red-600">*</span>
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="input-field"
                  required
                >
                  <option value="household">🏠 Household - Residential consumers</option>
                  <option value="commercial">🏢 Commercial - Shops, offices, businesses</option>
                  <option value="industrial">🏭 Industrial - Factories, manufacturing units</option>
                  <option value="mills">⚙️ Mills - Flour mills, processing units</option>
                  <option value="agriculture">🌾 Agriculture - Farms, irrigation</option>
                  <option value="government">🏛️ Government - Public sector offices</option>
                  <option value="streetlight">💡 Street Light - Public lighting</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">Select consumer type for accurate analysis</p>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Meter Owner Name (Optional)
                </label>
                <input
                  type="text"
                  value={formData.meter_name}
                  onChange={(e) => setFormData({ ...formData, meter_name: e.target.value })}
                  className="input-field"
                  placeholder="e.g., John Smith, ABC Industries"
                />
                <p className="text-xs text-gray-500 mt-1">Name of the consumer whose data is being analyzed</p>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  ZIP Code <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.zip_code}
                  onChange={(e) => setFormData({ ...formData, zip_code: e.target.value })}
                  className="input-field"
                  placeholder="e.g., 110001"
                />
                <p className="text-xs text-gray-500 mt-1">Enter the ZIP/Postal code for this location</p>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Exact Location (Optional)
                </label>
                <input
                  type="text"
                  value={formData.meter_address}
                  onChange={(e) => setFormData({ ...formData, meter_address: e.target.value })}
                  className="input-field"
                  placeholder="e.g., House No. 123, Street Name, Locality"
                />
                <p className="text-xs text-gray-500 mt-1">Specific address within your assigned area</p>
              </div>
            </div>

            {/* Assigned Location Info */}
            {user && (
              <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-semibold text-blue-900 mb-1">Your Assigned Area</h4>
                    <p className="text-sm text-blue-800">
                      <strong>State:</strong> {user.state || 'Not assigned'} | 
                      <strong className="ml-2">Country:</strong> {user.country || 'Not assigned'}
                    </p>
                    <p className="text-xs text-blue-600 mt-1">
                      All uploads are automatically linked to your assigned state. You can specify the exact location above.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <div className="flex items-center justify-between pt-6 border-t-2 border-gray-200">
            <div className="text-sm text-gray-600">
              <span className="text-red-600 font-bold">*</span> Required fields
            </div>
            <div className="flex flex-col items-end space-y-3">
              {uploading && uploadProgress > 0 && (
                <div className="w-full max-w-xs">
                  <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
                    <span>Uploading...</span>
                    <span className="font-bold">{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                </div>
              )}
              <button
                type="submit"
                disabled={uploading || !file}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed px-8 py-3 text-lg font-semibold inline-flex items-center"
              >
                {uploading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                    {uploadProgress > 0 && uploadProgress < 100 ? `Uploading ${uploadProgress}%` : 'Processing...'}
                  </>
                ) : (
                  <>
                    <UploadIcon className="w-5 h-5 mr-2" />
                    Upload & Analyze
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Additional Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card bg-gradient-to-br from-green-50 to-teal-50 border-2 border-green-200">
          <h3 className="font-bold text-green-900 text-lg mb-3 flex items-center">
            <CheckCircle className="w-5 h-5 mr-2" />
            Data Security
          </h3>
          <ul className="text-sm text-green-800 space-y-2">
            <li className="flex items-start">
              <span className="mr-2">🔒</span>
              <span>256-bit SSL encryption during transfer</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">🔐</span>
              <span>Secure storage with access controls</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">🛡️</span>
              <span>Compliant with data protection regulations</span>
            </li>
          </ul>
        </div>

        <div className="card bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200">
          <h3 className="font-bold text-blue-900 text-lg mb-3 flex items-center">
            <Activity className="w-5 h-5 mr-2" />
            What Happens Next?
          </h3>
          <ol className="text-sm text-blue-800 space-y-2">
            <li className="flex items-start">
              <span className="mr-2 font-bold">1.</span>
              <span>File validation and preprocessing</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2 font-bold">2.</span>
              <span>AI-powered anomaly detection analysis</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2 font-bold">3.</span>
              <span>Detailed report generation with insights</span>
            </li>
          </ol>
        </div>
      </div>
    </div>
  )
}
