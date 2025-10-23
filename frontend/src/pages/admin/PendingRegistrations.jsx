import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { UserCheck, UserX, Eye, Download, MapPin, Phone, CreditCard, Building2, Home, Mail } from 'lucide-react'
import { toast } from 'react-hot-toast'
import api from '../../services/api'

export default function PendingRegistrations() {
  const { user } = useAuth()
  const [pendingUsers, setPendingUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedUser, setSelectedUser] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  
  // All Indian States and Union Territories
  const indianStates = [
    'Andhra Pradesh',
    'Arunachal Pradesh',
    'Assam',
    'Bihar',
    'Chhattisgarh',
    'Goa',
    'Gujarat',
    'Haryana',
    'Himachal Pradesh',
    'Jharkhand',
    'Karnataka',
    'Kerala',
    'Madhya Pradesh',
    'Maharashtra',
    'Manipur',
    'Meghalaya',
    'Mizoram',
    'Nagaland',
    'Odisha',
    'Punjab',
    'Rajasthan',
    'Sikkim',
    'Tamil Nadu',
    'Telangana',
    'Tripura',
    'Uttar Pradesh',
    'Uttarakhand',
    'West Bengal',
    'Andaman and Nicobar Islands',
    'Chandigarh',
    'Dadra and Nagar Haveli and Daman and Diu',
    'Delhi',
    'Jammu and Kashmir',
    'Ladakh',
    'Lakshadweep',
    'Puducherry'
  ]
  
  // Approval form
  const [approvalData, setApprovalData] = useState({
    country: 'India',
    state: '',
    zip_code: '',
    house_no: '',
    rejection_reason: ''
  })

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchPendingRegistrations()
    }
  }, [user])

  const fetchPendingRegistrations = async () => {
    try {
      setLoading(true)
      const response = await api.get('/admin/pending-registrations')
      setPendingUsers(response.data)
    } catch (error) {
      console.error('Error fetching pending registrations:', error)
      toast.error('Failed to load pending registrations')
    } finally {
      setLoading(false)
    }
  }

  const openApprovalModal = (user) => {
    setSelectedUser(user)
    setApprovalData({
      country: 'India',
      state: user.state || '',
      zip_code: user.zip_code || '',
      house_no: user.house_no || '',
      rejection_reason: ''
    })
    setShowModal(true)
  }

  const handleApprove = async () => {
    if (!approvalData.state) {
      toast.error('Please select a state for the member')
      return
    }
    
    if (!approvalData.zip_code) {
      toast.error('Please enter zip code')
      return
    }

    setActionLoading(true)
    try {
      await api.post('/admin/approve-registration', {
        user_id: selectedUser.id,
        approved: true,
        country: 'India',
        state: approvalData.state,
        zip_code: approvalData.zip_code,
        house_no: approvalData.house_no
      })
      
      toast.success(`${selectedUser.name} has been approved for ${approvalData.state}!`)
      setShowModal(false)
      fetchPendingRegistrations()
    } catch (error) {
      console.error('Error approving user:', error)
      toast.error(error.response?.data?.detail || 'Failed to approve user')
    } finally {
      setActionLoading(false)
    }
  }

  const handleReject = async () => {
    if (!approvalData.rejection_reason.trim()) {
      toast.error('Please provide a reason for rejection')
      return
    }

    setActionLoading(true)
    try {
      await api.post('/admin/approve-registration', {
        user_id: selectedUser.id,
        approved: false,
        rejection_reason: approvalData.rejection_reason
      })
      
      toast.success(`${selectedUser.name} has been rejected`)
      setShowModal(false)
      fetchPendingRegistrations()
    } catch (error) {
      console.error('Error rejecting user:', error)
      toast.error(error.response?.data?.detail || 'Failed to reject user')
    } finally {
      setActionLoading(false)
    }
  }

  const viewDocument = (path) => {
    if (path) {
      window.open(`http://localhost:8000${path}`, '_blank')
    }
  }

  if (user?.role !== 'admin') {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">Access denied. Admin privileges required.</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pending Registrations</h1>
          <p className="text-gray-600 mt-1">
            Review and approve new Electricity Authority Members
          </p>
        </div>
        <div className="bg-primary-100 text-primary-800 px-4 py-2 rounded-lg">
          <span className="font-semibold text-lg">{pendingUsers.length}</span>
          <span className="ml-2 text-sm">Pending</span>
        </div>
      </div>

      {/* Pending Users List */}
      {pendingUsers.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <UserCheck className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Pending Registrations</h3>
          <p className="text-gray-600">All registration requests have been processed.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {pendingUsers.map((pendingUser) => (
            <div key={pendingUser.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  {/* User Info */}
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                      {pendingUser.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">{pendingUser.name}</h3>
                      <p className="text-gray-600 flex items-center space-x-2">
                        <Mail className="w-4 h-4" />
                        <span>{pendingUser.email}</span>
                      </p>
                    </div>
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center space-x-2 text-gray-700">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <span className="text-sm">{pendingUser.phone || 'N/A'}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-700">
                      <CreditCard className="w-4 h-4 text-gray-400" />
                      <span className="text-sm">Aadhaar: {pendingUser.aadhaar_number || 'N/A'}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-700">
                      <Building2 className="w-4 h-4 text-gray-400" />
                      <span className="text-sm">{pendingUser.state}, {pendingUser.country}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-700">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span className="text-sm">Zip: {pendingUser.zip_code || 'N/A'}</span>
                    </div>
                  </div>

                  {/* Address */}
                  {pendingUser.address && (
                    <div className="bg-gray-50 rounded p-3 mb-4">
                      <p className="text-sm text-gray-700">
                        <MapPin className="w-4 h-4 inline mr-1" />
                        {pendingUser.address}
                      </p>
                    </div>
                  )}

                  {/* Documents */}
                  <div className="flex items-center flex-wrap gap-2">
                    {pendingUser.aadhaar_card_path && (
                      <button
                        onClick={() => viewDocument(pendingUser.aadhaar_card_path)}
                        className="flex items-center space-x-2 px-3 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        <span className="text-sm">View Aadhaar Card</span>
                      </button>
                    )}
                    {pendingUser.employee_id_path && (
                      <button
                        onClick={() => viewDocument(pendingUser.employee_id_path)}
                        className="flex items-center space-x-2 px-3 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        <span className="text-sm">View Employee ID</span>
                      </button>
                    )}
                    {pendingUser.photo_path && (
                      <button
                        onClick={() => viewDocument(pendingUser.photo_path)}
                        className="flex items-center space-x-2 px-3 py-2 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        <span className="text-sm">View Photo</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col space-y-2 ml-4">
                  <button
                    onClick={() => openApprovalModal(pendingUser)}
                    className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Review</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Approval Modal */}
      {showModal && selectedUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">Review Registration</h2>
              <p className="text-gray-600 mt-1">{selectedUser.name}</p>
            </div>

            <div className="p-6 space-y-6">
              {/* User Summary */}
              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Email</p>
                    <p className="font-medium">{selectedUser.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Phone</p>
                    <p className="font-medium">{selectedUser.phone}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Aadhaar Number</p>
                    <p className="font-medium">{selectedUser.aadhaar_number}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Role</p>
                    <p className="font-medium capitalize">{selectedUser.role}</p>
                  </div>
                </div>
              </div>

              {/* Location Assignment */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Assign State Access for Member
                </h3>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                  <p className="text-sm text-blue-800">
                    <strong>Important:</strong> The member will only be able to access and manage data from the assigned state.
                  </p>
                </div>
                
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Country
                    </label>
                    <input
                      type="text"
                      value="India"
                      disabled
                      className="input-field bg-gray-100 cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Assign State <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={approvalData.state}
                      onChange={(e) => setApprovalData({ ...approvalData, state: e.target.value })}
                      className="input-field"
                      required
                    >
                      <option value="">-- Select State --</option>
                      {indianStates.map((state) => (
                        <option key={state} value={state}>
                          {state}
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-600 mt-1">
                      Member will manage electricity data for this state only
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Zip Code <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={approvalData.zip_code}
                      onChange={(e) => setApprovalData({ ...approvalData, zip_code: e.target.value })}
                      className="input-field"
                      placeholder="e.g., 400001"
                      required
                    />
                    <p className="text-xs text-gray-600 mt-1">
                      Primary zip code for the assigned area
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      House/Office No. (Optional)
                    </label>
                    <input
                      type="text"
                      value={approvalData.house_no}
                      onChange={(e) => setApprovalData({ ...approvalData, house_no: e.target.value })}
                      className="input-field"
                      placeholder="e.g., Office Block A-12"
                    />
                  </div>
                </div>
              </div>

              {/* Rejection Reason */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Or Reject Application</h3>
                <textarea
                  value={approvalData.rejection_reason}
                  onChange={(e) => setApprovalData({ ...approvalData, rejection_reason: e.target.value })}
                  className="input-field resize-none"
                  rows="3"
                  placeholder="Enter reason for rejection (if rejecting)"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="p-6 border-t border-gray-200 flex items-center justify-between">
              <button
                onClick={() => setShowModal(false)}
                disabled={actionLoading}
                className="px-6 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <div className="flex items-center space-x-3">
                <button
                  onClick={handleReject}
                  disabled={actionLoading || !approvalData.rejection_reason.trim()}
                  className="flex items-center space-x-2 px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <UserX className="w-4 h-4" />
                  <span>{actionLoading ? 'Processing...' : 'Reject'}</span>
                </button>
                <button
                  onClick={handleApprove}
                  disabled={actionLoading || !approvalData.state || !approvalData.zip_code}
                  className="flex items-center space-x-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>{actionLoading ? 'Processing...' : 'Approve & Assign State'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
