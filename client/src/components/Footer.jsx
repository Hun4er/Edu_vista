import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Linkedin, Youtube } from 'lucide-react';
import toast from 'react-hot-toast';
import Logo from './Logo';

const Footer = () => {
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [course, setCourse] = useState('');

    const handleSubscribe = (e) => {
        e.preventDefault();
        // In a real application, submit this to the newsletterSubscribers collection
        console.log({ email, phone, course });
        toast.success('✅ Successfully subscribed to EduVista Newsletter!');
        setEmail('');
        setPhone('');
        setCourse('');
    };

    return (
        <footer className="bg-gray-900 text-gray-300 mt-auto">
            {/* ─── SECTION 1: NEWSLETTER SUBSCRIPTION ─── */}
            <div className="border-b border-gray-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <div className="text-center md:text-left md:flex md:items-center md:justify-between mb-8">
                        <div>
                            <h2 className="text-2xl font-bold text-white mb-2">Subscribe To EduVista Newsletter</h2>
                            <p className="text-gray-400">Get college updates, admission alerts, and exam notifications.</p>
                        </div>
                    </div>
                    <form onSubmit={handleSubscribe} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <input
                            type="email"
                            placeholder="Enter your email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="bg-gray-800 text-white placeholder-gray-500 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />
                        <input
                            type="tel"
                            placeholder="Enter mobile number"
                            required
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="bg-gray-800 text-white placeholder-gray-500 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />
                        <select
                            required
                            value={course}
                            onChange={(e) => setCourse(e.target.value)}
                            className="bg-gray-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 appearance-none"
                        >
                            <option value="" disabled>Choose your course</option>
                            <option value="btech">B.Tech</option>
                            <option value="mba">MBA</option>
                            <option value="mca">MCA</option>
                            <option value="bca">BCA</option>
                            <option value="law">LAW</option>
                            <option value="bba">BBA</option>
                        </select>
                        <button
                            type="submit"
                            className="bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg px-4 py-3 transition-colors duration-300"
                        >
                            Subscribe
                        </button>
                    </form>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {/* ─── SECTION 2: MAIN FOOTER LINKS (5 Columns) ─── */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
                    {/* Brand & Tagline Content */}
                    <div className="lg:col-span-1">
                            <div className="flex items-center gap-2.5 mb-4">
                                <Logo />
                            </div>
                        <p className="text-sm text-gray-400 leading-relaxed max-w-xs">
                            Your Virtual Gateway To Explore Any College & E-counselling
                        </p>
                    </div>

                    {/* COLUMN 1: TOP COURSES */}
                    <div>
                        <h3 className="text-white font-semibold mb-4">Top Courses</h3>
                        <ul className="space-y-2.5">
                            {[
                                { name: 'MBA', path: '/explore?course=mba' },
                                { name: 'B.Tech', path: '/explore?course=btech' },
                                { name: 'MCA', path: '/explore?course=mca' },
                                { name: 'BCA', path: '/explore?course=bca' },
                                { name: 'LAW', path: '/explore?course=law' },
                                { name: 'BBA', path: '/explore?course=bba' },
                            ].map((link, idx) => (
                                <li key={idx}>
                                    <Link to={link.path} className="text-sm text-gray-400 hover:text-purple-400 transition-colors">
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* COLUMN 2: TOP STREAMS */}
                    <div>
                        <h3 className="text-white font-semibold mb-4">Top Streams</h3>
                        <ul className="space-y-2.5">
                            {[
                                { name: 'Engineering', path: '/explore?stream=engineering' },
                                { name: 'Management', path: '/explore?stream=management' },
                                { name: 'Medical', path: '/explore?stream=medical' },
                                { name: 'Commerce', path: '/explore?stream=commerce' },
                                { name: 'Science', path: '/explore?stream=science' },
                                { name: 'Arts', path: '/explore?stream=arts' },
                                { name: 'Law', path: '/explore?stream=law' },
                            ].map((link, idx) => (
                                <li key={idx}>
                                    <Link to={link.path} className="text-sm text-gray-400 hover:text-purple-400 transition-colors">
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* COLUMN 3: PLATFORM LINKS */}
                    <div>
                        <h3 className="text-white font-semibold mb-4">EduVista</h3>
                        <ul className="space-y-2.5">
                            {[
                                { name: 'About EduVista', path: '/about' },
                                { name: 'Contact Us', path: '/contact' },
                                { name: 'Careers', path: '/careers' },
                            ].map((link, idx) => (
                                <li key={idx}>
                                    <Link to={link.path} className="text-sm text-gray-400 hover:text-purple-400 transition-colors">
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* COLUMN 4: LEGAL & POLICIES */}
                    <div>
                        <h3 className="text-white font-semibold mb-4">Legal</h3>
                        <ul className="space-y-2.5">
                            {[
                                { name: 'Terms & Conditions', path: '/terms' },
                                { name: 'Privacy Policy', path: '/privacy' },
                            ].map((link, idx) => (
                                <li key={idx}>
                                    <Link to={link.path} className="text-sm text-gray-400 hover:text-purple-400 transition-colors">
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* ─── SECTION 4 & 5: SOCIAL MEDIA & COPYRIGHT ─── */}
                <div className="pt-8 border-t border-gray-800 flex flex-col md:flex-row items-center justify-between gap-4">
                    <p className="text-sm text-gray-500 text-center md:text-left">
                        © {new Date().getFullYear()} EduVista. All rights reserved.
                    </p>
                    <div className="flex items-center gap-4">
                        <a href="#" aria-label="Facebook" className="w-9 h-9 bg-gray-800 hover:bg-purple-600 rounded-lg flex items-center justify-center text-gray-400 hover:text-white transition-all duration-300">
                            <Facebook size={18} />
                        </a>
                        <a href="#" aria-label="Instagram" className="w-9 h-9 bg-gray-800 hover:bg-purple-600 rounded-lg flex items-center justify-center text-gray-400 hover:text-white transition-all duration-300">
                            <Instagram size={18} />
                        </a>
                        <a href="#" aria-label="Twitter" className="w-9 h-9 bg-gray-800 hover:bg-purple-600 rounded-lg flex items-center justify-center text-gray-400 hover:text-white transition-all duration-300">
                            <Twitter size={18} />
                        </a>
                        <a href="#" aria-label="LinkedIn" className="w-9 h-9 bg-gray-800 hover:bg-purple-600 rounded-lg flex items-center justify-center text-gray-400 hover:text-white transition-all duration-300">
                            <Linkedin size={18} />
                        </a>
                        <a href="#" aria-label="YouTube" className="w-9 h-9 bg-gray-800 hover:bg-purple-600 rounded-lg flex items-center justify-center text-gray-400 hover:text-white transition-all duration-300">
                            <Youtube size={18} />
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
