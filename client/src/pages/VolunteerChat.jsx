import { useState, useRef, useEffect } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { MessageSquare, Clock, Send } from 'lucide-react';

const SOCKET_URL = 'http://localhost:5000';

const VolunteerChat = () => {
    const { user } = useAuth();
    
    // Core states
    const [socket, setSocket] = useState(null);
    const [connected, setConnected] = useState(false);
    
    // Data states
    const [conversations, setConversations] = useState([]);
    
    // Active chat states
    const [activeConversation, setActiveConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [typing, setTyping] = useState(null);
    const [showSidebar, setShowSidebar] = useState(true);

    const chatEndRef = useRef(null);
    const typingTimeout = useRef(null);

    // Initial Data Fetch
    useEffect(() => {
        if (!user || (user.role !== 'admin' && user.role !== 'volunteer')) return;

        const fetchConversations = async () => {
            try {
                const res = await API.get('/chat/conversations');
                setConversations(res.data);
            } catch (error) {
                console.error(error);
                toast.error('Failed to load conversations.');
            }
        };

        fetchConversations();
    }, [user]);

    // Connect Socket.IO
    useEffect(() => {
        if (!user || (user.role !== 'admin' && user.role !== 'volunteer')) return;

        const s = io(SOCKET_URL, { transports: ['websocket', 'polling'] });

        s.on('connect', () => {
            setConnected(true);
            s.emit('setup', user._id);
        });

        s.on('disconnect', () => setConnected(false));

        s.on('chat:message', (msg) => {
            setMessages((prev) => [...prev, msg]);
            chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        });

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

    // Auto-scroll
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, typing]);

    const handleSelectConversation = async (conv) => {
        try {
            setActiveConversation(conv);
            
            if (window.innerWidth < 1024) {
                setShowSidebar(false);
            }

            const msgsRes = await API.get(`/chat/messages/${conv._id}`);
            setMessages(msgsRes.data);

            if (socket) {
                if (activeConversation) {
                    socket.emit('leaveRoom', activeConversation._id);
                }
                socket.emit('joinRoom', conv._id);
            }
        } catch (error) {
            console.error(error);
            toast.error('Failed to load messages');
        }
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || !socket || !activeConversation) return;

        const text = input.trim();
        setInput('');

        socket.emit('chat:message', { 
            conversationId: activeConversation._id, 
            message: text,
            senderId: user._id
        });
        
        socket.emit('chat:stopTyping', { conversationId: activeConversation._id });
    };

    const handleTyping = (e) => {
        setInput(e.target.value);
        if (!socket || !activeConversation) return;

        socket.emit('chat:typing', { conversationId: activeConversation._id, userName: user.name });
        
        clearTimeout(typingTimeout.current);
        typingTimeout.current = setTimeout(() => {
            socket.emit('chat:stopTyping', { conversationId: activeConversation._id });
        }, 1500);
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

    if (!user || (user.role !== 'admin' && user.role !== 'volunteer')) return null;

    return (
        <div className="pt-20 pb-0 lg:pb-6 min-h-screen bg-gray-50 flex flex-col">
            <div className="max-w-[1400px] mx-auto w-full px-0 sm:px-4 lg:px-8 py-4 lg:py-6 flex-1 flex flex-col">
                
                {/* Header */}
                <div className="flex items-center justify-between mb-4 lg:mb-6 px-4 sm:px-0 shrink-0">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                            Volunteer <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-500">Chat Panel</span>
                        </h1>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-gray-200 shadow-sm">
                        <div className={`w-2.5 h-2.5 rounded-full ${connected ? 'bg-emerald-500 animate-pulse' : 'bg-gray-300'}`} />
                        <span className="text-xs font-semibold text-gray-600">{connected ? 'Online' : 'Offline'}</span>
                    </div>
                </div>

                {/* Master Grid */}
                <div className="flex-1 bg-white lg:rounded-2xl lg:shadow-xl border-y lg:border border-gray-200 flex overflow-hidden h-[calc(100vh-170px)] relative">
                    
                    {/* Left Sidebar - Conversations */}
                    <div className={`${showSidebar ? 'flex' : 'hidden'} lg:flex flex-col w-full lg:w-[320px] xl:w-[380px] border-r border-gray-200 bg-white z-10 h-full shrink-0`}>
                        <div className="p-4 border-b border-gray-100 bg-gray-50 shrink-0">
                            <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider">
                                Student Chats ({conversations.length})
                            </h2>
                        </div>
                        <div className="flex-1 overflow-y-auto w-full">
                            {conversations.length === 0 ? (
                                <div className="p-10 text-center text-gray-500">
                                    <MessageSquare className="w-10 h-10 mx-auto mb-3 opacity-30 text-emerald-500" />
                                    <p className="text-sm">No active chats yet</p>
                                </div>
                            ) : (
                                <div className="divide-y divide-gray-100">
                                    {conversations.map(conv => {
                                        // The other participant is the student
                                        const student = conv.participants.find(p => p._id !== user._id) || conv.participants[0];
                                        const isSelected = activeConversation?._id === conv._id;

                                        return (
                                            <button
                                                key={conv._id}
                                                onClick={() => handleSelectConversation(conv)}
                                                className={`w-full p-4 flex items-center gap-3 hover:bg-gray-50 transition-colors text-left ${isSelected ? 'bg-emerald-50 hover:bg-emerald-50' : ''}`}
                                            >
                                                <div className="relative">
                                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center text-emerald-700 font-bold shadow-inner flex-shrink-0">
                                                        {student?.name?.charAt(0).toUpperCase()}
                                                    </div>
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex justify-between items-baseline mb-0.5">
                                                        <h3 className="font-bold text-gray-900 truncate text-[15px]">{student?.name}</h3>
                                                        <span className="text-[11px] text-gray-400 font-medium ml-2 shrink-0">{getShortTime(conv.updatedAt)}</span>
                                                    </div>
                                                    <p className={`text-sm truncate ${conv.lastMessage ? 'text-gray-600' : 'text-emerald-600 font-medium italic'}`}>
                                                        {conv.lastMessage || 'New Conversation started'}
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
                        
                        {!activeConversation ? (
                            <div className="flex-1 flex items-center justify-center bg-gray-50">
                                <div className="text-center px-6">
                                    <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                                        <MessageSquare className="w-10 h-10 text-emerald-300" />
                                    </div>
                                    <h3 className="text-2xl font-light text-gray-600 mb-2">Volunteer Dashboard</h3>
                                    <p className="text-sm text-gray-400 max-w-md mx-auto">
                                        Select a student from the sidebar to respond to their queries and provide guidance.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <>
                                {/* Chat Header */}
                                {(() => {
                                    const student = activeConversation.participants.find(p => p._id !== user._id) || activeConversation.participants[0];
                                    return (
                                        <div className="px-4 py-3 bg-white border-b border-gray-200 flex items-center shadow-sm z-10 shrink-0">
                                            <button 
                                                className="lg:hidden p-2 -ml-2 mr-2 text-gray-500 hover:bg-gray-100 rounded-full"
                                                onClick={() => setShowSidebar(true)}
                                            >
                                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path></svg>
                                            </button>
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center font-bold mr-3">
                                                {student?.name?.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <h2 className="font-bold text-gray-900 text-[16px]">
                                                    {student?.name}
                                                </h2>
                                                <p className="text-xs text-gray-500 font-medium">Student</p>
                                            </div>
                                        </div>
                                    );
                                })()}

                                {/* Messages */}
                                <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-3 bg-[#EAE6DF]" style={{ backgroundImage: "url('https://transparenttextures.com/patterns/cubes.png')", backgroundBlendMode: 'overlay' }}>
                                    {messages.length === 0 && (
                                        <div className="bg-yellow-100 text-yellow-800 text-xs font-medium px-4 py-2 rounded-lg text-center mx-auto max-w-xs mb-6 shadow-sm">
                                            Start typing to help this student.
                                        </div>
                                    )}

                                    {messages.map((msg, i) => {
                                        const isOwnMsg = msg.senderId?._id === user._id || msg.senderId === user._id;
                                        return (
                                            <div key={msg._id || i} className={`flex ${isOwnMsg ? 'justify-end' : 'justify-start'}`}>
                                                <div className={`relative max-w-[85%] sm:max-w-md px-3.5 pt-2 pb-1 rounded-lg shadow-sm ${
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
                                                <p className="text-[13px] text-emerald-600 font-medium italic">{typing} is typing...</p>
                                            </div>
                                        </div>
                                    )}
                                    <div ref={chatEndRef} />
                                </div>

                                {/* Input */}
                                <div className="bg-[#f0f0f0] px-4 py-3 shrink-0 relative">
                                    <form onSubmit={handleSend} className="flex items-end gap-2 bg-white rounded-xl p-1 shadow-sm border border-gray-300 focus-within:border-emerald-400 transition-colors">
                                        <textarea
                                            value={input}
                                            onChange={handleTyping}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' && !e.shiftKey) {
                                                    e.preventDefault();
                                                    handleSend(e);
                                                }
                                            }}
                                            placeholder="Type a reply..."
                                            className="flex-1 bg-transparent border-none py-3 px-3 focus:ring-0 text-[15px] resize-none max-h-32 min-h-[44px] outline-none"
                                            rows="1"
                                            disabled={!connected}
                                        />
                                        <button
                                            type="submit"
                                            className="m-1 h-10 w-10 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full flex items-center justify-center shadow-md transition-all disabled:opacity-50 flex-shrink-0"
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
        </div>
    );
};

export default VolunteerChat;
