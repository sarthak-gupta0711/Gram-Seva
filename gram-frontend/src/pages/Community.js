import React from "react";
import { useLanguage } from "../contexts/LanguageContext";

function Community() {
  const { t } = useLanguage();
  const communityStats = [
    { title: "Active Villages", count: "127", icon: "🏘️" },
    { title: "Total Residents", count: "45,230", icon: "👥" },
    { title: "Issues Resolved", count: "2,847", icon: "✅" },
    { title: "Community Score", count: "94%", icon: "⭐" }
  ];

  const recentUpdates = [
    {
      title: "New Water Treatment Plant Approved",
      description: "Construction to begin next month in Village Rampur",
      time: "2 days ago",
      type: "infrastructure"
    },
    {
      title: "Road Maintenance Completed",
      description: "Main road connecting 5 villages has been repaired",
      time: "1 week ago", 
      type: "completed"
    },
    {
      title: "Healthcare Camp Scheduled",
      description: "Free medical checkup camp on 15th September",
      time: "3 days ago",
      type: "announcement"
    }
  ];

  const getUpdateIcon = (type) => {
    switch (type) {
      case "infrastructure": return "🏗️";
      case "completed": return "✅";
      case "announcement": return "📢";
      default: return "ℹ️";
    }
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
          boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
          textAlign: 'center'
        }}>
          <h1 style={{textAlign: 'center', marginBottom: '2rem', color: '#2d5016'}}>
          {t('community')}
        </h1>  
          <p style={{color: '#666'}}>Stay connected with your village community and local updates</p>
        </div>

        {/* Community Stats */}
        <div style={{
          background: 'linear-gradient(135deg, #c8d5b9 0%, #a8c090 100%)',
          padding: '2rem',
          borderRadius: '12px',
          marginBottom: '2rem'
        }}>
          <h3 style={{textAlign: 'center', color: '#2d5016', marginBottom: '2rem'}}>📊 {t('communityStats')}</h3>
          <div className="stats-grid">
            {communityStats.map((stat, index) => (
              <div key={index} className="stat-card">
                <div className="stat-icon">{stat.icon}</div>
                <div className="stat-number">{stat.count}</div>
                <div className="stat-label">{stat.title}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Updates */}
        <div style={{
          background: 'white',
          padding: '2rem',
          borderRadius: '12px',
          marginBottom: '2rem',
          boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{color: '#2d5016', marginBottom: '1.5rem'}}>📢 {t('communityUpdates')}</h3>
          <div style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
            {recentUpdates.map((update, index) => (
              <div key={index} style={{
                padding: '1.5rem',
                background: '#f8f9fa',
                borderRadius: '8px',
                border: '1px solid #e9ecef',
                transition: 'all 0.3s'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '1rem'
                }}>
                  <div style={{
                    fontSize: '2rem',
                    flexShrink: 0
                  }}>
                    {getUpdateIcon(update.type)}
                  </div>
                  <div style={{flex: 1}}>
                    <h4 style={{color: '#333', margin: '0 0 0.5rem 0'}}>{update.title}</h4>
                    <p style={{color: '#666', margin: '0 0 0.5rem 0', lineHeight: '1.5'}}>
                      {update.description}
                    </p>
                    <span style={{color: '#999', fontSize: '0.9rem'}}>{update.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Community Guidelines */}
        <div style={{
          background: 'white',
          padding: '2rem',
          borderRadius: '12px',
          boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{color: '#2d5016', marginBottom: '1.5rem'}}>📋 {t('communityGuidelines')}</h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '1.5rem'
          }}>
            <div style={{
              padding: '1.5rem',
              background: '#e8f5e8',
              borderRadius: '8px',
              border: '1px solid #27ae60'
            }}>
              <h4 style={{color: '#27ae60', marginBottom: '1rem'}}>✅ Do's</h4>
              <ul style={{color: '#333', paddingLeft: '1rem', lineHeight: '1.8'}}>
                <li>Provide clear and detailed descriptions</li>
                <li>Include photos when possible</li>
                <li>Specify exact locations</li>
                <li>Be respectful and constructive</li>
                <li>Follow up on your complaints</li>
              </ul>
            </div>
            
            <div style={{
              padding: '1.5rem',
              background: '#f8d7da',
              borderRadius: '8px',
              border: '1px solid #e74c3c'
            }}>
              <h4 style={{color: '#e74c3c', marginBottom: '1rem'}}>❌ Don'ts</h4>
              <ul style={{color: '#333', paddingLeft: '1rem', lineHeight: '1.8'}}>
                <li>Submit false or misleading information</li>
                <li>Use inappropriate language</li>
                <li>Spam multiple complaints for same issue</li>
                <li>Submit personal disputes</li>
                <li>Include sensitive personal information</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Community;
