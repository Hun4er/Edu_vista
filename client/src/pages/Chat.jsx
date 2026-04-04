import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { PaperclipIcon, Send, Clock, UserIcon, ShieldCheckIcon, MessageSquare } from 'lucide-react';

const SOCKET_URL = 'http://localhost:5000';

const suggestedQuestions = [
    "What is the fee structure?",
    "What are the placements like?",
    "Is hostel available?",
    "Which entrance exam is required?",
    "Do you offer scholarships?"
];

const Chat = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    
    // Core states
    const [socket, setSocket] = useState(null);
    const [connected, setConnected] = useState(false);
    
    // Data states
    const [volunteers, setVolunteers] = useState([]);
    const [conversations, setConversations] = useState([]);
    
    // Active chat states
    const [activeConversationId, setActiveConversationId] = useState(null);
    const [activeVolunteer, setActiveVolunteer] = useState(null);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [typing, setTyping] = useState(null);
    
    // UI states
    const [showRating, setShowRating] = useState(false);
    const [ratingValue, setRatingValue] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [ratingSubmitted, setRatingSubmitted] = useState(false);
    const [showSidebar, setShowSidebar] = useState(true);

    const chatEndRef = useRef(null);
    const typingTimeout = useRef(null);

    // Redirect if not logged in or wrong role
    useEffect(() => {
        if (!user) {
            toast.error('Please login to chat with a volunteer');
            navigate('/login');
        } else if (user.role === 'admin') {
            navigate('/admin/chat');
        } else if (user.role === 'volunteer') {
            navigate('/volunteer/chat');
        }
    }, [user, navigate]);

    // Initial Data Fetch
    useEffect(() => {
        if (!user || user.role !== 'student') return;

        const fetchData = async () => {
            try {
                // Fetch all volunteers
                const volsRes = await API.get('/users/volunteers');
                setVolunteers(volsRes.data);

                // Fetch existing conversations
                const convsRes = await API.get('/chat/conversations');
                setConversations(convsRes.data);
            } catch (error) {
                console.error('Failed to fetch chat data:', error);
                toast.error('Failed to load chat data');
            }
        };
        fetchData();
    }, [user]);

    // Connect Socket.IO
    useEffect(() => {
        if (!user || user.role !== 'student') return;

        const s = io(SOCKET_URL, { transports: ['websocket', 'polling'] });

        s.on('connect', () => {
            setConnected(true);
            s.emit('setup', user._id);
        });

        s.on('disconnect', () => setConnected(false));

        // When a real-time message arrives for the ACTIVE conversation
        s.on('chat:message', (msg) => {
            setMessages((prev) => [...prev, msg]);
            chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        });

        // When conversation metadata updates (e.g. last message)
        s.on('conversation:update', (updatedConv) => {
            setConversations(prev => {
                const exists = prev.find(c => c._id === updatedConv._id);
                if (exists) {
                    return prev.map(c => c._id === updatedConv._id ? updatedConv : c).sort((a,b) => new Date(b.updatedAt) - new Date(a.updatedAt));
                }
                return [updatedConv, ...prev].sort((a,b) => new Date(b.updatedAt) - new Date(a.updatedAt));
            });
        });

        s.on('chat:typing', ({ userName }) => {
            setTyping(userName);
        });

        s.on('chat:stopTyping', () => setTyping(null));

        setSocket(s);

        return () => s.disconnect();
    }, [user]);

    // Auto-scroll on new messages
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, typing]);

    // Handle selecting a volunteer to chat with
    const handleSelectVolunteer = async (volunteer) => {
        try {
            // Check if conversation exists or create one
            const res = await API.post('/chat/conversations', { participantId: volunteer._id });
            const conversation = res.data;
            
            setActiveVolunteer(volunteer);
            setActiveConversationId(conversation._id);
            setRatingSubmitted(false);
            
            // On mobile, hide sidebar when chat is selected
            if (window.innerWidth < 1024) {
                setShowSidebar(false);
            }

            // Fetch messages for this conversation
            const msgsRes = await API.get(`/chat/messages/${conversation._id}`);
            setMessages(msgsRes.data);

            // Join socket room
            if (socket) {
                // If previously in a room, leave it
                if (activeConversationId) {
                    socket.emit('leaveRoom', activeConversationId);
                }
                socket.emit('joinRoom', conversation._id);
            }
        } catch (error) {
            console.error(error);
            toast.error('Failed to open conversation');
        }
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || !socket || !activeConversationId) return;

        const messageText = input.trim();
        setInput('');

        // Send via Socket (REST API can also be used, but socket is faster for real-time)
        // We defined socket to save it in db and broadcast.
        socket.emit('chat:message', { 
            conversationId: activeConversationId, 
            message: messageText,
            senderId: user._id
        });
        
        socket.emit('chat:stopTyping', { conversationId: activeConversationId });
    };

    const sendSuggested = (question) => {
        if (!socket || !connected || !activeConversationId) return;
        socket.emit('chat:message', { 
            conversationId: activeConversationId, 
            message: question,
            senderId: user._id
        });
        socket.emit('chat:stopTyping', { conversationId: activeConversationId });
    };

    const handleTyping = (e) => {
        setInput(e.target.value);
        if (!socket || !activeConversationId) return;

        socket.emit('chat:typing', { conversationId: activeConversationId, userName: user.name });

        clearTimeout(typingTimeout.current);
        typingTimeout.current = setTimeout(() => {
            socket.emit('chat:stopTyping', { conversationId: activeConversationId });
        }, 1500);
    };

    const submitRating = async () => {
        if (ratingValue === 0 || !activeVolunteer) return;
        try {
            await API.post(`/users/volunteers/${activeVolunteer._id}/rate`, { rating: ratingValue });
            toast.success(`Thanks! You rated ${activeVolunteer.name} ${ratingValue} ★`);
            setShowRating(false);
            setRatingSubmitted(true);
        } catch (err) {
            toast.error('Failed to submit rating');
        }
    };

    const formatTime = (date) => {
        if (!date) return '';
        return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const getShortTime = (date) => {
        if (!date) return '';
        const d = new Date(date);
        const now = new Date();
        if (d.toDateString() === now.toDateString()) {
            return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        }
        return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
    };

    if (!user || user.role !== 'student') return null;

    return (
        <div className="pt-20 pb-0 lg:pb-8 min-h-screen bg-gray-50 flex flex-col">
            
            {/* Header Section */}
            <div className="w-full text-center py-6 lg:py-10 px-4 bg-white border-b border-gray-200 shrink-0">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-2">
                    Community <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-indigo-600">Chat</span>
                </h1>
                <p className="text-gray-500 max-w-xl mx-auto text-sm mb-3">
                    Connect with our verified volunteers to ask about admissions, courses, and placements.
                </p>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gray-100 border border-gray-200">
                    <div className={`w-2.5 h-2.5 rounded-full ${connected ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
                    <span className={`text-xs font-semibold tracking-wide ${connected ? 'text-green-700' : 'text-gray-600'}`}>
                        {connected ? 'System Online' : 'Connecting...'}
                    </span>
                </div>
            </div>

            <div className="max-w-[1400px] mx-auto w-full flex-1 flex flex-col lg:p-6 overflow-hidden">
                
                {/* Master Layout Grid */}
                <div className="flex-1 bg-white lg:rounded-2xl lg:shadow-xl lg:border border-gray-200 flex overflow-hidden lg:h-[calc(100vh-220px)] h-[calc(100vh-160px)] relative">
                    
                    {/* Left Sidebar - Volunteers & Conversations */}
                    <div className={`${showSidebar ? 'flex' : 'hidden'} lg:flex flex-col w-full lg:w-[320px] xl:w-[380px] border-r border-gray-200 bg-white z-10 h-full shrink-0`}>
                        <div className="p-4 border-b border-gray-100 bg-gray-50 shrink-0">
                            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                <MessageSquare className="w-5 h-5 text-purple-600" />
                                Your Chats
                            </h2>
                        </div>
                        <div className="flex-1 overflow-y-auto w-full">
                            {volunteers.length === 0 ? (
                                <div className="p-8 text-center text-gray-500">
                                    <Clock className="w-8 h-8 mx-auto mb-3 opacity-50" />
                                    Loading volunteers...
                                </div>
                            ) : (
                                <div className="divide-y divide-gray-100">
                                    {volunteers.map(vol => {
                                        // Find if there's a conversation with this volunteer
                                        const conv = conversations.find(c => c.participants.some(p => p._id === vol._id));
                                        
                                        const isSelected = activeVolunteer?._id === vol._id;
                                        const lastMsg = conv?.lastMessage || 'Start a conversation';
                                        const time = conv?.updatedAt ? getShortTime(conv.updatedAt) : '';

                                        return (
                                            <button
                                                key={vol._id}
                                                onClick={() => handleSelectVolunteer(vol)}
                                                className={`w-full p-4 flex items-center gap-3 hover:bg-gray-50 transition-colors text-left ${isSelected ? 'bg-purple-50 hover:bg-purple-50' : ''}`}
                                            >
                                                <div className="relative">
                                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-100 to-indigo-100 flex items-center justify-center text-purple-700 font-bold shadow-inner flex-shrink-0">
                                                        {vol.name?.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-green-500 border-2 border-white"></div>
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex justify-between items-baseline mb-0.5">
                                                        <h3 className="font-bold text-gray-900 truncate text-[15px]">{vol.name}</h3>
                                                        <span className="text-[11px] text-gray-400 font-medium ml-2 shrink-0">{time}</span>
                                                    </div>
                                                    {vol.college?.name && (
                                                        <p className="text-[12px] text-purple-600 font-medium truncate mb-0.5">{vol.college.name}</p>
                                                    )}
                                                    <p className={`text-sm truncate ${conv?.lastMessage ? 'text-gray-600' : 'text-gray-400 italic'}`}>
                                                        {lastMsg}
                                                    </p>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Section - Chat Window */}
                    <div className={`${!showSidebar ? 'flex' : 'hidden'} lg:flex flex-col flex-1 bg-[#EFEAE2] relative h-full w-full`}>
                        
                        {!activeVolunteer ? (
                            <div className="flex-1 flex items-center justify-center bg-gray-50">
                                <div className="text-center px-6">
                                    <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                                        <MessageSquare className="w-10 h-10 text-purple-300" />
                                    </div>
                                    <h3 className="text-2xl font-light text-gray-600 mb-2">EduVista Web for Students</h3>
                                    <p className="text-sm text-gray-400 max-w-md mx-auto">
                                        Select a volunteer from the sidebar to start a conversation, get career guidance, and clear your doubts.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <>
                                {/* Chat Header */}
                                <div className="px-4 py-3 bg-white border-b border-gray-200 flex items-center justify-between shadow-sm z-10 shrink-0">
                                    <div className="flex items-center gap-3">
                                        <button 
                                            className="lg:hidden p-2 -ml-2 text-gray-500 hover:bg-gray-100 rounded-full"
                                            onClick={() => setShowSidebar(true)}
                                        >
                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path></svg>
                                        </button>
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 text-white flex items-center justify-center font-bold">
                                            {activeVolunteer.name?.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <h2 className="font-bold text-gray-900 flex items-center gap-1.5 text-[16px]">
                                                {activeVolunteer.name} 
                                                <ShieldCheckIcon className="w-4 h-4 text-purple-600" />
                                            </h2>
                                            <p className="text-xs text-gray-500 font-medium">Verified Volunteer</p>
                                        </div>
                                    </div>
                                    
                                    <div>
                                        {!ratingSubmitted ? (
                                            <button
                                                onClick={() => setShowRating(true)}
                                                className="px-3 py-1.5 text-xs font-bold text-amber-700 bg-amber-50 rounded-lg hover:bg-amber-100 transition-all border border-amber-200"
                                            >
                                                ⭐ Rate
                                            </button>
                                        ) : (
                                            <span className="px-3 py-1.5 text-xs text-green-700 font-bold bg-green-50 rounded-lg">
                                                ✓ Rated
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Messages Area */}
                                <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-3 bg-[#EAE6DF]" style={{ backgroundImage: "url('https://transparenttextures.com/patterns/cubes.png')", backgroundBlendMode: 'overlay' }}>
                                    {messages.length === 0 && (
                                        <div className="bg-yellow-100 text-yellow-800 text-xs font-medium px-4 py-2 rounded-lg text-center mx-auto max-w-xs mb-6 shadow-sm">
                                            🔒 Calls and messages are secured end-to-end between you and {activeVolunteer.name}.
                                        </div>
                                    )}

                                    {messages.map((msg, i) => {
                                        const isOwnMsg = msg.senderId?._id === user._id || msg.senderId === user._id;
                                        return (
                                            <div key={msg._id || i} className={`flex ${isOwnMsg ? 'justify-end' : 'justify-start'}`}>
                                                <div className={`relative max-w-[85%] sm:max-w-md px-3.5 pt-2pb-1 rounded-lg shadow-sm ${
                                                    isOwnMsg
                                                    ? 'bg-[#dcf8c6] text-gray-900 rounded-tr-none'
                                                    : 'bg-white text-gray-900 rounded-tl-none'
                                                }`}>
                                                    <p className="text-[14.5px] leading-snug whitespace-pre-wrap pb-4 pt-1">{msg.text}</p>
                                                    <span className={`text-[10px] absolute right-2 bottom-1 ${isOwnMsg ? 'text-green-800/60' : 'text-gray-400'}`}>
                                                        {formatTime(msg.createdAt)}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })}

                                    {typing && (
                                        <div className="flex justify-start">
                                            <div className="bg-white rounded-lg rounded-tl-none px-4 py-2 shadow-sm inline-flex items-center gap-2">
                                                <p className="text-[13px] text-purple-600 font-medium italic">{typing} is typing...</p>
                                            </div>
                                        </div>
                                    )}
                                    <div ref={chatEndRef} />
                                </div>

                                {/* Input Area */}
                                <div className="bg-[#f0f0f0] px-4 py-3 shrink-0 flex flex-col gap-2 relative">
                                    {/* Suggested bubbles */}
                                    {messages.length < 2 && (
                                        <div className="flex overflow-x-auto gap-2 pb-1 no-scrollbar shrink-0 absolute -top-10 left-0 w-full px-4">
                                            {suggestedQuestions.map((q, idx) => (
                                                <button 
                                                    key={idx}
                                                    onClick={() => sendSuggested(q)}
                                                    className="whitespace-nowrap px-3 py-1.5 rounded-full bg-white text-purple-700 text-[13px] font-medium border border-gray-200 shadow-sm hover:bg-gray-50 flex-shrink-0 transition-transform active:scale-95"
                                                >
                                                    {q}
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    <form onSubmit={handleSend} className="flex items-end gap-2 bg-white rounded-xl p-1 shadow-sm border border-gray-300 focus-within:border-purple-400 transition-colors">
                                        <button type="button" className="p-3 text-gray-400 hover:text-gray-600 transition-colors">
                                            <PaperclipIcon className="w-5 h-5" />
                                        </button>
                                        <textarea
                                            value={input}
                                            onChange={handleTyping}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' && !e.shiftKey) {
                                                    e.preventDefault();
                                                    handleSend(e);
                                                }
                                            }}
                                            placeholder="Type a message"
                                            className="flex-1 bg-transparent border-none py-3 px-1 focus:ring-0 text-[15px] resize-none max-h-32 min-h-[44px] outline-none"
                                            rows="1"
                                            disabled={!connected}
                                        />
                                        <button
                                            type="submit"
                                            className="m-1 h-10 w-10 bg-purple-600 hover:bg-purple-700 text-white rounded-full flex items-center justify-center shadow-md transition-all disabled:opacity-50 flex-shrink-0"
                                            disabled={!input.trim() || !connected}
                                        >
                                            <Send className="w-4 h-4 -ml-0.5" />
                                        </button>
                                    </form>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Rating Modal */}
            {showRating && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm shadow-2xl">
                    <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-sm text-center relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-amber-400 to-orange-500"></div>
                        <p className="text-5xl mb-4 mt-2">⭐</p>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">Rate {activeVolunteer?.name}</h3>
                        <p className="text-sm text-gray-500 mb-6">How helpful was your volunteer today?</p>

                        <div className="flex items-center justify-center gap-3 mb-8">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onMouseEnter={() => setHoverRating(star)}
                                    onMouseLeave={() => setHoverRating(0)}
                                    onClick={() => setRatingValue(star)}
                                    className={`text-4xl transition-transform transform hover:-translate-y-1 ${star <= (hoverRating || ratingValue) ? 'text-amber-400' : 'text-gray-200'}`}
                                >
                                    ★
                                </button>
                            ))}
                        </div>

                        <div className="flex gap-4">
                            <button
                                onClick={() => setShowRating(false)}
                                className="flex-1 py-3 text-sm font-semibold text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200"
                            >
                                Skip
                            </button>
                            <button
                                onClick={submitRating}
                                disabled={ratingValue === 0}
                                className="flex-1 py-3 text-sm font-bold text-white bg-amber-500 rounded-xl disabled:opacity-50"
                            >
                                Submit
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Chat;
