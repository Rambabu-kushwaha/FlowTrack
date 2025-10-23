import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  AlertTriangle, Plus, Search, Filter, Clock, CheckCircle,
  XCircle, Eye, FileText, TrendingUp, MapPin, Activity, UserPlus,
  Save, Building2, Hash, Mail, Phone
} from 'lucide-react';

const AnomalyReporting = () => {
  const { currentUser } = useAuth();
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [myTickets, setMyTickets] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(false);

  // Form state for anomaly
  const [formData, setFormData] = useState({
    title: '',
    issue_description: '',
    severity: 'medium',
    anomaly_type: '',
    priority: 'normal',
    consumption_value: '',
    expected_value: '',
    anomaly_timestamp: '',
    meter_reading: ''
  });

  // Close ticket form
  const [closeFormData, setCloseFormData] = useState({
    actual_problem: '',
    resolution_notes: '',
    handled_details: ''
  });

  useEffect(() => {
    fetchMyTickets();
  }, []);

  const fetchMyTickets = async () => {
    setLoading(true);
    try {
      const response = await api.get('/tickets');
      setMyTickets(response.data);
    } catch (error) {
      console.error('Error fetching tickets:', error);
      toast.error('Failed to load your tickets');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = (customer) => {
    setSelectedCustomer(customer);
    setFormData({
      title: `Anomaly Detected - ${customer.name}`,
      issue_description: '',
      severity: 'medium',
      anomaly_type: '',
      priority: 'normal',
      consumption_value: '',
      expected_value: '',
      anomaly_timestamp: new Date().toISOString().slice(0, 16),
      duration_hours: '',
      meter_reading: ''
    });
    setShowCreateModal(true);
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();

    if (!formData.issue_description || formData.issue_description.length < 10) {
      toast.error('Please provide a detailed description (at least 10 characters)');
      return;
    }

    try {
      const ticketData = {
        customer_id: selectedCustomer.id,
        customer_number: selectedCustomer.customer_number,
        meter_id: null,
        title: formData.title,
        issue_description: formData.issue_description,
        severity: formData.severity,
        anomaly_type: formData.anomaly_type || null,
        country: selectedCustomer.country,
        state: selectedCustomer.state,
        zip_code: selectedCustomer.zip_code,
        priority: formData.priority,
        consumption_value: formData.consumption_value ? parseFloat(formData.consumption_value) : null,
        anomaly_timestamp: formData.anomaly_timestamp || null,
        anomaly_score: formData.expected_value && formData.consumption_value ? 
          Math.abs((parseFloat(formData.consumption_value) - parseFloat(formData.expected_value)) / parseFloat(formData.expected_value)) : null
      };

      await api.post('/tickets', ticketData);
      toast.success('Anomaly ticket created successfully!');
      setShowCreateModal(false);
      fetchMyTickets();
    } catch (error) {
      console.error('Error creating ticket:', error);
      toast.error(error.response?.data?.detail || 'Failed to create ticket');
    }
  };

  const handleCloseTicket = async (ticketId) => {
    const resolution = prompt('Please provide resolution notes:');
    if (!resolution) return;

    try {
      await api.put(`/tickets/${ticketId}`, {
        status: 'resolved',
        resolution_notes: resolution
      });
      toast.success('Ticket closed successfully!');
      fetchMyTickets();
    } catch (error) {
      console.error('Error closing ticket:', error);
      toast.error('Failed to close ticket');
    }
  };

  const openCloseModal = (ticket) => {
    setSelectedTicket(ticket);
    setCloseFormData({
      actual_problem: '',
      resolution_notes: '',
      handled_details: ''
    });
    setShowCloseModal(true);
  };

  const handleCloseTicketWithReview = async (e) => {
    e.preventDefault();

    if (!closeFormData.actual_problem || !closeFormData.resolution_notes) {
      toast.error('Please provide actual problem and resolution details');
      return;
    }

    try {
      const reviewText = `Actual Problem: ${closeFormData.actual_problem}\n\nResolution: ${closeFormData.resolution_notes}\n\nHandling Details: ${closeFormData.handled_details}`;
      
      await api.put(`/tickets/${selectedTicket.id}`, {
        status: 'resolved',
        resolution_notes: reviewText
      });
      toast.success('Ticket closed successfully!');
      setShowCloseModal(false);
      fetchMyTickets();
    } catch (error) {
      console.error('Error closing ticket:', error);
      toast.error('Failed to close ticket');
    }
  };

  const filteredTickets = myTickets.filter(ticket => {
    const matchesSearch = ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.customer_number.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || ticket.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'open':
        return 'bg-yellow-100 text-yellow-800';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      case 'resolved':
        return 'bg-green-100 text-green-800';
      case 'closed':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'low':
        return 'bg-green-100 text-green-800 border-green-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Anomaly Reporting</h1>
        <p className="text-gray-600">
          Report and track customer anomalies in {currentUser?.state}
        </p>
        
        {/* Workflow Guide */}
        <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 mb-2 flex items-center">
            <Activity className="w-5 h-5 mr-2" />
            Reporting Workflow
          </h3>
          <ol className="text-sm text-blue-800 space-y-1 ml-6 list-decimal">
            <li>Upload customer consumption data CSV via <a href="/upload" className="font-semibold underline hover:text-blue-600">Upload Data</a> page</li>
            <li>Analyze the data using ML models in <a href="/analysis" className="font-semibold underline hover:text-blue-600">Analysis</a> section</li>
            <li>Review analyzed results to identify consumption differences/anomalies</li>
            <li>Report anomalies here with detailed consumption data, timestamps, and observations</li>
            <li>Track ticket status and resolutions below</li>
          </ol>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Tickets</p>
              <p className="text-2xl font-bold text-gray-900">{myTickets.length}</p>
            </div>
            <FileText className="w-8 h-8 text-blue-500" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Open</p>
              <p className="text-2xl font-bold text-yellow-600">
                {myTickets.filter(t => t.status === 'open').length}
              </p>
            </div>
            <AlertTriangle className="w-8 h-8 text-yellow-500" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">In Progress</p>
              <p className="text-2xl font-bold text-blue-600">
                {myTickets.filter(t => t.status === 'in_progress').length}
              </p>
            </div>
            <Clock className="w-8 h-8 text-blue-500" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Resolved</p>
              <p className="text-2xl font-bold text-green-600">
                {myTickets.filter(t => t.status === 'resolved').length}
              </p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
        </div>
      </div>

      {/* My Tickets */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">My Tickets</h2>
          <div className="flex gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search tickets..."
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>

        {/* Tickets List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>
        ) : filteredTickets.length === 0 ? (
          <div className="text-center py-12">
            <AlertTriangle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No tickets found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredTickets.map((ticket) => (
              <div
                key={ticket.id}
                className={`border-l-4 ${
                  ticket.severity === 'critical' ? 'border-red-500' :
                  ticket.severity === 'high' ? 'border-orange-500' :
                  ticket.severity === 'medium' ? 'border-yellow-500' :
                  'border-green-500'
                } bg-white rounded-r-lg shadow-sm p-4`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-gray-900">{ticket.title}</h3>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(ticket.status)}`}>
                        {ticket.status.replace('_', ' ')}
                      </span>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSeverityColor(ticket.severity)}`}>
                        {ticket.severity}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{ticket.issue_description}</p>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span>Customer: {ticket.customer_number}</span>
                      {ticket.anomaly_type && <span>Type: {ticket.anomaly_type}</span>}
                      <span>Created: {new Date(ticket.created_at).toLocaleString()}</span>
                    </div>
                    {ticket.resolution_notes && (
                      <div className="mt-3 p-3 bg-green-50 rounded-md">
                        <p className="text-sm font-medium text-green-800 mb-1">Resolution:</p>
                        <p className="text-sm text-green-700">{ticket.resolution_notes}</p>
                        {ticket.action_taken && (
                          <p className="text-sm text-green-700 mt-1">
                            <strong>Action:</strong> {ticket.action_taken}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 ml-4">
                    {(ticket.status === 'open' || ticket.status === 'in_progress') && (
                      <button
                        onClick={() => openCloseModal(ticket)}
                        className="px-3 py-1 bg-green-500 text-white rounded-md hover:bg-green-600 text-sm"
                      >
                        <CheckCircle className="w-4 h-4 inline mr-1" />
                        Close & Review
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Ticket Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Report Anomaly</h2>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>

              {selectedCustomer && (
                <div className="bg-blue-50 rounded-lg p-4 mb-6">
                  <h3 className="font-semibold text-blue-900 mb-2">Customer Information</h3>
                  <p className="text-sm text-blue-800">Name: {selectedCustomer.name}</p>
                  <p className="text-sm text-blue-800">ID: {selectedCustomer.customer_number}</p>
                  <p className="text-sm text-blue-800">Location: {selectedCustomer.state}, {selectedCustomer.zip_code}</p>
                </div>
              )}

              <form onSubmit={handleCreateTicket}>
                <div className="space-y-4">
                  {/* Title */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Title *
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  {/* Issue Description */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Issue Description * (Minimum 10 characters)
                    </label>
                    <textarea
                      value={formData.issue_description}
                      onChange={(e) => setFormData({ ...formData, issue_description: e.target.value })}
                      rows={5}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Describe the anomaly, what you observed, consumption patterns, time of occurrence, etc."
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Severity */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Severity *
                      </label>
                      <select
                        value={formData.severity}
                        onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="critical">Critical</option>
                      </select>
                    </div>

                    {/* Anomaly Type */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Anomaly Type
                      </label>
                      <select
                        value={formData.anomaly_type}
                        onChange={(e) => setFormData({ ...formData, anomaly_type: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select type...</option>
                        <option value="spike">Consumption Spike</option>
                        <option value="drop">Consumption Drop</option>
                        <option value="theft">Suspected Theft</option>
                        <option value="irregular">Irregular Pattern</option>
                      </select>
                    </div>
                  </div>

                  {/* Priority */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Priority
                    </label>
                    <select
                      value={formData.priority}
                      onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="low">Low</option>
                      <option value="normal">Normal</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>

                  {/* Consumption Data Section */}
                  <div className="border-t pt-4 mt-4">
                    <h4 className="font-medium text-gray-900 mb-4">Consumption Data (Optional but Recommended)</h4>
                    
                    <div className="grid grid-cols-2 gap-4">
                      {/* Anomaly Timestamp */}
                      <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Anomaly Date & Time
                        </label>
                        <input
                          type="datetime-local"
                          value={formData.anomaly_timestamp}
                          onChange={(e) => setFormData({ ...formData, anomaly_timestamp: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      {/* Actual Consumption */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Actual Consumption (kWh)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          value={formData.consumption_value}
                          onChange={(e) => setFormData({ ...formData, consumption_value: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="e.g., 125.50"
                        />
                      </div>

                      {/* Expected/Normal Consumption */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Expected Consumption (kWh)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          value={formData.expected_value}
                          onChange={(e) => setFormData({ ...formData, expected_value: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="e.g., 85.00"
                        />
                      </div>

                      {/* Meter Reading */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Current Meter Reading
                        </label>
                        <input
                          type="text"
                          value={formData.meter_reading}
                          onChange={(e) => setFormData({ ...formData, meter_reading: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="e.g., 12345.67"
                        />
                      </div>
                    </div>

                    {/* Deviation Indicator */}
                    {formData.consumption_value && formData.expected_value && (
                      <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                        <p className="text-sm font-medium text-yellow-800">
                          Deviation: {((parseFloat(formData.consumption_value) - parseFloat(formData.expected_value)) / parseFloat(formData.expected_value) * 100).toFixed(2)}%
                          {parseFloat(formData.consumption_value) > parseFloat(formData.expected_value) ? ' (Higher)' : ' (Lower)'}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-4 mt-6">
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 font-medium"
                  >
                    Create Ticket
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Close Ticket Modal */}
      {showCloseModal && selectedTicket && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Close Ticket & Add Review</h2>
                <button
                  onClick={() => setShowCloseModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>

              <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-1">{selectedTicket.title}</h3>
                <p className="text-sm text-gray-600">{selectedTicket.issue_description}</p>
              </div>

              <form onSubmit={handleCloseTicketWithReview}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      What was the Actual Problem? <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      required
                      value={closeFormData.actual_problem}
                      onChange={(e) => setCloseFormData({ ...closeFormData, actual_problem: e.target.value })}
                      rows="3"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Describe what the actual issue was (e.g., faulty meter, wiring issue, etc.)"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      How was it Resolved? <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      required
                      value={closeFormData.resolution_notes}
                      onChange={(e) => setCloseFormData({ ...closeFormData, resolution_notes: e.target.value })}
                      rows="3"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Describe the resolution (e.g., replaced meter, fixed connection, etc.)"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Handling Details (Optional)
                    </label>
                    <textarea
                      value={closeFormData.handled_details}
                      onChange={(e) => setCloseFormData({ ...closeFormData, handled_details: e.target.value })}
                      rows="3"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Any additional details about how the issue was handled, who was involved, timeline, etc."
                    />
                  </div>
                </div>

                <div className="flex gap-4 mt-6">
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 font-medium flex items-center justify-center"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Close Ticket
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCloseModal(false)}
                    className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnomalyReporting;
