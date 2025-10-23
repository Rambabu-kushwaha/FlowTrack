import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import { 
  Users, 
  Search, 
  Filter, 
  MapPin, 
  Phone, 
  Mail, 
  Calendar,
  CheckCircle,
  XCircle,
  Eye,
  Building2,
  Home,
  Factory,
  Settings,
  Wheat,
  Lightbulb,
  Building,
  UserPlus,
  X
} from 'lucide-react'
import { toast } from 'react-hot-toast'

export default function Customers() {
  const { isAdmin } = useAuth()
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filters, setFilters] = useState({
    country: '',
    state: '',
    category: '',
    status: 'all'
  })
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    byCategory: {}
  })
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [showAddModal, setShowAddModal] = useState(false)
  const [customerFormData, setCustomerFormData] = useState({
    customer_number: '',
    name: '',
    email: '',
    phone: '',
    category: 'household',
    country: 'India',
    state: '',
    zip_code: '',
    house_no: '',
    full_address: '',
    meter_id: ''
  })

  useEffect(() => {
    fetchCustomers()
  }, [filters])

  const fetchCustomers = async () => {
    setLoading(true)
    try {
      const endpoint = isAdmin ? '/admin/customers' : '/members/my-customers'
      const params = new URLSearchParams()
      
      if (filters.country) params.append('country', filters.country)
      if (filters.state) params.append('state', filters.state)
      if (filters.category) params.append('category', filters.category)
      
      const response = await api.get(`${endpoint}?${params.toString()}`)
      let customerData = response.data
      
      // Apply status filter
      if (filters.status !== 'all') {
        customerData = customerData.filter(c => 
          filters.status === 'active' ? c.is_active : !c.is_active
        )
      }
      
      setCustomers(customerData)
      
      // Calculate stats
      const active = customerData.filter(c => c.is_active).length
      const byCategory = customerData.reduce((acc, c) => {
        acc[c.category] = (acc[c.category] || 0) + 1
        return acc
      }, {})
      
      setStats({
        total: customerData.length,
        active,
        inactive: customerData.length - active,
        byCategory
      })
    } catch (error) {
      console.error('Error fetching customers:', error)
      toast.error('Failed to load customers')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      fetchCustomers()
      return
    }

    try {
      const endpoint = isAdmin ? '/admin/search/customer' : '/members/my-customers'
      const response = await api.get(`${endpoint}?query=${searchQuery}`)
      
      if (isAdmin) {
        // Admin search response includes customers array
        setCustomers(response.data.customers || [])
      } else {
        // Member search returns filtered customers directly
        setCustomers(response.data || [])
      }
      
      // Update stats for filtered results
      const customerData = isAdmin ? (response.data.customers || []) : (response.data || [])
      const active = customerData.filter(c => c.is_active).length
      const byCategory = customerData.reduce((acc, c) => {
        acc[c.category] = (acc[c.category] || 0) + 1
        return acc
      }, {})
      
      setStats({
        total: customerData.length,
        active,
        inactive: customerData.length - active,
        byCategory
      })
    } catch (error) {
      console.error('Error searching customers:', error)
      toast.error('Search failed')
    }
  }

  const getCategoryIcon = (category) => {
    switch (category?.toLowerCase()) {
      case 'household': return <Home className="w-5 h-5" />
      case 'commercial': return <Building2 className="w-5 h-5" />
      case 'industrial': return <Factory className="w-5 h-5" />
      case 'mills': return <Settings className="w-5 h-5" />
      case 'agriculture': return <Wheat className="w-5 h-5" />
      case 'government': return <Building className="w-5 h-5" />
      case 'streetlight': return <Lightbulb className="w-5 h-5" />
      default: return <Building2 className="w-5 h-5" />
    }
  }

  const getCategoryColor = (category) => {
    switch (category?.toLowerCase()) {
      case 'household': return 'bg-blue-100 text-blue-800'
      case 'commercial': return 'bg-purple-100 text-purple-800'
      case 'industrial': return 'bg-orange-100 text-orange-800'
      case 'mills': return 'bg-gray-100 text-gray-800'
      case 'agriculture': return 'bg-green-100 text-green-800'
      case 'government': return 'bg-indigo-100 text-indigo-800'
      case 'streetlight': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const viewCustomerDetails = (customer) => {
    setSelectedCustomer(customer)
    setShowDetailModal(true)
  }

  const handleAddCustomer = async (e) => {
    e.preventDefault()
    
    if (!customerFormData.customer_number || !customerFormData.name || !customerFormData.category || !customerFormData.state || !customerFormData.zip_code) {
      toast.error('Please fill in all required fields')
      return
    }

    try {
      const response = await api.post('/members/customers', customerFormData)
      toast.success('Customer added successfully!')
      setShowAddModal(false)
      setCustomerFormData({
        customer_number: '',
        name: '',
        email: '',
        phone: '',
        category: 'household',
        country: 'India',
        state: '',
        zip_code: '',
        house_no: '',
        full_address: '',
        meter_id: ''
      })
      fetchCustomers() // Refresh the list
    } catch (error) {
      console.error('Error adding customer:', error)
      toast.error(error.response?.data?.detail || 'Failed to add customer')
    }
  }

  const filteredCustomers = customers.filter(customer => {
    if (!searchQuery) return true
    const query = searchQuery.toLowerCase()
    
    // Check if any meter has matching meter_id
    const hasMatchingMeter = customer.meters?.some(meter => 
      meter.meter_id?.toLowerCase().includes(query)
    )
    
    return (
      customer.customer_number?.toLowerCase().includes(query) ||
      customer.name?.toLowerCase().includes(query) ||
      customer.email?.toLowerCase().includes(query) ||
      customer.phone?.toLowerCase().includes(query) ||
      hasMatchingMeter
    )
  })

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <Users className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">Customer Management</h1>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all shadow-lg hover:shadow-xl"
          >
            <UserPlus className="w-5 h-5" />
            Add New Customer
          </button>
        </div>
        <p className="text-gray-600">
          View and manage all customer records with their complete information
        </p>
      </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <Users className="w-8 h-8 opacity-80" />
              <span className="text-3xl font-bold">{stats.total}</span>
            </div>
            <p className="text-blue-100 text-sm">Total Customers</p>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-xl shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <CheckCircle className="w-8 h-8 opacity-80" />
              <span className="text-3xl font-bold">{stats.active}</span>
            </div>
            <p className="text-green-100 text-sm">Active Customers</p>
          </div>

          <div className="bg-gradient-to-br from-red-500 to-red-600 text-white p-6 rounded-xl shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <XCircle className="w-8 h-8 opacity-80" />
              <span className="text-3xl font-bold">{stats.inactive}</span>
            </div>
            <p className="text-red-100 text-sm">Inactive Customers</p>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-xl shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <Building2 className="w-8 h-8 opacity-80" />
              <span className="text-3xl font-bold">
                {Object.keys(stats.byCategory).length}
              </span>
            </div>
            <p className="text-purple-100 text-sm">Categories</p>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Search */}
            <div className="lg:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Search className="w-4 h-4 inline mr-1" />
                Search Customers
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="Search by number, name, email, phone, or meter ID..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  onClick={handleSearch}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Search
                </button>
              </div>
            </div>

            {/* Category Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Filter className="w-4 h-4 inline mr-1" />
                Category
              </label>
              <select
                value={filters.category}
                onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Categories</option>
                <option value="household">🏠 Household</option>
                <option value="commercial">🏢 Commercial</option>
                <option value="industrial">🏭 Industrial</option>
                <option value="mills">⚙️ Mills</option>
                <option value="agriculture">🌾 Agriculture</option>
                <option value="government">🏛️ Government</option>
                <option value="streetlight">💡 Street Light</option>
              </select>
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Status</option>
                <option value="active">✅ Active</option>
                <option value="inactive">❌ Inactive</option>
              </select>
            </div>

            {/* State Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MapPin className="w-4 h-4 inline mr-1" />
                State
              </label>
              <input
                type="text"
                value={filters.state}
                onChange={(e) => setFilters({ ...filters, state: e.target.value })}
                placeholder="Filter by state"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Active Filters Display */}
          {(filters.category || filters.state || filters.status !== 'all') && (
            <div className="mt-4 flex items-center gap-2 flex-wrap">
              <span className="text-sm text-gray-600">Active Filters:</span>
              {filters.category && (
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                  Category: {filters.category}
                  <button
                    onClick={() => setFilters({ ...filters, category: '' })}
                    className="ml-2 hover:text-blue-900"
                  >
                    ×
                  </button>
                </span>
              )}
              {filters.state && (
                <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                  State: {filters.state}
                  <button
                    onClick={() => setFilters({ ...filters, state: '' })}
                    className="ml-2 hover:text-green-900"
                  >
                    ×
                  </button>
                </span>
              )}
              {filters.status !== 'all' && (
                <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm">
                  Status: {filters.status}
                  <button
                    onClick={() => setFilters({ ...filters, status: 'all' })}
                    className="ml-2 hover:text-purple-900"
                  >
                    ×
                  </button>
                </span>
              )}
              <button
                onClick={() => setFilters({ country: '', state: '', category: '', status: 'all' })}
                className="text-sm text-red-600 hover:text-red-700 underline"
              >
                Clear All
              </button>
            </div>
          )}
        </div>

        {/* Customers Table */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading customers...</p>
            </div>
          ) : filteredCustomers.length === 0 ? (
            <div className="p-12 text-center">
              <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">No Customers Found</h3>
              <p className="text-gray-500">
                {searchQuery || filters.category || filters.state
                  ? 'Try adjusting your search or filters'
                  : 'No customer records available'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Customer
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contact
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Location
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Registered
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredCustomers.map((customer) => (
                    <tr key={customer.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{customer.name}</div>
                          <div className="text-xs text-gray-500">#{customer.customer_number}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(customer.category)}`}>
                          {getCategoryIcon(customer.category)}
                          {customer.category}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm">
                          {customer.email && (
                            <div className="flex items-center gap-1 text-gray-700 mb-1">
                              <Mail className="w-3 h-3" />
                              {customer.email}
                            </div>
                          )}
                          {customer.phone && (
                            <div className="flex items-center gap-1 text-gray-700">
                              <Phone className="w-3 h-3" />
                              {customer.phone}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-700">
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {customer.state}, {customer.country}
                          </div>
                          {customer.zip_code && (
                            <div className="text-xs text-gray-500 mt-1">ZIP: {customer.zip_code}</div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {customer.is_active ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            <CheckCircle className="w-3 h-3" />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            <XCircle className="w-3 h-3" />
                            Inactive
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-700">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(customer.created_at).toLocaleDateString()}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => viewCustomerDetails(customer)}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                        >
                          <Eye className="w-4 h-4" />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Customer Detail Modal */}
        {showDetailModal && selectedCustomer && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-t-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">{selectedCustomer.name}</h2>
                    <p className="text-blue-100 mt-1">Customer #{selectedCustomer.customer_number}</p>
                  </div>
                  <button
                    onClick={() => setShowDetailModal(false)}
                    className="text-white hover:text-gray-200 transition-colors"
                  >
                    <XCircle className="w-8 h-8" />
                  </button>
                </div>
              </div>

              {/* Modal Content */}
              <div className="p-6 space-y-6">
                {/* Status and Category */}
                <div className="flex gap-4">
                  <div className="flex-1">
                    <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${getCategoryColor(selectedCustomer.category)}`}>
                      {getCategoryIcon(selectedCustomer.category)}
                      {selectedCustomer.category}
                    </span>
                  </div>
                  <div>
                    {selectedCustomer.is_active ? (
                      <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-green-100 text-green-800">
                        <CheckCircle className="w-5 h-5" />
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-red-100 text-red-800">
                        <XCircle className="w-5 h-5" />
                        Inactive
                      </span>
                    )}
                  </div>
                </div>

                {/* Contact Information */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <Phone className="w-5 h-5 text-blue-600" />
                    Contact Information
                  </h3>
                  <div className="space-y-2">
                    {selectedCustomer.email && (
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-gray-500" />
                        <span className="text-gray-700">{selectedCustomer.email}</span>
                      </div>
                    )}
                    {selectedCustomer.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-gray-500" />
                        <span className="text-gray-700">{selectedCustomer.phone}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Location Information */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-blue-600" />
                    Location Details
                  </h3>
                  <div className="space-y-2">
                    {selectedCustomer.house_no && (
                      <div className="text-gray-700">
                        <span className="font-medium">House/Building No:</span> {selectedCustomer.house_no}
                      </div>
                    )}
                    {selectedCustomer.full_address && (
                      <div className="text-gray-700">
                        <span className="font-medium">Address:</span> {selectedCustomer.full_address}
                      </div>
                    )}
                    <div className="text-gray-700">
                      <span className="font-medium">State:</span> {selectedCustomer.state}
                    </div>
                    <div className="text-gray-700">
                      <span className="font-medium">Country:</span> {selectedCustomer.country}
                    </div>
                    {selectedCustomer.zip_code && (
                      <div className="text-gray-700">
                        <span className="font-medium">ZIP Code:</span> {selectedCustomer.zip_code}
                      </div>
                    )}
                  </div>
                </div>

                {/* Timestamps */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-blue-600" />
                    Record Information
                  </h3>
                  <div className="space-y-2">
                    <div className="text-gray-700">
                      <span className="font-medium">Created:</span>{' '}
                      {new Date(selectedCustomer.created_at).toLocaleString()}
                    </div>
                    <div className="text-gray-700">
                      <span className="font-medium">Last Updated:</span>{' '}
                      {new Date(selectedCustomer.updated_at).toLocaleString()}
                    </div>
                  </div>
                </div>

                {/* Associated Meters */}
                {selectedCustomer.meters && selectedCustomer.meters.length > 0 && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">
                      Associated Meters ({selectedCustomer.meters.length})
                    </h3>
                    <div className="space-y-2">
                      {selectedCustomer.meters.map((meter, idx) => (
                        <div key={idx} className="bg-white p-3 rounded-lg border border-gray-200">
                          <div className="text-sm">
                            <div className="font-medium text-gray-900">Meter ID: {meter.meter_id}</div>
                            {meter.location && (
                              <div className="text-gray-600 mt-1">Location: {meter.location}</div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="bg-gray-50 px-6 py-4 rounded-b-xl flex justify-end">
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add Customer Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-green-600 to-green-700 text-white p-6 rounded-t-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <UserPlus className="w-8 h-8" />
                    <h2 className="text-2xl font-bold">Add New Customer</h2>
                  </div>
                  <button
                    onClick={() => setShowAddModal(false)}
                    className="text-white hover:text-gray-200 transition-colors"
                  >
                    <X className="w-8 h-8" />
                  </button>
                </div>
                <p className="text-green-100 mt-2">Enter customer details to create a new record</p>
              </div>

              {/* Modal Content */}
              <form onSubmit={handleAddCustomer} className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Customer Number */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Customer Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={customerFormData.customer_number}
                      onChange={(e) => setCustomerFormData({ ...customerFormData, customer_number: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="e.g., CUST-2025-001"
                    />
                  </div>

                  {/* Customer Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Customer Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={customerFormData.name}
                      onChange={(e) => setCustomerFormData({ ...customerFormData, name: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="Full Name"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      value={customerFormData.email}
                      onChange={(e) => setCustomerFormData({ ...customerFormData, email: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="email@example.com"
                    />
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={customerFormData.phone}
                      onChange={(e) => setCustomerFormData({ ...customerFormData, phone: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="+91 9876543210"
                    />
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={customerFormData.category}
                      onChange={(e) => setCustomerFormData({ ...customerFormData, category: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    >
                      <option value="household">🏠 Household - Residential consumers</option>
                      <option value="commercial">🏢 Commercial - Shops, offices, businesses</option>
                      <option value="industrial">🏭 Industrial - Factories, manufacturing units</option>
                      <option value="mills">⚙️ Mills - Flour mills, processing units</option>
                      <option value="agriculture">🌾 Agriculture - Farms, irrigation</option>
                      <option value="government">🏛️ Government - Public sector offices</option>
                      <option value="streetlight">💡 Street Light - Public lighting</option>
                    </select>
                  </div>

                  {/* Meter ID */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Meter ID <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={customerFormData.meter_id}
                      onChange={(e) => setCustomerFormData({ ...customerFormData, meter_id: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="e.g., MTR-12345"
                    />
                    <p className="text-xs text-gray-500 mt-1">💡 Customers can be searched by meter ID</p>
                  </div>

                  {/* House/Building Number */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      House/Building Number
                    </label>
                    <input
                      type="text"
                      value={customerFormData.house_no}
                      onChange={(e) => setCustomerFormData({ ...customerFormData, house_no: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="e.g., A-123"
                    />
                  </div>

                  {/* State */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      State <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={customerFormData.state}
                      onChange={(e) => setCustomerFormData({ ...customerFormData, state: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="e.g., Delhi"
                    />
                  </div>

                  {/* Country */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Country <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={customerFormData.country}
                      onChange={(e) => setCustomerFormData({ ...customerFormData, country: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="e.g., India"
                    />
                  </div>

                  {/* ZIP Code */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      ZIP Code <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={customerFormData.zip_code}
                      onChange={(e) => setCustomerFormData({ ...customerFormData, zip_code: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="e.g., 110001"
                    />
                  </div>

                  {/* Full Address */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Address
                    </label>
                    <textarea
                      value={customerFormData.full_address}
                      onChange={(e) => setCustomerFormData({ ...customerFormData, full_address: e.target.value })}
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="Complete address"
                    />
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="mt-6 flex gap-4 justify-end">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all shadow-lg"
                  >
                    Add Customer
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
  )
}
