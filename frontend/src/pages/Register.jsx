import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Zap, Mail, Lock, User, MapPin, Eye, EyeOff, Phone, CreditCard, Upload, Building2, Home } from 'lucide-react'
import { toast } from 'react-hot-toast'

export default function Register() {
  const navigate = useNavigate()
  const { register } = useAuth()
  
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    address: '',
    phone: '',
    country: 'India',
    state: '',
    zip_code: '',
    house_no: '',
    aadhaar_number: '',
    password: '',
    confirmPassword: '',
    role: 'admin'
  })
  
  const [files, setFiles] = useState({
    employee_id: null,
    aadhaar_card: null,
    photo: null
  })
  
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  
  // Location data
  const countries = ['India', 'USA', 'UK', 'Canada', 'Australia']
  const states = {
    'India': ['Maharashtra', 'Delhi', 'Karnataka', 'Tamil Nadu', 'Gujarat', 'West Bengal'],
    'USA': ['California', 'Texas', 'New York', 'Florida', 'Illinois'],
    'UK': ['England', 'Scotland', 'Wales', 'Northern Ireland'],
    'Canada': ['Ontario', 'Quebec', 'British Columbia', 'Alberta'],
    'Australia': ['New South Wales', 'Victoria', 'Queensland', 'Western Australia']
  }

  const handleFileChange = (e, fieldName) => {
    const file = e.target.files[0]
    if (file) {
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB')
        return
      }
      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf']
      if (!validTypes.includes(file.type)) {
        toast.error('Only JPG, PNG, and PDF files are allowed')
        return
      }
      setFiles({ ...files, [fieldName]: file })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match')
      return
    }
    
    // Validation for member role
    if (formData.role === 'member') {
      if (!formData.phone || !formData.aadhaar_number) {
        toast.error('Phone and Aadhaar number are required for members')
        return
      }
      if (!files.employee_id || !files.aadhaar_card || !files.photo) {
        toast.error('Employee ID, Aadhaar Card, and Photo are required for members')
        return
      }
      if (formData.aadhaar_number.length !== 12) {
        toast.error('Aadhaar number must be 12 digits')
        return
      }
    }

    setLoading(true)

    try {
      if (formData.role === 'member' && (files.employee_id || files.photo)) {
        // Use FormData for member registration with documents
        const formDataToSend = new FormData()
        formDataToSend.append('email', formData.email)
        formDataToSend.append('name', formData.name)
        formDataToSend.append('address', formData.address)
        formDataToSend.append('phone', formData.phone)
        formDataToSend.append('country', formData.country)
        formDataToSend.append('state', formData.state)
        formDataToSend.append('zip_code', formData.zip_code)
        formDataToSend.append('house_no', formData.house_no)
        formDataToSend.append('aadhaar_number', formData.aadhaar_number)
        formDataToSend.append('password', formData.password)
        formDataToSend.append('role', formData.role)
        
        if (files.employee_id) {
          formDataToSend.append('employee_id', files.employee_id)
        }
        if (files.photo) {
          formDataToSend.append('photo', files.photo)
        }
        
        // Call register-with-documents endpoint
        const response = await fetch('http://localhost:8000/api/auth/register-with-documents', {
          method: 'POST',
          body: formDataToSend
        })
        
        if (!response.ok) {
          const error = await response.json()
          throw new Error(error.detail || 'Registration failed')
        }
        
        const data = await response.json()
        toast.success('Registration submitted! Awaiting admin approval.')
        navigate('/login')
      } else {
        // Regular registration for admin (no documents required)
        await register({
          email: formData.email,
          name: formData.name,
          address: formData.address,
          phone: formData.phone,
          country: formData.country,
          state: formData.state,
          zip_code: formData.zip_code,
          house_no: formData.house_no,
          password: formData.password,
          role: formData.role
        })
        
        navigate('/login')
      }
    } catch (error) {
      console.error('Registration error:', error)
      toast.error(error.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-600 to-primary-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center space-x-2 mb-4">
            <Zap className="w-12 h-12 text-electric-blue" />
            <h1 className="text-4xl font-bold text-white">FlowTrack</h1>
          </div>
          <p className="text-white/80">Create your account</p>
        </div>

        {/* Registration Form */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Register</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Role
              </label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="input-field"
              >
                <option value="admin">Admin</option>
                <option value="member">Electricity Authority Member</option>
              </select>
            </div>
            
            {/* Basic Information */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input-field pl-10"
                  placeholder="John Doe"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="input-field pl-10"
                  placeholder="your@email.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="input-field pl-10"
                  placeholder="+91 1234567890"
                  required={formData.role === 'member'}
                />
              </div>
            </div>

            {/* Location Hierarchy */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Country
                </label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <select
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value, state: '' })}
                    className="input-field pl-10"
                  >
                    {countries.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  State
                </label>
                <select
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className="input-field"
                  required={formData.role === 'member'}
                >
                  <option value="">Select State</option>
                  {states[formData.country]?.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Zip Code
                </label>
                <input
                  type="text"
                  value={formData.zip_code}
                  onChange={(e) => setFormData({ ...formData, zip_code: e.target.value })}
                  className="input-field"
                  placeholder="400001"
                  required={formData.role === 'member'}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  House No.
                </label>
                <div className="relative">
                  <Home className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={formData.house_no}
                    onChange={(e) => setFormData({ ...formData, house_no: e.target.value })}
                    className="input-field pl-10"
                    placeholder="123A"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Address
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <textarea
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="input-field pl-10 resize-none"
                  placeholder="Full address details"
                  rows="2"
                />
              </div>
            </div>

            {/* Member-specific fields */}
            {formData.role === 'member' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Aadhaar Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      value={formData.aadhaar_number}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '')
                        if (value.length <= 12) {
                          setFormData({ ...formData, aadhaar_number: value })
                        }
                      }}
                      className="input-field pl-10"
                      placeholder="123456789012"
                      required
                      maxLength="12"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">12-digit Aadhaar number</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Aadhaar Card Image <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Upload className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="file"
                      onChange={(e) => handleFileChange(e, 'aadhaar_card')}
                      className="input-field pl-10"
                      accept="image/*,.pdf"
                      required
                    />
                  </div>
                  {files.aadhaar_card && (
                    <p className="text-xs text-green-600 mt-1">✓ {files.aadhaar_card.name}</p>
                  )}
                  <p className="text-xs text-gray-500 mt-1">Upload Aadhaar card (front/back)</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Employee ID Card <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Upload className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="file"
                      onChange={(e) => handleFileChange(e, 'employee_id')}
                      className="input-field pl-10"
                      accept="image/*,.pdf"
                      required
                    />
                  </div>
                  {files.employee_id && (
                    <p className="text-xs text-green-600 mt-1">✓ {files.employee_id.name}</p>
                  )}
                  <p className="text-xs text-gray-500 mt-1">Upload government employee ID</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Your Photo (Face) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Upload className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="file"
                      onChange={(e) => handleFileChange(e, 'photo')}
                      className="input-field pl-10"
                      accept="image/*"
                      required
                    />
                  </div>
                  {files.photo && (
                    <p className="text-xs text-green-600 mt-1">✓ {files.photo.name}</p>
                  )}
                  <p className="text-xs text-gray-500 mt-1">Upload a clear photo of your face</p>
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  <p className="text-xs text-yellow-800">
                    <strong>Note:</strong> Your registration will be pending until approved by an administrator.
                    You will be notified via email once approved.
                  </p>
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="input-field pl-10 pr-10"
                  placeholder="••••••••"
                  required
                  minLength="8"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  className="input-field pl-10"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium">
                Sign in here
              </Link>
            </p>
          </div>
        </div>

        <p className="text-center text-white/60 text-sm mt-8">
          © 2025 FlowTrack. All rights reserved.
        </p>
      </div>
    </div>
  )
}
