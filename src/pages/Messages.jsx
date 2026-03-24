import { useState, useEffect, useRef } from 'react';
import { Send, Image as ImageIcon, MoreVertical, Search } from 'lucide-react';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';

// Initialize socket outside component to prevent multiple connections
const socket = io('http://localhost:5000');

const MOCK_CHATS = [
  { id: 1, name: 'Khushi Keserwani', active: true, lastMsg: 'Sounds good, see you at 4 PM!', time: '10:30 AM', initials: 'KK', color: 'bg-pink-500/20 text-pink-400' },
  { id: 2, name: 'John Doe', active: false, lastMsg: 'Can we reschedule our session?', time: 'Yesterday', initials: 'JD', color: 'bg-amber-500/20 text-amber-400' },
  { id: 3, name: 'System', active: false, lastMsg: 'Your paid session funds have been released.', time: 'Monday', initials: 'SY', color: 'bg-indigo-500/20 text-indigo-400' },
];

const Messages = () => {
  const { user } = useAuth();
  const [msg, setMsg] = useState('');
  const [activeChat] = useState(MOCK_CHATS[0]);
  const [liveMessages, setLiveMessages] = useState([]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Join a demo session room (ID 1)
    socket.emit('joinSessionChat', { sessionId: 1 });

    const handleReceive = (message) => {
      // Prevent duplicating our own optimistic messages
      const isMyOwnMessage = message.sender_id === (user?.id || 1) && liveMessages.some(m => m.content === message.content && m.sender_id === message.sender_id);
      
      if (!isMyOwnMessage) {
        setLiveMessages((prev) => [...prev, message]);
        setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
      }
    };

    socket.on('receiveMessage', handleReceive);

    return () => {
      socket.off('receiveMessage', handleReceive);
    };
  }, []);

  const handleSend = () => {
    if (!msg.trim()) return;
    
    const senderId = user?.id || 1; 
    const newMsg = {
      sessionId: 1, // Demo session
      sender_id: senderId, // use backend camel format for UI mapping
      content: msg,
      created_at: new Date()
    };
    
    // OPTIMISTIC UI: Show instantly on the screen
    setLiveMessages((prev) => [...prev, newMsg]);
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);

    // Broadcast backwards translation properties
    socket.emit('sendMessage', {
      sessionId: 1,
      senderId: senderId,
      content: msg
    });
    
    setMsg('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 h-[calc(100vh-80px)]">
      <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 h-full flex overflow-hidden shadow-xl">
        
        {/* Sidebar */}
        <div className="w-1/3 border-r border-slate-700/50 flex flex-col hidden sm:flex bg-slate-800/30">
          <div className="p-4 border-b border-slate-700/50">
            <h2 className="text-xl font-bold text-white mb-4">Messages</h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input type="text" placeholder="Search chats..." className="w-full bg-slate-900 border border-slate-700 text-sm text-white rounded-lg pl-9 pr-3 py-2.5 focus:outline-none focus:border-indigo-500 transition-colors" />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            {MOCK_CHATS.map((chat) => (
              <div key={chat.id} className={`p-4 border-b border-slate-700/30 cursor-pointer flex items-center gap-3 transition-colors ${chat.active ? 'bg-indigo-500/10 border-l-2 border-l-indigo-500' : 'hover:bg-slate-700/30'}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${chat.color}`}>
                  {chat.initials}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline mb-0.5">
                    <h3 className={`font-semibold truncate ${chat.active ? 'text-white' : 'text-slate-300'}`}>{chat.name}</h3>
                    <span className="text-xs text-slate-500 shrink-0">{chat.time}</span>
                  </div>
                  <p className="text-sm text-slate-400 truncate">{chat.lastMsg}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-slate-900/50">
          {/* Chat Header */}
          <div className="p-4 border-b border-slate-700/50 flex justify-between items-center bg-slate-800/30">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${activeChat.color}`}>
                {activeChat.initials}
              </div>
              <div>
                <h3 className="font-semibold text-white">{activeChat.name}</h3>
                <p className="text-xs text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> Online
                </p>
              </div>
            </div>
            <button className="text-slate-400 hover:text-white p-2">
              <MoreVertical className="w-5 h-5" />
            </button>
          </div>

          {/* Messages display */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <div className="flex flex-col items-center justify-center py-6">
              <span className="text-xs font-medium text-slate-500 bg-slate-800 px-3 py-1 rounded-full border border-slate-700">Today</span>
            </div>
            
            <div className="flex justify-start">
              <div className="bg-slate-800 text-slate-300 rounded-2xl rounded-tl-sm px-4 py-2.5 max-w-[75%] shadow-sm border border-slate-700/50">
                <p>Hey! I saw you wanted to learn React. I can help with that.</p>
                <span className="text-[10px] text-slate-500 mt-1 block text-right">10:15 AM</span>
              </div>
            </div>
            <div className="flex justify-start">
              <div className="bg-slate-800 text-slate-300 rounded-2xl rounded-tl-sm px-4 py-2.5 max-w-[75%] shadow-sm border border-slate-700/50">
                <p>I charge $25/hr for expert React tutoring.</p>
                <span className="text-[10px] text-slate-500 mt-1 block text-right">10:16 AM</span>
              </div>
            </div>
            <div className="flex justify-end">
              <div className="bg-indigo-600 text-white rounded-2xl rounded-tr-sm px-4 py-2.5 max-w-[75%] shadow-md">
                <p>That works for me! My shift ends soon. Can we do a session later?</p>
                <span className="text-[10px] text-indigo-200 mt-1 block text-right">10:28 AM</span>
              </div>
            </div>
            {liveMessages.map((m, idx) => {
              const isMine = m.sender_id === (user?.id || 1);
              return (
                <div key={idx} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                  <div className={`${isMine ? 'bg-indigo-600 text-white rounded-tr-sm' : 'bg-slate-800 text-slate-300 rounded-tl-sm border border-slate-700/50'} rounded-2xl px-4 py-2.5 max-w-[75%] shadow-sm`}>
                    <p>{m.content}</p>
                    <span className={`text-[10px] mt-1 block text-right ${isMine ? 'text-indigo-200' : 'text-slate-500'}`}>
                      {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 bg-slate-800/50 border-t border-slate-700/50">
            <div className="flex gap-2 items-end">
              <button className="p-3 text-slate-400 hover:text-white transition-colors hover:bg-slate-700 rounded-full shrink-0">
                <ImageIcon className="w-5 h-5" />
              </button>
              <div className="flex-1 bg-slate-900 border border-slate-700 rounded-2xl flex items-center overflow-hidden focus-within:border-indigo-500 transition-colors">
                <textarea 
                  value={msg}
                  onChange={(e) => setMsg(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                  placeholder="Type a message..." 
                  className="w-full bg-transparent text-white px-4 py-3 focus:outline-none resize-none max-h-32 min-h-[48px]"
                  rows="1"
                ></textarea>
              </div>
              <button onClick={handleSend} className="p-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full transition-colors shadow-lg shadow-indigo-500/20 shrink-0 mb-0.5">
                <Send className="w-5 h-5 ml-0.5" />
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Messages;
