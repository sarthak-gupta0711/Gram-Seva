import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';

function ProtectedRoute({ 
  children, 
  requiredRole = null, 
  requiredPermission = null,
  allowCitizenView = true,  // New prop to allow citizens to view content
  showAccessMessage = true  // Show helpful message for citizens
}) {
  const { user, loading, hasPermission, isCitizen, isAuthority } = useAuth();
  const { t } = useLanguage();

  // Show loading state
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>{t('loading')}</p>
      </div>
    );
  }

  // Check if user is logged in
  if (!user) {
    return (
      <div className="access-denied">
        <div className="access-denied-content">
          <h2>{t('accessDenied')}</h2>
          <p>{t('pleaseLoginToAccess')}</p>
          <button 
            className="btn-primary"
            onClick={() => window.location.href = '/'}
          >
            {t('goToHome')}
          </button>
        </div>
      </div>
    );
  }

  // Check role-based access (legacy support)
  if (requiredRole) {
    // Special handling for role-based restrictions
    if (requiredRole === 'authority' && !isAuthority) {
      if (allowCitizenView && isCitizen) {
        // Allow citizens to view but show notice
        return (
          <div className="protected-content">
            {showAccessMessage && (
              <div className="citizen-access-notice mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start">
                  <svg className="w-6 h-6 text-blue-500 mr-3 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                  <div>
                    <h3 className="text-blue-800 font-semibold mb-1">{t('citizenViewMode') || 'Citizen View Mode'}</h3>
                    <p className="text-blue-700 text-sm">
                      {t('citizenViewMessage') || 'You have view-only access to this content. Contact your village authority for any changes or new requests.'}
                    </p>
                  </div>
                </div>
              </div>
            )}
            {children}
          </div>
        );
      }
      
      // Deny access for non-authority users when citizens aren't allowed
      return (
        <div className="access-denied">
          <div className="access-denied-content">
            <h2>{t('insufficientPermissions')}</h2>
            <p>{t('authorityAccessRequired') || 'This section requires authority access.'}</p>
            <button 
              className="btn-primary"
              onClick={() => window.location.href = '/'}
            >
              {t('goToHome')}
            </button>
          </div>
        </div>
      );
    }
    
    // Check other specific roles
    if (user.role !== requiredRole) {
      return (
        <div className="access-denied">
          <div className="access-denied-content">
            <h2>{t('insufficientPermissions')}</h2>
            <p>{t('noPermissionToAccess')}</p>
            <button 
              className="btn-primary"
              onClick={() => window.location.href = '/'}
            >
              {t('goToHome')}
            </button>
          </div>
        </div>
      );
    }
  }

  // Check permission-based access (new system)
  if (requiredPermission) {
    if (!hasPermission(requiredPermission)) {
      // Special case: if it's a view permission and user can view, allow access
      if (requiredPermission.includes('View') && hasPermission('canView')) {
        return (
          <div className="protected-content">
            {showAccessMessage && isCitizen && (
              <div className="citizen-access-notice mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-start">
                  <svg className="w-6 h-6 text-green-500 mr-3 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                  <div>
                    <h3 className="text-green-800 font-semibold mb-1">{t('readOnlyAccess') || 'Read-Only Access'}</h3>
                    <p className="text-green-700 text-sm">
                      {t('readOnlyMessage') || 'You can view all information but cannot make changes. This helps you stay informed about village activities.'}
                    </p>
                  </div>
                </div>
              </div>
            )}
            {children}
          </div>
        );
      }
      
      return (
        <div className="access-denied">
          <div className="access-denied-content">
            <h2>{t('insufficientPermissions')}</h2>
            <p>{t('noPermissionToAccess')}</p>
            <div className="mt-4">
              <button 
                className="btn-primary mr-3"
                onClick={() => window.location.href = '/'}
              >
                {t('goToHome')}
              </button>
              {isCitizen && (
                <button 
                  className="btn-secondary"
                  onClick={() => alert(t('contactAuthorityMessage') || 'Please contact your village authority for access to this feature.')}
                >
                  {t('contactAuthority') || 'Contact Authority'}
                </button>
              )}
            </div>
          </div>
        </div>
      );
    }
  }

  // Access granted - render children
  return <div className="protected-content">{children}</div>;
}

// Convenience wrapper components for common use cases
export const AuthorityOnlyRoute = ({ children, allowCitizenView = true, showMessage = true }) => (
  <ProtectedRoute 
    requiredRole="authority" 
    allowCitizenView={allowCitizenView}
    showAccessMessage={showMessage}
  >
    {children}
  </ProtectedRoute>
);

export const EditPermissionRoute = ({ children, showMessage = true }) => (
  <ProtectedRoute 
    requiredPermission="canEdit"
    showAccessMessage={showMessage}
  >
    {children}
  </ProtectedRoute>
);

export const ViewOnlyRoute = ({ children }) => (
  <ProtectedRoute 
    requiredPermission="canView"
    showAccessMessage={false}
  >
    {children}
  </ProtectedRoute>
);

export const ManageReportsRoute = ({ children, allowCitizenView = true }) => (
  <ProtectedRoute 
    requiredPermission="canManageReports"
    allowCitizenView={allowCitizenView}
  >
    {children}
  </ProtectedRoute>
);

export default ProtectedRoute;