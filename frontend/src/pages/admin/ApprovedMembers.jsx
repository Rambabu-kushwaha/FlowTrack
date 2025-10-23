import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { UserCheck, UserX, Trash2, MapPin, Phone, CreditCard, Building2, Mail, Calendar, Shield, Edit2, Save, X, Search, Hash } from 'lucide-react'
import { toast } from 'react-hot-toast'
import api from '../../services/api'

export default function ApprovedMembers() {
  const { user } = useAuth()
  const [approvedMembers, setApprovedMembers] = useState([])
  const [filteredMembers, setFilteredMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedMember, setSelectedMember] = useState(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editFormData, setEditFormData] = useState({
    state: '',
    zip_code: '',
    house_no: ''
  })
  const [saveLoading, setSaveLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchLoading, setSearchLoading] = useState(false)

  const indianStates = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
    'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
    'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
    'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
    'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
    'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'
  ]

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchApprovedMembers()
    }
  }, [user])

  useEffect(() => {
    // Filter members locally when search query changes
    if (searchQuery.trim() === '') {
      setFilteredMembers(approvedMembers)
    } else {
      const query = searchQuery.toLowerCase()
      const filtered = approvedMembers.filter(member =>
        member.name.toLowerCase().includes(query) ||
        member.email.toLowerCase().includes(query) ||
        (member.member_id && member.member_id.toLowerCase().includes(query))
      )
      setFilteredMembers(filtered)
    }
  }, [searchQuery, approvedMembers])

  const fetchApprovedMembers = async () => {
    try {
      setLoading(true)
      // Fetch all users with role 'member' and status 'approved'
      const response = await api.get('/admin/users')
      const members = response.data.filter(u => 
        u.role === 'member' && 
        u.registration_status === 'approved' && 
        u.is_active === true
      )
      setApprovedMembers(members)
      setFilteredMembers(members)
    } catch (error) {
      console.error('Error fetching approved members:', error)
      toast.error('Failed to load approved members')
    } finally {
      setLoading(false)
    }
  }

  const openDeleteModal = (member) => {
    setSelectedMember(member)
    setShowDeleteModal(true)
  }

  const openEditModal = (member) => {
    setSelectedMember(member)
    setEditFormData({
      state: member.state || '',
      zip_code: member.zip_code || '',
      house_no: member.house_no || ''
    })
    setShowEditModal(true)
  }

  const handleEditChange = (e) => {
    const { name, value } = e.target
    setEditFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSaveLocation = async () => {
    if (!selectedMember) return

    if (!editFormData.state) {
      toast.error('Please select a state')
      return
    }

    if (!editFormData.zip_code) {
      toast.error('Please enter zip code')
      return
    }

    setSaveLoading(true)
    try {
      await api.put(`/admin/users/${selectedMember.id}/location`, {
        state: editFormData.state,
        zip_code: editFormData.zip_code,
        house_no: editFormData.house_no,
        country: 'India'
      })
      toast.success(`Location updated for ${selectedMember.name}`)
      setShowEditModal(false)
      setSelectedMember(null)
      fetchApprovedMembers()
    } catch (error) {
      console.error('Error updating location:', error)
      toast.error(error.response?.data?.detail || 'Failed to update location')
    } finally {
      setSaveLoading(false)
    }
  }

  const handleDeleteMember = async () => {
    if (!selectedMember) return

    setDeleteLoading(true)
    try {
      await api.delete(`/admin/users/${selectedMember.id}`)
      toast.success(`${selectedMember.name} has been removed successfully`)
      setShowDeleteModal(false)
      setSelectedMember(null)
      fetchApprovedMembers()
    } catch (error) {
      console.error('Error deleting member:', error)
      toast.error(error.response?.data?.detail || 'Failed to remove member')
    } finally {
      setDeleteLoading(false)
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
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
          <h1 className="text-2xl font-bold text-gray-900">Approved Members</h1>
          <p className="text-gray-600 mt-1">
            Manage active Electricity Authority Members
          </p>
        </div>
        <div className="bg-green-100 text-green-800 px-4 py-2 rounded-lg">
          <span className="font-semibold text-lg">{approvedMembers.length}</span>
          <span className="ml-2 text-sm">Active Members</span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search by name, email, or Member ID (e.g., FM-2025-0001)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
        {searchQuery && (
          <p className="text-sm text-gray-600 mt-2">
            Found {filteredMembers.length} member{filteredMembers.length !== 1 ? 's' : ''}
          </p>
        )}
      </div>

      {/* Members List */}
      {approvedMembers.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <UserCheck className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Approved Members</h3>
          <p className="text-gray-600">There are no approved members yet.</p>
        </div>
      ) : filteredMembers.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Members Found</h3>
          <p className="text-gray-600">No members match your search query "{searchQuery}"</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredMembers.map((member) => (
            <div key={member.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  {/* Member ID Badge */}
                  {member.member_id && (
                    <div className="mb-3">
                      <div className="inline-flex items-center space-x-2 bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                        <Hash className="w-4 h-4" />
                        <span className="text-sm font-mono font-semibold">{member.member_id}</span>
                      </div>
                    </div>
                  )}
                  
                  {/* User Info */}
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                      {member.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">{member.name}</h3>
                      <div className="flex items-center space-x-2 text-gray-600">
                        <Mail className="w-4 h-4" />
                        <span>{member.email}</span>
                      </div>
                    </div>
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                    <div className="flex items-center space-x-2 text-gray-700">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <span className="text-sm">{member.phone || 'N/A'}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-700">
                      <CreditCard className="w-4 h-4 text-gray-400" />
                      <span className="text-sm">Aadhaar: {member.aadhaar_number || 'N/A'}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-700">
                      <Building2 className="w-4 h-4 text-gray-400" />
                      <span className="text-sm font-semibold text-green-600">{member.state}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-700">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span className="text-sm">Zip: {member.zip_code || 'N/A'}</span>
                    </div>
                  </div>

                  {/* Address */}
                  {member.address && (
                    <div className="bg-gray-50 rounded p-3 mb-4">
                      <p className="text-sm text-gray-700">
                        <MapPin className="w-4 h-4 inline mr-1" />
                        {member.address}
                      </p>
                    </div>
                  )}

                  {/* Approval Info */}
                  <div className="flex items-center space-x-4 text-sm">
                    <div className="flex items-center space-x-2 text-green-600">
                      <UserCheck className="w-4 h-4" />
                      <span className="font-medium">Approved</span>
                    </div>
                    {member.approved_at && (
                      <div className="flex items-center space-x-2 text-gray-600">
                        <Calendar className="w-4 h-4" />
                        <span>{formatDate(member.approved_at)}</span>
                      </div>
                    )}
                    <div className="flex items-center space-x-2">
                      <Shield className="w-4 h-4 text-blue-600" />
                      <span className="text-blue-600 font-medium capitalize">{member.role}</span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="ml-4 flex flex-col space-y-2">
                  <button
                    onClick={() => openEditModal(member)}
                    className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                    <span>Edit Location</span>
                  </button>
                  <button
                    onClick={() => openDeleteModal(member)}
                    className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Location Modal */}
      {showEditModal && selectedMember && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900 flex items-center">
                <Edit2 className="w-6 h-6 mr-2 text-blue-600" />
                Edit Location Assignment
              </h3>
              <button
                onClick={() => setShowEditModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="mb-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-gray-700">
                  <span className="font-semibold">Member:</span> {selectedMember.name}
                </p>
                <p className="text-sm text-gray-700 mt-1">
                  <span className="font-semibold">Email:</span> {selectedMember.email}
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Assigned State *
                  </label>
                  <select
                    name="state"
                    value={editFormData.state}
                    onChange={handleEditChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    <option value="">Select State</option>
                    {indianStates.map((state) => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Zip Code *
                  </label>
                  <input
                    type="text"
                    name="zip_code"
                    value={editFormData.zip_code}
                    onChange={handleEditChange}
                    placeholder="Enter zip code"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    House No / Building (Optional)
                  </label>
                  <input
                    type="text"
                    name="house_no"
                    value={editFormData.house_no}
                    onChange={handleEditChange}
                    placeholder="Enter house/building number"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setShowEditModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                disabled={saveLoading}
              >
                Cancel
              </button>
              <button
                onClick={handleSaveLocation}
                disabled={saveLoading}
                className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saveLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedMember && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">Remove Member</h2>
              <p className="text-gray-600 mt-1">This action cannot be undone</p>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-800">
                  <strong>Warning:</strong> You are about to remove the following member:
                </p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                <div>
                  <p className="text-sm text-gray-600">Name</p>
                  <p className="font-semibold text-gray-900">{selectedMember.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="font-medium text-gray-900">{selectedMember.email}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Assigned State</p>
                  <p className="font-medium text-green-600">{selectedMember.state}</p>
                </div>
              </div>

              <p className="text-sm text-gray-700">
                This member will lose access to the system immediately and will need to re-register if they want access again.
              </p>
            </div>

            {/* Actions */}
            <div className="p-6 border-t border-gray-200 flex items-center justify-end space-x-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false)
                  setSelectedMember(null)
                }}
                disabled={deleteLoading}
                className="px-6 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteMember}
                disabled={deleteLoading}
                className="flex items-center space-x-2 px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Trash2 className="w-4 h-4" />
                <span>{deleteLoading ? 'Removing...' : 'Remove Member'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
