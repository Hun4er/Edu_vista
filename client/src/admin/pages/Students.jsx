import { useState, useEffect } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import Loader from '../../components/Loader';
import { ShieldAlert, User, Ban, CheckCircle2 } from 'lucide-react';

const ManageUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchUsers = async () => {
        try {
            const { data } = await API.get('/users');
            setUsers(data);
        } catch (err) {
            toast.error('Failed to fetch users');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchUsers(); }, []);

    const handleToggleStatus = async (id, name, currentState) => {
        const action = currentState ? 'deactivate' : 'reactivate';
        if (!window.confirm(`Are you sure you want to ${action} user "${name}"?`)) return;
        try {
            await API.put(`/admin/students/${id}/deactivate`);
            toast.success(`User successfully ${action}d`);
            fetchUsers();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Action failed');
        }
    };

    if (loading) return <div className="pt-20"><Loader /></div>;

    const students = users.filter((u) => u.role === 'student');
    const admins = users.filter((u) => u.role === 'admin');

    return (
        <div className="p-4 sm:p-6 lg:p-8 w-full">
            <div className="max-w-7xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">Manage Students</h1>
                    <p className="text-gray-500 mt-1">{students.length} total students registered</p>
                </div>

                <div className="bg-white rounded-2xl shadow-glass border border-dark-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead><tr className="bg-dark-50 border-b border-dark-100">
                                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-500 uppercase tracking-wider">User</th>
                                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-500 uppercase tracking-wider hidden sm:table-cell">Email</th>
                                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-500 uppercase tracking-wider">Role</th>
                                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">Status</th>
                                <th className="text-right py-4 px-6 text-sm font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr></thead>
                            <tbody>
                                {students.map((u) => (
                                    <tr key={u._id} className="border-b border-dark-50 hover:bg-dark-50 transition-colors">
                                        <td className="py-4 px-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm">
                                                    <span className="text-white text-sm font-bold">{u.name?.charAt(0).toUpperCase()}</span>
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-sm font-bold text-gray-900 truncate">{u.name}</p>
                                                    <p className="text-xs text-gray-400 sm:hidden truncate">{u.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4 px-6 text-sm text-gray-600 hidden sm:table-cell">{u.email}</td>
                                        <td className="py-4 px-6">
                                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold border ${u.role === 'admin' ? 'bg-purple-50 border-purple-200 text-purple-700' : 'bg-blue-50 border-blue-200 text-blue-700'}`}>
                                                {u.role === 'admin' ? <ShieldAlert className="w-3 h-3" /> : <User className="w-3 h-3" />}
                                                {u.role}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 hidden md:table-cell">
                                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold border ${(u.isActive !== false) ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
                                                {(u.isActive !== false) ? <CheckCircle2 className="w-3 h-3" /> : <Ban className="w-3 h-3" />}
                                                {(u.isActive !== false) ? 'Active' : 'Deactivated'}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 text-right">
                                            {u.role !== 'admin' ? (
                                                <button
                                                    onClick={() => handleToggleStatus(u._id, u.name, u.isActive !== false)}
                                                    className={`px-3 py-1.5 text-xs font-bold border rounded-lg transition-colors ${
                                                        (u.isActive !== false) 
                                                        ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100' 
                                                        : 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100'
                                                    }`}
                                                >
                                                    {(u.isActive !== false) ? 'Deactivate' : 'Reactivate'}
                                                </button>
                                            ) : (
                                                <span className="text-xs font-bold text-gray-400 bg-gray-100 px-3 py-1.5 rounded-lg">Protected</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ManageUsers;
