
import React, { useState, useEffect, useRef } from 'react';
import { User, TranslationSet, P2POffer, P2PMessage, SystemSettings, P2PBuyOrder } from '../types';
import { 
  ShoppingBag, 
  ShieldCheck, 
  Tag, 
  Loader2, 
  Plus, 
  History, 
  Camera, 
  CheckCircle2, 
  User as UserIcon,
  ChevronRight,
  ChevronLeft,
  MessageCircle,
  MessageSquare,
  Send,
  X,
  Phone,
  RefreshCw,
  AlertCircle,
  TrendingUp,
  Wallet,
  ClipboardList,
  Copy,
  Check,
  ArrowRight,
  Lock,
  ArrowUpRight,
  ArrowDownLeft,
  HeartPulse,
  Clock,
  AlertTriangle,
  Fingerprint,
  PlusCircle,
  BarChart3,
  CreditCard,
  Scale,
  Coins
} from 'lucide-react';
import { db } from '../services/mockDb';

interface Props {
  user: User;
  t: TranslationSet;
  onComplete?: () => void;
  onNavigateToInbox?: () => void;
}

type PaymentMethod = 'MTN' | 'AIRTEL' | 'BANK';

const P2PMarket: React.FC<Props> = ({ user, t, onComplete, onNavigateToInbox }) => {
  const [offers, setOffers] = useState<P2POffer[]>([]);
  const [buyOrders, setBuyOrders] = useState<P2PBuyOrder[]>([]);
  const [myTrades, setMyTrades] = useState<P2POffer[]>([]);
  const [settings, setSettings] = useState<SystemSettings>(db.getSystemSettings());
  const [view, setView] = useState<'MARKET' | 'DEMAND' | 'MY_TRADES' | 'CREATE_SELL' | 'CREATE_BUY'>('MARKET');
  const [loading, setLoading] = useState<string | null>(null);
  const [buyingOffer, setBuyingOffer] = useState<P2POffer | null>(null);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [chatMessage, setChatMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [cooldownTime, setCooldownTime] = useState<string | null>(null);
  
  // Verification Code state
  const [verifyingOfferId, setVerifyingOfferId] = useState<string | null>(null);
  const [enteredVerificationCode, setEnteredVerificationCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  // Form states (Sell)
  const [sellAmount, setSellAmount] = useState('');
  const [minAmount, setMinAmount] = useState('10'); 
  const [sellPrice, setSellPrice] = useState('25');
  const [sellMethod, setSellMethod] = useState<PaymentMethod>('MTN');
  const [paymentPhone, setPaymentPhone] = useState(user.phone);
  const [paymentName, setPaymentName] = useState(user.name);
  
  // Form states (Buy Order)
  const [buyOrderAmount, setBuyOrderAmount] = useState('');
  const [buyOrderPrice, setBuyOrderPrice] = useState('25');
  const [buyOrderMethod, setBuyOrderMethod] = useState<PaymentMethod>('MTN');

  // Buying states
  const [buyAmountInput, setBuyAmountInput] = useState('');
  const [buyerMethod, setBuyerMethod] = useState<PaymentMethod>('MTN');
  const [proofFile, setProofFile] = useState<string | null>(null);
  const [forwardedMessage, setForwardedMessage] = useState('');

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 5000);
    return () => clearInterval(interval);
  }, [user]);

  const refresh = () => {
    const currentUser = db.currentUser;
    if (currentUser.cooldown_until) {
      const remaining = new Date(currentUser.cooldown_until).getTime() - Date.now();
      if (remaining > 0) {
        const mins = Math.floor(remaining / 60000);
        const secs = Math.floor((remaining % 60000) / 1000);
        setCooldownTime(`${mins}:${secs.toString().padStart(2, '0')}`);
      } else {
        setCooldownTime(null);
      }
    } else {
      setCooldownTime(null);
    }

    setOffers(db.getP2POffers().filter(o => o.status === 'OPEN' && o.seller_id !== user.id));
    setBuyOrders(db.getBuyOrders().filter(o => o.status === 'OPEN' && o.buyer_id !== user.id));
    setMyTrades(db.getMyP2PTrades(user.id).filter(o => o.status !== 'COMPLETED' && o.status !== 'CANCELLED'));
    setSettings(db.getSystemSettings());
  };

  const handleCreateOffer = async () => {
    const amt = parseFloat(sellAmount);
    const minAmt = parseFloat(minAmount);
    const prc = parseFloat(sellPrice);

    if (isNaN(amt) || amt <= 0) { alert("Please enter a valid Maximum amount."); return; }
    if (isNaN(minAmt) || minAmt < 0) { alert("Please enter a valid Minimum amount."); return; }
    if (minAmt > amt) { alert("Minimum trade amount cannot be larger than Maximum (Total)."); return; }
    if (amt > user.balance_gcn) { alert("Insufficient GCN balance in your wallet."); return; }
    if (!paymentPhone || !paymentName) { alert("Please enter payment details"); return; }
    
    setLoading('create_sell');
    if (await db.createOffer(user.id, amt, minAmt, prc, sellMethod, paymentPhone, paymentName)) {
      setSellAmount('');
      setView('MY_TRADES');
      refresh();
      if (onComplete) onComplete();
    } else {
      alert("Ntabwo mushobora gukora ubu bucuruzi ubu (Cooldown active).");
    }
    setLoading(null);
  };

  const handlePostBuyOrder = async () => {
    const amt = parseFloat(buyOrderAmount);
    const prc = parseFloat(buyOrderPrice);
    if (!amt || !prc) return;
    setLoading('posting_buy');
    if (await db.createBuyOrder(user.id, amt, prc, buyOrderMethod)) {
        setBuyOrderAmount('');
        setBuyOrderPrice(settings.gcn_to_rwf_rate.toString());
        setView('DEMAND');
        refresh();
        if (onComplete) onComplete();
    } else {
      alert("Ntabwo mushobora gukora ubu bucuruzi ubu (Cooldown active).");
    }
    setLoading(null);
  };

  const handleConfirmRequestInitiate = async (offerId: string) => {
    const buyAmt = parseFloat(buyAmountInput);
    if (!buyingOffer) return;
    
    if (buyAmt < buyingOffer.min_amount_gcn) {
      alert(`Minimum trade for this offer is ${buyingOffer.min_amount_gcn} GCN.`);
      return;
    }
    if (buyAmt > buyingOffer.amount_gcn) {
      alert(`Maximum available for this offer is ${buyingOffer.amount_gcn} GCN.`);
      return;
    }

    setLoading(offerId);
    const res = await db.initiateP2PBuy(user.id, offerId, buyAmt, buyerMethod);
    setLoading(null);
    if (res && res.success) {
      setVerifyingOfferId(offerId);
    } else {
      alert("Action failed. You might be in cooldown.");
    }
  };

  const handleVerifyCode = async () => {
    if (!verifyingOfferId) return;
    setIsVerifying(true);
    const valid = await db.verifyTradeCode(verifyingOfferId, enteredVerificationCode);
    setIsVerifying(false);
    
    if (valid) {
      setVerifyingOfferId(null);
      setBuyingOffer(null);
      setView('MY_TRADES');
      refresh();
      if (onComplete) onComplete();
    } else {
      alert("Verification Code is incorrect. Please check your Inbox (Email).");
    }
  };

  const handleApproveBuyer = (offerId: string) => {
    setLoading(offerId);
    setTimeout(async () => {
        if (await db.approveP2PRequest(offerId)) refresh();
        setLoading(null);
    }, 800);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setProofFile(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleUploadProof = (offerId: string) => {
    setLoading(offerId);
    setTimeout(async () => {
      if (await db.uploadProof(offerId, proofFile || '', forwardedMessage)) refresh();
      setLoading(null);
    }, 1000);
  };

  const handleRelease = (offerId: string) => {
    setLoading(offerId);
    setTimeout(async () => {
      if (await db.releaseEscrow(offerId)) {
        refresh();
        if (onComplete) onComplete();
      }
      setLoading(null);
    }, 1000);
  };

  const MethodSelector = ({ selected, onSelect }: { selected: PaymentMethod, onSelect: (m: PaymentMethod) => void }) => (
    <div className="grid grid-cols-3 gap-2">
      {(['MTN', 'AIRTEL', 'BANK'] as PaymentMethod[]).map(m => (
        <button key={m} onClick={() => onSelect(m)} className={`py-3 rounded-xl border-2 text-[10px] font-black transition-all ${selected === m ? 'bg-blue-600 border-blue-600 text-white shadow-md' : 'bg-white border-gray-100 text-gray-500'}`}>{m}</button>
      ))}
    </div>
  );

  const getRemainingTime = (expiresAt?: string) => {
    if (!expiresAt) return null;
    const remaining = new Date(expiresAt).getTime() - Date.now();
    if (remaining <= 0) return "EXPIRED";
    const mins = Math.floor(remaining / 60000);
    const secs = Math.floor((remaining % 60000) / 1000);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const PaymentBadge = ({ method }: { method: string }) => {
    const colorClass = method === 'MTN' ? 'bg-yellow-50 text-yellow-700 border-yellow-100' : 
                       method === 'AIRTEL' ? 'bg-red-50 text-red-700 border-red-100' : 
                       'bg-blue-50 text-blue-700 border-blue-100';
    return (
      <div className={`inline-flex items-center px-2 py-0.5 rounded-md border ${colorClass} text-[8px] font-black uppercase tracking-widest mt-1`}>
        <CreditCard size={8} className="mr-1" />
        {method}
      </div>
    );
  };

  return (
    <div className="space-y-6 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* 2FA Identity Verification Modal Overlay */}
      {verifyingOfferId && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-gray-900/90 backdrop-blur-md animate-in fade-in">
              <div className="bg-white w-full max-w-sm rounded-[3rem] p-8 shadow-2xl space-y-6 text-center animate-in zoom-in-95">
                  <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-[2rem] flex items-center justify-center mx-auto shadow-inner">
                      <Lock size={40} className="animate-pulse" />
                  </div>
                  <div className="space-y-2">
                      <h3 className="text-2xl font-black text-gray-900 leading-tight">Authorize Trade</h3>
                      <p className="text-[11px] text-gray-400 font-bold leading-relaxed px-4">
                        We sent a 6-digit identity code to your Inbox (Email). Enter it below to ensure it's you.
                      </p>
                  </div>
                  
                  <div className="space-y-4">
                      <input 
                        type="text" 
                        maxLength={6}
                        placeholder="000000"
                        value={enteredVerificationCode}
                        onChange={(e) => setEnteredVerificationCode(e.target.value.replace(/\D/g, ''))}
                        className="w-full py-5 px-6 bg-gray-50 border-none rounded-3xl text-center text-4xl font-black tracking-[0.2em] focus:ring-4 focus:ring-blue-600 focus:outline-none"
                      />
                      
                      <button 
                        onClick={handleVerifyCode}
                        disabled={enteredVerificationCode.length !== 6 || isVerifying}
                        className="w-full py-5 bg-blue-600 text-white rounded-[2rem] font-black text-xs uppercase tracking-widest shadow-xl active:scale-95 disabled:opacity-30 flex items-center justify-center"
                      >
                        {isVerifying ? <Loader2 className="animate-spin" /> : 'VERIFY IDENTITY'}
                      </button>

                      <button 
                        onClick={onNavigateToInbox}
                        className="w-full py-3 text-blue-600 font-black text-[10px] uppercase tracking-widest flex items-center justify-center"
                      >
                         <History size={14} className="mr-2" /> Go to Inbox to find code
                      </button>
                      
                      <button 
                        onClick={() => setVerifyingOfferId(null)}
                        className="text-[10px] font-black text-gray-300 uppercase tracking-widest"
                      >
                        Cancel Transaction
                      </button>
                  </div>
              </div>
          </div>
      )}

      {cooldownTime && (
          <div className="bg-red-50 border-2 border-red-100 p-6 rounded-[2rem] flex items-center space-x-4 animate-in zoom-in-95">
              <AlertTriangle className="text-red-600 shrink-0" size={32} />
              <div>
                  <h3 className="text-[10px] font-black text-red-600 uppercase tracking-widest">Trade Suspension Active</h3>
                  <p className="text-[9px] text-red-500 font-bold">You failed to complete a transaction. Trading is locked for: <span className="text-sm font-black underline">{cooldownTime}</span></p>
              </div>
          </div>
      )}

      {!buyingOffer && !activeChatId && (
        <div className="flex bg-white p-1.5 rounded-[2rem] shadow-sm border border-gray-100 overflow-x-auto no-scrollbar">
          <button onClick={() => setView('MARKET')} className={`flex-shrink-0 flex items-center space-x-2 px-6 py-3.5 text-[10px] font-black transition-all rounded-[1.5rem] ${view === 'MARKET' ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'text-gray-400'}`}><ShoppingBag size={14}/><span>MARKET</span></button>
          <button onClick={() => setView('DEMAND')} className={`flex-shrink-0 flex items-center space-x-2 px-6 py-3.5 text-[10px] font-black transition-all rounded-[1.5rem] ${view === 'DEMAND' ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'text-gray-400'}`}><TrendingUp size={14}/><span>DEMAND</span></button>
          <button onClick={() => setView('MY_TRADES')} className={`flex-shrink-0 flex items-center space-x-2 px-6 py-3.5 text-[10px] font-black transition-all rounded-[1.5rem] ${view === 'MY_TRADES' ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'text-gray-400'}`}><History size={14}/><span>TRADES</span></button>
          <button onClick={() => setView('CREATE_SELL')} className={`flex-shrink-0 flex items-center space-x-2 px-6 py-3.5 text-[10px] font-black transition-all rounded-[1.5rem] ${view === 'CREATE_SELL' ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'text-gray-400'}`}><ArrowUpRight size={14}/><span>SELL</span></button>
          <button onClick={() => setView('CREATE_BUY')} className={`flex-shrink-0 flex items-center space-x-2 px-6 py-3.5 text-[10px] font-black transition-all rounded-[1.5rem] ${view === 'CREATE_BUY' ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'text-gray-400'}`}><ArrowDownLeft size={14}/><span>BUY</span></button>
        </div>
      )}

      {buyingOffer && (
          <div className="bg-white p-8 rounded-[3rem] border border-gray-100 shadow-2xl space-y-6 animate-in slide-in-from-right-4">
              <button onClick={() => setBuyingOffer(null)} className="flex items-center text-[10px] font-black text-gray-400 uppercase tracking-widest"><ChevronLeft size={16}/> Back</button>
              <div className="space-y-4">
                <h3 className="text-xl font-black text-gray-900 tracking-tight">Buy GCN from {buyingOffer.seller_name}</h3>
                
                <div className="bg-blue-50 p-6 rounded-[2rem] border border-blue-100 flex items-start space-x-4">
                   <Clock className="text-blue-600 shrink-0 mt-1" size={24} />
                   <div className="space-y-1">
                      <p className="text-[10px] text-blue-600 font-black uppercase tracking-widest">Trade Range & Price</p>
                      <p className="text-xs text-blue-800 font-bold">
                        Range: {buyingOffer.min_amount_gcn} - {buyingOffer.amount_gcn} GCN <br/>
                        Price: {buyingOffer.price_per_gcn} RWF / GCN
                      </p>
                   </div>
                </div>

                <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Amount to Purchase</label>
                    <div className="relative">
                        <input 
                          type="number" 
                          value={buyAmountInput} 
                          onChange={e => setBuyAmountInput(e.target.value)} 
                          className="w-full py-4 px-5 bg-gray-50 rounded-2xl font-black text-lg focus:ring-2 focus:ring-blue-600 focus:outline-none border-none" 
                          placeholder={`${buyingOffer.min_amount_gcn} - ${buyingOffer.amount_gcn}`}
                        />
                        <span className="absolute right-5 top-1/2 -translate-y-1/2 text-blue-600 font-black">GCN</span>
                    </div>
                    {buyAmountInput && (
                      <div className="flex justify-between items-center px-1">
                         <span className="text-[9px] font-black text-gray-400 uppercase">Total to Pay:</span>
                         <span className="text-sm font-black text-green-600">{(parseFloat(buyAmountInput) * buyingOffer.price_per_gcn).toLocaleString()} RWF</span>
                      </div>
                    )}
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Payment Channel</label>
                   <MethodSelector selected={buyerMethod} onSelect={setBuyerMethod} />
                </div>

                <button onClick={() => handleConfirmRequestInitiate(buyingOffer.id)} disabled={loading === buyingOffer.id} className="w-full py-5 bg-blue-600 text-white rounded-[2rem] font-black text-xs uppercase shadow-xl active:scale-95 transition-all">
                   {loading === buyingOffer.id ? <Loader2 className="animate-spin mx-auto" /> : 'CONFIRM & START TRADE'}
                </button>
              </div>
          </div>
      )}

      {view === 'MARKET' && !buyingOffer && (
        <div className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center space-x-2 text-blue-600">
                <ShieldCheck size={18}/>
                <span className="text-[10px] font-black uppercase tracking-widest">Escrow Protected</span>
            </div>
            <div className="flex space-x-2">
                <button 
                    onClick={() => setView('CREATE_SELL')} 
                    className="flex items-center space-x-1.5 px-4 py-2 bg-green-600 text-white rounded-full text-[10px] font-black uppercase shadow-lg shadow-green-100 hover:scale-105 active:scale-95 transition-all"
                >
                    <Plus size={14} />
                    <span>Sell Order</span>
                </button>
                <button 
                    onClick={() => setView('CREATE_BUY')} 
                    className="flex items-center space-x-1.5 px-4 py-2 bg-blue-600 text-white rounded-full text-[10px] font-black uppercase shadow-lg shadow-blue-100 hover:scale-105 active:scale-95 transition-all"
                >
                    <Plus size={14} />
                    <span>Buy Request</span>
                </button>
            </div>
          </div>
          {offers.length === 0 ? <div className="text-center py-20 bg-white rounded-[2.5rem]"><Tag size={48} className="mx-auto text-gray-100 mb-4"/><p className="text-gray-400 text-[10px] font-black">No Sell Offers Found</p></div> : offers.map(offer => (
              <div key={offer.id} className="bg-white rounded-[2.5rem] p-6 border border-gray-100 shadow-sm space-y-4 hover:border-blue-200 transition-all">
                <div className="flex justify-between items-start">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center"><UserIcon size={20}/></div>
                    <div>
                      <p className="text-sm font-black text-gray-900 leading-none">{offer.seller_name}</p>
                      <PaymentBadge method={offer.payment_method} />
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-black text-blue-600 leading-none">{offer.price_per_gcn}</p>
                    <p className="text-[9px] text-blue-400 font-black uppercase tracking-widest mt-1">RWF / GCN</p>
                  </div>
                </div>
                
                <div className="bg-gray-50 rounded-2xl p-4 flex justify-between items-center border border-gray-100">
                  <div className="flex items-center space-x-2">
                     <Scale size={14} className="text-gray-400" />
                     <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Trade Range:</p>
                  </div>
                  <p className="text-sm font-black text-gray-900">{offer.min_amount_gcn} - {offer.amount_gcn} <span className="text-[10px] text-blue-600">GCN</span></p>
                </div>

                <button disabled={!!cooldownTime} onClick={() => { setBuyingOffer(offer); setBuyAmountInput(offer.amount_gcn.toString()); }} className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-100 active:scale-95 disabled:opacity-30 transition-all">BUY GCN</button>
              </div>
            ))
          }
        </div>
      )}

      {view === 'DEMAND' && (
          <div className="space-y-4">
              <div className="flex items-center justify-between px-2">
                  <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Market Demand List</h4>
                  <div className="flex space-x-2">
                      <button onClick={() => setView('CREATE_SELL')} className="text-green-600 flex items-center space-x-1 text-[10px] font-black uppercase"><PlusCircle size={14}/> <span>Post Sell Order</span></button>
                      <button onClick={() => setView('CREATE_BUY')} className="text-blue-600 flex items-center space-x-1 text-[10px] font-black uppercase"><PlusCircle size={14}/> <span>Buy Request</span></button>
                  </div>
              </div>
              
              {buyOrders.length === 0 ? (
                  <div className="text-center py-20 bg-white rounded-[2.5rem] flex flex-col items-center">
                      <TrendingUp size={48} className="mx-auto text-gray-100 mb-4"/>
                      <p className="text-[10px] text-gray-300 font-black uppercase mb-4">No active buy requests</p>
                      <div className="flex space-x-3">
                        <button 
                          onClick={() => setView('CREATE_SELL')} 
                          className="px-6 py-3 bg-green-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-green-100"
                        >
                          Post Sell Order
                        </button>
                        <button 
                          onClick={() => setView('CREATE_BUY')} 
                          className="px-6 py-3 bg-blue-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-blue-100"
                        >
                          Post Buy Request
                        </button>
                      </div>
                  </div>
              ) : (
                buyOrders.map(o => (
                    <div key={o.id} className="bg-white p-5 rounded-[2.5rem] border border-gray-100 shadow-sm flex justify-between items-center animate-in slide-in-from-bottom-2">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center border border-gray-100 shadow-inner">
                                <UserIcon className="text-gray-400" size={20}/>
                            </div>
                            <div>
                                <p className="text-sm font-black text-gray-800 leading-none">{o.buyer_name}</p>
                                <PaymentBadge method={o.payment_method} />
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-lg font-black text-blue-600 leading-none">{o.amount_gcn} <span className="text-[10px]">GCN</span></p>
                            <p className="text-[9px] text-gray-400 font-bold uppercase mt-1">@ {o.price_per_gcn} RWF</p>
                        </div>
                    </div>
                ))
              )}
          </div>
      )}

      {view === 'CREATE_SELL' && (
        <div className="bg-white rounded-[3rem] p-10 border border-gray-100 shadow-2xl space-y-8 animate-in slide-in-from-right-4">
           <button onClick={() => setView('MARKET')} className="flex items-center text-[10px] font-black text-gray-400 uppercase tracking-widest"><ChevronLeft size={16}/> Back to Market</button>
           <div className="space-y-2">
             <h3 className="text-2xl font-black text-gray-900 tracking-tight italic uppercase">Post Sell Order</h3>
             <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Define your quantity limits and price expectations.</p>
           </div>

           <div className="space-y-5">
              <div className="space-y-1.5 px-1">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Maximum Trade Limit (Total GCN)</label>
                <div className="relative">
                    <input type="number" value={sellAmount} onChange={(e) => setSellAmount(e.target.value)} placeholder="0.00" className="w-full bg-gray-50 border-none rounded-2xl py-5 px-6 text-lg font-black focus:ring-2 focus:ring-blue-600 focus:outline-none" />
                    <span className="absolute right-6 top-1/2 -translate-y-1/2 font-black text-blue-600 text-xs">GCN</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5 px-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Minimum Limit</label>
                    <div className="relative">
                        <input type="number" value={minAmount} onChange={(e) => setMinAmount(e.target.value)} placeholder="10" className="w-full bg-gray-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-blue-600 focus:outline-none" />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 font-black text-gray-300 text-[8px]">GCN</span>
                    </div>
                  </div>
                  <div className="space-y-1.5 px-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Price per GCN</label>
                    <div className="relative">
                        <input type="number" value={sellPrice} onChange={(e) => setSellPrice(e.target.value)} placeholder="25" className="w-full bg-gray-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-blue-600 focus:outline-none" />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 font-black text-gray-300 text-[8px]">RWF</span>
                    </div>
                  </div>
              </div>
              
              <div className="pt-4 border-t border-gray-50 space-y-5">
                 <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] flex items-center"><Wallet size={14} className="mr-2"/> Receiving Wallet Details</h4>
                 <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Receiving Number (e.g. MTN MOMO)</label>
                    <input type="text" value={paymentPhone} onChange={(e) => setPaymentPhone(e.target.value)} placeholder="250..." className="w-full bg-gray-50 border-none rounded-2xl py-4 px-6 text-sm font-black focus:ring-2 focus:ring-blue-600 focus:outline-none" />
                 </div>
                 <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Official Wallet Owner Name</label>
                    <input type="text" value={paymentName} onChange={(e) => setPaymentName(e.target.value)} placeholder="Full Legal Name" className="w-full bg-gray-50 border-none rounded-2xl py-4 px-6 text-sm font-black focus:ring-2 focus:ring-blue-600 focus:outline-none" />
                 </div>
              </div>

              <div className="space-y-2">
                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Select Payment Channel</label>
                 <MethodSelector selected={sellMethod} onSelect={setSellMethod} />
              </div>
              
              <button 
                disabled={!!cooldownTime || loading === 'create_sell' || !sellAmount} 
                onClick={handleCreateOffer} 
                className="w-full py-6 bg-blue-600 text-white rounded-[2rem] font-black text-sm uppercase tracking-widest shadow-2xl shadow-blue-100 active:scale-95 disabled:opacity-30 transition-all flex items-center justify-center"
              >
                {loading === 'create_sell' ? <Loader2 className="animate-spin" /> : 'POST SELL ORDER'}
              </button>
           </div>
        </div>
      )}

      {view === 'CREATE_BUY' && (
        <div className="bg-white rounded-[3rem] p-10 border border-gray-100 shadow-2xl space-y-8 animate-in slide-in-from-right-4">
           <button onClick={() => setView('MARKET')} className="flex items-center text-[10px] font-black text-gray-400 uppercase tracking-widest"><ChevronLeft size={16}/> Back to Market</button>
           <div className="space-y-2 text-center">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-inner">
                  <TrendingUp size={32} />
              </div>
              <h3 className="text-2xl font-black text-gray-900 tracking-tight italic uppercase">Create Buy Order</h3>
              <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest max-w-[200px] mx-auto leading-relaxed">Broadcast your intent to buy. Treasury and local sellers will see your request.</p>
           </div>

           <div className="space-y-6">
              <div className="space-y-1.5 px-1">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Amount to Purchase</label>
                <div className="relative">
                    <input type="number" value={buyOrderAmount} onChange={(e) => setBuyOrderAmount(e.target.value)} placeholder="0.00" className="w-full bg-gray-50 border-none rounded-2xl py-5 px-6 text-lg font-black focus:ring-2 focus:ring-blue-600" />
                    <span className="absolute right-6 top-1/2 -translate-y-1/2 font-black text-blue-600 text-xs">GCN</span>
                </div>
              </div>
              
              <div className="space-y-1.5 px-1">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Price per GCN (Preferred)</label>
                <div className="relative">
                    <input type="number" value={buyOrderPrice} onChange={(e) => setBuyOrderPrice(e.target.value)} placeholder={settings.gcn_to_rwf_rate.toString()} className="w-full bg-gray-50 border-none rounded-2xl py-5 px-6 text-lg font-black focus:ring-2 focus:ring-blue-600" />
                    <span className="absolute right-6 top-1/2 -translate-y-1/2 font-black text-blue-600 text-xs">RWF</span>
                </div>
              </div>

              <div className="space-y-2">
                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Payment Method</label>
                 <MethodSelector selected={buyOrderMethod} onSelect={setBuyOrderMethod} />
              </div>

              <div className="bg-blue-50/50 p-6 rounded-[2rem] border border-blue-50 flex items-start space-x-3">
                 <AlertCircle size={18} className="text-blue-600 shrink-0 mt-0.5" />
                 <p className="text-[10px] text-blue-600 font-bold uppercase leading-relaxed">
                    Your request will be listed on the DEMAND tab. Sellers will contact you via in-app chat.
                 </p>
              </div>

              <button 
                disabled={!!cooldownTime || !buyOrderAmount || loading === 'posting_buy'} 
                onClick={handlePostBuyOrder} 
                className="w-full py-6 bg-blue-600 text-white rounded-[2rem] font-black text-sm uppercase tracking-widest shadow-2xl shadow-blue-100 active:scale-95 disabled:opacity-30 flex items-center justify-center"
              >
                {loading === 'posting_buy' ? <Loader2 className="animate-spin" /> : 'POST BUY REQUEST'}
              </button>
           </div>
        </div>
      )}

      {view === 'MY_TRADES' && (
        <div className="space-y-4">
           <div className="flex items-center justify-between px-2">
               <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Active Trade Records</h4>
               <button onClick={refresh} className="text-gray-400"><RefreshCw size={14}/></button>
           </div>

           {myTrades.length === 0 ? <div className="text-center py-20 bg-white rounded-[2.5rem]"><History size={48} className="mx-auto text-gray-100 mb-4"/><p className="text-gray-400 text-[10px] font-black uppercase">No active trades</p></div> : 
             myTrades.map(trade => {
                const timeRemaining = getRemainingTime(trade.expires_at);
                const isSeller = trade.seller_id === user.id;
                
                return (
                  <div key={trade.id} className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden p-6 space-y-4 animate-in slide-in-from-bottom-2">
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center space-x-2">
                        <span className={`text-[10px] font-black px-3 py-1 rounded-full ${
                            trade.status === 'PAID' ? 'bg-green-50 text-green-600' : 
                            trade.status === 'ESCROW' ? 'bg-orange-50 text-orange-600' : 'bg-blue-50 text-blue-600'
                        }`}>{trade.status}</span>
                        {timeRemaining && (
                            <div className={`flex items-center space-x-1 px-3 py-1 rounded-full text-[10px] font-black ${timeRemaining === 'EXPIRED' ? 'bg-red-600 text-white' : 'bg-gray-900 text-white'}`}>
                                <Clock size={10} />
                                <span>{timeRemaining}</span>
                            </div>
                        )}
                      </div>
                      <button onClick={() => setActiveChatId(trade.id)} className="p-2 bg-gray-50 rounded-xl hover:bg-blue-50 transition-colors"><MessageSquare size={18}/></button>
                    </div>

                    {/* Security Verification Section */}
                    {trade.security_token && (
                        <div className="bg-gray-900 text-white p-4 rounded-2xl flex items-center justify-between shadow-lg">
                           <div className="flex items-center space-x-3">
                              <Lock size={16} className="text-blue-400" />
                              <div>
                                 <p className="text-[8px] font-black uppercase tracking-widest text-blue-200">Security Token</p>
                                 <p className="text-xl font-black font-mono tracking-widest leading-none">{trade.security_token}</p>
                              </div>
                           </div>
                           <div className="text-right">
                              <p className="text-[7px] font-bold text-gray-400 uppercase max-w-[100px] leading-tight">
                                 {isSeller ? "VERIFY PAYMENT MATCHES THIS CODE" : "USE THIS AS PAYMENT REFERENCE"}
                              </p>
                           </div>
                        </div>
                    )}

                    <h4 className="font-black text-gray-900">{trade.seller_id === user.id ? (trade.buyer_name || 'Listing Open') : trade.seller_name}</h4>
                    <p className="text-lg font-black text-blue-600">{trade.requested_amount_gcn || trade.amount_gcn} GCN</p>
                    
                    {trade.seller_id === user.id && trade.status === 'REQUESTED' && <button onClick={() => handleApproveBuyer(trade.id)} className="w-full py-3 bg-blue-600 text-white rounded-xl text-[10px] font-black shadow-lg">APPROVE BUYER</button>}
                    {trade.seller_id === user.id && trade.status === 'PAID' && <button onClick={() => handleRelease(trade.id)} className="w-full py-3 bg-green-600 text-white rounded-xl text-[10px] font-black shadow-lg">RELEASE GCN</button>}
                    {trade.buyer_id === user.id && trade.status === 'ESCROW' && (
                        <div className="space-y-3 pt-3 border-t">
                            <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
                               <p className="text-[10px] font-black text-blue-600 uppercase mb-1">Pay to {trade.payment_method}</p>
                               <p className="text-md font-black text-gray-900">{trade.seller_phone}</p>
                               <p className="text-[9px] font-bold text-gray-400 uppercase">Account: {trade.seller_name}</p>
                            </div>
                            
                            <div className="flex items-start space-x-2 bg-yellow-50 p-3 rounded-xl border border-yellow-100">
                               <AlertCircle size={14} className="text-yellow-600 shrink-0" />
                               <p className="text-[9px] font-bold text-yellow-700 leading-tight uppercase">
                                  IMPORTANT: Use "{trade.security_token}" as your reason/reference.
                               </p>
                            </div>

                            <input type="file" id={`p-${trade.id}`} className="hidden" onChange={handleFileChange} />
                            <label htmlFor={`p-${trade.id}`} className="w-full py-3 bg-gray-50 border border-dashed rounded-xl flex items-center justify-center text-[10px] font-black cursor-pointer"><Camera size={14} className="mr-2"/> SCREENSHOT</label>
                            <button onClick={() => handleUploadProof(trade.id)} className="w-full py-3 bg-blue-600 text-white rounded-xl text-[10px] font-black shadow-lg">CONFIRM PAYMENT</button>
                        </div>
                    )}
                  </div>
                )
             })
           }
        </div>
      )}
    </div>
  );
};

export default P2PMarket;
