import { useAuth } from '../context/AuthContext';

const Profile = () => {
    const { user } = useAuth();

    return (
        <div className="pt-20 pb-12">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-2xl sm:text-3xl font-bold text-dark-900 mb-8">My Profile</h1>

                <div className="bg-white rounded-2xl shadow-glass border border-dark-100 overflow-hidden">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-primary-600 to-accent-600 p-8">
                        <div className="flex items-center gap-5">
                            <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                                <span className="text-3xl font-bold text-white">
                                    {user?.name?.charAt(0).toUpperCase()}
                                </span>
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-white">{user?.name}</h2>
                                <p className="text-white/80 mt-0.5">{user?.email}</p>
                                <span className="inline-flex items-center px-3 py-1 mt-2 bg-white/20 backdrop-blur-sm rounded-full text-xs font-medium text-white capitalize">
                                    {user?.role}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Details */}
                    <div className="p-6 sm:p-8 space-y-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-dark-400 mb-1">Full Name</label>
                                <p className="text-lg font-semibold text-dark-900">{user?.name}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-dark-400 mb-1">Email Address</label>
                                <p className="text-lg font-semibold text-dark-900">{user?.email}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-dark-400 mb-1">Role</label>
                                <p className="text-lg font-semibold text-dark-900 capitalize">{user?.role}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-dark-400 mb-1">Member Since</label>
                                <p className="text-lg font-semibold text-dark-900">
                                    {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
