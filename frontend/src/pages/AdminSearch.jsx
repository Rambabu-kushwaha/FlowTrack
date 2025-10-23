import { useState } from 'react'
import api from '../services/api'
import toast from 'react-hot-toast'
import { Search, FileText, BarChart3, User, Activity, MapPin, Mail, Phone, Hash } from 'lucide-react'

export default function AdminSearch() {
  const [searchType, setSearchType] = useState('meter') // meter, member
  const [searchQuery, setSearchQuery] = useState('')
  const [results, setResults] = useState(null)
  const [searching, setSearching] = useState(false)

  const handleSearch = async (e) => {
    e.preventDefault()
    
    if (!searchQuery) {
      toast.error(`Please enter a ${searchType === 'meter' ? 'Meter ID' : 'Member ID'}`)
      return
    }

    setSearching(true)

    try {
      if (searchType === 'meter') {
        // Search for meter/customer data
        const response = await api.post('/admin/search', { system_id: searchQuery })
        setResults({ type: 'meter', data: response.data })
        
        if (response.data.total_uploads === 0 && response.data.customers.length === 0) {
          toast.info('No data found for this Meter ID')
        }
      } else {
        // Search for member by member_id
        const response = await api.get('/admin/search-members', { 
          params: { query: searchQuery } 
        })
        setResults({ type: 'member', data: response.data })
        
        if (response.data.length === 0) {
          toast.info('No member found with this ID')
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Search failed')
      setResults(null)
    } finally {
      setSearching(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Admin Search</h1>
        <p className="text-gray-600 mt-1">Search for meter data (customers) or members by their IDs</p>
      </div>

      {/* Search Form */}
      <div className="card">
        <form onSubmit={handleSearch}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search Type
              </label>
              <select
                value={searchType}
                onChange={(e) => {
                  setSearchType(e.target.value)
                  setSearchQuery('')
                  setResults(null)
                }}
                className="input-field"
              >
                <option value="meter">Meter ID (Customer Data)</option>
                <option value="member">Member ID</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {searchType === 'meter' ? 'Meter ID' : 'Member ID'}
              </label>
              <div className="flex gap-4">
                <div className="flex-1">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="input-field"
                    placeholder={searchType === 'meter' ? 
                      'Enter Meter ID (e.g., MTR-001)' : 
                      'Enter Member ID (e.g., FM-2025-0001)'}
                  />
                </div>
                <button
                  type="submit"
                  disabled={searching}
                  className="btn-primary flex items-center disabled:opacity-50"
                >
                  <Search className="w-5 h-5 mr-2" />
                  {searching ? 'Searching...' : 'Search'}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* Results */}
      {results && results.type === 'meter' && (
        <>
          {/* Summary Cards for Meter Search */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="card">
              <p className="text-sm text-gray-600 font-medium">Meter ID</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">{results.data.system_id}</p>
            </div>
            <div className="card">
              <p className="text-sm text-gray-600 font-medium">Total Uploads</p>
              <p className="text-2xl font-bold text-blue-600 mt-2">{results.data.total_uploads}</p>
            </div>
            <div className="card">
              <p className="text-sm text-gray-600 font-medium">Total Analyses</p>
              <p className="text-2xl font-bold text-green-600 mt-2">{results.data.total_analyses}</p>
            </div>
            <div className="card">
              <p className="text-sm text-gray-600 font-medium">Total Anomalies</p>
              <p className="text-2xl font-bold text-red-600 mt-2">{results.data.total_anomalies}</p>
            </div>
          </div>

          {/* Customer Info */}
          {results.data.customers && results.data.customers.length > 0 && (
            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                <User className="w-6 h-6 mr-2" />
                Customer Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {results.data.customers.map((customer) => (
                  <div key={customer.id} className="border border-gray-200 rounded-lg p-4">
                    <h3 className="font-semibold text-gray-900 mb-2">{customer.name}</h3>
                    <div className="space-y-2 text-sm">
                      <p className="flex items-center text-gray-600">
                        <Hash className="w-4 h-4 mr-2" />
                        {customer.customer_number}
                      </p>
                      {customer.email && (
                        <p className="flex items-center text-gray-600">
                          <Mail className="w-4 h-4 mr-2" />
                          {customer.email}
                        </p>
                      )}
                      {customer.phone && (
                        <p className="flex items-center text-gray-600">
                          <Phone className="w-4 h-4 mr-2" />
                          {customer.phone}
                        </p>
                      )}
                      <p className="flex items-center text-gray-600">
                        <MapPin className="w-4 h-4 mr-2" />
                        {customer.state}, {customer.country} - {customer.zip_code}
                      </p>
                      <p className="text-xs text-gray-500 mt-2">
                        Category: <span className="font-semibold capitalize">{customer.category}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Uploads */}
          {results.data.uploads && results.data.uploads.length > 0 && (
            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                <FileText className="w-6 h-6 mr-2" />
                Upload History
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Filename</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Meter Name</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Records</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Uploaded</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.data.uploads.map((upload) => (
                      <tr key={upload.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 font-medium">{upload.filename}</td>
                        <td className="py-3 px-4">{upload.meter_name || 'N/A'}</td>
                        <td className="py-3 px-4">{upload.total_records.toLocaleString()}</td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {new Date(upload.uploaded_at).toLocaleString()}
                        </td>
                        <td className="py-3 px-4">
                          <span className="badge badge-success">{upload.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Analyses */}
          {results.data.analyses && results.data.analyses.length > 0 && (
            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                <BarChart3 className="w-6 h-6 mr-2" />
                Analysis History
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Model</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Records</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Anomalies</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Percentage</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Theft</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.data.analyses.map((analysis) => (
                      <tr key={analysis.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 capitalize">{analysis.model_type}</td>
                        <td className="py-3 px-4">{analysis.total_records_analyzed.toLocaleString()}</td>
                        <td className="py-3 px-4 font-semibold text-red-600">
                          {analysis.anomalies_detected}
                        </td>
                        <td className="py-3 px-4">{analysis.anomaly_percentage.toFixed(2)}%</td>
                        <td className="py-3 px-4">
                          <span className={`font-semibold ${
                            analysis.theft_count > 0 ? 'text-orange-600' : 'text-gray-400'
                          }`}>
                            {analysis.theft_count}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {new Date(analysis.started_at).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`badge ${
                            analysis.status === 'completed' ? 'badge-success' :
                            analysis.status === 'processing' ? 'badge-warning' :
                            'badge-danger'
                          }`}>
                            {analysis.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {results.data.total_uploads === 0 && (!results.data.customers || results.data.customers.length === 0) && (
            <div className="card text-center py-12">
              <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No data found for Meter ID: {results.data.system_id}</p>
            </div>
          )}
        </>
      )}

      {/* Member Search Results */}
      {results && results.type === 'member' && (
        <>
          {results.data.length > 0 ? (
            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                <User className="w-6 h-6 mr-2" />
                Member Details
              </h2>
              <div className="space-y-4">
                {results.data.map((member) => (
                  <div key={member.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center">
                        <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold text-2xl mr-4">
                          {member.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-gray-900">{member.name}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">
                              {member.member_id}
                            </span>
                            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                              member.role === 'admin' 
                                ? 'bg-purple-100 text-purple-800' 
                                : 'bg-green-100 text-green-800'
                            }`}>
                              {member.role}
                            </span>
                            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                              member.is_active 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {member.is_active ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                      <div className="space-y-3">
                        <div className="flex items-center text-gray-700">
                          <Mail className="w-5 h-5 mr-3 text-blue-500" />
                          <div>
                            <p className="text-xs text-gray-500">Email</p>
                            <p className="font-medium">{member.email}</p>
                          </div>
                        </div>
                        {member.phone && (
                          <div className="flex items-center text-gray-700">
                            <Phone className="w-5 h-5 mr-3 text-green-500" />
                            <div>
                              <p className="text-xs text-gray-500">Phone</p>
                              <p className="font-medium">{member.phone}</p>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center text-gray-700">
                          <MapPin className="w-5 h-5 mr-3 text-red-500" />
                          <div>
                            <p className="text-xs text-gray-500">Location</p>
                            <p className="font-medium">{member.state}, {member.country}</p>
                            <p className="text-sm text-gray-600">ZIP: {member.zip_code}</p>
                          </div>
                        </div>
                        {member.house_no && (
                          <div className="flex items-center text-gray-700">
                            <Activity className="w-5 h-5 mr-3 text-purple-500" />
                            <div>
                              <p className="text-xs text-gray-500">Address</p>
                              <p className="font-medium">{member.house_no}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                        <div>
                          <p className="text-xs text-gray-500">Registration Status</p>
                          <p className="text-sm font-semibold capitalize text-gray-900">
                            {member.registration_status}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Joined</p>
                          <p className="text-sm font-semibold text-gray-900">
                            {new Date(member.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        {member.approved_at && (
                          <div>
                            <p className="text-xs text-gray-500">Approved</p>
                            <p className="text-sm font-semibold text-gray-900">
                              {new Date(member.approved_at).toLocaleDateString()}
                            </p>
                          </div>
                        )}
                        {member.approved_by_name && (
                          <div>
                            <p className="text-xs text-gray-500">Approved By</p>
                            <p className="text-sm font-semibold text-gray-900">
                              {member.approved_by_name}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="card text-center py-12">
              <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No member found with ID: {searchQuery}</p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
