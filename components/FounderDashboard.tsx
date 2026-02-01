
import React, { useState, useEffect } from 'react';
import { User, Role, FounderFund, P2POffer, SystemSettings, P2PBuyOrder } from '../types';
import { db } from '../services/mockDb';
import { 
  Landmark, 
  ArrowDownCircle, 
  ChevronLeft, 
  Loader2, 
  CheckCircle,
  Gem,
  Award,
  Zap,
  Lock,
  ShoppingCart,
  Phone,
  MessageSquare,
  AlertTriangle,
  Scale,
  Settings,
  Percent,
  RefreshCw,
  Coins,
  Camera,
  ClipboardList,
  ChevronRight,
  User as UserIcon,
  TrendingUp,
  X,
  Search,
  ArrowRight,
  Monitor,
  HeartPulse,
  Activity,
  Plus,
  Clock
} from 'lucide-react';

interface Props {
  user: User;
  onBack: () => void;
  onUpdate: () => void;
}

type Tab = 'REVENUE' | 'MARKET_DEMAND' | 'PARAMS';

const FounderDashboard: React.FC<Props> = ({ user, onBack, onUpdate }) => {
  const [isVerified, setIsVerified] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const [activeTab, setActiveTab] = useState<Tab>('REVENUE');
  const [fund, setFund] = useState<FounderFund>(db.getFounderFund());
  const [buyOrders, setBuyOrders] = useState<P2PBuyOrder[]>([]);
  const [p2pOffers, setP2pOffers] = useState<P2POffer[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>(db.getAllUsers());
  const [settings, setSettings] = useState<SystemSettings>(db.getSystemSettings());
  
  const [loading, setLoading] = useState(false);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  // Unrestricted Revenue Trade Form
  const [isTradingRevenue, setIsTradingRevenue] = useState(false);
  const [tradeAmount, setTradeAmount] = useState('');
  const [tradePrice, setTradePrice] = useState('25');
  const [tradeMethod, setTradeMethod] = useState<'MTN' | 'AIRTEL' | 'BANK'>('MTN');

  useEffect(() => {
    if (isVerified) {
      refreshData();
      const interval = setInterval(refreshData, 10000);
      return () => clearInterval(interval);
    }
  }, [isVerified]);

  const refreshData = () => {
    setFund(db.getFounderFund());
    setBuyOrders(db.getBuyOrders());
    setP2pOffers(db.getP2POffers());
    setAllUsers(db.getAllUsers());
    setSettings(db.getSystemSettings());
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'Gitego55$$') {
      setIsVerified(true);
      setError('');
    } else {
      setError('Password ntabwo ariyo. Ongera ugerageze.');
    }
  };

  const handleFulfillBuyOrder = async (orderId: string) => {
    const order = buyOrders.find(o => o.id === orderId);
    if (!order) return;
    if (fund.total_collected_gcn < order.amount_gcn) {
        alert("Treasury balance is too low to fulfill this order.");
        return;
    }

    if (!confirm(`Liquidate ${order.amount_gcn} GCN from Treasury to ${order.buyer_name}?`)) return;

    setLoadingAction(orderId);
    const success = await db.fulfillBuyOrderWithTreasury(orderId);
    if (success) {
        refreshData();
        onUpdate();
    }
    setLoadingAction(null);
  };

  const handleTradeRevenue = async () => {
      const amt = parseFloat(tradeAmount);
      const prc = parseFloat(tradePrice);
      if (amt > fund.total_collected_gcn) {
          alert("Revenue balance is too low.");
          return;
      }
      
      setLoading(true);
      const success = await db.createRevenueP2POffer(amt, 0.1, prc, tradeMethod);
      if (success) {
          refreshData();
          setIsTradingRevenue(false);
          setTradeAmount('');
          setActiveTab('MARKET_DEMAND');
      }
      setLoading(false);
  };

  const updateSetting = async (field: keyof SystemSettings, value: any) => {
    setLoadingAction(`setting-${field}`);
    await db.updateSystemSettings({ [field]: value });
    setSettings(db.getSystemSettings());
    setLoadingAction(null);
  };

  const getRemainingTime = (expiresAt?: string) => {
    if (!expiresAt) return null;
    const remaining = new Date(expiresAt).getTime() - Date.now();
    if (remaining <= 0) return "EXPIRED";
    const mins = Math.floor(remaining / 60000);
    const secs = Math.floor((remaining % 60000) / 1000);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (user.role !== Role.FOUNDER) return <div className="p-8 text-center text-red-500 font-black">Access Denied</div>;

  if (!isVerified) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 space-y-8 animate-in fade-in zoom-in-95 duration-500">
        <div className="w-24 h-24 bg-gray-900 rounded-[2.5rem] flex items-center justify-center shadow-2xl rotate-6">
          <Lock className="text-yellow-400" size={40} />
        </div>
        <h2 className="text-3xl font-black text-gray-900 tracking-tighter italic uppercase">Founder Vault</h2>
        <form onSubmit={handleVerify} className="w-full max-w-xs space-y-4">
            <input type="password" placeholder="Enter Secure Key" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus className="w-full py-6 px-6 bg-white border-4 border-gray-100 rounded-3xl text-center text-2xl font-black tracking-[0.5em] focus:ring-4 focus:ring-blue-600 focus:outline-none shadow-xl" />
            <button type="submit" className="w-full py-5 bg-gray-900 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-widest shadow-2xl active:scale-95 transition-all">AUTHORIZE ACCESS</button>
            <button type="button" onClick={onBack} className="w-full py-3 text-gray-400 font-black text-[10px] uppercase tracking-widest">Cancel</button>
        </form>
      </div>
    );
  }

  const onlineUsersCount = allUsers.filter(u => u.is_online).length;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-top-6 duration-700 pb-16">
      <div className="flex items-center space-x-4">
        <button onClick={onBack} className="p-3 bg-white rounded-2xl shadow-sm hover:scale-110 active:scale-90 transition-all">
           <ChevronLeft size={24} />
        </button>
        <div className="flex-1">
            <div className="flex items-center space-x-2">
                <h2 className="text-3xl font-black text-gray-900 leading-none">Founder Hub</h2>
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse border-2 border-white"></div>
            </div>
            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-1">
                {onlineUsersCount} Users Live • Treasury Oversight
            </p>
        </div>
      </div>

      <div className="flex bg-gray-100 p-1.5 rounded-[2rem]">
         <button onClick={() => setActiveTab('REVENUE')} className={`flex-1 py-4 text-[10px] font-black uppercase tracking-widest transition-all rounded-[1.5rem] ${activeTab === 'REVENUE' ? 'bg-white text-blue-600 shadow-xl' : 'text-gray-400'}`}>Reserve</button>
         <button onClick={() => setActiveTab('MARKET_DEMAND')} className={`flex-1 py-4 text-[10px] font-black uppercase tracking-widest transition-all rounded-[1.5rem] ${activeTab === 'MARKET_DEMAND' ? 'bg-white text-blue-600 shadow-xl' : 'text-gray-400'}`}>Demand</button>
         <button onClick={() => setActiveTab('PARAMS')} className={`flex-1 py-4 text-[10px] font-black uppercase tracking-widest transition-all rounded-[1.5rem] ${activeTab === 'PARAMS' ? 'bg-white text-blue-600 shadow-xl' : 'text-gray-400'}`}>Settings</button>
      </div>

      {activeTab === 'REVENUE' && (
        <div className="space-y-6 animate-in fade-in">
            <div className="relative overflow-hidden bg-gray-900 rounded-[3rem] p-10 text-white shadow-2xl">
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/20 rounded-full blur-[100px]"></div>
                <div className="relative z-10 space-y-8">
                    <div className="flex justify-between items-start">
                        <Landmark size={32} className="text-blue-400" />
                        <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest bg-blue-400/10 px-4 py-2 rounded-full">Liquid Revenue fund</span>
                    </div>
                    <div className="space-y-1">
                        <p className="text-white/40 text-[10px] font-black uppercase tracking-widest">Total Collected GCN (Tax, Fees, Escrow)</p>
                        <div className="flex items-baseline space-x-3">
                            <h3 className="text-6xl font-black tracking-tighter italic">{fund.total_collected_gcn.toFixed(2)}</h3>
                            <span className="text-blue-400 font-black text-xl">GCN</span>
                        </div>
                    </div>
                    
                    {!isTradingRevenue ? (
                        <div className="flex space-x-3">
                            <button onClick={() => setActiveTab('MARKET_DEMAND')} className="flex-1 py-5 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center shadow-2xl active:scale-95">
                                <Monitor className="mr-2" size={16} /> FULFILL BUY ORDERS
                            </button>
                            <button onClick={() => setIsTradingRevenue(true)} className="flex-1 py-5 bg-white/10 border border-white/20 text-white rounded-2xl font-black text-xs uppercase tracking-widest active:scale-95">
                                <Plus className="mr-2 inline" size={16} /> SELL FROM TREASURY
                            </button>
                        </div>
                    ) : (
                        <div className="bg-white/5 backdrop-blur-xl p-6 rounded-[2rem] border border-white/10 space-y-4 animate-in slide-in-from-bottom-4">
                            <div className="flex justify-between items-center"><h4 className="text-[10px] font-black uppercase text-blue-400">UNRESTRICTED TREASURY LISTING</h4><button onClick={() => setIsTradingRevenue(false)} className="text-white/40"><X size={16}/></button></div>
                            <div className="space-y-3">
                                <input type="number" value={tradeAmount} onChange={(e) => setTradeAmount(e.target.value)} placeholder="Amount to Sell" className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-sm text-white focus:outline-none" />
                                <input type="number" value={tradePrice} onChange={(e) => setTradePrice(e.target.value)} placeholder="Price per GCN" className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-sm text-white focus:outline-none" />
                                <div className="grid grid-cols-3 gap-2">
                                    {(['MTN', 'AIRTEL', 'BANK'] as const).map(m => (
                                        <button key={m} onClick={() => setTradeMethod(m)} className={`py-2 rounded-xl text-[9px] font-black uppercase ${tradeMethod === m ? 'bg-blue-600 text-white' : 'bg-transparent text-white/60 border border-white/10'}`}>{m}</button>
                                    ))}
                                </div>
                                <button onClick={handleTradeRevenue} disabled={loading || !tradeAmount} className="w-full py-4 bg-green-600 text-white rounded-xl font-black text-[10px] uppercase shadow-lg">LIQUIDATE NOW</button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Mining Tax', icon: Award, color: 'text-blue-600', val: fund.total_collected_gcn * 0.7 },
                  { label: 'Withdrawal Fees', icon: Zap, color: 'text-purple-600', val: fund.total_collected_gcn * 0.2 },
                  { label: 'P2P Escrow Fees', icon: ShoppingCart, color: 'text-orange-600', val: fund.total_collected_gcn * 0.1 },
                  { label: 'Founder Received', icon: Landmark, color: 'text-green-600', val: 0 }
                ].map((item, i) => (
                    <div key={i} className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm space-y-2">
                        <item.icon className={item.color} size={20} />
                        <p className="text-[9px] font-black text-gray-400 uppercase">{item.label}</p>
                        <p className="text-lg font-black text-gray-900">{item.val.toFixed(2)} <span className="text-[10px]">GCN</span></p>
                    </div>
                ))}
            </div>
        </div>
      )}

      {activeTab === 'MARKET_DEMAND' && (
          <div className="space-y-4 animate-in fade-in">
              <div className="bg-blue-600 p-6 rounded-[2rem] text-white flex items-center space-x-4 mb-6 shadow-xl shadow-blue-100">
                  <Activity size={32} className="shrink-0" />
                  <div>
                      <h3 className="text-[11px] font-black uppercase tracking-widest">Live Market Demand</h3>
                      <p className="text-[10px] text-blue-100 font-bold leading-relaxed">Users below have created orders to purchase GCN. Trades must complete in 20 minutes.</p>
                  </div>
              </div>

              <div className="flex items-center justify-between px-2 mb-2">
                  <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Active Buy Orders</h4>
                  <button onClick={refreshData} className="p-2 text-blue-600 active:rotate-180 transition-transform"><RefreshCw size={16}/></button>
              </div>

              {buyOrders.filter(o => o.status === 'OPEN').length === 0 ? (
                  <div className="text-center py-20 bg-white rounded-[2.5rem] border border-gray-100">
                      <Search size={48} className="mx-auto text-gray-100 mb-4" />
                      <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">No buy orders currently broadcasting</p>
                  </div>
              ) : (
                  buyOrders.filter(o => o.status === 'OPEN').map(order => {
                      const buyer = allUsers.find(u => u.id === order.buyer_id);
                      const isOnline = buyer?.is_online;
                      return (
                          <div key={order.id} className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-4 animate-in slide-in-from-bottom-2">
                              <div className="flex justify-between items-start">
                                  <div className="flex items-center space-x-4">
                                      <div className="relative">
                                          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                                              <UserIcon size={24} />
                                          </div>
                                          <div className={`absolute -bottom-1 -right-1 w-4 h-4 border-2 border-white rounded-full ${isOnline ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`}></div>
                                      </div>
                                      <div>
                                          <div className="flex items-center space-x-2">
                                              <p className="text-sm font-black text-gray-900 leading-none">{order.buyer_name}</p>
                                              {isOnline && <span className="text-[7px] font-black text-green-500 uppercase tracking-widest">Online</span>}
                                          </div>
                                          <p className="text-[9px] text-gray-400 font-bold mt-1 uppercase">Payment: {order.payment_method}</p>
                                      </div>
                                  </div>
                                  <div className="text-right">
                                      <p className="text-lg font-black text-blue-600 leading-none">{order.amount_gcn} GCN</p>
                                      <p className="text-[9px] text-gray-400 font-black uppercase mt-1 italic">Price: {order.price_per_gcn} RWF</p>
                                  </div>
                              </div>

                              <div className="flex justify-between items-center pt-4 border-t border-gray-50">
                                  <div className="flex flex-col">
                                      <span className="text-[8px] font-black text-gray-400 uppercase">Total Offer Value</span>
                                      <span className="text-xs font-black text-gray-900">{(order.amount_gcn * order.price_per_gcn).toLocaleString()} RWF</span>
                                  </div>
                                  <button 
                                    onClick={() => handleFulfillBuyOrder(order.id)}
                                    disabled={loadingAction === order.id || fund.total_collected_gcn < order.amount_gcn}
                                    className="px-6 py-3 bg-green-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-green-100 active:scale-95 transition-all disabled:opacity-30 flex items-center"
                                  >
                                      {loadingAction === order.id ? <Loader2 className="animate-spin mr-2" size={14} /> : <CheckCircle className="mr-2" size={14} />}
                                      SELL TO BUYER
                                  </button>
                              </div>
                          </div>
                      );
                  })
              )}

              <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] px-2 mt-8">Active Trade Oversight</h4>
              {p2pOffers.filter(o => o.buyer_id && o.status !== 'COMPLETED' && o.status !== 'CANCELLED').map(trade => {
                  const timer = getRemainingTime(trade.expires_at);
                  return (
                    <div key={trade.id} className="bg-white p-6 rounded-[2.5rem] border border-gray-100 flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <Clock size={16} className={timer === 'EXPIRED' ? 'text-red-600' : 'text-blue-600'} />
                            <div>
                                <p className="text-[10px] font-black text-gray-900 uppercase">{trade.buyer_name} buying from {trade.seller_name}</p>
                                <p className="text-[8px] text-gray-400 font-bold uppercase">Status: {trade.status}</p>
                            </div>
                        </div>
                        <span className={`text-xs font-black px-3 py-1 rounded-full ${timer === 'EXPIRED' ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-900'}`}>{timer}</span>
                    </div>
                  );
              })}
          </div>
      )}

      {activeTab === 'PARAMS' && (
          <div className="bg-white rounded-[3rem] p-10 border border-gray-100 space-y-8 animate-in slide-in-from-right-10">
              <div className="flex items-center space-x-3"><Settings className="text-blue-600" size={32} /><h3 className="text-2xl font-black text-gray-900 tracking-tight italic">Global Economic Controls</h3></div>
              <div className="space-y-6">
                  {[
                    { key: 'gcn_to_rwf_rate', label: 'Market Rate (GCN/RWF)', unit: 'RWF', step: 1 },
                    { key: 'user_tax_percent', label: 'National Mining Tax', unit: '%', step: 1 },
                    { key: 'p2p_fee_percent', label: 'Treasury P2P Fee', unit: '%', step: 0.1 }
                  ].map((p, i) => (
                    <div key={i} className="space-y-3">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{p.label}</p>
                        <div className="flex items-center space-x-4 bg-gray-50 p-5 rounded-[2rem] border border-gray-100">
                            <p className="flex-1 text-2xl font-black text-gray-900">{(settings as any)[p.key]}{p.unit}</p>
                            <div className="flex space-x-2">
                                <button onClick={() => updateSetting(p.key as any, Math.max(0, (settings as any)[p.key] - p.step))} className="w-10 h-10 bg-white rounded-xl shadow-sm border border-gray-100 flex items-center justify-center">-</button>
                                <button onClick={() => updateSetting(p.key as any, (settings as any)[p.key] + p.step)} className="w-10 h-10 bg-white rounded-xl shadow-sm border border-gray-100 flex items-center justify-center">+</button>
                            </div>
                        </div>
                    </div>
                  ))}
              </div>
          </div>
      )}
    </div>
  );
};

export default FounderDashboard;
