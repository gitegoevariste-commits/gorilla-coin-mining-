
import React, { useState, useEffect } from 'react';
import { User, TranslationSet, Language, SupportTicketStatus } from '../types';
import { 
  Send, 
  MessageSquare, 
  Phone, 
  Mail, 
  Bot, 
  ExternalLink, 
  RefreshCw, 
  CheckCircle2, 
  Clock,
  Facebook,
  Youtube,
  Twitter,
  MessageCircle
} from 'lucide-react';
import { gemini } from '../services/geminiService';
import { db } from '../services/mockDb';

interface Props {
  user: User;
  t: TranslationSet;
  language: Language;
}

const Support: React.FC<Props> = ({ user, t, language }) => {
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'bot', text: string}[]>([]);
  const [showTickets, setShowTickets] = useState(false);
  const [loading, setLoading] = useState(false);

  const SUPPORT_WHATSAPP = "250785790765";
  const SUPPORT_EMAIL = "gitegoevariste@gmail.com";

  const handleSend = async () => {
    if (!message.trim()) return;
    
    const userMsg = message;
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    
    setLoading(true);
    // Connect to Backend Server (MockDB)
    await db.submitSupportTicket(user.id, "Chat Support", userMsg);
    setLoading(false);
    
    setMessage('');
    setIsTyping(true);

    // AI First Responder (Gemini)
    const botResponse = await gemini.generateSupportResponse(userMsg);
    setChatHistory(prev => [...prev, { role: 'bot', text: botResponse || 'Sorry, try again later.' }]);
    setIsTyping(false);
  };

  const handleWhatsAppChat = (customMsg?: string) => {
    const text = customMsg || "Hello Gorilla Coin Support, I need help with my account.";
    const encodedText = encodeURIComponent(text);
    window.open(`https://wa.me/${SUPPORT_WHATSAPP}?text=${encodedText}`, '_blank');
  };

  const handleGmailCompose = () => {
    const subject = encodeURIComponent("Support Request - Gorilla Coin (GCN)");
    const body = encodeURIComponent(`Hello Gorilla Coin Support Team,\n\nI need assistance with my account.\n\nUser Name: ${user.name}\nPhone: ${user.phone}\n\nIssue Details:\n`);
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${SUPPORT_EMAIL}&su=${subject}&body=${body}`;
    window.open(gmailUrl, '_blank');
  };

  const tickets = db.getSupportTickets().filter(tk => tk.user_id === user.id).sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return (
    <div className="space-y-6 pb-4">
      <div className="bg-blue-600 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
        <Bot size={80} className="absolute -right-4 -bottom-4 text-white/10 rotate-12" />
        <h2 className="text-2xl font-black mb-1">Support Center</h2>
        <p className="text-white/80 text-sm">Ask AI or check your help tickets.</p>
      </div>

      <div className="flex bg-white p-1 rounded-2xl shadow-sm border border-gray-100">
        <button 
          onClick={() => setShowTickets(false)}
          className={`flex-1 py-3 text-xs font-black rounded-xl transition-all ${!showTickets ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500'}`}
        >
          <MessageSquare size={14} className="inline mr-2" />
          Chat with AI
        </button>
        <button 
          onClick={() => setShowTickets(true)}
          className={`flex-1 py-3 text-xs font-black rounded-xl transition-all ${showTickets ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500'}`}
        >
          <Clock size={14} className="inline mr-2" />
          My Tickets ({tickets.length})
        </button>
      </div>

      {!showTickets ? (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm flex flex-col h-[400px]">
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {chatHistory.length === 0 && (
                <div className="text-center py-8">
                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
                        <MessageSquare className="text-gray-300" />
                    </div>
                    <p className="text-gray-400 text-xs font-medium uppercase tracking-widest">No messages yet</p>
                </div>
            )}
            {chatHistory.map((chat, i) => (
              <div key={i} className={`flex ${chat.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                  chat.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-tr-none shadow-md shadow-blue-100' 
                  : 'bg-gray-100 text-gray-700 rounded-tl-none border border-gray-200'
                }`}>
                  {chat.text}
                  {chat.role === 'user' && (
                    <button 
                      onClick={() => handleWhatsAppChat(chat.text)}
                      className="block mt-1 text-[10px] text-blue-200 underline hover:text-white font-bold uppercase"
                    >
                      Forward to WhatsApp
                    </button>
                  )}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                 <div className="bg-gray-100 p-3 rounded-2xl text-gray-400 flex space-x-1 border border-gray-200">
                    <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                 </div>
              </div>
            )}
          </div>
          
          <div className="p-4 border-t border-gray-100 flex space-x-2 bg-gray-50/50 rounded-b-3xl">
            <input 
              type="text" 
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type your message..."
              disabled={loading}
              className="flex-1 bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <button 
              onClick={handleSend}
              disabled={isTyping || loading || !message.trim()}
              className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-50 shadow-lg shadow-blue-100"
            >
              {loading ? <RefreshCw className="animate-spin" size={18} /> : <Send size={18} />}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1 pb-4">
          {tickets.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-3xl border border-gray-100 shadow-sm">
               <p className="text-gray-400 text-xs font-black uppercase tracking-widest">No help tickets found</p>
            </div>
          ) : (
            tickets.map(ticket => (
              <div key={ticket.id} className={`bg-white p-5 rounded-3xl border shadow-sm transition-all ${ticket.status === SupportTicketStatus.CLOSED ? 'border-green-100' : 'border-blue-100 border-l-4 border-l-blue-600'}`}>
                <div className="flex justify-between items-start mb-3">
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-widest ${
                      ticket.status === SupportTicketStatus.CLOSED ? 'bg-green-100 text-green-600' : 'bg-blue-50 text-blue-600'
                  }`}>
                      {ticket.status}
                  </span>
                  <span className="text-[10px] text-gray-400 font-bold">{new Date(ticket.timestamp).toLocaleDateString()}</span>
                </div>
                <h4 className="font-black text-gray-800 text-sm mb-1">{ticket.subject}</h4>
                <p className="text-xs text-gray-500 mb-3">{ticket.message}</p>
                
                {ticket.reply && (
                    <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 mt-2">
                        <p className="text-[9px] font-black text-blue-600 uppercase mb-1">Admin Response:</p>
                        <p className="text-xs text-gray-700 italic">"{ticket.reply}"</p>
                    </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      <div className="space-y-3 pt-4 border-t border-gray-100">
        <h3 className="font-black text-gray-400 text-[10px] px-1 uppercase tracking-widest">Community & Social</h3>
        <div className="flex justify-between bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
          <a href="https://facebook.com/gorillacoinrw" target="_blank" className="p-3 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all"><Facebook size={20} /></a>
          <a href="https://chat.whatsapp.com/gorillacoinrw" target="_blank" className="p-3 bg-green-50 text-green-600 rounded-xl hover:bg-green-600 hover:text-white transition-all"><MessageCircle size={20} /></a>
          <a href="https://x.com/gorillacoinrw" target="_blank" className="p-3 bg-gray-100 text-gray-900 rounded-xl hover:bg-black hover:text-white transition-all"><Twitter size={20} /></a>
          <a href="https://www.youtube.com/@GorillaCoin-g9q" target="_blank" className="p-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all"><Youtube size={20} /></a>
        </div>
      </div>

      <div className="space-y-3 pt-2">
        <h3 className="font-black text-gray-400 text-[10px] px-1 uppercase tracking-widest">Official Contact</h3>
        <button 
          onClick={() => handleWhatsAppChat()}
          className="w-full flex items-center space-x-3 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm active:scale-95 transition-all text-left"
        >
          <div className="w-10 h-10 bg-green-100 text-green-600 rounded-full flex items-center justify-center shadow-inner">
            <Phone size={20} />
          </div>
          <div className="flex-1">
            <p className="text-sm font-black text-gray-800">WhatsApp Support</p>
            <p className="text-xs text-gray-400 font-bold">+250 785 790 765</p>
          </div>
          <ExternalLink size={14} className="text-gray-300" />
        </button>
        <button 
          onClick={handleGmailCompose}
          className="w-full flex items-center space-x-3 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm active:scale-95 transition-all text-left"
        >
          <div className="w-10 h-10 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center shadow-inner">
            <Mail size={20} />
          </div>
          <div className="flex-1">
            <p className="text-sm font-black text-gray-800">Email Support</p>
            <p className="text-xs text-gray-400 font-bold">{SUPPORT_EMAIL}</p>
          </div>
          <ExternalLink size={14} className="text-gray-300" />
        </button>
      </div>
    </div>
  );
};

export default Support;
