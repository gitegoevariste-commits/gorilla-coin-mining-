
import React, { useState, useMemo } from 'react';
import { User, TranslationSet, TransactionType } from '../types';
import { db } from '../services/mockDb';
import { ArrowUpRight, ArrowDownLeft, Repeat, Pickaxe, History, Filter } from 'lucide-react';

interface Props {
  user: User;
  t: TranslationSet;
}

type FilterType = 'ALL' | 'MINING' | 'P2P' | 'DEPOSIT';

const WalletView: React.FC<Props> = ({ user, t }) => {
  const [activeFilter, setActiveFilter] = useState<FilterType>('ALL');
  const transactions = db.getTransactions(user.id);

  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      if (activeFilter === 'ALL') return true;
      if (activeFilter === 'MINING') return tx.type === TransactionType.MINING;
      if (activeFilter === 'P2P') return [TransactionType.P2P_BUY, TransactionType.P2P_SELL, TransactionType.TREASURY_LIQUIDATION].includes(tx.type);
      if (activeFilter === 'DEPOSIT') return [TransactionType.DEPOSIT, TransactionType.REVENUE_COLLECTION].includes(tx.type);
      return true;
    });
  }, [transactions, activeFilter]);

  // Updated getIcon to remove deprecated WITHDRAW and include REVENUE_COLLECTION / default
  const getIcon = (type: TransactionType) => {
    switch (type) {
      case TransactionType.MINING: return <Pickaxe size={18} />;
      case TransactionType.DEPOSIT: return <ArrowDownLeft size={18} />;
      case TransactionType.P2P_BUY: return <ArrowDownLeft size={18} />;
      case TransactionType.P2P_SELL: return <ArrowUpRight size={18} />;
      case TransactionType.REVENUE_COLLECTION: return <ArrowDownLeft size={18} />;
      default: return <History size={18} />;
    }
  };

  // Updated getColor to remove deprecated WITHDRAW and include REVENUE_COLLECTION / default
  const getColor = (type: TransactionType) => {
    switch (type) {
      case TransactionType.MINING: return 'bg-blue-100 text-blue-600';
      case TransactionType.DEPOSIT: return 'bg-green-100 text-green-600';
      case TransactionType.P2P_BUY: return 'bg-green-100 text-green-600';
      case TransactionType.P2P_SELL: return 'bg-red-100 text-red-600';
      case TransactionType.REVENUE_COLLECTION: return 'bg-green-100 text-green-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const FilterButton = ({ type, label, icon: Icon }: { type: FilterType, label: string, icon: any }) => (
    <button
      onClick={() => setActiveFilter(type)}
      className={`flex items-center space-x-2 px-4 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap border-2 ${
        activeFilter === type 
          ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-100 scale-105' 
          : 'bg-white border-gray-100 text-gray-400 hover:border-blue-100'
      }`}
    >
      <Icon size={14} />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="space-y-6 pb-10">
       <div className="rw-gradient rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl"></div>
          <p className="text-white/70 text-[10px] font-black uppercase tracking-widest mb-1">GCN Assets</p>
          <div className="flex items-baseline space-x-2">
            <h2 className="text-4xl font-black mb-1">{user.balance_gcn}</h2>
            <span className="text-white/80 font-bold">GCN</span>
          </div>
          <p className="text-white/60 text-xs font-black uppercase tracking-widest">≈ {(user.balance_gcn * 25).toLocaleString()} FRW</p>
          
          <div className="flex space-x-3 mt-8">
            <div className="flex-1 bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/20">
              <p className="text-[10px] font-bold text-white/50 uppercase tracking-tighter">Mining Lvl</p>
              <p className="text-md font-black">Tier {user.mining_level}</p>
            </div>
            <div className="flex-1 bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/20">
              <p className="text-[10px] font-bold text-white/50 uppercase tracking-tighter">Status</p>
              <p className="text-md font-black">Verified</p>
            </div>
          </div>
       </div>

       <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-black text-gray-800 text-sm uppercase tracking-widest flex items-center">
              <History size={16} className="mr-2 text-blue-600" />
              <span>{t.history}</span>
            </h3>
            <span className="text-[10px] text-blue-600 font-black uppercase tracking-widest cursor-pointer">Export CSV</span>
          </div>

          {/* Filter Chips */}
          <div className="flex space-x-2 overflow-x-auto no-scrollbar pb-2 px-1">
             <FilterButton type="ALL" label="All" icon={Filter} />
             <FilterButton type="MINING" label="Mining" icon={Pickaxe} />
             <FilterButton type="P2P" label="P2P Market" icon={Repeat} />
             <FilterButton type="DEPOSIT" label="Deposits" icon={ArrowDownLeft} />
          </div>
          
          {filteredTransactions.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm animate-in fade-in zoom-in-95">
               <History size={40} className="mx-auto text-gray-100 mb-2" />
               <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">No matching activity.</p>
               {activeFilter !== 'ALL' && (
                 <button 
                  onClick={() => setActiveFilter('ALL')}
                  className="mt-4 text-[10px] text-blue-600 font-black uppercase underline"
                 >
                   Clear Filter
                 </button>
               )}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTransactions.map(tx => (
                <div key={tx.id} className="bg-white rounded-2xl p-4 border border-gray-100 flex items-center justify-between shadow-sm hover:border-blue-100 transition-colors animate-in slide-in-from-bottom-2">
                  <div className="flex items-center space-x-3">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${getColor(tx.type)}`}>
                      {getIcon(tx.type)}
                    </div>
                    <div>
                      <p className="text-sm font-black text-gray-800 leading-tight">{tx.description}</p>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter mt-0.5">
                        {new Date(tx.timestamp).toLocaleDateString()} • {new Date(tx.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    {/* Fixed signs: only P2P_SELL results in a negative balance change in the GCN wallet context */}
                    <p className={`text-md font-black ${tx.type === TransactionType.P2P_SELL ? 'text-red-500' : 'text-green-600'}`}>
                      {tx.type === TransactionType.P2P_SELL ? '-' : '+'}{tx.amount_gcn}
                    </p>
                    <p className="text-[10px] text-gray-400 font-black uppercase tracking-tighter">{tx.status}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
       </div>
    </div>
  );
};

export default WalletView;
