import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Zap, Mail, Lock, Eye, EyeOff, CheckCircle, Activity, FileText } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    otp: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [mfaRequired, setMfaRequired] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const result = await login(formData.email, formData.password, formData.otp || null)
      
      if (result.mfa_required) {
        setMfaRequired(true)
        toast.success('Please enter your OTP code')
      } else {
        navigate('/dashboard')
      }
    } catch (error) {
      console.error('Login error:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute w-96 h-96 bg-blue-500/10 rounded-full blur-3xl -top-48 -left-48 animate-pulse"></div>
        <div className="absolute w-96 h-96 bg-purple-500/10 rounded-full blur-3xl -bottom-48 -right-48 animate-pulse delay-1000"></div>
      </div>

      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-10">
        {/* Left Side - Branding */}
        <div className="hidden lg:flex flex-col justify-center text-white p-12">
          <div className="mb-8">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-3 bg-blue-500 rounded-xl">
                <Zap className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-5xl font-bold">FlowTrack</h1>
            </div>
            <p className="text-2xl text-blue-200 font-semibold mb-4">Electricity Authority Management System</p>
            <p className="text-lg text-gray-300 leading-relaxed">
              Advanced AI-powered anomaly detection and theft prevention platform for modern electricity distribution networks.
            </p>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-start space-x-3 bg-white/5 backdrop-blur p-4 rounded-lg">
              <div className="p-2 bg-green-500/20 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-400" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Real-time Monitoring</h3>
                <p className="text-gray-300 text-sm">Track consumption patterns and detect anomalies instantly</p>
              </div>
            </div>
            <div className="flex items-start space-x-3 bg-white/5 backdrop-blur p-4 rounded-lg">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <Activity className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">ML-Powered Analysis</h3>
                <p className="text-gray-300 text-sm">Ensemble models with 95%+ accuracy rate</p>
              </div>
            </div>
            <div className="flex items-start space-x-3 bg-white/5 backdrop-blur p-4 rounded-lg">
              <div className="p-2 bg-purple-500/20 rounded-lg">
                <FileText className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Comprehensive Reports</h3>
                <p className="text-gray-300 text-sm">Detailed analytics and PDF generation for authorities</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="flex items-center">
          <div className="bg-white rounded-2xl shadow-2xl p-8 w-full backdrop-blur">
            <div className="lg:hidden text-center mb-6">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <Zap className="w-8 h-8 text-blue-600" />
                <h1 className="text-3xl font-bold text-gray-900">FlowTrack</h1>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              {mfaRequired ? 'Two-Factor Authentication' : 'Electricity Authority Login'}
            </h2>
            <p className="text-gray-600 mb-6 text-sm">
              {mfaRequired ? 'Enter the OTP sent to your email' : 'Access your monitoring dashboard'}
            </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!mfaRequired && (
              <>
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
              </>
            )}

            {mfaRequired && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  OTP Code
                </label>
                <input
                  type="text"
                  value={formData.otp}
                  onChange={(e) => setFormData({ ...formData, otp: e.target.value })}
                  className="input-field text-center text-2xl tracking-widest"
                  placeholder="000000"
                  maxLength="6"
                  required
                />
                <p className="text-sm text-gray-500 mt-2">
                  Enter the 6-digit code from your authenticator app
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed py-3 text-lg font-semibold"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Signing in...
                </span>
              ) : mfaRequired ? 'Verify & Sign In' : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <Link to="/register" className="text-blue-600 hover:text-blue-700 font-semibold">
                Register here
              </Link>
            </p>
          </div>

          {/* Security Badge */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="flex items-center justify-center space-x-2 text-xs text-gray-500">
              <Lock className="w-4 h-4" />
              <span>Secured with 256-bit encryption</span>
            </div>
          </div>
          </div>
        </div>

        {/* Mobile Footer */}
        <p className="text-center text-white/80 text-sm mt-8 lg:hidden">
          © 2025 FlowTrack - Electricity Authority Management System
        </p>
      </div>
    </div>
  )
}
