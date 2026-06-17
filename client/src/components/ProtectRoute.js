
import { Navigate } from "react-router-dom";

const AccessDenied = ({ role }) => (
  <div style={{
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '70vh',
    gap: '12px'
  }}>
    <div style={{ fontSize: '64px' }}>🚫</div>
    <h2 style={{ margin: 0, fontSize: '24px', color: '#c0392b' }}>Access Denied</h2>
    <p style={{ margin: 0, color: '#666', fontSize: '15px' }}>
      You don't have permission to view this page.
    </p>
    <p style={{ margin: 0, color: '#999', fontSize: '13px' }}>
      Logged in as: <strong>{role}</strong>
    </p>
  </div>
);

const ProtectedRoute = ({ selectedRole, allowedRoles, children }) => {

    if (!selectedRole) {
        return <Navigate to="/register" replace />;
    }

    if (!allowedRoles.includes(selectedRole)) {
        return <AccessDenied role={selectedRole} />;
    }

    return children;
};

export default ProtectedRoute;