import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useLanguage } from "../contexts/LanguageContext";
import { useAuth } from "../contexts/AuthContext";
import { useDashboardData } from "../hooks/useDashboardData";
import "./Dashboard.css";

function Dashboard() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { stats, loading: dashboardLoading } = useDashboardData(30000);
  const [complaints, setComplaints] = useState([]);
  const [filteredComplaints, setFilteredComplaints] = useState([]);
  const [filters, setFilters] = useState({
    status: "all",
    category: "all",
    urgency: "all"
  });
  const [selectedComplaint, setSelectedComplaint] = useState(null);

  useEffect(() => {
    fetchComplaints();
  }, []);

  const applyFilters = useCallback(() => {
    let filtered = complaints;
    
    if (filters.status !== "all") {
      filtered = filtered.filter(c => c.status === filters.status);
    }
    if (filters.category !== "all") {
      filtered = filtered.filter(c => c.category === filters.category);
    }
    if (filters.urgency !== "all") {
      filtered = filtered.filter(c => c.urgency === filters.urgency);
    }
    
    setFilteredComplaints(filtered);
  }, [complaints, filters]);

  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  const fetchComplaints = async () => {
    try {
      const res = await axios.get("/api/complaints");
      
      // Show all complaints for viewing - citizens can see all but only manage their own
      let complaintsData = res.data;
      
      setComplaints(complaintsData);
    } catch (err) {
      console.error("Error fetching complaints:", err);
    }
  };


  const updateComplaintStatus = async (complaintId, status, assignedTo = null) => {
    try {
      console.log('Selected complaint object:', selectedComplaint);
      console.log('Complaint ID being used:', complaintId);
      console.log('Updating complaint:', { complaintId, status, assignedTo, user });
      
      if (!complaintId || complaintId === 'undefined') {
        alert('Error: Complaint ID is missing. Please refresh the page and try again.');
        return;
      }
      
      const updateData = { status };
      if (assignedTo) updateData.assignedTo = assignedTo;
      
      let response;
      try {
        response = await axios.put(`/api/complaints/${complaintId}`, updateData);
      } catch (putErr) {
        // If not found by _id, try by complaintId as a fallback
        const altId = selectedComplaint?.complaintId;
        if (putErr?.response?.status === 404 && altId && altId !== complaintId) {
          console.warn('Primary PUT by _id returned 404. Retrying with complaintId:', altId);
          response = await axios.put(`/api/complaints/${altId}`, updateData);
        } else {
          throw putErr;
        }
      }
      console.log('Update response:', response.data);
      
      await fetchComplaints(); // Refresh data from backend
      setSelectedComplaint(null);
      alert("Complaint status updated successfully!");
    } catch (err) {
      console.error("Error updating complaint:", err);
      console.error("Full error object:", err);
      
      // If backend is not available, show a helpful message
      if (err.code === 'ECONNREFUSED' || err.message.includes('Network Error')) {
        alert("Backend server is not running. Please start the backend server on port 5000 to update complaint status.");
      } else {
        alert(`Failed to update complaint: ${err.response?.data?.message || err.response?.data?.error || err.message}`);
      }
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "Pending": return "pending";
      case "In Progress": return "inprogress";
      case "Resolved": return "resolved";
      default: return "";
    }
  };

  const getUrgencyClass = (urgency) => {
    switch (urgency) {
      case "Low": return "low";
      case "Medium": return "medium";
      case "High": return "high";
      default: return "";
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div style={{background: '#f8f9fa', minHeight: '100vh', paddingTop: '2rem'}}>
      <div className="container">
        {/* Header */}
        <div style={{
          background: 'white',
          padding: '2rem',
          borderRadius: '12px',
          marginBottom: '2rem',
          boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
        }}>
          <h1 style={{textAlign: 'center', marginBottom: '2rem', color: '#2d5016'}}>
            Complaint Dashboard
          </h1>
          <p style={{color: '#666'}}>
            View and track village complaints
            {user && (
              <span style={{marginLeft: '1rem', fontWeight: 'bold', color: '#2d5016'}}>
                • Logged in as: {user.name} ({user.role})
              </span>
            )}
          </p>
        </div>

        {/* Live Stats */}
        <div style={{
          background: 'linear-gradient(135deg, #c8d5b9 0%, #a8c090 100%)',
          padding: '2rem',
          borderRadius: '12px',
          marginBottom: '2rem'
        }}>
          <h2 style={{textAlign: 'center', color: '#2d5016', marginBottom: '2rem'}}>
            Live Dashboard
            <span style={{fontSize: '0.8rem', color: '#2d5016'}}> (Real-time Data)</span>
          </h2>
          
          {dashboardLoading ? (
            <div style={{textAlign: 'center', padding: '2rem'}}>
              <div style={{fontSize: '2rem', marginBottom: '1rem'}}>⏳</div>
              <p style={{color: '#2d5016'}}>Loading dashboard data...</p>
            </div>
          ) : (
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">📊</div>
                <div className="stat-number">{stats.activeRequests}</div>
                <div className="stat-label">{t('activeRequests')}</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">✅</div>
                <div className="stat-number">{stats.resolvedToday}</div>
                <div className="stat-label">{t('resolvedToday')}</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">⏱️</div>
                <div className="stat-number">{stats.avgResponseTime}</div>
                <div className="stat-label">Avg Response Time</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">⚠️</div>
                <div className="stat-number">{stats.pendingIssues}</div>
                <div className="stat-label">{t('pendingIssues')}</div>
              </div>
            </div>
          )}
        </div>

        {/* Filters */}
        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '12px',
          marginBottom: '2rem',
          boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{color: '#2d5016', marginBottom: '1rem'}}>🔍 Filter Complaints</h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem'
          }}>
            <div>
              <label style={{display: 'block', marginBottom: '0.5rem', fontWeight: '600'}}>{t('filterByStatus')}:</label>
              <select
                className="form-control"
                value={filters.status}
                onChange={(e) => setFilters({...filters, status: e.target.value})}
              >
                <option value="all">{t('all')}</option>
              <option value="Pending">{t('pendingComplaints')}</option>
              <option value="In Progress">{t('inProgressComplaints')}</option>
              <option value="Resolved">{t('resolvedComplaints')}</option>
              </select>
            </div>
            
            <div>
              <label style={{display: 'block', marginBottom: '0.5rem', fontWeight: '600'}}>Category</label>
              <select
                className="form-control"
                value={filters.category}
                onChange={(e) => setFilters({...filters, category: e.target.value})}
              >
                <option value="all">All Categories</option>
                <option value="Water">Water</option>
                <option value="Electricity">Electricity</option>
                <option value="Roads">Roads</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Education">Education</option>
                <option value="Sanitation">Sanitation</option>
                <option value="Safety & Security">Safety & Security</option>
                <option value="Environment">Environment</option>
              </select>
            </div>
            
            <div>
              <label style={{display: 'block', marginBottom: '0.5rem', fontWeight: '600'}}>{t('filterByUrgency')}:</label>
              <select
                className="form-control"
                value={filters.urgency}
                onChange={(e) => setFilters({...filters, urgency: e.target.value})}
              >
                <option value="all">All Priorities</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Complaints List */}
        <div className="complaints-container">
          <div className="complaints-header">
            <h3 style={{color: '#2d5016', margin: 0}}>
              📋 Complaints ({filteredComplaints.length})
            </h3>
          </div>
          
          <div style={{maxHeight: '600px', overflowY: 'auto'}}>
            {filteredComplaints.length === 0 ? (
              <div style={{
                padding: '3rem',
                textAlign: 'center',
                color: '#666'
              }}>
                <div style={{fontSize: '3rem', marginBottom: '1rem'}}>📭</div>
                <p>No complaints found matching your filters.</p>
              </div>
            ) : (
              filteredComplaints.map((complaint) => (
                <div
                  key={complaint._id}
                  className="complaint-card"
                  onClick={() => setSelectedComplaint(complaint)}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: '1rem',
                    flexWrap: 'wrap',
                    gap: '1rem'
                  }}>
                    <div>
                      <h4 style={{color: '#2d5016', margin: '0 0 0.5rem 0'}}>
                        #{complaint.complaintId} - {complaint.category}
                      </h4>
                      <p style={{color: '#666', margin: '0 0 0.5rem 0', fontSize: '0.9rem'}}>
                        📍 {complaint.location} • 👤 {complaint.name || "Anonymous"}
                      </p>
                      <p style={{color: '#333', margin: 0, lineHeight: '1.4'}}>
                        {complaint.description.length > 100 
                          ? complaint.description.substring(0, 100) + "..."
                          : complaint.description
                        }
                      </p>
                    </div>
                    
                    <div className="badges">
                      <span className={`status-badge ${getStatusClass(complaint.status)}`}>
                        {complaint.status}
                      </span>
                      <span className={`urgency-badge ${getUrgencyClass(complaint.urgency)}`}>
                        {complaint.urgency}
                      </span>
                      <span className="timestamp">
                        {formatDate(complaint.createdAt)}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedComplaint(complaint)}
                    className="view-btn"
                  >
                    {t('viewDetails')}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Complaint Detail Modal */}
        {selectedComplaint && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '2rem'
          }}>
            <div style={{
              background: 'white',
              borderRadius: '12px',
              padding: '2rem',
              maxWidth: '600px',
              width: '100%',
              maxHeight: '80vh',
              overflowY: 'auto'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1.5rem'
              }}>
                <h3 style={{color: '#2d5016', margin: 0}}>
                  Manage Request #{selectedComplaint.complaintId}
                </h3>
                <button
                  onClick={() => setSelectedComplaint(null)}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '1.5rem',
                    cursor: 'pointer',
                    color: '#666'
                  }}
                >
                  ✕
                </button>
              </div>

              <div style={{marginBottom: '2rem'}}>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '1rem',
                  marginBottom: '1.5rem'
                }}>
                  <div>
                    <p><strong>{t('filterByCategory')}:</strong> {selectedComplaint.category}</p>
                    <p><strong>Location:</strong> {selectedComplaint.location}</p>
                    <p><strong>Reporter:</strong> {selectedComplaint.name || "Anonymous"}</p>
                  </div>
                  <div>
                    <p><strong>Priority:</strong>
                      <span
                        className={`urgency-badge ${getUrgencyClass(selectedComplaint.urgency)}`}
                        style={{ marginLeft: '8px' }}
                      >
                        {selectedComplaint.urgency}
                      </span>
                    </p>
                    <p><strong>Submitted:</strong> {formatDate(selectedComplaint.createdAt)}</p>
                    {selectedComplaint.contact && (
                      <p><strong>Contact:</strong> {selectedComplaint.contact}</p>
                    )}
                  </div>
                </div>

                <div style={{marginBottom: '1.5rem'}}>
                  <h4 style={{color: '#333', marginBottom: '0.5rem'}}>Description</h4>
                  <p style={{
                    background: '#f8f9fa',
                    padding: '1rem',
                    borderRadius: '8px',
                    border: '1px solid #e9ecef',
                    lineHeight: '1.6'
                  }}>
                    {selectedComplaint.description}
                  </p>
                </div>

                {selectedComplaint.photo && (
                  <div style={{marginBottom: '1.5rem'}}>
                    <h4 style={{color: '#333', marginBottom: '0.5rem'}}>Photo</h4>
                    <img 
                      src={`${process.env.REACT_APP_API_URL || ''}/${selectedComplaint.photo}`}
                      alt="Complaint"
                      style={{
                        maxWidth: '100%',
                        maxHeight: '200px',
                        borderRadius: '8px',
                        border: '2px solid #e9ecef'
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Action Buttons - Always show for any logged in user */}
              {user ? (
                <div>
                  <p style={{fontSize: '0.8rem', color: '#666', marginBottom: '1rem'}}>
                    Logged in as: {user.name} ({user.role})
                  </p>
                <div style={{
                  display: 'flex',
                  gap: '1rem',
                  flexWrap: 'wrap'
                }}>
                  {selectedComplaint.status === "Pending" && (
                    <button
                      className="action-btn"
                      onClick={() => updateComplaintStatus(selectedComplaint._id, "In Progress")}
                    >
                      ▶️ Start Progress
                    </button>
                  )}
                  
                  {selectedComplaint.status === "In Progress" && (
                    <button
                      className="action-btn"
                      onClick={() => updateComplaintStatus(selectedComplaint._id, "Resolved")}
                    >
                      ✅ Mark Resolved
                    </button>
                  )}

                  {selectedComplaint.status !== "Resolved" && (
                    <button
                      className="action-btn secondary"
                      onClick={() => {
                        const worker = prompt("Assign to worker/volunteer:");
                        if (worker) {
                          updateComplaintStatus(selectedComplaint._id, selectedComplaint.status, worker);
                        }
                      }}
                    >
                      👷 Assign Worker
                    </button>
                  )}
                </div>
                </div>
              ) : (
                <div style={{
                  padding: '1rem',
                  background: '#f8f9fa',
                  borderRadius: '8px',
                  border: '1px solid #e9ecef',
                  textAlign: 'center'
                }}>
                  <p style={{
                    color: '#666',
                    margin: 0,
                    fontSize: '0.9rem'
                  }}>
                    👁️ View-only access - Contact authorities to update complaint status
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
