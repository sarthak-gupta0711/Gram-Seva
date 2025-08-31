import React, { useState } from "react";
import axios from "axios";
import { useLanguage } from "../contexts/LanguageContext";

function TrackComplaint() {
  const { t } = useLanguage();
  const [complaintId, setComplaintId] = useState("");
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await axios.get(`/api/complaints/${complaintId}`);
      setComplaint(res.data);
    } catch (err) {
      setError(t('complaintNotFound'));
      setComplaint(null);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Pending": return "#f39c12";
      case "In Progress": return "#3498db";
      case "Resolved": return "#27ae60";
      default: return "#666";
    }
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case "Low": return "#27ae60";
      case "Medium": return "#f39c12";
      case "High": return "#e74c3c";
      default: return "#666";
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="container" style={{paddingTop: '2rem'}}>
      <div className="form-container">
        <h2 style={{textAlign: 'center', marginBottom: '2rem', color: '#2d5016'}}>
          <h2>{t('trackComplaint')}</h2>
        </h2>
        
        <form onSubmit={handleSearch}>
          <div className="form-group">
            <label htmlFor="complaintId">Complaint ID</label>
            <input
              type="text"
              id="complaintId"
              className="form-control"
              placeholder={t('enterComplaintId')}
              value={complaintId}
              onChange={(e) => setComplaintId(e.target.value.toUpperCase())}
              required
            />
          </div>
          
          <button 
            type="submit" 
            className="submit-btn"
            style={{width: '100%', padding: '1rem', fontSize: '1.1rem'}}
            disabled={loading}
          >
            {loading ? t('searching') : t('searchComplaint')}
          </button>
        </form>

        {error && (
          <div style={{
            marginTop: '2rem',
            padding: '1rem',
            background: '#fee',
            border: '1px solid #e74c3c',
            borderRadius: '8px',
            color: '#e74c3c',
            textAlign: 'center'
          }}>
            {error}
          </div>
        )}

        {complaint && (
          <div style={{marginTop: '2rem'}}>
            <div style={{
              background: '#f8f9fa',
              padding: '2rem',
              borderRadius: '12px',
              border: '2px solid #e9ecef'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1.5rem',
                flexWrap: 'wrap',
                gap: '1rem'
              }}>
                <h3 style={{color: '#2d5016', margin: 0}}>
                  Request #{complaint.complaintId}
                </h3>
                <div style={{
                  display: 'flex',
                  gap: '1rem',
                  alignItems: 'center'
                }}>
                  <span style={{
                    padding: '4px 12px',
                    borderRadius: '20px',
                    background: getStatusColor(complaint.status),
                    color: 'white',
                    fontSize: '0.9rem',
                    fontWeight: '600'
                  }}>
                    {complaint.status}
                  </span>
                  <span style={{
                    padding: '4px 12px',
                    borderRadius: '20px',
                    background: getUrgencyColor(complaint.urgency),
                    color: 'white',
                    fontSize: '0.9rem',
                    fontWeight: '600'
                  }}>
                    {complaint.urgency} Priority
                  </span>
                </div>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '1.5rem',
                marginBottom: '2rem'
              }}>
                <div>
                  <h4 style={{color: '#333', marginBottom: '0.5rem'}}>{t('complaintDetails')}</h4>
                  <p><strong>Category:</strong> {complaint.category}</p>
                  <p><strong>Location:</strong> {complaint.location}</p>
                  <p><strong>{t('reportedOn')}:</strong> {new Date(complaint.createdAt).toLocaleDateString()}</p>
                  {complaint.updatedAt !== complaint.createdAt && (
                    <p><strong>Last Updated:</strong> {formatDate(complaint.updatedAt)}</p>
                  )}
                </div>

                <div>
                  <h4 style={{color: '#333', marginBottom: '0.5rem'}}>Contact</h4>
                  <p><strong>{t('submittedBy')}:</strong> {complaint.name || "Anonymous"}</p>
                  {complaint.contact && (
                    <p><strong>{t('currentStatus')}:</strong> {complaint.contact}</p>
                  )}
                  {complaint.assignedTo && (
                    <p><strong>Assigned to:</strong> {complaint.assignedTo}</p>
                  )}
                </div>
              </div>

              <div>
                <h4 style={{color: '#333', marginBottom: '0.5rem'}}>Description</h4>
                <p style={{
                  background: 'white',
                  padding: '1rem',
                  borderRadius: '8px',
                  border: '1px solid #e9ecef',
                  lineHeight: '1.6'
                }}>
                  {complaint.description}
                </p>
              </div>

              {complaint.photo && (
                <div style={{marginTop: '1.5rem'}}>
                  <h4 style={{color: '#333', marginBottom: '0.5rem'}}>{t('attachedPhoto')}</h4>
                  <img 
                    src={`${process.env.REACT_APP_API_URL || ''}/${complaint.photo}`}
                    alt="Complaint"
                    style={{
                      maxWidth: '100%',
                      maxHeight: '300px',
                      borderRadius: '8px',
                      border: '2px solid #e9ecef'
                    }}
                  />
                </div>
              )}

              <div style={{marginTop: '2rem'}}>
                <h4 style={{color: '#333', marginBottom: '1rem'}}>{t('statusTimeline')}</h4>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  flexWrap: 'wrap'
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    opacity: '1'
                  }}>
                    <div style={{
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      background: '#27ae60'
                    }}></div>
                    <span>Submitted</span>
                  </div>
                  
                  <div style={{
                    width: '30px',
                    height: '2px',
                    background: complaint.status !== "Pending" ? '#27ae60' : '#ddd'
                  }}></div>
                  
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    opacity: complaint.status !== "Pending" ? '1' : '0.5'
                  }}>
                    <div style={{
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      background: complaint.status !== "Pending" ? '#27ae60' : '#ddd'
                    }}></div>
                    <span>In Progress</span>
                  </div>
                  
                  <div style={{
                    width: '30px',
                    height: '2px',
                    background: complaint.status === "Resolved" ? '#27ae60' : '#ddd'
                  }}></div>
                  
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    opacity: complaint.status === "Resolved" ? '1' : '0.5'
                  }}>
                    <div style={{
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      background: complaint.status === "Resolved" ? '#27ae60' : '#ddd'
                    }}></div>
                    <span>Resolved</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default TrackComplaint;
