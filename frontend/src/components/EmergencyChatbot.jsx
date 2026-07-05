import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, X, AlertTriangle, MapPin, Navigation, Phone, ShieldCheck, Activity } from 'lucide-react';

const EmergencyChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, sender: 'bot', text: 'System Operational. I am your AI Emergency Assistant. Select an option below or type your query.', isAlert: false }
  ]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Menu Options defined
  const menuOptions = [
    { id: 'risk', label: 'Current Risk Status', icon: <Activity size={12} /> },
    { id: 'shelter', label: 'Find Nearest Shelter', icon: <MapPin size={12} /> },
    { id: 'route', label: 'Safe Evacuation Routes', icon: <Navigation size={12} /> },
    { id: 'contact', label: 'Emergency Contacts', icon: <Phone size={12} /> }
  ];

  // Engine to handle dynamic responses
  const handleMenuClick = (optionId, label) => {
    // 1. Add User's selection to chat
    setMessages(prev => [...prev, { id: Date.now(), sender: 'user', text: label }]);
    setIsTyping(true);

    // 2. Simulate AI Processing Delay
    setTimeout(() => {
      let botResponse = "";
      let isAlert = false;

      // 3. Dynamic Responses based on your Dashboard's actual context
      switch (optionId) {
        case 'risk':
          botResponse = "🚨 CRITICAL: Pawana River water level is at 8.4m (Rising). Zone A (Sangvi) and Zone B (Wakad) are at HIGH RISK. Evacuation protocols are active.";
          isAlert = true;
          break;
        case 'shelter':
          botResponse = "✅ 3 Active Shelters available. The nearest safe zone is 'Wakad High-Ground' (Capacity: 450/500). Would you like the live GPS coordinates?";
          break;
        case 'route':
          botResponse = "🗺️ Avoid Old Pune-Mumbai Highway due to severe waterlogging. Proceed via the NH48 elevated corridor. Traffic flow is currently stable.";
          break;
        case 'contact':
          botResponse = "📞 NDRF Control Room: 1078\n🚑 Ambulance: 108\n🚓 Local Police (Pimpri): 100\nSMS Broadcasts are already active for your registered zone.";
          break;
        default:
          botResponse = "I am processing the latest telemetry. Please hold on.";
      }

      setMessages(prev => [...prev, { id: Date.now(), sender: 'bot', text: botResponse, isAlert }]);
      setIsTyping(false);
    }, 1200);
  };

  // Handle manual typing
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    setMessages(prev => [...prev, { id: Date.now(), sender: 'user', text: inputText }]);
    setInputText("");
    setIsTyping(true);

    setTimeout(() => {
      setMessages(prev => [...prev, { 
        id: Date.now(), 
        sender: 'bot', 
        text: "I am currently running in Menu-Driven mode. Please select from the predefined telemetry options for accurate intelligence.", 
        isAlert: false 
      }]);
      setIsTyping(false);
    }, 1000);
  };

  return (
    <>
      {/* FLOATING CHAT BUTTON */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 bg-cyan-600 hover:bg-cyan-500 text-white p-4 rounded-full shadow-[0_0_20px_rgba(8,145,178,0.5)] transition-transform hover:scale-110 z-50 group"
        >
          <MessageSquare size={24} className="group-hover:animate-pulse" />
          <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border-2 border-[#0b1120] animate-bounce">
            AI
          </span>
        </button>
      )}

      {/* CHAT WINDOW */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-[350px] sm:w-[400px] h-[500px] bg-[#0f172a] border border-slate-700/80 rounded-2xl shadow-2xl flex flex-col z-50 overflow-hidden animate-in slide-in-from-bottom-5 duration-300">
          
          {/* HEADER */}
          <div className="bg-[#1e293b] p-4 border-b border-slate-700 flex justify-between items-center shrink-0">
            <div className="flex items-center gap-2">
              <div className="relative">
                <ShieldCheck size={20} className="text-cyan-400" />
                <span className="absolute bottom-0 right-0 w-2 h-2 bg-emerald-500 rounded-full border border-[#1e293b] animate-ping"></span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-200">Emergency AI Assistant</h3>
                <p className="text-[9px] text-cyan-400 font-mono tracking-widest uppercase">Status: Online</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white transition-colors">
              <X size={18} />
            </button>
          </div>

          {/* CHAT MESSAGES AREA */}
          <div className="flex-1 p-4 overflow-y-auto custom-scrollbar flex flex-col gap-4 bg-[#0b1120]/50">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-xl p-3 text-xs leading-relaxed ${
                  msg.sender === 'user' 
                    ? 'bg-cyan-600 text-white rounded-br-none shadow-md' 
                    : msg.isAlert 
                      ? 'bg-red-950/60 border border-red-900/50 text-red-200 rounded-bl-none shadow-[0_0_10px_rgba(220,38,38,0.2)]'
                      : 'bg-[#1e293b] border border-slate-700 text-slate-300 rounded-bl-none shadow-md'
                }`}>
                  {msg.sender === 'bot' && msg.isAlert && <AlertTriangle size={14} className="text-red-400 mb-1 inline mr-1" />}
                  <span style={{ whiteSpace: 'pre-line' }}>{msg.text}</span>
                </div>
              </div>
            ))}
            
            {/* TYPING INDICATOR */}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-[#1e293b] border border-slate-700 text-slate-300 rounded-xl rounded-bl-none p-3 shadow-md flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                  <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* DYNAMIC MENU OPTIONS */}
          <div className="px-3 py-2 bg-[#0f172a] border-t border-slate-800 flex flex-wrap gap-2 shrink-0">
            {menuOptions.map((opt) => (
              <button 
                key={opt.id}
                onClick={() => handleMenuClick(opt.id, opt.label)}
                disabled={isTyping}
                className="bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-cyan-400 text-[10px] py-1.5 px-2.5 rounded-lg flex items-center gap-1.5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {opt.icon} {opt.label}
              </button>
            ))}
          </div>

          {/* INPUT FIELD (Fallback) */}
          <form onSubmit={handleSendMessage} className="p-3 bg-[#1e293b] border-t border-slate-700 flex gap-2 shrink-0">
            <input 
              type="text" 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type your query..."
              className="flex-1 bg-[#0f172a] border border-slate-600 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 placeholder-slate-500"
            />
            <button 
              type="submit"
              disabled={!inputText.trim() || isTyping}
              className="bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 text-white p-2 rounded-lg transition-colors flex items-center justify-center"
            >
              <Send size={16} />
            </button>
          </form>

        </div>
      )}
    </>
  );
};

export default EmergencyChatbot;