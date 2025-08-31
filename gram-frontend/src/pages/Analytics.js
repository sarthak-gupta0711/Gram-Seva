import React, { useState, useEffect } from "react";
import axios from "axios";
import { useLanguage } from "../contexts/LanguageContext";
import { useDashboardData } from "../hooks/useDashboardData";

function Analytics() {
  const { t } = useLanguage();
  const { stats, loading } = useDashboardData(30000);
  const [analytics, setAnalytics] = useState({
    categoryStats: [],
    responseTimeByCategory: []
  });

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const res = await axios.get("/api/complaints");
      const complaints = res.data;
      
      // Calculate category distribution
      const categoryCount = {};
      const categoryResponseTime = {};
      
      complaints.forEach(complaint => {
        const category = complaint.category;
        categoryCount[category] = (categoryCount[category] || 0) + 1;
        
        // Calculate response time for resolved complaints
        if (complaint.status === "Resolved") {
          const created = new Date(complaint.createdAt);
          const updated = new Date(complaint.updatedAt || complaint.createdAt);
          const responseHours = Math.max((updated - created) / (1000 * 60 * 60), 0.5);
          
          if (!categoryResponseTime[category]) {
            categoryResponseTime[category] = [];
          }
          categoryResponseTime[category].push(responseHours);
        }
      });
      
      // Convert to analytics format
      const totalComplaints = complaints.length;
      const categoryStats = Object.entries(categoryCount).map(([category, count]) => ({
        category,
        count,
        percentage: Math.round((count / totalComplaints) * 100)
      })).sort((a, b) => b.count - a.count);
      
      const responseTimeByCategory = Object.entries(categoryResponseTime)
        .filter(([category, times]) => times.length > 0)
        .map(([category, times]) => ({
          category,
          avgTime: Math.round((times.reduce((sum, time) => sum + time, 0) / times.length) * 10) / 10,
          count: times.length
        }))
        .sort((a, b) => b.avgTime - a.avgTime); // Sort by highest time first for better visibility
      
      setAnalytics({
        categoryStats,
        responseTimeByCategory
      });
      
    } catch (err) {
      console.error("Error fetching analytics:", err);
      // Fallback to empty data
      setAnalytics({
        categoryStats: [],
        responseTimeByCategory: []
      });
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      "Water": "#3498db",
      "Electricity": "#f39c12", 
      "Roads": "#8b4513",
      "Healthcare": "#e74c3c",
      "Education": "#3498db",
      "Sanitation": "#27ae60",
      "Safety": "#9b59b6",
      "Environment": "#27ae60"
    };
    return colors[category] || "#666";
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
          <h1 style={{color: '#2d5016', marginBottom: '0.5rem'}}>{t('analyticsOverview')}</h1>
          <p style={{color: '#666'}}>Insights and trends to help prioritize resources</p>
        </div>

        {/* Live Stats Overview */}
        <div style={{
          background: 'linear-gradient(135deg, #c8d5b9 0%, #a8c090 100%)',
          padding: '2rem',
          borderRadius: '12px',
          marginBottom: '2rem'
        }}>
          <h2 style={{textAlign: 'center', color: '#2d5016', marginBottom: '2rem'}}>
            Real-time Statistics
          </h2>
          
          {loading ? (
            <div style={{textAlign: 'center', padding: '2rem'}}>
              <div style={{fontSize: '2rem', marginBottom: '1rem'}}>⏳</div>
              <p style={{color: '#2d5016'}}>Loading analytics data...</p>
            </div>
          ) : (
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">📊</div>
                <div className="stat-number">{stats.total}</div>
                <div className="stat-label">{t('totalComplaints')}</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">⚠️</div>
                <div className="stat-number">{stats.pending}</div>
                <div className="stat-label">{t('pendingComplaints')}</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">🔄</div>
                <div className="stat-number">{stats.inProgress}</div>
                <div className="stat-label">In Progress</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">✅</div>
                <div className="stat-number">{stats.resolved}</div>
                <div className="stat-label">{t('resolvedComplaints')}</div>
              </div>
            </div>
          )}
        </div>

        {/* Category Distribution */}
        <div style={{
          background: 'white',
          padding: '2rem',
          borderRadius: '12px',
          marginBottom: '2rem',
          boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{color: '#2d5016', marginBottom: '1.5rem'}}>{t('complaintsByCategory')}</h3>
          {loading ? (
            <div style={{textAlign: 'center', padding: '2rem'}}>
              <div style={{fontSize: '2rem', marginBottom: '1rem'}}>⏳</div>
              <p>Loading category data...</p>
            </div>
          ) : analytics.categoryStats.length === 0 ? (
            <div style={{textAlign: 'center', padding: '2rem', color: '#666'}}>
              <div style={{fontSize: '2rem', marginBottom: '1rem'}}>📭</div>
              <p>No complaint data available for analysis</p>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '2rem'
            }}>
              {analytics.categoryStats.map((item, index) => (
                <div key={index} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '1rem',
                  background: '#f8f9fa',
                  borderRadius: '8px'
                }}>
                  <div style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '50%',
                    background: getCategoryColor(item.category),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontWeight: 'bold',
                    fontSize: '1.2rem'
                  }}>
                    {item.count}
                  </div>
                  <div style={{flex: 1}}>
                    <h4 style={{margin: '0 0 0.5rem 0', color: '#333'}}>{item.category}</h4>
                    <div style={{
                      background: '#e9ecef',
                      height: '8px',
                      borderRadius: '4px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        background: getCategoryColor(item.category),
                        height: '100%',
                        width: `${item.percentage}%`,
                        transition: 'width 0.3s'
                      }}></div>
                    </div>
                    <p style={{margin: '0.5rem 0 0 0', color: '#666', fontSize: '0.9rem'}}>
                      {item.percentage}% of total complaints
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>


        {/* Key Insights */}
        <div style={{
          background: 'white',
          padding: '2rem',
          borderRadius: '12px',
          boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{color: '#2d5016', marginBottom: '1.5rem'}}>{t('keyInsights')}</h3>
          
          {loading ? (
            <div style={{textAlign: 'center', padding: '2rem'}}>
              <div style={{fontSize: '2rem', marginBottom: '1rem'}}>⏳</div>
              <p>Loading insights...</p>
            </div>
          ) : analytics.categoryStats.length === 0 ? (
            <div style={{textAlign: 'center', padding: '2rem', color: '#666'}}>
              <div style={{fontSize: '2rem', marginBottom: '1rem'}}>💡</div>
              <p>No data available for insights generation</p>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '1.5rem'
            }}>
              {/* Most Common Issue */}
              {analytics.categoryStats.length > 0 && (
                <div style={{
                  padding: '1.5rem',
                  background: '#e8f5e8',
                  borderRadius: '8px',
                  border: '1px solid #27ae60'
                }}>
                  <h4 style={{color: '#27ae60', marginBottom: '0.5rem'}}>🎯 Most Common Issue</h4>
                  <p style={{color: '#333', margin: 0}}>
                    {analytics.categoryStats[0].category} complaints make up {analytics.categoryStats[0].percentage}% of all issues. 
                    Consider prioritizing {analytics.categoryStats[0].category.toLowerCase()} infrastructure improvements.
                  </p>
                </div>
              )}
              
              {/* Fastest Response */}
              {analytics.responseTimeByCategory.length > 0 && (
                <div style={{
                  padding: '1.5rem',
                  background: '#fff3cd',
                  borderRadius: '8px',
                  border: '1px solid #f39c12'
                }}>
                  <h4 style={{color: '#f39c12', marginBottom: '0.5rem'}}>⚡ Fastest Response</h4>
                  <p style={{color: '#333', margin: 0}}>
                    {analytics.responseTimeByCategory[0].category} issues have the fastest average response time at {analytics.responseTimeByCategory[0].avgTime} hours.
                    Great work on {analytics.responseTimeByCategory[0].category.toLowerCase()} services!
                  </p>
                </div>
              )}
              
              {/* Needs Attention */}
              {analytics.responseTimeByCategory.length > 0 && (
                <div style={{
                  padding: '1.5rem',
                  background: '#f8d7da',
                  borderRadius: '8px',
                  border: '1px solid #e74c3c'
                }}>
                  <h4 style={{color: '#e74c3c', marginBottom: '0.5rem'}}>🚨 Needs Attention</h4>
                  <p style={{color: '#333', margin: 0}}>
                    {analytics.responseTimeByCategory[analytics.responseTimeByCategory.length - 1].category} repairs take longest to resolve ({analytics.responseTimeByCategory[analytics.responseTimeByCategory.length - 1].avgTime}h average). 
                    Consider allocating more resources to {analytics.responseTimeByCategory[analytics.responseTimeByCategory.length - 1].category.toLowerCase()}.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Analytics;
