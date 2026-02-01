
import React, { useState, useEffect } from 'react';
import { User, Role, SupportTicketStatus, Transaction, TransactionStatus, P2POffer } from '../types';
import { db } from '../services/mockDb';
import { testRunner, TestResult } from '../services/testRunner';
import { 
  BarChart3, 
  Users, 
  Ticket, 
  Activity, 
  ChevronLeft, 
  CheckCircle, 
  Send, 
  Loader2, 
  Lock,
  Search,
  X,
  ShoppingCart,
  RefreshCw,
  User as UserIcon,
  ChevronRight,
  Camera,
  ClipboardList,
  Eye,
  Beaker,
  AlertCircle,
  Play
} from 'lucide-react';

interface Props {
  user: User;
  onBack: () => void;
}

type Tab = 'STATS' | 'USERS' | 'MARKET' | 'TICKETS' | 'TESTS';

const AdminDashboard: React.FC<Props> = ({ user, onBack }) => {
  const [isVerified, setIsVerified] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const [stats, setStats] = useState(db.getAdminStats());
  const [tickets, setTickets] = useState(db.getSupportTickets());
  const [allUsers, setAllUsers] = useState<User[]>(db.getAllUsers());
  const [p2pOffers, setP2pOffers] = useState<P2POffer[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>('STATS');
  const [inspectingOffer, setInspectingOffer] = useState<P2POffer | null>(null);
  
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [systemSettings, setSystemSettings] = useState(db.getSystemSettings());
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [isRunningTests, setIsRunningTests] = useState(false);

  const refreshData = () => {
    setStats(db.getAdminStats());
    setTickets(db.getSupportTickets());
    setAllUsers(db.getAllUsers());
    setP2pOffers(db.getP2POffers());
    setSystemSettings(db.getSystemSettings());
  };

  useEffect(() => {
    if (isVerified) {
        refreshData();
    }
  }, [isVerified]);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'Gitego55$$') {
      setIsVerified(true);
      setError('');
    } else {
      setError('Password ntabwo ariyo. Ongera ugerageze.');
    }
  };

  const handleRunTests = async () => {
    setIsRunningTests(true);
    const result = await testRunner.runReferralCommissionTest();
    setTestResults([result]);
    setIsRunningTests(false);
    refreshData();
  };

  const handleReply = async (ticketId: string) => {
      const text = replyText[ticketId];
      if (!text?.trim()) return;
      setLoadingAction(ticketId);
      await db.replyToTicket(ticketId, text);
      setLoadingAction(null);
      setReplyText(prev => ({ ...prev, [ticketId]: '' }));
      refreshData();
  };

  const handleToggleTax = async (userId: string) => {
      setLoadingAction(`tax-${userId}`);
      await db.toggleUserTax(userId);
      setLoadingAction(null);
      refreshData();
  };

  const handleUpdateRate = async (newRate: number) => {
      setLoadingAction('update-rate');
      await db.updateSystemSettings({ gcn_to_rwf_rate: newRate });
      setLoadingAction(null);
      refreshData();
  };

  if (user.role !== Role.FOUNDER && user.role !== Role.ADMIN) {
    return <div className="p-8 text-center text-red-500 font-black uppercase tracking-widest">Access Denied</div>;
  }

  if (!isVerified) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 space-y-8 animate-in fade-in zoom-in-95 duration-500">
        <div className="w-20 h-20 bg-blue-600 rounded-3xl flex items-center justify-center shadow-2xl">
          <Lock className="text-white" size={32} />
        </div>
        <div className="text-center space-y-2">
            <h2 className="text-3xl font-black text-gray-900 tracking-tighter italic">Admin Authentication</h2>
            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Security Clearance Required</p>
        </div>
        
        <form onSubmit={handleVerify} className="w-full max-w-xs space-y-4">
            <div className="space-y-1">
                <input 
                    type="password" 
                    placeholder="Admin Key"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoFocus
                    className="w-full py-5 px-6 bg-white border-2 border-gray-100 rounded-2xl text-center text-xl font-black tracking-widest focus:ring-2 focus:ring-blue-600 focus:outline-none shadow-sm"
                />
                {error && <p className="text-[10px] text-red-500 font-bold text-center uppercase mt-2">{error}</p>}
            </div>
            <button 
                type="submit"
                className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-100 active:scale-95 transition-all"
            >
                UNLOCK ADMIN PANEL
            </button>
            <button 
                type="button" 
                onClick={onBack}
                className="w-full py-3 text-gray-400 font-black text-[10px] uppercase tracking-widest"
            >
                Cancel
            </button>
        </form>
      </div>
    );
  }

  const filteredUsers = allUsers.filter(u => 
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      u.phone.includes(searchQuery)
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-500 pb-10">
      <div className="flex items-center space-x-4 mb-2">
        <button onClick={inspectingOffer ? () => setInspectingOffer(null) : onBack} className="p-2 bg-white rounded-full shadow-sm hover:scale-110 active:scale-95 transition-all">
           <ChevronLeft size={20} />
        </button>
        <div className="flex-1">
            <h2 className="text-2xl font-black text-gray-900 leading-none">Admin Control</h2>
            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">
              {inspectingOffer ? `Reviewing Trade ${inspectingOffer.id}` : 'Platform Governance Dashboard'}
            </p>
        </div>
      </div>

      {!inspectingOffer && (
        <>
          {/* High Level Stats Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm relative group hover:border-blue-200 transition-all overflow-hidden">
               <div className="absolute top-0 right-0 w-20 h-20 bg-blue-50 rounded-full -mr-10 -mt-10 opacity-40"></div>
               <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center mb-3">
                  <Users size={16} />
               </div>
               <p className="text-3xl font-black text-gray-900 tracking-tighter leading-none mb-1">{stats.totalUsers}</p>
               <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Platform Users</p>
            </div>
            <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm relative group hover:border-yellow-200 transition-all overflow-hidden">
               <div className="absolute top-0 right-0 w-20 h-20 bg-yellow-50 rounded-full -mr-10 -mt-10 opacity-40"></div>
               <div className="w-8 h-8 bg-yellow-50 text-yellow-600 rounded-lg flex items-center justify-center mb-3">
                  <Activity size={16} />
               </div>
               <p className="text-3xl font-black text-gray-900 tracking-tighter leading-none mb-1">{stats.totalTransactions}</p>
               <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Total TXs</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex bg-gray-100 p-1 rounded-2xl overflow-x-auto no-scrollbar">
             <button onClick={() => setActiveTab('STATS')} className={`flex-1 py-3 px-4 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all whitespace-nowrap ${activeTab === 'STATS' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400'}`}>Stats</button>
             <button onClick={() => setActiveTab('USERS')} className={`flex-1 py-3 px-4 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all whitespace-nowrap ${activeTab === 'USERS' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400'}`}>Users</button>
             <button onClick={() => setActiveTab('MARKET')} className={`flex-1 py-3 px-4 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all whitespace-nowrap ${activeTab === 'MARKET' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400'}`}>Market</button>
             <button onClick={() => setActiveTab('TICKETS')} className={`flex-1 py-3 px-4 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all whitespace-nowrap ${activeTab === 'TICKETS' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400'}`}>Support</button>
             <button onClick={() => setActiveTab('TESTS')} className={`flex-1 py-3 px-4 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all whitespace-nowrap ${activeTab === 'TESTS' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400'}`}>Tests</button>
          </div>
        </>
      )}

      {activeTab === 'STATS' && !inspectingOffer && (
          <div className="space-y-4 animate-in fade-in">
              <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
                  <div className="flex items-center space-x-3 mb-2">
                    <BarChart3 className="text-blue-600" size={24} />
                    <h3 className="text-sm font-black text-gray-800 uppercase tracking-widest">Market Overview</h3>
                  </div>
                  
                  <div className="space-y-4">
                      <div className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl">
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Active Rate</p>
                          <div className="flex items-center space-x-3">
                              <span className="text-lg font-black text-gray-900">{systemSettings.gcn_to_rwf_rate} RWF</span>
                              <div className="flex space-x-1">
                                <button onClick={() => handleUpdateRate(systemSettings.gcn_to_rwf_rate - 1)} className="w-8 h-8 bg-white border border-gray-200 rounded-lg flex items-center justify-center text-gray-500">-</button>
                                <button onClick={() => handleUpdateRate(systemSettings.gcn_to_rwf_rate + 1)} className="w-8 h-8 bg-white border border-gray-200 rounded-lg flex items-center justify-center text-gray-500">+</button>
                              </div>
                          </div>
                      </div>
                      <div className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl">
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Platform GCN Supply</p>
                          <p className="text-lg font-black text-blue-600">{stats.totalGcn.toFixed(2)}</p>
                      </div>
                  </div>
              </div>
          </div>
      )}

      {activeTab === 'USERS' && !inspectingOffer && (
          <div className="space-y-4 animate-in fade-in">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                    type="text" 
                    placeholder="Search by name or phone..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-white border border-gray-100 rounded-[1.5rem] text-sm font-bold shadow-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div className="space-y-3">
                  {filteredUsers.map(u => (
                      <div key={u.id} className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                              <div className="relative">
                                  <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center border border-gray-100">
                                      <span className="text-xs font-black text-gray-400">{u.name.charAt(0)}</span>
                                  </div>
                                  {u.is_online && (
                                    <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full shadow-sm animate-pulse"></div>
                                  )}
                              </div>
                              <div>
                                  <div className="flex items-center space-x-1.5">
                                    <p className="text-sm font-black text-gray-800 leading-none">{u.name}</p>
                                    {u.is_online && <span className="text-[7px] font-black text-green-500 uppercase">Online</span>}
                                  </div>
                                  <p className="text-[9px] text-gray-400 font-bold uppercase">{u.phone}</p>
                              </div>
                          </div>
                          <div className="flex items-center space-x-2">
                             <div className="text-right mr-2">
                                <p className="text-xs font-black text-blue-600">{u.balance_gcn.toFixed(2)} GCN</p>
                                <p className="text-[8px] text-gray-400 font-black uppercase">{u.role}</p>
                             </div>
                             <button 
                                onClick={() => handleToggleTax(u.id)}
                                disabled={loadingAction === `tax-${u.id}`}
                                className={`p-2 rounded-xl transition-all ${u.tax_enabled ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}
                                title={u.tax_enabled ? 'Tax Enabled' : 'Tax Exempt'}
                             >
                                {loadingAction === `tax-${u.id}` ? <Loader2 size={16} className="animate-spin" /> : (u.tax_enabled ? <CheckCircle size={16} /> : <X size={16} />)}
                             </button>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      )}

      {activeTab === 'MARKET' && (
          <div className="space-y-4 animate-in fade-in">
              {inspectingOffer ? (
                  <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6 animate-in slide-in-from-right-4">
                      <div className="flex items-center justify-between border-b border-gray-50 pb-4">
                          <div className="flex items-center space-x-3">
                              <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                                  <ShoppingCart size={20} />
                              </div>
                              <div>
                                  <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Trade ID: {inspectingOffer.id}</p>
                                  <p className="text-md font-black text-gray-900 leading-none">{inspectingOffer.requested_amount_gcn} GCN Exchange</p>
                              </div>
                          </div>
                          <span className={`text-[9px] font-black px-3 py-1 rounded-full ${
                              inspectingOffer.status === 'PAID' ? 'bg-green-50 text-green-600' : 
                              inspectingOffer.status === 'ESCROW' ? 'bg-orange-50 text-orange-600' : 'bg-blue-50 text-blue-600'
                          }`}>
                              {inspectingOffer.status}
                          </span>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                          <div className="bg-gray-50 p-4 rounded-2xl">
                              <p className="text-[8px] font-black text-gray-400 uppercase mb-2">Purchaser (Buyer)</p>
                              <p className="text-sm font-black text-gray-900">{inspectingOffer.buyer_name}</p>
                              <p className="text-[9px] text-blue-600 font-bold mt-1">Status: Online</p>
                          </div>
                          <div className="bg-gray-50 p-4 rounded-2xl text-right">
                              <p className="text-[8px] font-black text-gray-400 uppercase mb-2">Seller</p>
                              <p className="text-sm font-black text-gray-900">{inspectingOffer.seller_name}</p>
                              <p className="text-[9px] text-gray-400 font-bold mt-1">{inspectingOffer.seller_phone}</p>
                          </div>
                      </div>

                      <div className="space-y-4">
                          <div className="flex items-center space-x-2 px-1">
                              <Camera size={18} className="text-blue-600" />
                              <h4 className="text-xs font-black text-gray-800 uppercase tracking-widest">Payment Screenshot</h4>
                          </div>
                          <div className="w-full bg-gray-50 rounded-[2rem] overflow-hidden border border-gray-100 flex items-center justify-center min-h-[240px]">
                              {inspectingOffer.proof_image ? (
                                  <img src={inspectingOffer.proof_image} alt="Payment Proof" className="max-w-full h-auto object-contain" />
                              ) : (
                                  <div className="text-center p-10 opacity-30">
                                      <Camera size={48} className="mx-auto mb-2" />
                                      <p className="text-[10px] font-black uppercase tracking-widest">No screenshot uploaded</p>
                                  </div>
                              )}
                          </div>
                      </div>

                      <div className="space-y-4">
                          <div className="flex items-center space-x-2 px-1">
                              <ClipboardList size={18} className="text-blue-600" />
                              <h4 className="text-xs font-black text-gray-800 uppercase tracking-widest">Forwarded Message</h4>
                          </div>
                          <div className="w-full bg-blue-50/30 p-6 rounded-[2rem] border border-blue-50">
                              {inspectingOffer.proof_text ? (
                                  <p className="text-xs text-gray-700 font-mono whitespace-pre-wrap leading-relaxed">
                                      {inspectingOffer.proof_text}
                                  </p>
                              ) : (
                                  <p className="text-[10px] text-gray-400 font-black uppercase italic text-center opacity-40">
                                      No message log provided
                                  </p>
                              )}
                          </div>
                      </div>

                      <button 
                          onClick={() => setInspectingOffer(null)}
                          className="w-full py-5 bg-gray-900 text-white rounded-[2rem] font-black text-xs uppercase tracking-widest shadow-xl active:scale-95 transition-all"
                      >
                          CLOSE INSPECTION
                      </button>
                  </div>
              ) : (
                  <>
                      <div className="flex items-center justify-between px-2">
                          <h3 className="text-xs font-black text-gray-800 uppercase tracking-widest">Live Trade Oversight</h3>
                          <button onClick={refreshData} className="p-2 text-blue-600"><RefreshCw size={16} /></button>
                      </div>

                      {p2pOffers.filter(o => o.buyer_id).length === 0 ? (
                          <div className="text-center py-20 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm flex flex-col items-center">
                              <ShoppingCart size={48} className="text-gray-100 mb-4" />
                              <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">No active buy requests found</p>
                          </div>
                      ) : (
                          p2pOffers.filter(o => o.buyer_id).map(offer => (
                              <div 
                                  key={offer.id} 
                                  onClick={() => setInspectingOffer(offer)}
                                  className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-4 relative overflow-hidden group hover:border-blue-200 transition-all cursor-pointer active:scale-[0.98]"
                              >
                                  <div className="flex justify-between items-start">
                                      <div className="flex items-center space-x-3">
                                          <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                                              <ShoppingCart size={18} />
                                          </div>
                                          <div>
                                              <p className="text-[8px] font-black text-blue-600 uppercase tracking-widest">TRID: {offer.id}</p>
                                              <p className="text-sm font-black text-gray-900">{offer.requested_amount_gcn} GCN Order</p>
                                          </div>
                                      </div>
                                      <span className={`text-[8px] font-black px-2 py-0.5 rounded-full ${
                                          offer.status === 'PAID' ? 'bg-green-50 text-green-600' : 
                                          offer.status === 'ESCROW' ? 'bg-orange-50 text-orange-600' : 'bg-blue-50 text-blue-600'
                                      }`}>
                                          {offer.status}
                                      </span>
                                  </div>

                                  <div className="grid grid-cols-2 gap-4 py-3 border-t border-b border-gray-50 bg-gray-50/30 rounded-2xl px-3">
                                      <div className="relative">
                                          <p className="text-[8px] font-black text-gray-400 uppercase mb-1">Purchaser (Buyer)</p>
                                          <div className="flex items-center space-x-1.5">
                                              <p className="text-xs font-black text-blue-600 truncate">{offer.buyer_name}</p>
                                              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-sm shadow-green-200"></div>
                                          </div>
                                      </div>
                                      <div className="text-right">
                                          <p className="text-[8px] font-black text-gray-400 uppercase mb-1">Seller</p>
                                          <p className="text-xs font-black text-gray-800 truncate">{offer.seller_name}</p>
                                      </div>
                                  </div>

                                  <div className="flex justify-between items-center px-1">
                                     <div className="flex flex-col">
                                        <span className="text-[8px] font-black text-gray-400 uppercase">Total RWF</span>
                                        <span className="text-xs font-black text-gray-900 italic">{(offer.requested_amount_gcn! * offer.price_per_gcn).toLocaleString()}</span>
                                     </div>
                                     <div className="flex items-center space-x-2 text-blue-600">
                                         <span className="text-[8px] font-black uppercase">Check Proof</span>
                                         <Eye size={14} />
                                     </div>
                                  </div>
                              </div>
                          ))
                      )}
                  </>
              )}
          </div>
      )}

      {activeTab === 'TICKETS' && !inspectingOffer && (
          <div className="space-y-4 animate-in fade-in">
              {tickets.length === 0 ? (
                  <div className="text-center py-20 bg-white rounded-[2.5rem] border border-gray-100">
                      <Ticket size={48} className="mx-auto text-gray-100 mb-4" />
                      <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">No support tickets</p>
                  </div>
              ) : (
                  tickets.map(tk => (
                      <div key={tk.id} className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-4">
                          <div className="flex justify-between items-start">
                              <div className="flex items-center space-x-3">
                                  <div className={`w-3 h-3 rounded-full ${tk.status === SupportTicketStatus.OPEN ? 'bg-blue-500 animate-pulse' : 'bg-gray-300'}`}></div>
                                  <div>
                                      <p className="text-xs font-black text-gray-800 uppercase tracking-widest">{tk.subject}</p>
                                      <p className="text-[8px] text-gray-400 font-bold uppercase">{new Date(tk.timestamp).toLocaleString()}</p>
                                  </div>
                              </div>
                              <span className={`text-[8px] font-black px-2 py-0.5 rounded-full ${tk.status === SupportTicketStatus.OPEN ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-500'}`}>{tk.status}</span>
                          </div>
                          
                          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                             <p className="text-xs text-gray-600 font-medium leading-relaxed italic">"{tk.message}"</p>
                          </div>

                          {tk.reply ? (
                              <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100">
                                  <p className="text-[9px] font-black text-blue-600 uppercase mb-1">Your Response:</p>
                                  <p className="text-xs text-blue-800 italic">"{tk.reply}"</p>
                              </div>
                          ) : (
                              <div className="flex space-x-2">
                                  <input 
                                    type="text" 
                                    placeholder="Write a response..." 
                                    value={replyText[tk.id] || ''}
                                    onChange={(e) => setReplyText({...replyText, [tk.id]: e.target.value})}
                                    className="flex-1 bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                                  />
                                  <button 
                                    onClick={() => handleReply(tk.id)}
                                    disabled={loadingAction === tk.id}
                                    className="p-3 bg-blue-600 text-white rounded-xl shadow-lg active:scale-95 transition-all"
                                  >
                                      {loadingAction === tk.id ? <Loader2 className="animate-spin" /> : <Send size={16} />}
                                  </button>
                              </div>
                          )}
                      </div>
                  ))
              )}
          </div>
      )}

      {activeTab === 'TESTS' && (
          <div className="space-y-4 animate-in fade-in">
              <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
                  <div className="flex items-center space-x-3 mb-2">
                    <Beaker className="text-blue-600" size={24} />
                    <h3 className="text-sm font-black text-gray-800 uppercase tracking-widest">Logic Verification</h3>
                  </div>
                  
                  <p className="text-[10px] text-gray-500 font-bold leading-relaxed px-1 uppercase italic">
                    Run automated scripts to ensure the referral commission and balance math are operating within parameters.
                  </p>

                  <button 
                    onClick={handleRunTests}
                    disabled={isRunningTests}
                    className="w-full py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center space-x-2 shadow-xl active:scale-95"
                  >
                    {isRunningTests ? <Loader2 className="animate-spin" size={16} /> : <Play size={16} />}
                    <span>Run Verification Scripts</span>
                  </button>

                  <div className="space-y-3">
                    {testResults.map((res, i) => (
                        <div key={i} className={`p-5 rounded-3xl border-2 animate-in zoom-in-95 ${res.passed ? 'bg-green-50 border-green-100' : 'bg-red-50 border-red-100'}`}>
                           <div className="flex items-center space-x-3 mb-3">
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-inner ${res.passed ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                {res.passed ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                              </div>
                              <div>
                                 <h4 className={`text-xs font-black uppercase ${res.passed ? 'text-green-700' : 'text-red-700'}`}>{res.name}</h4>
                                 <p className="text-[10px] font-bold opacity-60 uppercase">{res.passed ? 'Verification Passed' : 'Verification Failed'}</p>
                              </div>
                           </div>
                           <p className="text-xs font-medium text-gray-700 mb-4 italic leading-relaxed">
                              "{res.message}"
                           </p>
                           {res.details && (
                               <div className="grid grid-cols-2 gap-2 bg-white/50 p-3 rounded-2xl border border-white">
                                  {Object.entries(res.details).map(([k, v]) => (
                                      <div key={k}>
                                         <p className="text-[8px] font-black text-gray-400 uppercase">{k.replace(/([A-Z])/g, ' $1')}</p>
                                         <p className="text-[10px] font-black text-gray-900 uppercase">{v?.toString()}</p>
                                      </div>
                                  ))}
                               </div>
                           )}
                        </div>
                    ))}
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default AdminDashboard;
