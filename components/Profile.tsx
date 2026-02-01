
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { User, TranslationSet, Language, Role, TransactionType, TransactionStatus } from '../types';
import { 
  LogOut, 
  ChevronRight, 
  Edit3, 
  Check, 
  Globe, 
  Loader2, 
  Share2, 
  Copy, 
  Users, 
  Zap, 
  Gift, 
  Tag,
  Facebook,
  Youtube,
  Twitter,
  MessageCircle,
  ExternalLink,
  Camera,
  BarChart3,
  Pickaxe,
  ShoppingCart,
  TrendingUp,
  ShieldCheck
} from 'lucide-react';
import { db } from '../services/mockDb';
import { WELCOME_BONUS, REFERRAL_COMMISSION } from '../constants';
import TermsModal from './TermsModal';

interface Props {
  user: User;
  t: TranslationSet;
  onLogout: () => void;
  onUpdate: () => void;
}

const FALLBACK_FLAG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'%3E%3Crect width='512' height='256' fill='%2300A1DE'/%3E%3Crect y='256' width='512' height='128' fill='%23FAD201'/%3E%3Crect y='384' width='512' height='128' fill='%2320603D'/%3E%3Ccircle cx='420' cy='100' r='35' fill='%23FAD201'/%3E%3C/svg%3E";

