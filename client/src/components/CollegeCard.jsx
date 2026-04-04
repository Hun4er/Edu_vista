import { Link } from 'react-router-dom';

const CollegeCard = ({ college }) => {
    return (
        <div className="card group hover:shadow-xl hover:-translate-y-1 transition-all duration-200 relative overflow-hidden">
            <Link to={`/colleges/${college._id}`} className="absolute inset-0 z-10" aria-label={`View details for ${college.name}`} />
            {/* Image */}
            <div className="relative overflow-hidden h-48">
                <img
                    src={college.image || 'https://images.unsplash.com/photo-1562774053-701939374585?w=800'}
                    alt={college.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    loading="lazy"
                />
                <div className="absolute top-3 right-3">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-white/90 backdrop-blur-sm rounded-lg text-xs font-semibold text-amber-600 shadow-sm">
                        ★ {college.rating.toFixed(1)}
                    </span>
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-dark-900/60 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-white/20 backdrop-blur-sm rounded-lg text-xs font-medium text-white">
                        📍 {college.location}
                    </span>
                </div>
            </div>

            {/* Content */}
            <div className="p-5">
                <h3 className="text-lg font-bold text-dark-900 mb-2 line-clamp-1 group-hover:text-primary-600 transition-colors">
                    {college.name}
                </h3>
                <p className="text-sm text-dark-500 mb-3 line-clamp-2">
                    {college.description}
                </p>

                {/* Courses tags */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                    {college.courses?.slice(0, 3).map((course) => (
                        <span
                            key={course}
                            className="px-2 py-0.5 bg-primary-50 text-primary-700 text-xs font-medium rounded-md"
                        >
                            {course}
                        </span>
                    ))}
                    {college.courses?.length > 3 && (
                        <span className="px-2 py-0.5 bg-dark-100 text-dark-500 text-xs font-medium rounded-md">
                            +{college.courses.length - 3} more
                        </span>
                    )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-dark-100 mb-3">
                    <div>
                        <p className="text-xs text-dark-400">Annual Fees</p>
                        <p className="text-lg font-bold text-dark-900">₹{(college.fees / 1000).toFixed(0)}K</p>
                    </div>
                </div>
                
                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-2 mt-2 relative z-20">
                    <Link
                        to={`/colleges/${college._id}`}
                        className="btn-primary !px-3 !py-1.5 !text-xs flex-1 text-center"
                    >
                        View Details
                    </Link>
                    <Link
                        to={`/compare?college=${college._id}`}
                        className="inline-flex items-center justify-center px-3 py-1.5 text-xs font-semibold text-primary-700 bg-primary-50 rounded-xl border border-primary-200 hover:bg-primary-100 transition-all duration-300 flex-1 text-center"
                    >
                        Compare
                    </Link>
                    <Link
                        to="/chat"
                        className="inline-flex items-center justify-center px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 rounded-xl border border-emerald-200 hover:bg-emerald-100 transition-all duration-300 w-full text-center mt-1 sm:mt-0 sm:w-auto flex-1"
                    >
                        Chat with Student
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default CollegeCard;
