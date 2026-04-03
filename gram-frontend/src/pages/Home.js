import { Link } from "react-router-dom";
import { useLanguage } from "../contexts/LanguageContext";
import { useAuth } from "../contexts/AuthContext";
import { useDashboardData } from "../hooks/useDashboardData";

export default function Home() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { stats, recentIssues, loading } = useDashboardData(30000);

  const serviceCategories = [
    { name: "Water", icon: "💧", color: "#3498db" },
    { name: "Electricity", icon: "⚡", color: "#f39c12" },
    { name: "Roads", icon: "🛣️", color: "#8b4513" },
    { name: "Healthcare", icon: "❤️", color: "#e74c3c" },
    { name: "Education", icon: "🎓", color: "#3498db" },
    { name: "Sanitation", icon: "🧹", color: "#27ae60" },
    { name: "Safety & Security", icon: "🛡️", color: "#9b59b6" },
    { name: "Environment", icon: "🌿", color: "#27ae60" }
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <h1>{t('heroTitle')}</h1>
            <div className="subtitle">{t('heroSubtitle')}</div>
            <p className="description">
              {t('heroDescription')}
            </p>
            <div className="hero-buttons">
              <Link to="/complaint" className="btn btn-primary">
                ➕ {t('placeRequest')}
              </Link>
              <Link to="/track" className="btn btn-secondary">
                🔍 {t('trackRequest')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Live Dashboard Stats */}
      <section className="dashboard-stats">
        <div className="container">
          <h2 className="section-title" style={{color: '#2d5016', marginBottom: '2rem'}}>
            {t('liveDashboard')} 
            <span style={{fontSize: '0.8rem', color: '#666'}}> (Real-time Data)</span>
          </h2>
          
          {loading ? (
            <div style={{textAlign: 'center', padding: '2rem'}}>
              <div style={{fontSize: '2rem', marginBottom: '1rem'}}>⏳</div>
              <p>Loading dashboard data...</p>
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
                <div className="stat-label">{t('avgResponseTime')}</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">⚠️</div>
                <div className="stat-number">{stats.pendingIssues}</div>
                <div className="stat-label">{t('pendingIssues')}</div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Service Categories */}
      <section className="service-categories">
        <div className="container">
          <h2 className="section-title">{t('serviceCategories')}</h2>
          <div className="categories-grid">
            {serviceCategories.map((category, index) => (
              <div key={index} className="category-card" onClick={() => window.location.href = '/complaint'}>
                <span className="category-icon">{category.icon}</span>
                <h3>{t(category.name.toLowerCase())}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Issues */}
      <section className="recent-issues">
        <div className="container">
          <h2 className="section-title">
            {t('recentIssues')}
            <span style={{fontSize: '0.8rem', color: '#666'}}> (Latest Reports)</span>
          </h2>
          <div className="issues-list">
            {loading ? (
              <div style={{textAlign: 'center', padding: '2rem'}}>
                <div style={{fontSize: '2rem', marginBottom: '1rem'}}>⏳</div>
                <p>Loading recent issues...</p>
              </div>
            ) : recentIssues.length === 0 ? (
              <div style={{textAlign: 'center', padding: '2rem', color: '#666'}}>
                <div style={{fontSize: '2rem', marginBottom: '1rem'}}>📭</div>
                <p>{user ? 'No recent issues found.' : 'No public issues to display.'}</p>
              </div>
            ) : (
              recentIssues.map((issue, index) => (
                <div key={index} className="issue-card">
                  <div className="issue-header">
                    <div>
                      <div className="issue-title">Request #{issue.id}: {issue.title}</div>
                      <div className="issue-meta">Reported by: {issue.reporter}</div>
                    </div>
                    <div className="issue-time">{issue.time}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
