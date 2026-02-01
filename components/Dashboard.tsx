
import React from 'react';
import { User, TranslationSet, TransactionType } from '../types';
import { GCN_TO_RWF } from '../constants';
import { Pickaxe, ArrowUpRight, ShoppingCart, Power, TrendingUp, Zap, BellRing, History, ArrowDownLeft } from 'lucide-react';
import { db } from '../services/mockDb';

interface Props {
  user: User;
  t: TranslationSet;
  onNavigate: (page: string) => void;
}

const Dashboard: React.FC<Props> = ({ user, t, onNavigate }) => {
  const power = db.getMiningPower(user);
  const recentNotif = db.getNotifications(user.id).find(n => !n.read);
  const transactions = db.getTransactions(user.id).slice(0, 3);
  
  const getIcon = (type: TransactionType) => {
    switch (type) {
      case TransactionType.MINING: return <Pickaxe size={14} />;
      case TransactionType.DEPOSIT: return <ArrowDownLeft size={14} />;
      case TransactionType.P2P_BUY: return <ArrowDownLeft size={14} />;
      case TransactionType.P2P_SELL: return <ArrowUpRight size={14} />;
      default: return <History size={14} />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Balance Card */}
      <div className="relative overflow-hidden bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 opacity-50"></div>
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-2">
            <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest">{t.balance}</p>
            <div className="flex items-center space-x-1 bg-blue-600 text-white px-3 py-1 rounded-full">
               <Zap size={10} className="fill-white" />
               <span className="text-[10px] font-black">{power.toFixed(1)}x Power</span>
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <h2 className="text-5xl font-black text-gray-900 tracking-tighter italic">{user.balance_gcn.toFixed(2)}</h2>
            <span className="text-blue-600 font-black text-xl">GCN</span>
          </div>
          
          <div className="flex items-center space-x-2 mt-4">
            <div className="flex items-center text-green-600 font-black bg-green-50 px-4 py-2 rounded-2xl text-sm border border-green-100">
                <span className="text-[10px] mr-1.5 opacity-60">RWF</span>
                <span>{(user.balance_gcn * GCN_TO_RWF).toLocaleString()} FRW</span>
            </div>
            
            {recentNotif && (
                <button 
                    onClick={() => onNavigate('notifications')}
                    className="flex-1 bg-blue-50 border border-blue-100 p-2 rounded-2xl flex items-center space-x-2 animate-in fade-in slide-in-from-right-2"
                >
                    <BellRing size={12} className="text-blue-600 animate-bounce" />
                    <p className="text-[9px] font-black text-blue-600 uppercase truncate pr-2">{recentNotif.title}</p>
                </button>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-4">
        <button 
          onClick={() => onNavigate('mining')}
          className="flex flex-col items-center justify-center p-6 bg-white rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-all active:scale-95 group"
        >
          <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4 shadow-inner group-hover:bg-blue-600 group-hover:text-white transition-all">
            <Pickaxe size={28} />
          </div>
          <span className="text-xs font-black text-gray-800 uppercase tracking-widest">{t.mining}</span>
        </button>
        <button 
          onClick={() => onNavigate('p2p')}
          className="flex flex-col items-center justify-center p-6 bg-white rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-all active:scale-95 group"
        >
          <div className="w-14 h-14 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center mb-4 shadow-inner group-hover:bg-green-600 group-hover:text-white transition-all">
            <ShoppingCart size={28} />
          </div>
          <span className="text-xs font-black text-gray-800 uppercase tracking-widest">{t.p2p}</span>
        </button>
        <button 
          onClick={() => onNavigate('mining')}
          className="flex flex-col items-center justify-center p-6 bg-white rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-all active:scale-95 group"
        >
          <div className="w-14 h-14 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mb-4 shadow-inner group-hover:bg-purple-600 group-hover:text-white transition-all">
            <Power size={28} />
          </div>
          <span className="text-xs font-black text-gray-800 uppercase tracking-widest">Boost Power</span>
        </button>
        <button 
          onClick={() => onNavigate('wallet')}
          className="flex flex-col items-center justify-center p-6 bg-white rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-all active:scale-95 group"
        >
          <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-4 shadow-inner group-hover:bg-indigo-600 group-hover:text-white transition-all">
            <History size={28} />
          </div>
          <span className="text-xs font-black text-gray-800 uppercase tracking-widest">{t.history}</span>
        </button>
      </div>

      {/* Connected Transaction Feed */}
      <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-black text-gray-900 text-sm uppercase tracking-widest italic">Recent Activity</h3>
          <button onClick={() => onNavigate('wallet')} className="text-blue-600"><History size={18}/></button>
        </div>
        
        <div className="space-y-4">
          {transactions.length === 0 ? (
            <p className="text-center py-6 text-gray-300 text-[10px] font-black uppercase tracking-widest">No activity found</p>
          ) : (
            transactions.map(tx => (
              <div key={tx.id} className="flex items-center justify-between p-4 bg-gray-50/50 rounded-2xl border border-gray-50">
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                    [TransactionType.P2P_SELL].includes(tx.type) ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-blue-600'
                  }`}>
                    {getIcon(tx.type)}
                  </div>
                  <div>
                    <p className="text-[11px] font-black text-gray-800 truncate max-w-[120px]">{tx.description}</p>
                    <p className="text-[8px] text-gray-400 font-bold uppercase">{new Date(tx.timestamp).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-xs font-black ${[TransactionType.P2P_SELL].includes(tx.type) ? 'text-red-500' : 'text-green-600'}`}>
                    {[TransactionType.P2P_SELL].includes(tx.type) ? '-' : '+'}{tx.amount_gcn.toFixed(2)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="mt-8 pt-4 border-t border-gray-50 flex justify-between items-center">
            <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em]">Market Status</p>
            <p className="text-xs font-black text-blue-600 uppercase flex items-center space-x-1">
               <TrendingUp size={12} className="mr-1" />
               <span>Rate: {GCN_TO_RWF} RWF</span>
            </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
