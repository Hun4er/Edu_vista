const StatsCard = ({ icon, label, value, color = 'primary' }) => {
    const colorMap = {
        primary: 'from-primary-500 to-primary-600 shadow-primary-200',
        green: 'from-emerald-500 to-emerald-600 shadow-emerald-200',
        amber: 'from-amber-500 to-amber-600 shadow-amber-200',
        red: 'from-red-500 to-red-600 shadow-red-200',
        purple: 'from-purple-500 to-purple-600 shadow-purple-200',
        blue: 'from-blue-500 to-blue-600 shadow-blue-200',
    };

    return (
        <div className="bg-white rounded-2xl p-6 shadow-glass border border-dark-100 hover:shadow-glass-lg transition-all duration-300">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm font-medium text-dark-500 mb-1">{label}</p>
                    <p className="text-3xl font-bold text-dark-900">{value}</p>
                </div>
                <div className={`w-12 h-12 bg-gradient-to-br ${colorMap[color]} rounded-xl flex items-center justify-center shadow-lg`}>
                    <span className="text-xl text-white">{icon}</span>
                </div>
            </div>
        </div>
    );
};

export default StatsCard;
