import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';
import {
  TrendingUp, TrendingDown, Users, Activity, AlertTriangle,
  CheckCircle, MapPin, Clock, Filter, Download, RefreshCw
} from 'lucide-react';

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
  "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
  "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"
];

const COLORS = {
  primary: '#3b82f6',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  purple: '#8b5cf6',
  pink: '#ec4899'
};

const CHART_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const AdminAnalyticsDashboard = () => {
  const { currentUser } = useAuth();
  const [viewMode, setViewMode] = useState('state'); // state, country, meter
  const [selectedState, setSelectedState] = useState('');
  const [meterNumber, setMeterNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [activityLogs, setActivityLogs] = useState([]);
  const [timeRange, setTimeRange] = useState(30); // days

  useEffect(() => {
    if (currentUser?.state && !selectedState) {
      setSelectedState(currentUser.state);
    }
  }, [currentUser]);

  useEffect(() => {
    if (viewMode === 'state' && selectedState) {
      fetchStateAnalytics();
    } else if (viewMode === 'country') {
      fetchCountryAnalytics();
    }
  }, [viewMode, selectedState]);

  const fetchStateAnalytics = async () => {
    if (!selectedState) return;
    
    setLoading(true);
    try {
      const response = await api.get(`/admin/analytics/state/${selectedState}`);
      setAnalyticsData(response.data);
      fetchActivityLogs(selectedState);
    } catch (error) {
      console.error('Error fetching state analytics:', error);
      toast.error('Failed to load state analytics');
    } finally {
      setLoading(false);
    }
  };

  const fetchCountryAnalytics = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/analytics/country', {
        params: { country: 'India' }
      });
      setAnalyticsData(response.data);
      fetchActivityLogs();
    } catch (error) {
      console.error('Error fetching country analytics:', error);
      toast.error('Failed to load country analytics');
    } finally {
      setLoading(false);
    }
  };

  const fetchMeterAnalytics = async () => {
    if (!meterNumber) {
      toast.error('Please enter a meter number');
      return;
    }

    setLoading(true);
    try {
      // Search for meter by meter_id
      const response = await api.get('/admin/analytics/meter', {
        params: { meter_id: meterNumber }
      });
      
      if (response.data) {
        setAnalyticsData(response.data);
      } else {
        toast.error('Meter not found');
      }
    } catch (error) {
      console.error('Error fetching meter analytics:', error);
      toast.error(error.response?.data?.detail || 'Failed to load meter analytics');
    } finally {
      setLoading(false);
    }
  };

  const fetchActivityLogs = async (state = null) => {
    try {
      const params = { limit: 50, days: timeRange };
      if (state) params.state = state;
      
      const response = await api.get('/admin/activity-logs', { params });
      setActivityLogs(response.data);
    } catch (error) {
      console.error('Error fetching activity logs:', error);
    }
  };

  const handleRefresh = () => {
    if (viewMode === 'state') {
      fetchStateAnalytics();
    } else if (viewMode === 'country') {
      fetchCountryAnalytics();
    } else if (viewMode === 'meter') {
      fetchMeterAnalytics();
    }
  };

  const renderStatsCards = () => {
    if (!analyticsData) return null;

    const stats = viewMode === 'meter' ? [
      {
        label: 'Total Meters',
        value: analyticsData.total_meters,
        icon: Activity,
        color: 'bg-blue-500'
      },
      {
        label: 'Total Readings',
        value: analyticsData.total_readings.toLocaleString(),
        icon: TrendingUp,
        color: 'bg-green-500'
      },
      {
        label: 'Anomalies',
        value: `${analyticsData.total_anomalies} (${analyticsData.anomaly_percentage}%)`,
        icon: AlertTriangle,
        color: 'bg-orange-500'
      },
      {
        label: 'Open Tickets',
        value: analyticsData.open_tickets,
        icon: CheckCircle,
        color: 'bg-red-500'
      }
    ] : [
      {
        label: 'Total Customers',
        value: analyticsData.total_customers?.toLocaleString() || 0,
        icon: Users,
        color: 'bg-blue-500'
      },
      {
        label: 'Total Meters',
        value: analyticsData.total_meters?.toLocaleString() || 0,
        icon: Activity,
        color: 'bg-green-500'
      },
      {
        label: 'Anomaly Rate',
        value: `${analyticsData.anomaly_percentage?.toFixed(2) || 0}%`,
        icon: AlertTriangle,
        color: 'bg-orange-500'
      },
      {
        label: 'Open Tickets',
        value: analyticsData.open_tickets || 0,
        icon: CheckCircle,
        color: 'bg-red-500'
      }
    ];

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderTimeSeriesChart = () => {
    if (!analyticsData) return null;

    let data = [];

    if (viewMode === 'customer' && analyticsData.time_series_data) {
      data = analyticsData.time_series_data.map(point => ({
        timestamp: new Date(point.timestamp).toLocaleDateString(),
        consumption: point.consumption,
        anomaly: point.is_anomaly ? point.consumption : null
      }));
    } else if (analyticsData.time_series_summary?.last_30_days) {
      data = analyticsData.time_series_summary.last_30_days.map(day => ({
        date: day.date,
        total: day.total_readings,
        anomalies: day.anomalies
      }));
    }

    if (data.length === 0) return null;

    return (
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h3 className="text-lg font-semibold mb-4">
          {viewMode === 'customer' ? 'Consumption Time Series' : 'Daily Readings & Anomalies (Last 30 Days)'}
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          {viewMode === 'customer' ? (
            <AreaChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="timestamp" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area
                type="monotone"
                dataKey="consumption"
                stroke={COLORS.primary}
                fill={COLORS.primary}
                fillOpacity={0.6}
                name="Consumption (kWh)"
              />
              <Line
                type="monotone"
                dataKey="anomaly"
                stroke={COLORS.danger}
                strokeWidth={3}
                dot={{ r: 6 }}
                name="Anomaly"
              />
            </AreaChart>
          ) : (
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="total"
                stroke={COLORS.primary}
                strokeWidth={2}
                name="Total Readings"
              />
              <Line
                type="monotone"
                dataKey="anomalies"
                stroke={COLORS.danger}
                strokeWidth={2}
                name="Anomalies"
              />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    );
  };

  const renderAnomalyDistribution = () => {
    if (!analyticsData) return null;

    const anomalyTypes = analyticsData.top_anomaly_types || {};
    const severityDist = analyticsData.severity_distribution || {};

    const anomalyData = Object.entries(anomalyTypes).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value
    }));

    const severityData = Object.entries(severityDist).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value
    }));

    if (anomalyData.length === 0 && severityData.length === 0) return null;

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {anomalyData.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold mb-4">Anomaly Types Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={anomalyData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {anomalyData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {severityData.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold mb-4">Severity Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={severityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill={COLORS.warning}>
                  {severityData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={
                        entry.name === 'Critical' ? COLORS.danger :
                        entry.name === 'High' ? COLORS.warning :
                        entry.name === 'Medium' ? COLORS.primary :
                        COLORS.success
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    );
  };

  const renderActivityLogs = () => {
    if (activityLogs.length === 0) return null;

    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Clock className="w-5 h-5 mr-2" />
          Recent Member Activities
        </h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Member
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Action
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Resource
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Details
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {activityLogs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{log.user_name}</div>
                    <div className="text-sm text-gray-500">{log.user_state}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      log.action_type === 'create' ? 'bg-green-100 text-green-800' :
                      log.action_type === 'update' ? 'bg-blue-100 text-blue-800' :
                      log.action_type === 'delete' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {log.action_type}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {log.resource_type}
                    {log.customer_number && ` - ${log.customer_number}`}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {log.description}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Analytics Dashboard</h1>
        <p className="text-gray-600">Comprehensive insights and member activity tracking</p>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* View Mode Selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              View Mode
            </label>
            <select
              value={viewMode}
              onChange={(e) => setViewMode(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="state">State View</option>
              <option value="country">Country View</option>
              <option value="meter">Meter View</option>
            </select>
          </div>

          {/* State Selector */}
          {viewMode === 'state' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MapPin className="w-4 h-4 inline mr-1" />
                Select State
              </label>
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Choose a state...</option>
                {INDIAN_STATES.map(state => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
            </div>
          )}

          {/* Meter Number Input */}
          {viewMode === 'meter' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Meter Number
              </label>
              <input
                type="text"
                value={meterNumber}
                onChange={(e) => setMeterNumber(e.target.value)}
                placeholder="Enter meter number"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}

          {/* Actions */}
          <div className="flex items-end gap-2">
            {viewMode === 'meter' && (
              <button
                onClick={fetchMeterAnalytics}
                disabled={loading}
                className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Filter className="w-4 h-4 inline mr-1" />
                Search
              </button>
            )}
            <button
              onClick={handleRefresh}
              disabled={loading}
              className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          <p className="mt-4 text-gray-600">Loading analytics...</p>
        </div>
      )}

      {/* Analytics Content */}
      {!loading && analyticsData && (
        <>
          {renderStatsCards()}
          {renderTimeSeriesChart()}
          {renderAnomalyDistribution()}
          {renderActivityLogs()}
        </>
      )}
    </div>
  );
};

export default AdminAnalyticsDashboard;
