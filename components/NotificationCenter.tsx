
import React, { useState, useEffect } from 'react';
import { User, Notification } from '../types';
import { db } from '../services/mockDb';
import { Bell, CheckCircle2, Trash2, Mail, Info, Zap, Gift, ChevronRight, X, Reply, User as UserIcon } from 'lucide-react';

interface Props {
  user: User;
  onUpdate: () => void;
}

const NotificationCenter: React.FC<Props> = ({ user, onUpdate }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [readingEmail, setReadingEmail] = useState<Notification | null>(null);

  useEffect(() => {
    refresh();
  }, [user.id]);

  const refresh = () => {
    setNotifications(db.getNotifications(user.id));
  };

  const handleRead = async (notif: Notification) => {
    if (!notif.read) {
        await db.markNotificationRead(notif.id);
        onUpdate();
    }
    if (notif.content) {
        setReadingEmail(notif);
    }
    refresh();
  };

  const getTypeStyles = (type: Notification['type']) => {
    switch (type) {
      case 'WELCOME': return { icon: <Gift className="text-blue-600" />, bg: 'bg-blue-50', color: 'blue' };
      case 'SYSTEM': return { icon: <Info className="text-gray-600" />, bg: 'bg-gray-50', color: 'gray' };
      case 'P2P': return { icon: <Zap className="text-yellow-600" />, bg: 'bg-yellow-50', color: 'yellow' };
      case 'BONUS': return { icon: <Gift className="text-green-600" />, bg: 'bg-green-50', color: 'green' };
      default: return { icon: <Bell className="text-blue-600" />, bg: 'bg-blue-50', color: 'blue' };
    }
  };

  if (readingEmail) {
      return (
          <div className="space-y-6 animate-in zoom-in-95 duration-300">
             <button onClick={() => setReadingEmail(null)} className="flex items-center text-[10px] font-black text-gray-400 uppercase tracking-widest hover:text-gray-600 mb-2">
                <ChevronRight className="rotate-180 mr-1" size={16} /> Back to Inbox
             </button>

             <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-2xl overflow-hidden flex flex-col min-h-[500px]">
                {/* Email Header */}
                <div className="rw-gradient p-6 text-white">
                   <div className="flex justify-between items-start mb-4">
                      <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-lg">
                         <span className="text-blue-600 text-xl font-black">G</span>
                      </div>
                      <div className="text-right">
                         <p className="text-[10px] font-black uppercase tracking-widest opacity-70">Official Mail</p>
                         <p className="text-[8px] font-bold opacity-50">{new Date(readingEmail.timestamp).toLocaleDateString()}</p>
                      </div>
                   </div>
                   <h2 className="text-xl font-black leading-tight">{readingEmail.title}</h2>
                </div>

                {/* Sender Info */}
                <div className="p-6 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
                   <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-gray-100">
                         <UserIcon size={18} className="text-gray-400" />
                      </div>
                      <div>
                         <p className="text-xs font-black text-gray-800">Gorilla Coin Official</p>
                         <p className="text-[9px] text-gray-400 font-bold">system@gorillacoin.rw</p>
                      </div>
                   </div>
                   <div className="text-right">
                      <p className="text-[9px] font-black text-blue-600 uppercase">TO: {user.name}</p>
                   </div>
                </div>

                {/* Email Body */}
                <div className="p-8 flex-1">
                   <div className="prose prose-sm max-w-none text-gray-700 font-medium leading-relaxed whitespace-pre-wrap">
                      {readingEmail.content}
                   </div>
                   
                   <div className="mt-12 pt-8 border-t border-gray-50 text-center">
                      <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest italic">Unity · Patriotism · Peace</p>
                      <p className="text-[8px] text-gray-300 font-bold mt-1">© 2024 Gorilla Coin Rwanda. Digital Economy Reserve.</p>
                   </div>
                </div>

                <div className="p-4 bg-gray-50 border-t border-gray-100 flex space-x-2">
                   <button className="flex-1 py-4 bg-white border border-gray-200 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center space-x-2 text-gray-500 active:scale-95 transition-all">
                      <Reply size={14} />
                      <span>Reply</span>
                   </button>
                   <button onClick={() => setReadingEmail(null)} className="flex-1 py-4 bg-blue-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center shadow-lg active:scale-95 transition-all">
                      <span>Archive</span>
                   </button>
                </div>
             </div>
          </div>
      );
  }

  return (
    <div className="space-y-6 pb-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between px-2">
          <div>
              <h2 className="text-2xl font-black text-gray-900 leading-none">Inbox</h2>
              <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-1">Personal & System Messages</p>
          </div>
          <Mail className="text-blue-600" size={24} />
      </div>

      <div className="space-y-3">
        {notifications.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm flex flex-col items-center">
             <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                <Mail size={32} className="text-gray-200" />
             </div>
             <p className="text-gray-400 font-black uppercase text-[10px] tracking-widest">Your inbox is empty</p>
          </div>
        ) : (
          notifications.map(notif => {
            const styles = getTypeStyles(notif.type);
            return (
              <div 
                key={notif.id} 
                onClick={() => handleRead(notif)}
                className={`group relative bg-white rounded-[2rem] p-6 border transition-all cursor-pointer hover:border-blue-200 shadow-sm ${!notif.read ? 'border-blue-100 border-l-8 border-l-blue-600' : 'border-gray-50'}`}
              >
                <div className="flex items-start space-x-4">
                   <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${styles.bg}`}>
                      {styles.icon}
                   </div>
                   <div className="flex-1 space-y-1">
                      <div className="flex justify-between items-center">
                         <h4 className={`text-sm font-black leading-tight ${!notif.read ? 'text-gray-900' : 'text-gray-500'}`}>{notif.title}</h4>
                         <span className="text-[8px] text-gray-400 font-bold uppercase">{new Date(notif.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      </div>
                      <p className={`text-xs leading-relaxed truncate max-w-[200px] ${!notif.read ? 'text-gray-800 font-bold' : 'text-gray-500'}`}>{notif.message}</p>
                      
                      <div className="flex items-center justify-between pt-2">
                         <span className="text-[8px] text-gray-400 font-black uppercase tracking-tighter">
                            {notif.content ? 'OFFICIAL EMAIL' : 'SYSTEM ALERT'}
                         </span>
                         {notif.content && <ChevronRight size={14} className="text-blue-600 group-hover:translate-x-1 transition-transform" />}
                      </div>
                   </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="p-6 bg-blue-600/5 rounded-[2.5rem] border border-blue-600/10 flex items-center space-x-4">
          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
             <Mail size={20} className="text-blue-600" />
          </div>
          <div className="flex-1">
              <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Email Simulation</p>
              <p className="text-[9px] text-gray-400 font-bold italic leading-tight">Registration triggers an automated welcome email verified by Gorilla Labs AI.</p>
          </div>
      </div>
    </div>
  );
};

export default NotificationCenter;
