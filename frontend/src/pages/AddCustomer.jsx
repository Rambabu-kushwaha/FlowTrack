import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { UserPlus, Save, X, Building2, Phone, Mail, MapPin, Hash } from 'lucide-react'
import { toast } from 'react-hot-toast'
import api from '../services/api'

export default function AddCustomer() {
  const { user } = useAuth()
  const [formData, setFormData] = useState({
    customer_number: '',
    name: '',
    email: '',
    phone: '',
    full_address: '',
    house_no: '',
    category: 'household',
    meter_id: '',
    meter_type: 'smart'
  })
  const [saving, setSaving] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.customer_number || !formData.name) {
      toast.error('Please fill in all required fields')
      return
    }

    setSaving(true)
    try {
      const customerData = {
        customer_number: formData.customer_number,
        name: formData.name,
        email: formData.email || null,
        phone: formData.phone || null,
        country: user.country,
        state: user.state,
        zip_code: user.zip_code,
        house_no: formData.house_no || null,
        full_address: formData.full_address || null,
        category: formData.category,
        meter_id: formData.meter_id || null,
        meter_type: formData.meter_type
      }

      await api.post('/members/customers', customerData)
      toast.success(`Customer ${formData.name} added successfully!`)
      
      // Reset form
      setFormData({
        customer_number: '',
        name: '',
        email: '',
        phone: '',
        full_address: '',
        house_no: '',
        category: 'household',
        meter_id: '',
        meter_type: 'smart'
      })
    } catch (error) {
      console.error('Error adding customer:', error)
      toast.error(error.response?.data?.detail || 'Failed to add customer')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl shadow-lg p-8 text-white">
        <div className="flex items-center space-x-3">
          <UserPlus className="w-10 h-10" />
          <div>
            <h1 className="text-3xl font-bold">Add New Customer</h1>
            <p className="text-blue-100 mt-1">
              Register a new customer in {user?.state}
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Customer Information */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <Building2 className="w-5 h-5 mr-2 text-blue-600" />
              Customer Information
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Customer Number */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Customer Number *
                </label>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    name="customer_number"
                    value={formData.customer_number}
                    onChange={handleChange}
                    placeholder="e.g., CUST-2025-001"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Customer Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Full name"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="customer@example.com"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+91-9876543210"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category *
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="household">Household</option>
                  <option value="commercial">Commercial</option>
                  <option value="industrial">Industrial</option>
                  <option value="mills">Mills</option>
                </select>
              </div>
            </div>
          </div>

          {/* Location Information */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <MapPin className="w-5 h-5 mr-2 text-blue-600" />
              Location Information
            </h2>
            
            <div className="grid grid-cols-1 gap-4">
              {/* Location Display (Read-only) */}
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <p className="text-sm text-gray-600 mb-2">Assigned Location:</p>
                <p className="font-medium text-gray-900">
                  {user?.state}, {user?.country} - {user?.zip_code}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  (All customers will be added to your assigned area)
                </p>
              </div>

              {/* House/Building Number */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  House/Building Number
                </label>
                <input
                  type="text"
                  name="house_no"
                  value={formData.house_no}
                  onChange={handleChange}
                  placeholder="e.g., 123-A"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Full Address */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Address
                </label>
                <textarea
                  name="full_address"
                  value={formData.full_address}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Complete address with street, locality, etc."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Meter Information */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Meter Information (Optional)
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Meter ID */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Meter ID
                </label>
                <input
                  type="text"
                  name="meter_id"
                  value={formData.meter_id}
                  onChange={handleChange}
                  placeholder="e.g., MTR-001"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Meter Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Meter Type
                </label>
                <select
                  name="meter_type"
                  value={formData.meter_type}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="smart">Smart Meter</option>
                  <option value="digital">Digital Meter</option>
                  <option value="analog">Analog Meter</option>
                </select>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-4 pt-4 border-t">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 flex items-center justify-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  <span>Add Customer</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => window.history.back()}
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
