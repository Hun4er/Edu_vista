import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api/axios';

const Home = () => {
    const navigate = useNavigate();
    const [colleges, setColleges] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);
    const [showResults, setShowResults] = useState(false);
    const searchRef = useRef(null);

    useEffect(() => {
        const fetchFeatured = async () => {
            try {
                const { data } = await API.get('/colleges?limit=4');
                setColleges(data.colleges || []);
            } catch (err) {
                console.error('Failed to fetch colleges:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchFeatured();
    }, []);

    // Close search results when clicking outside
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (searchRef.current && !searchRef.current.contains(e.target)) {
                setShowResults(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Live search as user types (debounced)
    useEffect(() => {
        if (!searchQuery.trim()) {
            setSearchResults([]);
            setShowResults(false);
            return;
        }
        const timer = setTimeout(async () => {
            setSearchLoading(true);
            try {
                const { data } = await API.get(`/colleges?search=${encodeURIComponent(searchQuery.trim())}&limit=6`);
                setSearchResults(data.colleges || []);
                setShowResults(true);
            } catch (err) {
                console.error('Search failed:', err);
            } finally {
                setSearchLoading(false);
            }
        }, 400);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            setShowResults(false);
            navigate(`/colleges?search=${encodeURIComponent(searchQuery.trim())}`);
        }
    };

    const renderStars = (rating) => {
        const stars = [];
        const full = Math.floor(rating);
        for (let i = 0; i < 5; i++) {
            stars.push(
                <span key={i} className={i < full ? 'text-yellow-400' : 'text-gray-300'}>★</span>
            );
        }
        return stars;
    };

    const volunteers = [
        { name: 'Rahul Sharma', course: 'BTech', year: '1st Year', rating: 5.1, reviews: 'Rating' },
        { name: 'Priya Singh', course: 'MBA', year: '2nd Year', rating: 5, reviews: 'Rating' },
        { name: 'Ashit Kumar', course: 'BCA', year: '3rd Year', rating: 4, reviews: '120 Ratings' },
    ];

    return (
        <div className="overflow-hidden bg-gray-50">
            {/* ─── Hero Section ─── */}
            <section className="relative pt-28 pb-20 md:pt-32 md:pb-28 bg-gradient-to-br from-purple-50 via-white to-purple-50 overflow-hidden">
                {/* Decorative blobs */}
                <div className="absolute top-20 right-10 w-64 h-64 bg-purple-200/30 rounded-full blur-3xl" />
                <div className="absolute bottom-10 left-10 w-48 h-48 bg-purple-300/20 rounded-full blur-3xl" />

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        {/* Left Content */}
                        <div>
                            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
                                Discover Your{' '}
                                <span className="text-purple-600">Dream College</span>
                            </h1>
                            <p className="text-lg text-gray-600 mb-8 max-w-lg leading-relaxed">
                                Virtual Gateway To Explore Any College & E-counselling
                            </p>

                            {/* Search Bar */}
                            <div ref={searchRef} className="relative max-w-lg mb-6">
                                <form onSubmit={handleSearch} className="flex items-center bg-white rounded-2xl shadow-lg shadow-purple-100/50 border border-gray-100 p-1.5">
                                    <div className="flex items-center flex-1 px-4">
                                        <svg className="w-5 h-5 text-gray-400 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                        </svg>
                                        <input
                                            type="text"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            onFocus={() => searchResults.length > 0 && setShowResults(true)}
                                            placeholder="Search Colleges, Courses, Exams..."
                                            className="w-full py-2.5 text-sm text-gray-700 placeholder-gray-400 focus:outline-none bg-transparent"
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        className="px-6 py-2.5 bg-purple-600 text-white text-sm font-semibold rounded-xl hover:bg-purple-700 transition-all duration-200 shadow-sm"
                                    >
                                        Search
                                    </button>
                                </form>

                                {/* Search Results Dropdown */}
                                {showResults && (
                                    <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50 animate-slide-down">
                                        {searchLoading ? (
                                            <div className="flex items-center justify-center py-8">
                                                <div className="w-6 h-6 border-3 border-purple-200 border-t-purple-600 rounded-full animate-spin" />
                                                <span className="ml-3 text-sm text-gray-500">Searching...</span>
                                            </div>
                                        ) : searchResults.length > 0 ? (
                                            <div>
                                                <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100">
                                                    <p className="text-xs font-semibold text-gray-500">{searchResults.length} result{searchResults.length !== 1 ? 's' : ''} found</p>
                                                </div>
                                                <ul className="max-h-80 overflow-y-auto">
                                                    {searchResults.map((college) => (
                                                        <li key={college._id}>
                                                            <Link
                                                                to={`/colleges/${college._id}`}
                                                                onClick={() => setShowResults(false)}
                                                                className="flex items-center gap-4 px-4 py-3 hover:bg-purple-50 transition-colors border-b border-gray-50 last:border-0"
                                                            >
                                                                <img
                                                                    src={college.image || 'https://images.unsplash.com/photo-1562774053-701939374585?w=100'}
                                                                    alt={college.name}
                                                                    className="w-12 h-12 rounded-xl object-cover flex-shrink-0"
                                                                />
                                                                <div className="flex-1 min-w-0">
                                                                    <p className="text-sm font-semibold text-gray-900 truncate">{college.name}</p>
                                                                    <div className="flex items-center gap-3 mt-0.5">
                                                                        <span className="text-xs text-gray-500">📍 {college.location}</span>
                                                                        <span className="text-xs text-yellow-500 font-medium">★ {college.rating?.toFixed(1)}</span>
                                                                        {college.fees && (
                                                                            <span className="text-xs text-gray-500">₹{(college.fees / 1000).toFixed(0)}K/yr</span>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                                <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                                </svg>
                                                            </Link>
                                                        </li>
                                                    ))}
                                                </ul>
                                                <Link
                                                    to={`/colleges?search=${encodeURIComponent(searchQuery)}`}
                                                    onClick={() => setShowResults(false)}
                                                    className="block px-4 py-3 text-center text-sm font-semibold text-purple-600 bg-purple-50 hover:bg-purple-100 transition-colors border-t border-gray-100"
                                                >
                                                    View all results →
                                                </Link>
                                            </div>
                                        ) : (
                                            <div className="py-8 text-center">
                                                <p className="text-3xl mb-2">🔍</p>
                                                <p className="text-sm font-medium text-gray-700">No colleges found</p>
                                                <p className="text-xs text-gray-400 mt-1">Try a different search term</p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* CTA Buttons */}
                            <div className="flex flex-wrap gap-3">
                                <Link
                                    to="/colleges"
                                    className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 text-white text-sm font-semibold rounded-xl hover:bg-purple-700 shadow-md shadow-purple-200 hover:shadow-lg transition-all duration-300"
                                >
                                    🎓 Explore Colleges
                                </Link>
                                <Link
                                    to="/e-counselling"
                                    className="inline-flex items-center gap-2 px-6 py-3 bg-white text-purple-700 text-sm font-semibold rounded-xl border-2 border-purple-200 hover:border-purple-300 hover:bg-purple-50 transition-all duration-300"
                                >
                                    📞 Book Free Counselling
                                </Link>
                            </div>
                        </div>

                        {/* Right Illustration */}
                        <div className="hidden lg:flex justify-center items-center">
                            <div className="relative">
                                <div className="w-80 h-80 bg-gradient-to-br from-purple-100 to-purple-200 rounded-full flex items-center justify-center">
                                    <div className="text-center">
                                        <div className="text-7xl mb-2">🎓</div>
                                        <div className="flex gap-3 justify-center mt-4">
                                            <div className="w-12 h-12 bg-white rounded-xl shadow-md flex items-center justify-center text-2xl animate-float">💬</div>
                                            <div className="w-12 h-12 bg-white rounded-xl shadow-md flex items-center justify-center text-2xl animate-float" style={{ animationDelay: '1s' }}>📊</div>
                                            <div className="w-12 h-12 bg-white rounded-xl shadow-md flex items-center justify-center text-2xl animate-float" style={{ animationDelay: '2s' }}>🏛️</div>
                                        </div>
                                    </div>
                                </div>
                                {/* Floating badges */}
                                <div className="absolute -top-4 -right-4 bg-white rounded-2xl shadow-lg px-4 py-2 animate-float">
                                    <span className="text-sm font-semibold text-purple-600">500+ Colleges</span>
                                </div>
                                <div className="absolute -bottom-4 -left-4 bg-white rounded-2xl shadow-lg px-4 py-2 animate-float" style={{ animationDelay: '1.5s' }}>
                                    <span className="text-sm font-semibold text-emerald-600">✓ Verified Data</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ─── Trust Section ─── */}
            <section className="py-16 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-2xl md:text-3xl font-bold text-center text-gray-900 mb-12">
                        Trusted by <span className="text-purple-600">Students Across India</span>
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 max-w-sm mx-auto sm:max-w-none">
                        {[
                            { icon: '✅', title: 'Verified', subtitle: 'College Data', color: 'bg-blue-50 border-blue-100' },
                            { icon: '👥', title: 'Real Student', subtitle: 'Volunteers', color: 'bg-purple-50 border-purple-100' },
                            { icon: '📊', title: 'Transparent', subtitle: 'Fees & Reviews', color: 'bg-emerald-50 border-emerald-100' },
                            { icon: '📍', title: 'Colleges', subtitle: 'Across India', color: 'bg-orange-50 border-orange-100' },
                        ].map((item, i) => (
                            <div key={i} className={`flex flex-col sm:flex-row items-center gap-4 p-5 rounded-2xl border ${item.color} transition-all duration-300 hover:shadow-md hover:-translate-y-1 text-center sm:text-left`}>
                                <div className="text-4xl sm:text-3xl flex-shrink-0 mb-1 sm:mb-0">{item.icon}</div>
                                <div>
                                    <p className="text-base sm:text-sm font-bold text-gray-900">{item.title}</p>
                                    <p className="text-sm sm:text-xs text-gray-500">{item.subtitle}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ─── Featured Colleges ─── */}
            <section className="py-16 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-2xl md:text-3xl font-bold text-center text-gray-900 mb-12">
                        Featured <span className="text-purple-600">Colleges</span>
                    </h2>

                    {loading ? (
                        <div className="flex justify-center py-12">
                            <div className="w-10 h-10 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" />
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {colleges.slice(0, 4).map((college) => (
                                <div key={college._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all duration-300 relative group">
                                    {/* Full Card Link Overlay */}
                                    <Link to={`/colleges/${college._id}`} className="absolute inset-0 z-10" aria-label={`View details for ${college.name}`} />
                                    
                                    {/* Image */}
                                    <div className="relative h-44 overflow-hidden">
                                        <img
                                            src={college.image || 'https://images.unsplash.com/photo-1562774053-701939374585?w=800'}
                                            alt={college.name}
                                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                                            loading="lazy"
                                        />
                                    </div>
                                    {/* Content */}
                                    <div className="p-4">
                                        <h3 className="text-base font-bold text-gray-900 mb-2 line-clamp-1">{college.name}</h3>
                                        <div className="flex items-center gap-1 text-xs text-gray-500 mb-1">
                                            <span>📍</span>
                                            <span>Location: {college.location}</span>
                                        </div>
                                        <div className="flex items-center gap-1 text-xs text-gray-500 mb-1">
                                            <span>🎓</span>
                                            <span>{college.courses?.slice(0, 2).join(', ') || 'Courses'}</span>
                                        </div>
                                        <div className="flex items-center gap-2 mb-3">
                                            <div className="flex text-xs">{renderStars(college.rating || 0)}</div>
                                            <span className="text-xs font-semibold text-gray-700">{college.rating?.toFixed(1) || '0.0'}</span>
                                        </div>
                                        <div className="flex gap-2 relative z-20">
                                            <Link
                                                to={`/colleges/${college._id}`}
                                                className="flex-1 text-center py-2 text-xs font-semibold text-purple-700 bg-purple-50 rounded-lg border border-purple-200 hover:bg-purple-100 transition-all"
                                            >
                                                View Details
                                            </Link>
                                            <Link
                                                to="/compare"
                                                className="flex-1 text-center py-2 text-xs font-semibold text-gray-700 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-all"
                                            >
                                                Compare
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* View All */}
                    <div className="text-center mt-10">
                        <Link
                            to="/colleges"
                            className="inline-flex items-center gap-2 px-8 py-3 bg-purple-600 text-white text-sm font-semibold rounded-full hover:bg-purple-700 shadow-md shadow-purple-200 hover:shadow-lg transition-all duration-300"
                        >
                            View All Colleges →
                        </Link>
                    </div>
                </div>
            </section>

            {/* ─── How EduVista Works ─── */}
            <section className="py-16 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-2xl md:text-3xl font-bold text-center text-gray-900 mb-12">
                        How <span className="text-purple-600">EduVista</span> Works
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[
                            { step: '01', icon: '🔍', title: 'Explore Colleges', desc: 'Browse hundreds of top colleges with detailed info, ratings & courses.', color: 'from-blue-500 to-blue-600' },
                            { step: '02', icon: '📊', title: 'Compare Colleges', desc: 'Side-by-side comparison of fees, ratings, courses & facilities.', color: 'from-purple-500 to-purple-600' },
                            { step: '03', icon: '💬', title: 'Talk to Volunteers', desc: 'Chat with real student volunteers who are currently studying there.', color: 'from-emerald-500 to-emerald-600' },
                            { step: '04', icon: '📝', title: 'Apply for Admission', desc: 'Submit your application directly through the platform in clicks.', color: 'from-orange-500 to-orange-600' },
                        ].map((item, i) => (
                            <div key={i} className="relative group p-6 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center sm:items-start sm:text-left">
                                <div className={`w-12 h-12 bg-gradient-to-br ${item.color} rounded-xl flex items-center justify-center text-2xl mb-4 shadow-md group-hover:scale-110 transition-transform duration-300`}>
                                    {item.icon}
                                </div>
                                <span className="absolute top-4 right-4 text-3xl font-extrabold text-gray-100 group-hover:text-purple-100 transition-colors">{item.step}</span>
                                <h3 className="text-base font-bold text-gray-900 mb-2">{item.title}</h3>
                                <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ─── SECTION 1: Compare Colleges ─── */}
            <section className="py-16 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-2xl md:text-3xl font-bold text-center text-gray-900 mb-4">
                        Compare <span className="text-purple-600">Colleges</span>
                    </h2>
                    <p className="text-center text-gray-500 mb-12 max-w-xl mx-auto">
                        Make informed decisions by comparing colleges side-by-side on fees, placements, ratings, and more.
                    </p>

                    <div className="max-w-3xl mx-auto">
                        <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow duration-300">
                            <div className="p-4 bg-purple-50 border-b border-purple-100 flex items-center gap-2">
                                <span className="text-lg">📊</span>
                                <p className="text-sm font-semibold text-gray-700">Compare Colleges Side-by-Side</p>
                            </div>
                            <div className="p-6">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                    {/* College 1 */}
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                                                <span className="text-sm font-bold text-purple-700">DU</span>
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-gray-900">Delhi University</p>
                                                <p className="text-xs text-gray-400">New Delhi</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between text-xs text-gray-500 py-1.5 border-b border-gray-50">
                                            <span>Placement Rating</span>
                                            <div className="flex text-yellow-400">★★★★☆</div>
                                        </div>
                                        <div className="flex items-center justify-between text-xs text-gray-500 py-1.5 border-b border-gray-50">
                                            <span>Annual Fees</span>
                                            <span className="font-semibold text-gray-700">₹1,00,000</span>
                                        </div>
                                        <div className="flex items-center justify-between text-xs text-gray-500 py-1.5">
                                            <span>Reviews</span>
                                            <span className="font-semibold text-gray-700">2,890+</span>
                                        </div>
                                    </div>

                                    {/* College 2 */}
                                    <div className="space-y-3 border-t sm:border-t-0 sm:border-l border-gray-100 pt-6 sm:pt-0 sm:pl-6">
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                                <span className="text-sm font-bold text-blue-700">IIT</span>
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-gray-900">IIT Bombay</p>
                                                <p className="text-xs text-gray-400">Mumbai</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between text-xs text-gray-500 py-1.5 border-b border-gray-50">
                                            <span>Placement Rating</span>
                                            <div className="flex text-yellow-400">★★★★★</div>
                                        </div>
                                        <div className="flex items-center justify-between text-xs text-gray-500 py-1.5 border-b border-gray-50">
                                            <span>Annual Fees</span>
                                            <span className="font-semibold text-gray-700">₹2,20,000</span>
                                        </div>
                                        <div className="flex items-center justify-between text-xs text-gray-500 py-1.5">
                                            <span>Reviews</span>
                                            <span className="font-semibold text-gray-700">5,330+</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="p-4 bg-gray-50 border-t border-gray-100">
                                <Link
                                    to="/compare"
                                    className="block w-full text-center py-3 bg-purple-600 text-white text-sm font-semibold rounded-xl hover:bg-purple-700 shadow-md shadow-purple-200 hover:shadow-lg transition-all duration-300"
                                >
                                    Start Comparing Colleges →
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ─── SECTION 2: Student Volunteers ─── */}
            <section className="py-16 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-2xl md:text-3xl font-bold text-center text-gray-900 mb-4">
                        Student <span className="text-purple-600">Volunteers</span>
                    </h2>
                    <p className="text-center text-gray-500 mb-12 max-w-xl mx-auto">
                        Connect with real students who are currently studying at your dream college.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
                        {volunteers.map((v, i) => (
                            <div key={i} className="bg-white rounded-xl border border-gray-100 shadow-md p-6 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                                {/* Avatar */}
                                <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-purple-200 rounded-full mx-auto mb-4 flex items-center justify-center">
                                    <span className="text-2xl">👤</span>
                                </div>
                                {/* Info */}
                                <h4 className="text-base font-bold text-gray-900 text-center mb-1">{v.name}</h4>
                                <p className="text-sm text-gray-500 text-center mb-2">{v.course} · {v.year}</p>
                                {/* Rating */}
                                <div className="flex items-center justify-center gap-1.5 mb-5">
                                    <div className="flex text-yellow-400 text-sm">{renderStars(Math.floor(v.rating))}</div>
                                    <span className="text-xs font-medium text-gray-500">{v.reviews}</span>
                                </div>
                                {/* Buttons */}
                                <div className="flex gap-2">
                                    <Link
                                        to="/chat"
                                        className="flex-1 text-center py-2.5 text-xs font-semibold text-white bg-purple-600 rounded-lg hover:bg-purple-700 shadow-sm transition-all duration-200"
                                    >
                                        💬 Chat Now
                                    </Link>
                                    <Link
                                        to="/chat"
                                        className="flex-1 text-center py-2.5 text-xs font-semibold text-purple-700 bg-purple-50 rounded-lg border border-purple-200 hover:bg-purple-100 transition-all duration-200"
                                    >
                                        View Profile
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ─── SECTION 3: Talk to Student Volunteers Banner ─── */}
            <section className="py-16 bg-gradient-to-r from-purple-600 to-purple-700">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <div className="w-16 h-16 bg-white/20 rounded-2xl mx-auto mb-6 flex items-center justify-center">
                        <span className="text-3xl">💬</span>
                    </div>
                    <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
                        Talk to Student Volunteers
                    </h2>
                    <p className="text-purple-100 mb-8 max-w-lg mx-auto leading-relaxed">
                        Get real guidance from students currently studying in your dream college. Ask about campus life, placements, hostel, and more.
                    </p>
                    <Link
                        to="/chat"
                        className="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-purple-700 text-sm font-semibold rounded-xl hover:bg-purple-50 shadow-lg hover:shadow-xl transition-all duration-300"
                    >
                        View All Volunteers →
                    </Link>
                </div>
            </section>

            {/* ─── SECTION 4: Free Admission Counselling ─── */}
            <section className="py-16 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-2xl md:text-3xl font-bold text-center text-gray-900 mb-12">
                        Free <span className="text-purple-600">Admission Counselling</span>
                    </h2>
                    <div className="grid lg:grid-cols-2 gap-10 items-center">
                        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
                            <h3 className="text-xl font-bold text-gray-900 mb-4">
                                Confused about choosing the right college?
                            </h3>
                            <p className="text-gray-600 mb-6 leading-relaxed max-w-xl">
                                EduVista experts help you find the best college based on your goals, budget, and location. Get personalized guidance from experienced admission counselors who have helped thousands of students.
                            </p>
                            <ul className="space-y-3 mb-8 text-left w-full max-w-md lg:max-w-none mx-auto lg:mx-0">
                                {[
                                    'Personalized college recommendations',
                                    'Course & career guidance',
                                    'Scholarship & financial aid advice',
                                    'Application support & mentoring',
                                ].map((item, i) => (
                                    <li key={i} className="flex items-center gap-3 text-sm text-gray-700">
                                        <span className="w-5 h-5 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                                            <span className="text-purple-600 text-xs">✓</span>
                                        </span>
                                        {item}
                                    </li>
                                ))}
                            </ul>
                            <Link
                                to="/e-counselling"
                                className="inline-flex items-center gap-2 px-7 py-3.5 bg-purple-600 text-white text-sm font-semibold rounded-xl hover:bg-purple-700 shadow-md shadow-purple-200 hover:shadow-lg transition-all duration-300"
                            >
                                📞 Book Free Counselling
                            </Link>
                        </div>
                        {/* Illustration */}
                        <div className="hidden lg:flex justify-center">
                            <div className="relative w-80 h-72 bg-gradient-to-br from-purple-50 to-purple-100 rounded-3xl flex items-center justify-center">
                                <div className="text-center">
                                    <div className="text-7xl mb-3">🎯</div>
                                    <p className="text-sm font-semibold text-purple-700">Expert Guidance</p>
                                    <p className="text-xs text-purple-500 mt-1">For Your Future</p>
                                </div>
                                <div className="absolute -top-3 -right-3 bg-white rounded-xl shadow-md px-3 py-2 animate-float">
                                    <span className="text-xs font-semibold text-emerald-600">✓ Free</span>
                                </div>
                                <div className="absolute -bottom-3 -left-3 bg-white rounded-xl shadow-md px-3 py-2 animate-float" style={{ animationDelay: '1s' }}>
                                    <span className="text-xs font-semibold text-purple-600">📖 1:1 Sessions</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
