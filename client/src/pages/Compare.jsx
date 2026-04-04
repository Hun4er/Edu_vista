import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import Loader from '../components/Loader';

// Utility for deterministic mock data to provide required UI attributes
const getMockData = (id) => {
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
        hash = id.charCodeAt(i) + ((hash << 5) - hash);
    }
    const absHash = Math.abs(hash);
    
    return {
        established: 1950 + (absHash % 70),
        ownership: absHash % 3 === 0 ? 'Government' : 'Private',
        placementRate: 70 + (absHash % 30),
        highestPackage: 8 + (absHash % 42),
        campusSize: 50 + (absHash % 450),
        hostel: absHash % 5 !== 0 ? 'Available' : 'Not Available'
    };
};

const Compare = () => {
    const [colleges, setColleges] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState([null, null]);

    useEffect(() => {
        const fetchAll = async () => {
            try {
                const { data } = await API.get('/colleges?limit=50');
                setColleges(data.colleges);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchAll();
    }, []);

    const handleSelect = (index, collegeId) => {
        const newSelected = [...selected];
        newSelected[index] = colleges.find((c) => c._id === collegeId) || null;
        setSelected(newSelected);
    };

    const handleReset = () => {
        setSelected([null, null]);
    };

    if (loading) return <div className="pt-20"><Loader /></div>;

    const renderCourseTags = (courses) => {
        const maxDisplay = 3;
        const displayed = courses.slice(0, maxDisplay);
        const remaining = courses.length - maxDisplay;

        return (
            <div className="flex flex-wrap gap-2">
                {displayed.map((c, i) => (
                    <span key={i} className="px-2 py-1 rounded bg-purple-100 text-purple-700 text-sm whitespace-nowrap">
                        {c}
                    </span>
                ))}
                {remaining > 0 && (
                    <span className="px-2 py-1 rounded bg-dark-100 text-dark-600 text-sm whitespace-nowrap shadow-sm">
                        +{remaining} more
                    </span>
                )}
            </div>
        );
    };

    const c1 = selected[0];
    const c2 = selected[1];
    
    let mock1, mock2;
    if (c1 && c2) {
        mock1 = getMockData(c1._id);
        mock2 = getMockData(c2._id);
    }

    // Helper for advantages text
    const getAdvantages = (college, mockData, otherMockData, otherCollege) => {
        const advantages = [];
        if (college.fees < otherCollege.fees) advantages.push("More affordable fees");
        if (college.rating > otherCollege.rating) advantages.push("Higher student rating");
        if (college.courses.length > otherCollege.courses.length) advantages.push("More course variations");
        if (mockData.placementRate > otherMockData.placementRate) advantages.push("Better placement rate");
        if (mockData.highestPackage > otherMockData.highestPackage) advantages.push("Higher top salary package");
        if (mockData.campusSize > otherMockData.campusSize) advantages.push("Larger campus size");
        
        if (advantages.length === 0) advantages.push("Strong community network");
        if (advantages.length === 1) advantages.push("Excellent reputation");
        return advantages;
    };

    return (
        <div className="pt-20 pb-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
                <div className="mb-10">
                    <h1 className="section-title mb-3">
                        Compare <span className="gradient-text">Colleges</span>
                    </h1>
                    <p className="section-subtitle mx-auto">
                        Select two colleges to compare them side-by-side across key parameters.
                    </p>
                </div>

                {/* Selectors */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 bg-white p-6 justify-center rounded-2xl shadow-sm border border-dark-100 text-left">
                    {[0, 1].map((i) => (
                        <div key={i} className="flex flex-col">
                            <label className="text-sm font-semibold text-dark-600 mb-2">College {i + 1}</label>
                            <select
                                value={selected[i]?._id || ''}
                                onChange={(e) => handleSelect(i, e.target.value)}
                                className="input-field text-base w-full p-3 rounded-lg border border-dark-200 focus:ring-2 focus:ring-primary-500 transition-shadow"
                            >
                                <option value="">Select College {i + 1}</option>
                                {colleges.map((c) => (
                                    <option key={c._id} value={c._id}>{c.name}</option>
                                ))}
                            </select>
                        </div>
                    ))}
                </div>

                {/* Comparison Content */}
                {c1 && c2 ? (
                    <div className="space-y-8 animate-fade-in text-left">
                        {/* Preview Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {[c1, c2].map((col, idx) => (
                                <div key={idx} className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6 flex flex-col sm:flex-row items-center sm:items-start gap-6 border border-dark-100">
                                    <img 
                                        src={col.image || 'https://images.unsplash.com/photo-1562774053-701939374585?w=800'} 
                                        alt={col.name} 
                                        className="w-32 h-32 rounded-lg object-cover shadow-sm bg-dark-50"
                                    />
                                    <div className="flex-1 text-center sm:text-left">
                                        <h3 className="text-xl font-bold text-dark-800 mb-2">{col.name}</h3>
                                        <p className="text-dark-500 text-sm mb-3 flex items-center justify-center sm:justify-start gap-1">
                                            <span>📍</span> {col.location}
                                        </p>
                                        <div className="flex flex-wrap justify-center sm:justify-start gap-3 text-sm">
                                            <span className="bg-amber-100 text-amber-800 px-2 py-1 rounded font-medium">
                                                ★ {col.rating.toFixed(1)}
                                            </span>
                                            <span className="bg-green-100 text-green-800 px-2 py-1 rounded font-medium">
                                                ₹{(col.fees / 100000).toFixed(2)}L / yr
                                            </span>
                                            <span className="bg-primary-50 text-primary-700 px-2 py-1 rounded font-medium">
                                                {col.courses.length} Courses
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Comparison Table */}
                        <div className="bg-white rounded-2xl shadow-md border border-dark-100 overflow-hidden relative">
                            {/* Scroll hint for extreme mobile */}
                            <div className="absolute top-0 right-0 bottom-0 w-8 bg-gradient-to-l from-white to-transparent pointer-events-none sm:hidden"></div>
                            
                            <div className="overflow-x-auto custom-scrollbar">
                                <table className="w-full min-w-[600px] md:min-w-[800px]">
                                    <thead>
                                        <tr className="bg-dark-50 border-b border-dark-100">
                                            <th className="px-4 md:px-6 py-4 md:py-5 text-left text-xs md:text-sm font-bold text-dark-700 w-1/4 uppercase tracking-wider sticky left-0 bg-dark-50 z-10 shadow-[1px_0_0_0_#f3f4f6]">Parameter</th>
                                            <th className="px-4 md:px-6 py-4 md:py-5 text-left text-sm md:text-base font-bold text-primary-700 w-3/8">{c1.name}</th>
                                            <th className="px-4 md:px-6 py-4 md:py-5 text-left text-sm md:text-base font-bold text-accent-700 w-3/8">{c2.name}</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-dark-100">
                                        {/* Basic Info */}
                                        <tr className="hover:bg-dark-50 transition-colors group">
                                            <td className="px-4 md:px-6 py-3 md:py-4 text-xs md:text-sm font-semibold text-dark-600 sticky left-0 bg-white group-hover:bg-dark-50 z-10 shadow-[1px_0_0_0_#f3f4f6]">Location</td>
                                            <td className="px-4 md:px-6 py-3 md:py-4 text-sm text-dark-800">{c1.location}</td>
                                            <td className="px-4 md:px-6 py-3 md:py-4 text-sm text-dark-800">{c2.location}</td>
                                        </tr>
                                        <tr className="hover:bg-dark-50 transition-colors group">
                                            <td className="px-4 md:px-6 py-3 md:py-4 text-xs md:text-sm font-semibold text-dark-600 sticky left-0 bg-white group-hover:bg-dark-50 z-10 shadow-[1px_0_0_0_#f3f4f6]">Established Year</td>
                                            <td className="px-4 md:px-6 py-3 md:py-4 text-sm text-dark-800">{mock1.established}</td>
                                            <td className="px-4 md:px-6 py-3 md:py-4 text-sm text-dark-800">{mock2.established}</td>
                                        </tr>
                                        <tr className="hover:bg-dark-50 transition-colors group">
                                            <td className="px-4 md:px-6 py-3 md:py-4 text-xs md:text-sm font-semibold text-dark-600 sticky left-0 bg-white group-hover:bg-dark-50 z-10 shadow-[1px_0_0_0_#f3f4f6]">Ownership</td>
                                            <td className="px-4 md:px-6 py-3 md:py-4 text-sm text-dark-800">{mock1.ownership}</td>
                                            <td className="px-4 md:px-6 py-3 md:py-4 text-sm text-dark-800">{mock2.ownership}</td>
                                        </tr>
                                        
                                        {/* Cost & Value */}
                                        <tr className="hover:bg-dark-50 transition-colors group">
                                            <td className="px-4 md:px-6 py-3 md:py-4 text-xs md:text-sm font-semibold text-dark-600 sticky left-0 bg-white group-hover:bg-dark-50 z-10 shadow-[1px_0_0_0_#f3f4f6]">Fees (Annual)</td>
                                            <td className={`px-4 md:px-6 py-3 md:py-4 text-sm font-bold ${c1.fees < c2.fees ? 'bg-green-50 text-green-700' : 'text-dark-800'}`}>
                                                ₹{c1.fees.toLocaleString('en-IN')}
                                                {c1.fees < c2.fees && ' (Lower)'}
                                            </td>
                                            <td className={`px-4 md:px-6 py-3 md:py-4 text-sm font-bold ${c2.fees < c1.fees ? 'bg-green-50 text-green-700' : 'text-dark-800'}`}>
                                                ₹{c2.fees.toLocaleString('en-IN')}
                                                {c2.fees < c1.fees && ' (Lower)'}
                                            </td>
                                        </tr>
                                        <tr className="hover:bg-dark-50 transition-colors group">
                                            <td className="px-4 md:px-6 py-3 md:py-4 text-xs md:text-sm font-semibold text-dark-600 sticky left-0 bg-white group-hover:bg-dark-50 z-10 shadow-[1px_0_0_0_#f3f4f6]">Rating</td>
                                            <td className={`px-4 md:px-6 py-3 md:py-4 text-sm font-bold ${c1.rating >= c2.rating ? 'bg-green-50 text-green-700' : 'text-dark-800'}`}>
                                                ★ {c1.rating.toFixed(1)} / 5
                                            </td>
                                            <td className={`px-4 md:px-6 py-3 md:py-4 text-sm font-bold ${c2.rating >= c1.rating ? 'bg-green-50 text-green-700' : 'text-dark-800'}`}>
                                                ★ {c2.rating.toFixed(1)} / 5
                                            </td>
                                        </tr>

                                        {/* Placements */}
                                        <tr className="hover:bg-dark-50 transition-colors group">
                                            <td className="px-4 md:px-6 py-3 md:py-4 text-xs md:text-sm font-semibold text-dark-600 sticky left-0 bg-white group-hover:bg-dark-50 z-10 shadow-[1px_0_0_0_#f3f4f6]">Placement Rate</td>
                                            <td className={`px-4 md:px-6 py-3 md:py-4 text-sm font-bold ${mock1.placementRate >= mock2.placementRate ? 'bg-green-50 text-green-700' : 'text-dark-800'}`}>
                                                {mock1.placementRate}%
                                            </td>
                                            <td className={`px-4 md:px-6 py-3 md:py-4 text-sm font-bold ${mock2.placementRate >= mock1.placementRate ? 'bg-green-50 text-green-700' : 'text-dark-800'}`}>
                                                {mock2.placementRate}%
                                            </td>
                                        </tr>
                                        <tr className="hover:bg-dark-50 transition-colors group">
                                            <td className="px-4 md:px-6 py-3 md:py-4 text-xs md:text-sm font-semibold text-dark-600 sticky left-0 bg-white group-hover:bg-dark-50 z-10 shadow-[1px_0_0_0_#f3f4f6]">Highest Package</td>
                                            <td className={`px-4 md:px-6 py-3 md:py-4 text-sm font-bold ${mock1.highestPackage >= mock2.highestPackage ? 'bg-green-50 text-green-700' : 'text-dark-800'}`}>
                                                ₹{mock1.highestPackage} LPA
                                            </td>
                                            <td className={`px-4 md:px-6 py-3 md:py-4 text-sm font-bold ${mock2.highestPackage >= mock1.highestPackage ? 'bg-green-50 text-green-700' : 'text-dark-800'}`}>
                                                ₹{mock2.highestPackage} LPA
                                            </td>
                                        </tr>

                                        {/* Infrastructure */}
                                        <tr className="hover:bg-dark-50 transition-colors group">
                                            <td className="px-4 md:px-6 py-3 md:py-4 text-xs md:text-sm font-semibold text-dark-600 sticky left-0 bg-white group-hover:bg-dark-50 z-10 shadow-[1px_0_0_0_#f3f4f6]">Campus Size</td>
                                            <td className={`px-4 md:px-6 py-3 md:py-4 text-sm font-medium ${mock1.campusSize >= mock2.campusSize ? 'bg-blue-50 text-blue-700' : 'text-dark-800'}`}>
                                                {mock1.campusSize} Acres
                                            </td>
                                            <td className={`px-4 md:px-6 py-3 md:py-4 text-sm font-medium ${mock2.campusSize >= mock1.campusSize ? 'bg-blue-50 text-blue-700' : 'text-dark-800'}`}>
                                                {mock2.campusSize} Acres
                                            </td>
                                        </tr>
                                        <tr className="hover:bg-dark-50 transition-colors group">
                                            <td className="px-4 md:px-6 py-3 md:py-4 text-xs md:text-sm font-semibold text-dark-600 sticky left-0 bg-white group-hover:bg-dark-50 z-10 shadow-[1px_0_0_0_#f3f4f6]">Hostel Availability</td>
                                            <td className="px-4 md:px-6 py-3 md:py-4 text-sm text-dark-800">{mock1.hostel}</td>
                                            <td className="px-4 md:px-6 py-3 md:py-4 text-sm text-dark-800">{mock2.hostel}</td>
                                        </tr>

                                        <tr className="hover:bg-dark-50 transition-colors group">
                                            <td className="px-4 md:px-6 py-3 md:py-4 text-xs md:text-sm font-semibold text-dark-600 sticky left-0 bg-white group-hover:bg-dark-50 z-10 shadow-[1px_0_0_0_#f3f4f6]">Virtual Tour</td>
                                            <td className="px-4 md:px-6 py-3 md:py-4 text-sm">
                                                {c1.virtualTourLink ? (
                                                    <a href={c1.virtualTourLink} target="_blank" rel="noopener noreferrer" className="text-primary-600 font-medium hover:underline">Available ↗</a>
                                                ) : (
                                                    <span className="text-dark-400">Not Available</span>
                                                )}
                                            </td>
                                            <td className="px-4 md:px-6 py-3 md:py-4 text-sm">
                                                {c2.virtualTourLink ? (
                                                    <a href={c2.virtualTourLink} target="_blank" rel="noopener noreferrer" className="text-accent-600 font-medium hover:underline">Available ↗</a>
                                                ) : (
                                                    <span className="text-dark-400">Not Available</span>
                                                )}
                                            </td>
                                        </tr>

                                        {/* Courses */}
                                        <tr className="hover:bg-dark-50 transition-colors group">
                                            <td className="px-4 md:px-6 py-3 md:py-4 text-xs md:text-sm font-semibold text-dark-600 sticky left-0 bg-white group-hover:bg-dark-50 z-10 shadow-[1px_0_0_0_#f3f4f6]">Total Courses</td>
                                            <td className="px-4 md:px-6 py-3 md:py-4 text-sm font-medium text-dark-800">{c1.courses.length} courses</td>
                                            <td className="px-4 md:px-6 py-3 md:py-4 text-sm font-medium text-dark-800">{c2.courses.length} courses</td>
                                        </tr>
                                        <tr className="hover:bg-dark-50 transition-colors group">
                                            <td className="px-4 md:px-6 py-3 md:py-4 text-xs md:text-sm font-semibold text-dark-600 sticky left-0 bg-white group-hover:bg-dark-50 z-10 shadow-[1px_0_0_0_#f3f4f6]">Top Courses</td>
                                            <td className="px-4 md:px-6 py-3 md:py-4">
                                                {renderCourseTags(c1.courses)}
                                            </td>
                                            <td className="px-4 md:px-6 py-3 md:py-4">
                                                {renderCourseTags(c2.courses)}
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Advantages Summary */}
                        <div className="bg-white rounded-2xl p-6 shadow-md border border-dark-100">
                            <h3 className="text-2xl font-bold text-center text-dark-800 mb-6">Key Advantages</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <h4 className="font-bold text-primary-700 text-lg border-b border-primary-100 pb-2">{c1.name}</h4>
                                    <ul className="space-y-2">
                                        {getAdvantages(c1, mock1, mock2, c2).map((adv, idx) => (
                                            <li key={idx} className="flex items-center gap-3 text-dark-700">
                                                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center text-xs font-bold">✓</span>
                                                <span>{adv}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="space-y-4">
                                    <h4 className="font-bold text-accent-700 text-lg border-b border-accent-100 pb-2">{c2.name}</h4>
                                    <ul className="space-y-2">
                                        {getAdvantages(c2, mock2, mock1, c1).map((adv, idx) => (
                                            <li key={idx} className="flex items-center gap-3 text-dark-700">
                                                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-accent-100 text-accent-600 flex items-center justify-center text-xs font-bold">✓</span>
                                                <span>{adv}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col md:flex-row justify-center items-center gap-4 mt-8">
                            <Link to={`/colleges/${c1._id}`} className="w-full md:w-auto px-6 py-3 rounded-xl border-2 border-primary-600 text-primary-700 font-bold hover:bg-primary-50 transition-colors text-center">
                                View {c1.name.split(' ')[0]} Details
                            </Link>
                            <button className="w-full md:w-auto px-8 py-3 rounded-xl bg-purple-600 text-white font-bold hover:bg-purple-700 shadow-md hover:shadow-lg transition-all">
                                Apply Now
                            </button>
                            <Link to={`/colleges/${c2._id}`} className="w-full md:w-auto px-6 py-3 rounded-xl border-2 border-accent-600 text-accent-700 font-bold hover:bg-accent-50 transition-colors text-center">
                                View {c2.name.split(' ')[0]} Details
                            </Link>
                        </div>
                        
                        <div className="flex justify-center mt-6">
                            <button 
                                onClick={handleReset}
                                className="text-dark-500 hover:text-dark-800 font-medium underline underline-offset-4 decoration-2 decoration-dark-300 hover:decoration-dark-600 transition-colors mb-4"
                            >
                                Compare Another College
                            </button>
                        </div>

                    </div>
                ) : (
                    <div className="text-center py-24 bg-white rounded-2xl border border-dark-100 shadow-sm mt-8">
                        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary-50 mb-6">
                            <span className="text-4xl text-primary-500">⚖️</span>
                        </div>
                        <h3 className="text-2xl font-bold text-dark-800 mb-3">Ready to Compare?</h3>
                        <p className="text-dark-500 max-w-md mx-auto">
                            To get started, select two colleges from the dropdowns above. We&apos;ll show you a detailed side-by-side comparison across key metrics.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Compare;