const Profile: React.FC<Props> = ({ user, t, onLogout, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [editData, setEditData] = useState({
    name: user.name,
    email: user.email,
    phone: user.phone,
    referral_code: user.referral_code,
    language: user.language as Language,
    profile_image: user.profile_image
  });
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Statistics Calculation
  const stats = useMemo(() => {
    const transactions = db.getTransactions(user.id);
    
    const miningTotal = transactions
      .filter(t => t.type === TransactionType.MINING && t.status === TransactionStatus.COMPLETED)
      .reduce((sum, t) => sum + t.amount_gcn, 0);
      
    const p2pCount = transactions
      .filter(t => (t.type === TransactionType.P2P_BUY || t.type === TransactionType.P2P_SELL) && t.status === TransactionStatus.COMPLETED)
      .length;

    return {
      miningTotal,
      p2pCount,
      referralRate: REFERRAL_COMMISSION
    };
  }, [user.id]);

  useEffect(() => {
    setEditData({
      name: user.name,
      email: user.email,
      phone: user.phone,
      referral_code: user.referral_code,
      language: user.language,
      profile_image: user.profile_image
    });
  }, [user]);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(user.referral_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
      const shareData = {
          title: 'Gorilla Coin Rwanda',
          text: user.language === 'rw' 
            ? `Injira muri Gorilla Coin ukoresheje kode yanjye "${user.referral_code}" uhembwe ${WELCOME_BONUS} GCN ako kanya! Tangira gucukura uyu munsi.`
            : `Join Gorilla Coin using my code "${user.referral_code}" and get a ${WELCOME_BONUS} GCN Welcome Bonus immediately! Start mining today.`,
          url: window.location.origin
      };

      try {
          if (navigator.share) {
              await navigator.share(shareData);
          } else {
              handleCopyCode();
              alert("Code copied to clipboard!");
          }
      } catch (err) {
          console.error("Share failed", err);
      }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditData(prev => ({ ...prev, profile_image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (!editData.name || !editData.phone || !editData.referral_code) {
        alert("Nyamuneka uzuzemo izina, terefoni, na kode y'ubumwebumwe.");
        return;
    }
    setLoading(true);
    const success = await db.updateUser(user.id, editData);
    if (success) {
      onUpdate();
      setIsEditing(false);
    } 
    setLoading(false);
  };

  const toggleLanguage = async () => {
    const nextLang = user.language === 'rw' ? 'en' : 'rw';
    setLoading(true);
    await db.updateUser(user.id, { language: nextLang });
    onUpdate();
    setLoading(false);
  };

  const socialLinks = [
    { name: 'Facebook', icon: Facebook, color: 'bg-blue-600', url: 'https://facebook.com/gorillacoinrw' },
    { name: 'WhatsApp', icon: MessageCircle, color: 'bg-green-500', url: 'https://chat.whatsapp.com/gorillacoinrw' },
    { name: 'X', icon: Twitter, color: 'bg-black', url: 'https://x.com/gorillacoinrw' },
    { name: 'YouTube', icon: Youtube, color: 'bg-red-600', url: 'https://www.youtube.com/@GorillaCoin-g9q' }
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300 pb-10">
      {showTerms && <TermsModal language={user.language} onClose={() => setShowTerms(false)} />}
      
      <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1.5 rw-gradient"></div>
        
        <div className="flex flex-col items-center text-center mt-6">
            <div className="relative group cursor-pointer" onClick={() => isEditing && fileInputRef.current?.click()}>
                <div className="w-32 h-32 bg-gray-50 rounded-full border-4 border-white shadow-xl flex items-center justify-center overflow-hidden mb-6 relative">
                    <img 
                        src={editData.profile_image || FALLBACK_FLAG} 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                        alt="Profile" 
                    />
                    
                    {isEditing && (
                        <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Camera className="text-white mb-1" size={24} />
                            <span className="text-[8px] font-black text-white uppercase tracking-widest">Change Photo</span>
                        </div>
                    )}
                </div>
                
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*" 
                  onChange={handleFileChange} 
                />

                {!isEditing && (
                    <button 
                        onClick={(e) => { e.stopPropagation(); setIsEditing(true); }}
                        className="absolute bottom-6 right-0 p-2.5 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-all border-2 border-white active:scale-90"
                    >
                        <Edit3 size={16} />
                    </button>
                )}
            </div>

            {isEditing ? (
                <div className="w-full space-y-4 animate-in slide-in-from-top-2">
                    <div className="space-y-1 text-left">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
                        <input 
                            type="text"
                            value={editData.name}
                            onChange={(e) => setEditData({...editData, name: e.target.value})}
                            className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-600 focus:outline-none"
                        />
                    </div>
                    <div className="space-y-1 text-left">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Phone</label>
                        <input 
                            type="text"
                            value={editData.phone}
                            onChange={(e) => setEditData({...editData, phone: e.target.value})}
                            className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-600 focus:outline-none"
                        />
                    </div>
                    <div className="space-y-1 text-left">
                        <label className="text-[10px] font-black text-blue-600 uppercase tracking-widest ml-1 flex items-center">
                          <Tag size={10} className="mr-1" /> Custom Referral Code
                        </label>
                        <input 
                            type="text"
                            value={editData.referral_code}
                            onChange={(e) => setEditData({...editData, referral_code: e.target.value.replace(/\s+/g, '').toUpperCase()})}
                            placeholder="e.g. GORILLA_KING"
                            className="w-full px-5 py-4 bg-blue-50/50 border border-blue-100 rounded-2xl text-sm font-bold text-blue-800 focus:ring-2 focus:ring-blue-600 focus:outline-none"
                        />
                        <p className="text-[8px] text-gray-400 font-bold mt-1 px-1">Choose a unique code for your friends to use.</p>
                    </div>
                    <div className="flex space-x-2 pt-2">
                        <button onClick={handleSave} disabled={loading} className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase shadow-lg flex items-center justify-center">{loading ? <Loader2 className="animate-spin" size={16} /> : 'Save Changes'}</button>
                        <button onClick={() => setIsEditing(false)} className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-2xl font-black text-xs uppercase">Cancel</button>
                    </div>
                </div>
            ) : (
                <div className="space-y-1">
                    <h2 className="text-3xl font-black text-gray-900 tracking-tight italic">{user.name}</h2>
                    <div className="flex items-center justify-center space-x-2">
                        <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest">{user.role} MEMBER</p>
                        <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-pulse"></span>
                    </div>
                </div>
            )}
        </div>

        {/* Stats Section */}
        {!isEditing && (
          <div className="mt-10 space-y-3">
             <h3 className="font-black text-gray-400 text-[10px] px-2 uppercase tracking-widest flex items-center">
                <BarChart3 size={12} className="mr-1.5" />
                Account Statistics
             </h3>
             <div className="grid grid-cols-3 gap-2">
                <div className="bg-gray-50 p-4 rounded-3xl border border-gray-100 flex flex-col items-center text-center">
                   <Pickaxe size={18} className="text-blue-600 mb-2" />
                   <p className="text-xs font-black text-gray-900 leading-none">{stats.miningTotal.toFixed(1)}</p>
                   <p className="text-[7px] font-black text-gray-400 uppercase tracking-tighter mt-1">GCN Mined</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-3xl border border-gray-100 flex flex-col items-center text-center">
                   <ShoppingCart size={18} className="text-green-600 mb-2" />
                   <p className="text-xs font-black text-gray-900 leading-none">{stats.p2pCount}</p>
                   <p className="text-[7px] font-black text-gray-400 uppercase tracking-tighter mt-1">P2P Trades</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-3xl border border-gray-100 flex flex-col items-center text-center">
                   <TrendingUp size={18} className="text-purple-600 mb-2" />
                   <p className="text-xs font-black text-gray-900 leading-none">{stats.referralRate} GCN</p>
                   <p className="text-[7px] font-black text-gray-400 uppercase tracking-tighter mt-1">Invite Rate</p>
                </div>
             </div>
          </div>
        )}

        {/* Invite & Earn Card */}
        <div className="mt-6 bg-blue-600 rounded-[2rem] p-6 text-white shadow-xl shadow-blue-100 relative overflow-hidden">
           <Zap size={80} className="absolute -right-4 -bottom-4 text-white/10 rotate-12" />
           
           <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                        <Gift size={20} className="text-yellow-400" />
                        <h4 className="text-xs font-black uppercase tracking-widest">Invite & Earn</h4>
                    </div>
                    <div className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full flex items-center space-x-2">
                        <Users size={12} />
                        <span className="text-[10px] font-black">{user.referral_count} INVITES</span>
                    </div>
                </div>

                <p className="text-[10px] font-bold text-blue-100 mb-6 leading-relaxed">
                    Share your code. Friends get <span className="text-yellow-400">{WELCOME_BONUS} GCN</span>, you get <span className="text-yellow-400">{REFERRAL_COMMISSION} GCN</span> + Boosted Power!
                </p>

                <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                        <div className="flex-1 bg-white/10 border border-white/20 py-3 px-5 rounded-2xl font-mono font-bold text-lg tracking-wider text-center flex items-center justify-center">
                            <Tag size={14} className="mr-2 opacity-50" />
                            {user.referral_code}
                        </div>
                        <button 
                            onClick={handleCopyCode}
                            className={`p-4 rounded-2xl transition-all active:scale-95 ${copied ? 'bg-green-500' : 'bg-white text-blue-600'}`}
                        >
                            {copied ? <Check size={20} /> : <Copy size={20} />}
                        </button>
                    </div>
                    
                    <button 
                        onClick={handleShare}
                        className="w-full py-4 bg-yellow-400 text-gray-900 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg flex items-center justify-center space-x-2 active:scale-95 transition-all"
                    >
                        <Share2 size={16} />
                        <span>Share Invite Link</span>
                    </button>
                </div>
           </div>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="font-black text-gray-400 text-[10px] px-2 uppercase tracking-widest">Social Community</h3>
        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-4 grid grid-cols-4 gap-3">
            {socialLinks.map((social) => (
                <a 
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col items-center group"
                >
                    <div className={`w-14 h-14 ${social.color} text-white rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 active:scale-90 mb-2`}>
                        <social.icon size={24} />
                    </div>
                    <span className="text-[9px] font-black text-gray-400 uppercase tracking-tighter">{social.name}</span>
                </a>
            ))}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="font-black text-gray-400 text-[10px] px-2 uppercase tracking-widest">General Settings</h3>
        
        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
            <button onClick={toggleLanguage} disabled={loading} className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-all border-b border-gray-50">
                <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-[1.25rem] flex items-center justify-center"><Globe size={22} /></div>
                    <div className="text-left">
                        <p className="text-sm font-black text-gray-800">Language / Ururimi</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase">{user.language === 'rw' ? 'Kinyarwanda' : 'English'}</p>
                    </div>
                </div>
                <div className="flex items-center text-blue-600 text-[10px] font-black bg-blue-50 px-3 py-1.5 rounded-full uppercase">
                    {loading ? <Loader2 className="animate-spin" size={14} /> : 'SWITCH'}
                </div>
            </button>

            <button onClick={() => setShowTerms(true)} className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-all border-b border-gray-50">
                <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gray-50 text-gray-600 rounded-[1.25rem] flex items-center justify-center"><ShieldCheck size={22} /></div>
                    <div className="text-left">
                        <p className="text-sm font-black text-gray-800">Terms of Service</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase">Legal & Compliance</p>
                    </div>
                </div>
                <ChevronRight className="text-gray-200" size={22} />
            </button>

            <button onClick={onLogout} className="w-full flex items-center justify-between p-6 hover:bg-red-50 transition-all group">
                <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-red-50 text-red-600 rounded-[1.25rem] flex items-center justify-center group-hover:bg-red-600 group-hover:text-white transition-all"><LogOut size={22} /></div>
                    <div className="text-left">
                        <p className="text-sm font-black text-red-600">Logout / Gusohoka</p>
                        <p className="text-[10px] text-red-400 font-bold uppercase">Terminate Session</p>
                    </div>
                </div>
                <ChevronRight className="text-red-200" size={22} />
            </button>
        </div>
      </div>

      <div className="text-center pt-10 opacity-30 pb-4">
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 italic">© 2024 Gorilla Coin Rwanda • Version 2.9.0</p>
      </div>
    </div>
  );
};

export default Profile;
