import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../api/axios';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';

// We load pannellum from CDN (added in index.html)
// The pannellum global is available after the script loads

const VirtualTour = () => {
    const { id } = useParams();
    const [college, setCollege] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeIndex, setActiveIndex] = useState(0);
    const [fullscreen, setFullscreen] = useState(false);
    const viewerRef = useRef(null);
    const pannellumInstance = useRef(null);

    useEffect(() => {
        const fetchCollege = async () => {
            try {
                const { data } = await API.get(`/colleges/${id}`);
                setCollege(data);
            } catch (err) {
                toast.error('Failed to load college');
            } finally {
                setLoading(false);
            }
        };
        fetchCollege();
    }, [id]);

    // Build unified media list from tourMedia + tourImages fallback
    const getMediaList = () => {
        if (!college) return [];

        // If tourMedia exists and has items, use it
        if (college.tourMedia && college.tourMedia.length > 0) {
            return college.tourMedia;
        }

        // Fallback: convert tourImages to media objects
        const images = college.tourImages?.length > 0
            ? college.tourImages
            : [college.image || 'https://images.unsplash.com/photo-1562774053-701939374585?w=1200'];

        return images.map((url, i) => ({
            url,
            type: 'image',
            label: spotLabels[i] || `Campus View ${i + 1}`,
        }));
    };

    const spotLabels = [
        'Main Campus Entrance',
        'Academic Block & Library',
        'Research & Innovation Center',
        'Student Recreation Zone',
        'Auditorium & Event Hall',
    ];

    // Initialize/update pannellum for 360° images
    useEffect(() => {
        const mediaList = getMediaList();
        const currentMedia = mediaList[activeIndex];

        if (!currentMedia || currentMedia.type !== '360image') {
            // Destroy pannellum if switching away from 360
            if (pannellumInstance.current) {
                pannellumInstance.current.destroy();
                pannellumInstance.current = null;
            }
            return;
        }

        // Wait for DOM element
        const initPannellum = () => {
            if (!viewerRef.current) return;
            if (!window.pannellum) {
                // pannellum script not loaded yet, retry
                setTimeout(initPannellum, 200);
                return;
            }

            // Destroy previous instance
            if (pannellumInstance.current) {
                pannellumInstance.current.destroy();
                pannellumInstance.current = null;
            }

            try {
                pannellumInstance.current = window.pannellum.viewer(viewerRef.current, {
                    type: 'equirectangular',
                    panorama: currentMedia.url,
                    autoLoad: true,
                    autoRotate: -2,
                    compass: true,
                    showZoomCtrl: true,
                    showFullscreenCtrl: false,
                    mouseZoom: true,
                    pitch: 10,
                    yaw: 180,
                    hfov: 100,
                    minHfov: 50,
                    maxHfov: 120,
                    hotSpotDebug: false,
                });
            } catch (err) {
                console.error('Pannellum init error:', err);
            }
        };

        // Small delay to ensure DOM exists
        setTimeout(initPannellum, 100);

        return () => {
            if (pannellumInstance.current) {
                pannellumInstance.current.destroy();
                pannellumInstance.current = null;
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeIndex, college]);

    // Load pannellum script dynamically
    useEffect(() => {
        if (window.pannellum) return;

        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum.js';
        script.async = true;
        document.head.appendChild(script);

        return () => {
            // Don't remove script on cleanup
        };
    }, []);

    // Keyboard navigation
    useEffect(() => {
        const mediaList = getMediaList();
        const handleKey = (e) => {
            if (!mediaList.length) return;
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                setActiveIndex((prev) => (prev + 1) % mediaList.length);
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                setActiveIndex((prev) => (prev - 1 + mediaList.length) % mediaList.length);
            } else if (e.key === 'Escape') {
                setFullscreen(false);
            }
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [college]);

    if (loading) return <div className="pt-20"><Loader /></div>;

    if (!college) {
        return (
            <div className="pt-24 text-center">
                <p className="text-5xl mb-4">😕</p>
                <h2 className="text-2xl font-bold text-dark-700 mb-2">College not found</h2>
                <Link to="/colleges" className="btn-primary mt-4 inline-flex">← Back to Colleges</Link>
            </div>
        );
    }

    const mediaList = getMediaList();
    const currentMedia = mediaList[activeIndex];
    const is360 = currentMedia?.type === '360image';
    const is360Video = currentMedia?.type === '360video';
    const has360Content = mediaList.some(m => m.type === '360image' || m.type === '360video');

    return (
        <>
            <div className="pt-20 pb-16 min-h-screen bg-dark-950">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                        <div>
                            <nav className="flex items-center gap-2 text-sm text-dark-400 mb-2">
                                <Link to="/colleges" className="hover:text-primary-400 transition-colors">Colleges</Link>
                                <span>/</span>
                                <Link to={`/colleges/${id}`} className="hover:text-primary-400 transition-colors truncate">{college.name}</Link>
                                <span>/</span>
                                <span className="text-dark-200">Virtual Tour</span>
                            </nav>
                            <h1 className="text-2xl sm:text-3xl font-bold text-white">
                                🎥 Virtual Tour — <span className="text-primary-400">{college.name}</span>
                            </h1>
                            <p className="text-dark-400 mt-1">
                                {is360
                                    ? 'Drag to look around in 360°. Use scroll to zoom in/out.'
                                    : 'Explore the campus through immersive images. Use arrow keys or click to navigate.'}
                            </p>
                        </div>
                        <div className="flex items-center gap-3 self-start">
                            {has360Content && (
                                <div className="flex items-center bg-white/10 rounded-xl p-1 border border-white/10">
                                    <button
                                        onClick={() => {
                                            const idx = mediaList.findIndex(m => m.type === 'image');
                                            if (idx !== -1) setActiveIndex(idx);
                                        }}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${!is360 && !is360Video ? 'bg-white/20 text-white' : 'text-dark-400 hover:text-white'}`}
                                    >
                                        🖼 Gallery
                                    </button>
                                    <button
                                        onClick={() => {
                                            const idx = mediaList.findIndex(m => m.type === '360image' || m.type === '360video');
                                            if (idx !== -1) setActiveIndex(idx);
                                        }}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${is360 || is360Video ? 'bg-white/20 text-white' : 'text-dark-400 hover:text-white'}`}
                                    >
                                        🌐 360° View
                                    </button>
                                </div>
                            )}
                            <Link to={`/colleges/${id}`} className="btn-secondary !bg-white/10 !border-white/20 !text-white hover:!bg-white/20">
                                ← Back to Details
                            </Link>
                        </div>
                    </div>

                    {/* Main Viewer */}
                    <div className="relative rounded-3xl overflow-hidden bg-dark-900 shadow-glass-lg mb-6">
                        {is360 ? (
                            /* 360° Panorama Viewer */
                            <div className="relative aspect-[16/9]">
                                <div
                                    ref={viewerRef}
                                    className="w-full h-full"
                                    style={{ minHeight: '400px' }}
                                />
                                {/* 360 badge */}
                                <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary-600/80 backdrop-blur-xl rounded-full text-xs font-bold text-white border border-primary-400/30 shadow-lg">
                                        <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
                                        360° Interactive
                                    </span>
                                </div>
                                {/* Label overlay */}
                                <div className="absolute bottom-4 left-4 right-4 z-10 pointer-events-none">
                                    <h2 className="text-xl sm:text-2xl font-bold text-white drop-shadow-lg">
                                        {currentMedia.label || spotLabels[activeIndex] || `360° View ${activeIndex + 1}`}
                                    </h2>
                                    <p className="text-sm text-dark-300 drop-shadow-lg">
                                        {college.name} • {college.location}
                                    </p>
                                </div>
                                {/* Image counter */}
                                <div className="absolute top-4 right-4 z-10 px-3 py-1.5 bg-white/15 backdrop-blur-xl rounded-full text-xs font-medium text-white border border-white/10">
                                    {activeIndex + 1} / {mediaList.length}
                                </div>
                            </div>
                        ) : is360Video ? (
                            /* 360° Video Viewer */
                            <div className="relative aspect-[16/9]">
                                <video
                                    src={currentMedia.url}
                                    controls
                                    autoPlay
                                    loop
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute top-4 left-4 z-10">
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-600/80 backdrop-blur-xl rounded-full text-xs font-bold text-white border border-red-400/30 shadow-lg">
                                        <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
                                        360° Video
                                    </span>
                                </div>
                            </div>
                        ) : (
                            /* Regular Image Gallery */
                            <div
                                className="relative aspect-[16/9] cursor-pointer group"
                                onClick={() => setFullscreen(true)}
                            >
                                <img
                                    src={currentMedia.url}
                                    alt={`${college.name} - ${currentMedia.label || spotLabels[activeIndex] || 'Campus View'}`}
                                    className="w-full h-full object-cover transition-all duration-700"
                                />
                                {/* Overlay */}
                                <div className="absolute inset-0 bg-gradient-to-t from-dark-900/70 via-transparent to-dark-900/20" />

                                {/* Spot label */}
                                <div className="absolute bottom-6 left-6 right-6">
                                    <div className="flex items-end justify-between">
                                        <div>
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/15 backdrop-blur-xl rounded-full text-xs font-medium text-white border border-white/10 mb-3">
                                                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                                                Campus View
                                            </span>
                                            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-1">
                                                {currentMedia.label || spotLabels[activeIndex] || `Campus View ${activeIndex + 1}`}
                                            </h2>
                                            <p className="text-sm text-dark-300">
                                                {college.name} • {college.location}
                                            </p>
                                        </div>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); setFullscreen(true); }}
                                            className="flex items-center gap-2 px-4 py-2 bg-white/15 backdrop-blur-xl rounded-xl text-sm font-medium text-white border border-white/10 hover:bg-white/25 transition-all"
                                        >
                                            ⛶ Fullscreen
                                        </button>
                                    </div>
                                </div>

                                {/* Navigation arrows */}
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveIndex((prev) => (prev - 1 + mediaList.length) % mediaList.length);
                                    }}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/15 backdrop-blur-xl rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-all opacity-0 group-hover:opacity-100 border border-white/10"
                                >
                                    ←
                                </button>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveIndex((prev) => (prev + 1) % mediaList.length);
                                    }}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/15 backdrop-blur-xl rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-all opacity-0 group-hover:opacity-100 border border-white/10"
                                >
                                    →
                                </button>

                                {/* Image counter */}
                                <div className="absolute top-4 right-4 px-3 py-1.5 bg-white/15 backdrop-blur-xl rounded-full text-xs font-medium text-white border border-white/10">
                                    {activeIndex + 1} / {mediaList.length}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Thumbnail Strip */}
                    <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide">
                        {mediaList.map((media, i) => (
                            <button
                                key={i}
                                onClick={() => setActiveIndex(i)}
                                className={`relative flex-shrink-0 w-32 h-20 sm:w-40 sm:h-24 rounded-xl overflow-hidden transition-all duration-300 ${activeIndex === i
                                    ? 'ring-2 ring-primary-500 ring-offset-2 ring-offset-dark-950 scale-105'
                                    : 'opacity-50 hover:opacity-80'
                                    }`}
                            >
                                {media.type === '360image' || media.type === '360video' ? (
                                    <div className="w-full h-full bg-gradient-to-br from-primary-700 to-accent-700 flex items-center justify-center">
                                        <div className="text-center">
                                            <span className="text-2xl">{media.type === '360video' ? '🎬' : '🌐'}</span>
                                            <p className="text-[9px] font-bold text-white mt-0.5">360°</p>
                                        </div>
                                    </div>
                                ) : (
                                    <img src={media.url} alt={`View ${i + 1}`} className="w-full h-full object-cover" />
                                )}
                                {activeIndex === i && (
                                    <div className="absolute inset-0 bg-primary-500/10 border-2 border-primary-500 rounded-xl" />
                                )}
                                <div className="absolute bottom-1 left-1 right-1">
                                    <p className="text-[9px] font-medium text-white bg-black/50 backdrop-blur-sm rounded px-1.5 py-0.5 text-center truncate">
                                        {media.type === '360image' ? '🌐 ' : media.type === '360video' ? '🎬 ' : ''}
                                        {media.label || spotLabels[i] || `View ${i + 1}`}
                                    </p>
                                </div>
                            </button>
                        ))}
                    </div>

                    {/* Tour Info */}
                    <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-5">
                            <span className="text-2xl mb-2 block">🏛️</span>
                            <h3 className="text-white font-bold mb-1">Campus Overview</h3>
                            <p className="text-sm text-dark-400">{college.description?.substring(0, 120)}...</p>
                        </div>
                        <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-5">
                            <span className="text-2xl mb-2 block">📚</span>
                            <h3 className="text-white font-bold mb-1">{college.courses?.length} Courses Available</h3>
                            <p className="text-sm text-dark-400">
                                {college.courses?.slice(0, 3).join(', ')}{college.courses?.length > 3 ? ` & ${college.courses.length - 3} more` : ''}
                            </p>
                        </div>
                        <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-5">
                            <span className="text-2xl mb-2 block">🌐</span>
                            <h3 className="text-white font-bold mb-1">
                                {mediaList.filter(m => m.type === '360image' || m.type === '360video').length > 0
                                    ? `${mediaList.filter(m => m.type === '360image' || m.type === '360video').length} Immersive 360° Views`
                                    : `${mediaList.length} Gallery Images`}
                            </h3>
                            <p className="text-sm text-dark-400">
                                {has360Content
                                    ? 'Drag to explore the campus in immersive 360°'
                                    : `★ ${college.rating?.toFixed(1)} rating • ${college.location}`}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Fullscreen Overlay (for regular images only) */}
            {fullscreen && !is360 && (
                <div className="fixed inset-0 z-[100] bg-black flex items-center justify-center">
                    <img
                        src={currentMedia.url}
                        alt={currentMedia.label || spotLabels[activeIndex]}
                        className="max-w-full max-h-full object-contain"
                    />
                    <button
                        onClick={() => setFullscreen(false)}
                        className="absolute top-6 right-6 w-12 h-12 bg-white/15 backdrop-blur-xl rounded-full flex items-center justify-center text-white text-xl hover:bg-white/30 transition-all border border-white/10"
                    >
                        ✕
                    </button>
                    <button
                        onClick={() => setActiveIndex((prev) => (prev - 1 + mediaList.length) % mediaList.length)}
                        className="absolute left-6 top-1/2 -translate-y-1/2 w-14 h-14 bg-white/15 backdrop-blur-xl rounded-full flex items-center justify-center text-white text-xl hover:bg-white/30 transition-all border border-white/10"
                    >
                        ←
                    </button>
                    <button
                        onClick={() => setActiveIndex((prev) => (prev + 1) % mediaList.length)}
                        className="absolute right-6 top-1/2 -translate-y-1/2 w-14 h-14 bg-white/15 backdrop-blur-xl rounded-full flex items-center justify-center text-white text-xl hover:bg-white/30 transition-all border border-white/10"
                    >
                        →
                    </button>
                    <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-center">
                        <h3 className="text-xl font-bold text-white mb-1">
                            {currentMedia.label || spotLabels[activeIndex] || `View ${activeIndex + 1}`}
                        </h3>
                        <p className="text-sm text-dark-400">{activeIndex + 1} / {mediaList.length}</p>
                    </div>
                </div>
            )}
        </>
    );
};

export default VirtualTour;
