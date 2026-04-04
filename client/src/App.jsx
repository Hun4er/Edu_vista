// eslint-disable-next-line no-unused-vars
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import ScrollToTop from './components/ScrollToTop';
import { useAuth } from './context/AuthContext';

// Public pages
import Home from './pages/Home';
import Colleges from './pages/Colleges';
import CollegeDetails from './pages/CollegeDetails';
import VirtualTour from './pages/VirtualTour';
import Compare from './pages/Compare';
import Chat from './pages/Chat';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import ECounselling from './pages/ECounselling';

// Student pages
import StudentDashboard from './pages/StudentDashboard';
import MyApplications from './pages/MyApplications';
import Profile from './pages/Profile';

// Admin pages
import Dashboard from './admin/pages/Dashboard';
import AdminColleges from './admin/pages/Colleges';
import Courses from './admin/pages/Courses';
import Students from './admin/pages/Students';
import Counselling from './admin/pages/Counselling';
import CounsellingDetails from './admin/pages/CounsellingDetails';
import Volunteers from './admin/pages/Volunteers';
import Reviews from './admin/pages/Reviews';
import Content from './admin/pages/Content';
import Settings from './admin/pages/Settings';
import Applications from './admin/pages/Applications';



// Volunteer pages
import VolunteerDashboard from './pages/VolunteerDashboard';
import AddCollege from './pages/AddCollege';
import VolunteerChat from './pages/VolunteerChat';
import MyColleges from './pages/MyColleges';

import StudentLayout from './layouts/StudentLayout';
import AdminLayout from './layouts/AdminLayout';
import CollegeRequests from './admin/pages/CollegeRequests';
import CollegePreview from './admin/pages/CollegePreview';

function App() {
    return (
        <>
            <ScrollToTop />
            <Routes>
                {/* Public/Student Routes wrapped in StudentLayout (Includes Navbar & Footer) */}
                <Route element={<StudentLayout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/colleges" element={<Colleges />} />
                    <Route path="/explore" element={<Colleges />} />
                    <Route path="/colleges/:id" element={<CollegeDetails />} />
                    <Route path="/colleges/:id/tour" element={<VirtualTour />} />
                    <Route path="/compare" element={<Compare />} />
                    <Route path="/chat" element={<Chat />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/e-counselling" element={<ECounselling />} />

                    {/* Student Protected Routes (Accessible by both students and volunteers) */}
                    <Route path="/student/dashboard" element={<ProtectedRoute role={['student', 'volunteer']}><StudentDashboard /></ProtectedRoute>} />
                    <Route path="/student/applications" element={<ProtectedRoute role={['student', 'volunteer']}><MyApplications /></ProtectedRoute>} />
                    <Route path="/student/profile" element={<ProtectedRoute role={['student', 'volunteer']}><Profile /></ProtectedRoute>} />

                    {/* Volunteer Routes */}
                    <Route path="/volunteer/dashboard" element={<ProtectedRoute role="volunteer"><VolunteerDashboard /></ProtectedRoute>} />
                    <Route path="/volunteer/add-college" element={<ProtectedRoute role="volunteer"><AddCollege /></ProtectedRoute>} />
                    <Route path="/volunteer/edit-college/:id" element={<ProtectedRoute role="volunteer"><AddCollege /></ProtectedRoute>} />
                    <Route path="/volunteer/chat" element={<ProtectedRoute role={['admin', 'volunteer']}><VolunteerChat /></ProtectedRoute>} />
                    <Route path="/my-colleges" element={<ProtectedRoute role="volunteer"><MyColleges /></ProtectedRoute>} />

                    {/* 404 Pages under Main */}
                    <Route path="*" element={
                        <div className="pt-24 text-center min-h-[60vh] flex flex-col items-center justify-center">
                            <p className="text-6xl mb-4">🔍</p>
                            <h1 className="text-3xl font-bold text-dark-900 mb-2">Page Not Found</h1>
                            <p className="text-dark-500 mb-6">The page you&apos;re looking for doesn&apos;t exist.</p>
                            <a href="/" className="btn-primary">← Go Home</a>
                        </div>
                    } />
                </Route>

                {/* Admin Routes wrapped tightly in AdminLayout (No Navbar, strict Admin Sidebar setup) */}
                <Route element={<AdminLayout />}>
                    <Route path="/admin/dashboard" element={<Dashboard />} />
                    <Route path="/admin/colleges" element={<AdminColleges />} />
                    <Route path="/admin/college-requests" element={<CollegeRequests />} />
                    <Route path="/admin/college/:id" element={<CollegePreview />} />
                    <Route path="/admin/courses" element={<Courses />} />
                    <Route path="/admin/students" element={<Students />} />
                    <Route path="/admin/counselling" element={<Counselling />} />
                    <Route path="/admin/counselling/:id" element={<CounsellingDetails />} />
                    <Route path="/admin/volunteers" element={<Volunteers />} />
                    <Route path="/admin/chats" element={<VolunteerChat />} />
                    <Route path="/admin/applications" element={<Applications />} />
                    <Route path="/admin/reviews" element={<Reviews />} />
                    <Route path="/admin/content" element={<Content />} />
                    <Route path="/admin/settings" element={<Settings />} />

                </Route>
            </Routes>
        </>
    );
}

export default App;
