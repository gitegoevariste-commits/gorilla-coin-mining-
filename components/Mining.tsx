
import React, { useState, useEffect } from 'react';
import { User, TranslationSet, TransactionType, TransactionStatus } from '../types';
// Import Landmark icon to fix the error on line 245
import { Pickaxe, Zap, Loader2, Users, Award, CheckCircle2, Sparkles, TrendingUp, Landmark } from 'lucide-react';
import { db } from '../services/mockDb';

interface Props {
  user: User;
  t: TranslationSet;
  setUser: (user: User) => void;
}

const Mining: React.FC<Props> = ({ user, t, setUser }) => {
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [isMining, setIsMining] = useState(false);
  const [loading, setLoading] = useState(false);
  const [claimed, setClaimed] = useState(false);
  
  const settings = db.getSystemSettings();
  const power = db.getMiningPower(user);
  const dailyReward = settings.daily_mining_limit * power;
  const netReward = dailyReward * (1 - settings.user_tax_percent / 100);

  useEffect(() => {
    if (user.last_mining_start) {
      const startTime = new Date(user.last_mining_start).getTime();
      const endTime = startTime + 24 * 60 * 60 * 1000;
      const now = Date.now();
      
      if (now < endTime) {
        setIsMining(true);
        setTimeLeft(endTime - now);
      } else {
        setIsMining(false);
        setTimeLeft(0);
      }
    } else {
      setIsMining(false);
      setTimeLeft(0);
    }
  }, [user.last_mining_start]);

  useEffect(() => {
    let interval: any;
    if (isMining && timeLeft > 0) {
      interval = setInterval(() => {
        const remaining = timeLeft - 1000;
        if (remaining <= 0) {
          setTimeLeft(0);
          setIsMining(false);
          clearInterval(interval);
        } else {
          setTimeLeft(remaining);
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isMining, timeLeft]);

  const formatTime = (ms: number) => {
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const mins = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((ms % (1000 * 60)) / 1000);
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartMining = async () => {
    setLoading(true);
    if (await db.startMining(user.id)) {
      setUser(db.currentUser);
    }
    setLoading(false);
  };

  const handleClaim = async () => {
    setLoading(true);
    const result = await db.addTransaction({
      user_id: user.id,
      type: TransactionType.MINING,
      amount_gcn: settings.daily_mining_limit, 
      amount_rwf: dailyReward * settings.gcn_to_rwf_rate,
      status: TransactionStatus.COMPLETED,
      description: `Mining Reward (${power.toFixed(1)}x Power)`
    });
    
    if (result) {
      await db.updateUser(user.id, { last_mining_start: undefined });
      setUser(db.currentUser);
      setClaimed(true);
      setTimeout(() => setClaimed(false), 3000);
    }
    setLoading(false);
  };

  const isClaimReady = user.last_mining_start && timeLeft <= 0;

  const getNextThreshold = () => {
    if (user.referral_count < 20) return 20;
    if (user.referral_count < 50) return 50;
    return null;
  };

  const nextThreshold = getNextThreshold();
  const progressPercent = nextThreshold ? (user.referral_count / nextThreshold) * 100 : 100;

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      <div className="bg-white rounded-[3rem] p-10 border border-gray-100 shadow-2xl text-center flex flex-col items-center relative overflow-hidden">
        {/* Decorative background glow */}
        {(isMining || isClaimReady) && (
          <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-80 h-80 blur-[100px] rounded-full transition-colors duration-1000 ${isClaimReady ? 'bg-green-400/20' : 'bg-blue-400/20'}`}></div>
        )}
        
        <div className={`w-40 h-40 rounded-full flex items-center justify-center mb-8 relative transition-all duration-700 ${
          isClaimReady ? 'bg-green-500 shadow-[0_0_80px_rgba(34,197,94,0.4)] scale-110' : 
          isMining ? 'bg-blue-600 shadow-[0_0_80px_rgba(37,99,235,0.4)] scale-110' : 
          'bg-gray-100 shadow-inner'
        }`}>
           {isClaimReady ? (
             <Sparkles size={64} className="text-white animate-pulse" />
           ) : (
             <Pickaxe size={64} className={isMining ? 'text-white animate-bounce' : 'text-gray-300'} />
           )}
           
           {(isMining || isClaimReady) && (
             <div className={`absolute inset-0 rounded-full border-4 animate-ping opacity-50 ${isClaimReady ? 'border-green-200' : 'border-blue-200'}`}></div>
           )}
        </div>

        <h2 className={`text-3xl font-black mb-2 italic tracking-tighter ${isClaimReady ? 'text-green-600' : 'text-gray-900'}`}>
          {claimed ? 'REWARD CLAIMED!' : isClaimReady ? 'REWARD READY!' : isMining ? t.mining_active : t.start_mining}
        </h2>
        
        <div className={`flex items-center space-x-2 px-5 py-2.5 rounded-full mb-10 shadow-lg transition-colors ${isClaimReady ? 'bg-green-600' : 'bg-blue-600'} text-white shadow-blue-100`}>
            <Zap size={16} className="fill-white" />
            <span className="text-xs font-black uppercase tracking-widest">Power Level: {power.toFixed(1)}x</span>
        </div>

        {isMining ? (
          <div className="w-full space-y-6 animate-in zoom-in-95">
            <div className="text-6xl font-mono font-bold text-blue-600 bg-blue-50/50 py-10 rounded-[2.5rem] tracking-tight shadow-inner">
              {formatTime(timeLeft)}
            </div>
            <div className="flex justify-between items-center px-4 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                <div className="text-left">
                  <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em]">Expected Net</p>
                  <p className="text-lg font-black text-blue-600">{netReward.toFixed(2)} GCN</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em]">Efficiency</p>
                  <p className="text-lg font-black text-gray-900">{power.toFixed(1)}x</p>
                </div>
            </div>
          </div>
        ) : (
          <div className="w-full space-y-4">
            {claimed ? (
               <div className="w-full py-10 bg-green-50 rounded-[2.5rem] border-2 border-green-100 flex flex-col items-center animate-in zoom-in-95">
                  <CheckCircle2 size={48} className="text-green-500 mb-2" />
                  <p className="text-sm font-black text-green-700 uppercase">Balance Updated Successfully</p>
               </div>
            ) : (
              <button 
                onClick={isClaimReady ? handleClaim : handleStartMining}
                disabled={loading}
                className={`w-full py-7 rounded-[2rem] font-black text-2xl shadow-2xl transition-all active:scale-95 disabled:opacity-50 flex flex-col items-center justify-center uppercase tracking-widest ${
                  isClaimReady 
                    ? 'bg-green-600 hover:bg-green-700 shadow-green-200 text-white' 
                    : 'bg-blue-600 hover:bg-blue-700 shadow-blue-200 text-white'
                }`}
              >
                {loading ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <>
                    <span className="leading-none">{isClaimReady ? 'CLAIM REWARDS' : 'ACTIVATE MINING'}</span>
                    {isClaimReady && <span className="text-xs font-bold opacity-80 mt-1">+{netReward.toFixed(2)} GCN (After Tax)</span>}
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Rewards Tier Info Card */}
      <div className="bg-white rounded-[3rem] p-8 border border-gray-100 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
                <div className="w-14 h-14 bg-purple-50 text-purple-600 rounded-[1.5rem] flex items-center justify-center shadow-inner">
                    <Users size={28} />
                </div>
                <div>
                    <h3 className="text-lg font-black text-gray-900 tracking-tight italic">Referral Boost</h3>
                    <p className="text-[10px] text-purple-600 font-black uppercase tracking-widest">{user.referral_count} Total Invites</p>
                </div>
            </div>
            {nextThreshold && (
                <div className="bg-purple-600 text-white px-4 py-2 rounded-2xl">
                    <p className="text-[10px] font-black uppercase tracking-tighter">Next Tier</p>
                    <p className="text-md font-black">{nextThreshold === 20 ? '1.3x' : '2.0x'}</p>
                </div>
            )}
        </div>

        {nextThreshold ? (
            <div className="space-y-3">
                <div className="flex justify-between text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] px-1">
                    <span>Progress to Level {power === 1.0 ? '2' : '3'}</span>
                    <span>{user.referral_count} / {nextThreshold}</span>
                </div>
                <div className="w-full h-4 bg-gray-100 rounded-full overflow-hidden p-1 shadow-inner">
                    <div 
                        className="h-full bg-purple-600 rounded-full transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(147,51,234,0.4)]" 
                        style={{ width: `${progressPercent}%` }}
                    ></div>
                </div>
                <p className="text-center text-[10px] text-purple-400 font-bold italic">
                   Invite {nextThreshold - user.referral_count} more friends to reach {(nextThreshold === 20 ? 31.2 : 48).toFixed(1)} GCN rewards.
                </p>
            </div>
        ) : (
            <div className="p-5 bg-green-50 rounded-[2rem] border border-green-100 flex items-center space-x-4">
                <Award size={32} className="text-green-600 shrink-0" />
                <p className="text-xs font-black text-green-700 uppercase leading-relaxed italic">
                    Maximum Power Reached! Earning 2.0x rewards.
                </p>
            </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col justify-center">
          <div className="flex items-center space-x-2 mb-1">
            <TrendingUp size={12} className="text-blue-600" />
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">GCN Balance</p>
          </div>
          <div className="flex items-baseline space-x-1">
            <p className="text-2xl font-black text-gray-900">{user.balance_gcn.toFixed(2)}</p>
            <span className="text-[10px] font-black text-blue-600">GCN</span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col justify-center">
          <div className="flex items-center space-x-2 mb-1">
            <Landmark size={12} className="text-red-500" />
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Mining Tax</p>
          </div>
          <p className="text-2xl font-black text-red-500">{settings.user_tax_percent}%</p>
        </div>
      </div>
    </div>
  );
};

export default Mining;
