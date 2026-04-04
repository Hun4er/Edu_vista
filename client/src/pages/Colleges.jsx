import { useState, useEffect } from 'react';
import { useSearchParams, useLocation } from 'react-router-dom';
import API from '../api/axios';
import CollegeCard from '../components/CollegeCard';
import Loader from '../components/Loader';

const Colleges = () => {
    const [colleges, setColleges] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);

    const [trendingColleges, setTrendingColleges] = useState([]);
    const [trendingLoading, setTrendingLoading] = useState(true);
    const [availableCourses, setAvailableCourses] = useState([]);

    const [searchParams] = useSearchParams();
    const locationObj = useLocation();

    // Filters
    const [search, setSearch] = useState('');
    const [sort, setSort] = useState('');
    const [minRating, setMinRating] = useState('');
    const [location, setLocation] = useState('');
    const [course, setCourse] = useState(searchParams.get('course') || '');
    const [stream, setStream] = useState(searchParams.get('stream') || '');
    const [maxFees, setMaxFees] = useState('');
    const [type, setType] = useState('');

    // Sync URL params to local state if they change (e.g. clicking footer links)
    useEffect(() => {
        const urlCourse = searchParams.get('course');
        const urlStream = searchParams.get('stream');
        if (urlCourse !== null && urlCourse !== course) setCourse(urlCourse);
        if (urlStream !== null && urlStream !== stream) setStream(urlStream);
        if (!urlCourse && !urlStream) {
            // Reset if user navigates to root /explore without params
            if (course) setCourse('');
            if (stream) setStream('');
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [locationObj.search]);

    const fetchColleges = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            params.set('page', page);
            params.set('limit', '9');
            if (search) params.set('search', search);
            if (sort) params.set('sort', sort);
            if (minRating) params.set('minRating', minRating);
            if (location) params.set('location', location);
            if (course) params.set('course', course);
            if (stream) params.set('stream', stream);
            if (maxFees) params.set('maxFees', maxFees);
            if (type) params.set('type', type);

            const { data } = await API.get(`/colleges?${params.toString()}`);
            setColleges(data.colleges);
            setTotalPages(data.totalPages);
            setTotal(data.total);
        } catch (err) {
            console.error('Failed to fetch colleges:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchTrendingColleges = async () => {
        setTrendingLoading(true);
        try {
            const { data } = await API.get('/colleges?sort=rating_desc&limit=5');
            setTrendingColleges(data.colleges);
        } catch (err) {
            console.error('Failed to fetch trending colleges:', err);
        } finally {
            setTrendingLoading(false);
        }
    };

    useEffect(() => {
        fetchColleges();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page, sort, minRating, location, course, stream, maxFees, type]);

    const fetchAvailableCourses = async () => {
        try {
            const { data } = await API.get('/courses');
            setAvailableCourses(data);
        } catch (err) {
            console.error('Failed to fetch master courses:', err);
        }
    };

    useEffect(() => {
        fetchTrendingColleges();
        fetchAvailableCourses();
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        setPage(1);
        fetchColleges();
    };

    const resetFilters = () => {
        setSearch('');
        setSort('');
        setMinRating('');
        setLocation('');
        setCourse('');
        setStream('');
        setMaxFees('');
        setType('');
        setPage(1);
    };

    const getHeading = () => {
        if (course) return <><span className="gradient-text">Top {course.toUpperCase()}</span> Colleges</>;
        if (stream) return <><span className="gradient-text">Top {stream.charAt(0).toUpperCase() + stream.slice(1)}</span> Colleges</>;
        return <>Explore <span className="gradient-text">Top Colleges</span></>;
    };

    return (
        <div className="pt-20 pb-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="text-center mb-10">
                    <h1 className="section-title mb-3">
                        {getHeading()}
                    </h1>
                    <p className="section-subtitle mx-auto">
                        Discover, compare, and apply to the best colleges across India.
                    </p>

                    {/* Trust Badges */}
                    <div className="flex flex-wrap gap-4 justify-center mt-6">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-dark-100 rounded-full text-sm font-medium text-dark-700 shadow-sm">
                            🎓 500+ Colleges
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-dark-100 rounded-full text-sm font-medium text-dark-700 shadow-sm">
                            👨‍🎓 100K+ Students
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-dark-100 rounded-full text-sm font-medium text-dark-700 shadow-sm">
                            ✅ Verified Reviews
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-dark-100 rounded-full text-sm font-medium text-dark-700 shadow-sm">
                            🇮🇳 Colleges Across India
                        </span>
                    </div>
                </div>

                {/* Filters */}
                <div className="bg-white rounded-2xl shadow-glass border border-dark-100 p-4 sm:p-6 mb-8">
                    <form onSubmit={handleSearch} className="flex flex-col gap-4">
                        <div className="flex flex-col sm:flex-row gap-3">
                            <div className="flex-1">
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search by college name..."
                                    className="input-field"
                                />
                            </div>
                            <button type="submit" className="btn-primary sm:w-auto w-full">
                                Search
                            </button>
                        </div>

                        {/* Additional Filters Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                            <select
                                value={location}
                                onChange={(e) => { setLocation(e.target.value); setPage(1); }}
                                className="input-field"
                            >
                                <option value="">Any Location</option>
                                <option value="Delhi">Delhi</option>
                                <option value="Mumbai">Mumbai</option>
                                <option value="Bangalore">Bangalore</option>
                                <option value="Chennai">Chennai</option>
                                <option value="Hyderabad">Hyderabad</option>
                                <option value="Pune">Pune</option>
                            </select>

                            <select
                                value={course}
                                onChange={(e) => { setCourse(e.target.value); setPage(1); }}
                                className="input-field"
                            >
                                <option value="">Any Course</option>
                                {availableCourses.map(c => (
                                    <option key={c._id} value={c.name}>{c.name}</option>
                                ))}
                                {/* Fallback if no master courses yet */}
                                {availableCourses.length === 0 && (
                                    <>
                                        <option value="B.Tech">B.Tech</option>
                                        <option value="MBA">MBA</option>
                                        <option value="BBA">BBA</option>
                                    </>
                                )}
                            </select>

                            <select
                                value={maxFees}
                                onChange={(e) => { setMaxFees(e.target.value); setPage(1); }}
                                className="input-field"
                            >
                                <option value="">Max Fees</option>
                                <option value="100000">₹1 Lakh / yr</option>
                                <option value="300000">₹3 Lakhs / yr</option>
                                <option value="500000">₹5 Lakhs / yr</option>
                                <option value="1000000">₹10 Lakhs / yr</option>
                                <option value="2000000">₹20 Lakhs / yr</option>
                            </select>

                            <select
                                value={minRating}
                                onChange={(e) => { setMinRating(e.target.value); setPage(1); }}
                                className="input-field"
                            >
                                <option value="">Min Rating</option>
                                <option value="4.5">4.5+ ★</option>
                                <option value="4">4.0+ ★</option>
                                <option value="3.5">3.5+ ★</option>
                                <option value="3">3.0+ ★</option>
                            </select>

                            <select
                                value={type}
                                onChange={(e) => { setType(e.target.value); setPage(1); }}
                                className="input-field"
                            >
                                <option value="">College Type</option>
                                <option value="Private">Private</option>
                                <option value="Government">Government</option>
                            </select>

                            <select
                                value={sort}
                                onChange={(e) => { setSort(e.target.value); setPage(1); }}
                                className="input-field sm:col-span-2 lg:col-span-1"
                            >
                                <option value="">Sort by</option>
                                <option value="fees_asc">Fees: Low → High</option>
                                <option value="fees_desc">Fees: High → Low</option>
                                <option value="rating_desc">Rating: High → Low</option>
                                <option value="rating_asc">Rating: Low → High</option>
                                <option value="name_asc">Name: A → Z</option>
                            </select>
                        </div>
                    </form>
                </div>

                {/* Results count */}
                {/* Trending Colleges Section */}
                {/* Trending Colleges Section */}
                {!trendingLoading && trendingColleges.length > 0 && page === 1 && !search && !location && !course && !stream && !maxFees && !type && !minRating && !sort && (
                    <div className="mb-12">
                        <h2 className="text-2xl font-bold text-dark-900 mb-6 flex items-center gap-2">
                            🔥 Trending Colleges
                        </h2>
                        <div className="flex overflow-x-auto gap-6 pb-4 snap-x snap-mandatory hide-scrollbar">
                            {trendingColleges.map((college) => (
                                <div key={college._id} className="min-w-[300px] sm:min-w-[350px] snap-start">
                                    <CollegeCard college={college} />
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Results count */}
                <p className="text-sm text-dark-500 mb-6">
                    Showing <span className="font-semibold text-dark-700">{colleges.length}</span> of <span className="font-semibold text-dark-700">{total}</span> colleges
                </p>

                {/* Grid */}
                {loading ? (
                    <Loader />
                ) : colleges.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-dark-100">
                        <p className="text-5xl mb-4">🔍</p>
                        <h3 className="text-xl font-bold text-dark-700 mb-2">No colleges found</h3>
                        <p className="text-dark-500 mb-6">Try adjusting your filters or search term to see more results.</p>
                        <button onClick={resetFilters} className="btn-primary">
                            Reset Filters
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {colleges.map((college) => (
                            <CollegeCard key={college._id} college={college} />
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 mt-10">
                        <button
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            disabled={page === 1}
                            className="px-4 py-2 text-sm font-medium rounded-xl border border-dark-200 hover:bg-dark-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                            ← Previous
                        </button>
                        {Array.from({ length: totalPages }, (_, i) => (
                            <button
                                key={i + 1}
                                onClick={() => setPage(i + 1)}
                                className={`w-10 h-10 text-sm font-medium rounded-xl transition-all ${page === i + 1
                                    ? 'bg-primary-600 text-white shadow-md'
                                    : 'border border-dark-200 hover:bg-dark-50'
                                    }`}
                            >
                                {i + 1}
                            </button>
                        ))}
                        <button
                            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                            disabled={page === totalPages}
                            className="px-4 py-2 text-sm font-medium rounded-xl border border-dark-200 hover:bg-dark-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                            Next →
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Colleges;
