import { createContext, useContext, useState, useEffect } from 'react';
import API from '../api/axios';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within AuthProvider');
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem('eduvista_user');
        try {
            return savedUser ? JSON.parse(savedUser) : null;
        } catch {
            return null;
        }
    });
    const [loading, setLoading] = useState(true);
    const [activeRole, setActiveRole] = useState(() => {
        return localStorage.getItem('eduvista_active_role') || null;
    });

    useEffect(() => {
        const validateToken = async () => {
            try {
                const token = localStorage.getItem('eduvista_token');
                if (!token) {
                    setUser(null);
                    return;
                }

                const savedUser = localStorage.getItem('eduvista_user');
                if (savedUser) {
                    const parsedUser = JSON.parse(savedUser);
                    setUser(parsedUser);
                    // Initialize activeRole if not set
                    if (!activeRole) {
                        const defaultRole = (parsedUser.role === 'volunteer' || parsedUser.isApprovedVolunteer) ? 'volunteer' : 'student';
                        setActiveRole(defaultRole);
                        localStorage.setItem('eduvista_active_role', defaultRole);
                    }
                } else {
                    setUser(null);
                    localStorage.removeItem('eduvista_token');
                }
            } catch (error) {
                console.error('Auth validation failed:', error);
                setUser(null);
                localStorage.removeItem('eduvista_token');
                localStorage.removeItem('eduvista_user');
            } finally {
                setLoading(false);
            }
        };
        validateToken();
    }, [activeRole]);

    const login = async (email, password) => {
        const { data } = await API.post('/auth/login', { email, password });
        if (data.success) {
            localStorage.setItem('eduvista_token', data.token);
            localStorage.setItem('eduvista_user', JSON.stringify(data.user));
            setUser(data.user);
            
            // Set initial active role upon login
            const initialRole = (data.user.role === 'volunteer' || data.user.isApprovedVolunteer) ? 'volunteer' : 'student';
            setActiveRole(initialRole);
            localStorage.setItem('eduvista_active_role', initialRole);
        }
        return data.user;
    };

    const signup = async (name, email, password, role, college, otp) => {
        const { data } = await API.post('/auth/signup', { name, email, password, role, college, otp });
        if (data.success) {
            localStorage.setItem('eduvista_token', data.token);
            localStorage.setItem('eduvista_user', JSON.stringify(data.user));
            setUser(data.user);
            
            const initialRole = (data.user.role === 'volunteer' || data.user.isApprovedVolunteer) ? 'volunteer' : 'student';
            setActiveRole(initialRole);
            localStorage.setItem('eduvista_active_role', initialRole);
        }
        return data.user;
    };

    const switchRole = (role) => {
        setActiveRole(role);
        localStorage.setItem('eduvista_active_role', role);
    };

    const logout = async () => {
        localStorage.removeItem('eduvista_token');
        localStorage.removeItem('eduvista_user');
        localStorage.removeItem('eduvista_active_role');
        setUser(null);
        setActiveRole(null);
        window.location.href = '/';
    };

    return (
        <AuthContext.Provider value={{ user, activeRole, loading, login, signup, logout, switchRole }}>
            {children}
        </AuthContext.Provider>
    );
};
