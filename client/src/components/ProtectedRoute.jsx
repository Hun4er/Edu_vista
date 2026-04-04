import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from './Loader';

const ProtectedRoute = ({ children, role }) => {
    const { user, activeRole, loading } = useAuth();

    if (loading) return <Loader />;

    if (!user) return <Navigate to="/login" replace />;

    // role can be a string or array of allowed roles
    if (role) {
        const allowedRoles = Array.isArray(role) ? role : [role];
        
        let isAuthorized = allowedRoles.includes(user.role);
        
        // Crossover: if 'volunteer' is needed, also allow approved volunteers
        if (allowedRoles.includes('volunteer') && (user.role === 'volunteer' || user.isApprovedVolunteer)) {
            isAuthorized = true;
        }

        // Stricter view-based check: if we are in a specific view, ensure it matches
        // e.g. if child is VolunteerDashboard, role will be 'volunteer', so activeRole must be 'volunteer'
        if (isAuthorized && !allowedRoles.includes(activeRole) && user.role !== 'admin') {
            isAuthorized = false;
        }

        if (!isAuthorized) {
            // Redirect to appropriate dashboard based on status
            const redirectPath = user.role === 'admin' ? '/admin/dashboard'
                : activeRole === 'volunteer' ? '/volunteer/dashboard'
                    : '/student/dashboard';
            return <Navigate to={redirectPath} replace />;
        }
    }

    return children;
};

export default ProtectedRoute;
