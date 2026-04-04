import { Outlet, Navigate } from 'react-router-dom';
import AdminSidebar from '../admin/components/AdminSidebar';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';

const AdminLayout = () => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <Loader />
            </div>
        );
    }

    if (!user || user.role !== 'admin') {
        return <Navigate to="/" replace />;
    }

    return (
        <div className="min-h-screen bg-[#F8F9FA] flex flex-col lg:flex-row">
            <AdminSidebar />
            
            {/* Main Content Space tracking alongside the 260px sidebar */}
            <main className="flex-1 lg:ml-[260px] transition-all min-w-0 flex flex-col pt-16 lg:pt-0">
                <Outlet />
            </main>
        </div>
    );
};

export default AdminLayout;
