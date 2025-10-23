import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import {
  AlertTriangle, Filter, Search, Clock, CheckCircle, XCircle,
  User, MapPin, TrendingUp, FileText, Eye, Edit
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

const TicketManagement = () => {
  const { currentUser } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [ticketStats, setTicketStats] = useState(null);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [loading, setLoading] = useState(false);

  // Filters
  const [stateFilter, setStateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Review form
  const [reviewForm, setReviewForm] = useState({
    status: '',
    priority: '',
    assigned_to: null,
    resolution_notes: '',
    action_taken: ''
  });

  useEffect(() => {
    fetchTickets();
    fetchTicketStats();
  }, [stateFilter, statusFilter, severityFilter, priorityFilter]);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const params = {};
      if (stateFilter) params.state = stateFilter;
      if (statusFilter) params.status_filter = statusFilter;
      if (severityFilter) params.severity = severityFilter;
      if (priorityFilter) params.priority = priorityFilter;

      const response = await api.get('/admin/tickets', { params });
      setTickets(response.data);
    } catch (error) {
      console.error('Error fetching tickets:', error);
      toast.error('Failed to load tickets');
    } finally {
      setLoading(false);
    }
  };

  const fetchTicketStats = async () => {
    try {
      const params = stateFilter ? { state: stateFilter } : {};
      const response = await api.get('/admin/tickets/stats', { params });
      setTicketStats(response.data);
    } catch (error) {
      console.error('Error fetching ticket stats:', error);
    }
  };

  const openDetailModal = (ticket) => {
    setSelectedTicket(ticket);
    setShowDetailModal(true);
  };

  const openReviewModal = (ticket) => {
    setSelectedTicket(ticket);
    setReviewForm({
      status: ticket.status,
      priority: ticket.priority,
      assigned_to: ticket.assigned_to,
      resolution_notes: ticket.resolution_notes || '',
      action_taken: ticket.action_taken || ''
    });
    setShowReviewModal(true);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.put(`/admin/tickets/${selectedTicket.id}/review`, reviewForm);
      toast.success('Ticket updated successfully!');
      setShowReviewModal(false);
      fetchTickets();
      fetchTicketStats();
    } catch (error) {
      console.error('Error updating ticket:', error);
      toast.error(error.response?.data?.detail || 'Failed to update ticket');
    }
  };

  const filteredTickets = tickets.filter(ticket => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      ticket.title.toLowerCase().includes(search) ||
      ticket.customer_number.toLowerCase().includes(search) ||
      ticket.reported_by_name.toLowerCase().includes(search)
    );
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'open':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'resolved':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'closed':
        return 'bg-gray-100 text-gray-800 border-gray-300';
      case 'false_positive':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical':
        return 'text-red-700 bg-red-50 border-l-red-500';
      case 'high':
        return 'text-orange-700 bg-orange-50 border-l-orange-500';
      case 'medium':
        return 'text-yellow-700 bg-yellow-50 border-l-yellow-500';
      case 'low':
        return 'text-green-700 bg-green-50 border-l-green-500';
      default:
        return 'text-gray-700 bg-gray-50 border-l-gray-500';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Ticket Management</h1>
        <p className="text-gray-600">Review and manage anomaly tickets from members</p>
      </div>

      {/* Stats Cards */}
      {ticketStats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow-md p-4">
            <p className="text-sm text-gray-600 mb-1">Total Tickets</p>
            <p className="text-2xl font-bold text-gray-900">{ticketStats.total_tickets}</p>
          </div>
          <div className="bg-yellow-50 rounded-lg shadow-md p-4 border-l-4 border-yellow-500">
            <p className="text-sm text-yellow-700 mb-1">Open</p>
            <p className="text-2xl font-bold text-yellow-800">{ticketStats.open_tickets}</p>
          </div>
          <div className="bg-blue-50 rounded-lg shadow-md p-4 border-l-4 border-blue-500">
            <p className="text-sm text-blue-700 mb-1">In Progress</p>
            <p className="text-2xl font-bold text-blue-800">{ticketStats.in_progress_tickets}</p>
          </div>
          <div className="bg-green-50 rounded-lg shadow-md p-4 border-l-4 border-green-500">
            <p className="text-sm text-green-700 mb-1">Resolved</p>
            <p className="text-2xl font-bold text-green-800">{ticketStats.resolved_tickets}</p>
          </div>
          <div className="bg-purple-50 rounded-lg shadow-md p-4 border-l-4 border-purple-500">
            <p className="text-sm text-purple-700 mb-1">Resolution Rate</p>
            <p className="text-2xl font-bold text-purple-800">
              {ticketStats.total_tickets > 0
                ? Math.round((ticketStats.resolved_tickets / ticketStats.total_tickets) * 100)
                : 0}%
            </p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <div className="flex items-center mb-4">
          <Filter className="w-5 h-5 text-gray-600 mr-2" />
          <h2 className="text-lg font-semibold">Filters</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {/* State Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              State
            </label>
            <select
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All States</option>
              {INDIAN_STATES.map(state => (
                <option key={state} value={state}>{state}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Status</option>
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
              <option value="false_positive">False Positive</option>
            </select>
          </div>

          {/* Severity Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Severity
            </label>
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          {/* Priority Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Priority
            </label>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Priorities</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="normal">Normal</option>
              <option value="low">Low</option>
            </select>
          </div>

          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Title, Customer, Member..."
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Tickets List */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-lg font-semibold mb-4">
          All Tickets ({filteredTickets.length})
        </h2>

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
                className={`border-l-4 ${getSeverityColor(ticket.severity)} rounded-r-lg shadow-sm p-4`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <h3 className="font-semibold text-gray-900">{ticket.title}</h3>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(ticket.status)}`}>
                        {ticket.status.replace('_', ' ')}
                      </span>
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800">
                        {ticket.severity}
                      </span>
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                        {ticket.priority}
                      </span>
                      {ticket.anomaly_type && (
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-purple-100 text-purple-800">
                          {ticket.anomaly_type}
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-gray-600 mb-3">{ticket.issue_description}</p>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs text-gray-500">
                      <div className="flex items-center">
                        <User className="w-3 h-3 mr-1" />
                        Customer: {ticket.customer_number}
                      </div>
                      <div className="flex items-center">
                        <MapPin className="w-3 h-3 mr-1" />
                        {ticket.state}
                      </div>
                      <div className="flex items-center">
                        <User className="w-3 h-3 mr-1" />
                        Reporter: {ticket.reported_by_name}
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        {new Date(ticket.created_at).toLocaleDateString()}
                      </div>
                    </div>

                    {ticket.resolution_notes && (
                      <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-md">
                        <p className="text-sm font-medium text-green-800 mb-1">Resolution Notes:</p>
                        <p className="text-sm text-green-700">{ticket.resolution_notes}</p>
                        {ticket.action_taken && (
                          <p className="text-sm text-green-700 mt-1">
                            <strong>Action Taken:</strong> {ticket.action_taken}
                          </p>
                        )}
                        {ticket.resolved_at && (
                          <p className="text-xs text-green-600 mt-1">
                            Resolved: {new Date(ticket.resolved_at).toLocaleString()}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => openDetailModal(ticket)}
                      className="px-3 py-1 bg-blue-500 text-white rounded-md hover:bg-blue-600 text-sm whitespace-nowrap"
                    >
                      <Eye className="w-4 h-4 inline mr-1" />
                      View
                    </button>
                    <button
                      onClick={() => openReviewModal(ticket)}
                      className="px-3 py-1 bg-green-500 text-white rounded-md hover:bg-green-600 text-sm whitespace-nowrap"
                    >
                      <Edit className="w-4 h-4 inline mr-1" />
                      Review
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedTicket && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Ticket Details</h2>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">{selectedTicket.title}</h3>
                  <div className="flex gap-2 mb-4">
                    <span className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(selectedTicket.status)}`}>
                      {selectedTicket.status.replace('_', ' ')}
                    </span>
                    <span className="px-3 py-1 text-sm font-medium rounded-full bg-gray-100 text-gray-800">
                      {selectedTicket.severity} severity
                    </span>
                    <span className="px-3 py-1 text-sm font-medium rounded-full bg-blue-100 text-blue-800">
                      {selectedTicket.priority} priority
                    </span>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">Issue Description</h4>
                  <p className="text-gray-700">{selectedTicket.issue_description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Customer Information</h4>
                    <p className="text-sm text-gray-600">Number: {selectedTicket.customer_number}</p>
                    <p className="text-sm text-gray-600">Location: {selectedTicket.state}, {selectedTicket.zip_code}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Reporter Information</h4>
                    <p className="text-sm text-gray-600">Name: {selectedTicket.reported_by_name}</p>
                    <p className="text-sm text-gray-600">Email: {selectedTicket.reported_by_email}</p>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Timeline</h4>
                  <p className="text-sm text-gray-600">Created: {new Date(selectedTicket.created_at).toLocaleString()}</p>
                  <p className="text-sm text-gray-600">Updated: {new Date(selectedTicket.updated_at).toLocaleString()}</p>
                  {selectedTicket.resolved_at && (
                    <p className="text-sm text-gray-600">Resolved: {new Date(selectedTicket.resolved_at).toLocaleString()}</p>
                  )}
                </div>

                {selectedTicket.resolution_notes && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <h4 className="font-semibold text-green-900 mb-2">Resolution</h4>
                    <p className="text-sm text-green-800 mb-2">{selectedTicket.resolution_notes}</p>
                    {selectedTicket.action_taken && (
                      <p className="text-sm text-green-800">
                        <strong>Action Taken:</strong> {selectedTicket.action_taken}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && selectedTicket && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Review Ticket</h2>
                <button
                  onClick={() => setShowReviewModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleReviewSubmit}>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    {/* Status */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Status
                      </label>
                      <select
                        value={reviewForm.status}
                        onChange={(e) => setReviewForm({ ...reviewForm, status: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                        <option value="closed">Closed</option>
                        <option value="false_positive">False Positive</option>
                      </select>
                    </div>

                    {/* Priority */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Priority
                      </label>
                      <select
                        value={reviewForm.priority}
                        onChange={(e) => setReviewForm({ ...reviewForm, priority: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="low">Low</option>
                        <option value="normal">Normal</option>
                        <option value="high">High</option>
                        <option value="urgent">Urgent</option>
                      </select>
                    </div>
                  </div>

                  {/* Resolution Notes */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Resolution Notes
                    </label>
                    <textarea
                      value={reviewForm.resolution_notes}
                      onChange={(e) => setReviewForm({ ...reviewForm, resolution_notes: e.target.value })}
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Describe the issue resolution..."
                    />
                  </div>

                  {/* Action Taken */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Action Taken
                    </label>
                    <textarea
                      value={reviewForm.action_taken}
                      onChange={(e) => setReviewForm({ ...reviewForm, action_taken: e.target.value })}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="What actions were taken to resolve this issue?"
                    />
                  </div>
                </div>

                <div className="flex gap-4 mt-6">
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 font-medium"
                  >
                    Update Ticket
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowReviewModal(false)}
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

export default TicketManagement;
