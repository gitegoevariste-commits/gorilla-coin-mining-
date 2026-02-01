
import React, { useState, useMemo } from 'react';
import { 
  X, 
  Search as SearchIcon, 
  User as UserIcon, 
  ShoppingCart, 
  History, 
  ArrowRight,
  TrendingUp,
  Tag,
  Zap,
  Info
} from 'lucide-react';
import { User, P2POffer, Transaction } from '../types';
import { db } from '../services/mockDb';

interface GlobalSearchProps {
  user: User;
  onClose: () => void;
  onNavigate: (page: string) => void;
}

const GlobalSearch: React.FC<GlobalSearchProps> = ({ user, onClose, onNavigate }) => {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    if (!query.trim() || query.length < 2) return { users: [], offers: [], transactions: [] };
    
    const searchStr = query.toLowerCase();
    
    const users = db.getAllUsers().filter(u => 
      u.name.toLowerCase().includes(searchStr) || 
      u.phone.includes(searchStr) || 
      u.referral_code.toLowerCase().includes(searchStr)
    ).slice(0, 3);

    const offers = db.getP2POffers().filter(o => 
      o.status === 'OPEN' && 
      (o.seller_name.toLowerCase().includes(searchStr) || 
       o.amount_gcn.toString().includes(searchStr))
    ).slice(0, 3);

    const transactions = db.getTransactions(user.id).filter(tx => 
      tx.description.toLowerCase().includes(searchStr) || 
      tx.amount_gcn.toString().includes(searchStr)
    ).slice(0, 3);

    return { users, offers, transactions };
  }, [query, user.id]);

  const hasResults = results.users.length > 0 || results.offers.length > 0 || results.transactions.length > 0;

  return (
    <div className="fixed inset-0 z-[200] bg-white/95 backdrop-blur-xl animate-in fade-in duration-300 flex flex-col">
      {/* Header Search Area */}
      <div className="p-6 border-b border-gray-100 flex items-center space-x-4">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-600" size={20} />
          <input 
            type="text" 
            placeholder={user.language === 'rw' ? "Shaka abantu, isoko, cyangwa amateka..." : "Find people, market deals, or history..."}
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-5 bg-gray-50 border-none rounded-[2rem] text-lg font-bold focus:ring-4 focus:ring-blue-600 focus:outline-none shadow-inner"
          />
          {query && (
            <button 
                onClick={() => setQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-gray-200 rounded-full text-gray-500"
            >
                <X size={14} />
            </button>
          )}
        </div>
        <button 
          onClick={onClose}
          className="p-4 bg-gray-100 rounded-full text-gray-400 hover:text-gray-900 transition-colors"
        >
          <X size={24} />
        </button>
      </div>

      {/* Results Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar">
        {!query.trim() ? (
          <div className="space-y-6">
            <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">Suggestions for you</h3>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => onNavigate('p2p')}
                className="p-5 bg-blue-50 rounded-[2rem] text-left border border-blue-100 flex items-center space-x-3 group"
              >
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-blue-600 shadow-sm"><TrendingUp size={18}/></div>
                <div>
                   <p className="text-xs font-black text-blue-900 uppercase">Best Deals</p>
                   <p className="text-[9px] font-bold text-blue-400">P2P Market</p>
                </div>
              </button>
              <button 
                onClick={() => onNavigate('mining')}
                className="p-5 bg-orange-50 rounded-[2rem] text-left border border-orange-100 flex items-center space-x-3 group"
              >
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-orange-600 shadow-sm"><Zap size={18}/></div>
                <div>
                   <p className="text-xs font-black text-orange-900 uppercase">Mining Power</p>
                   <p className="text-[9px] font-bold text-orange-400">Boost Tier</p>
                </div>
              </button>
            </div>
          </div>
        ) : !hasResults ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
             <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-4 text-gray-200">
                <SearchIcon size={48} />
             </div>
             <p className="text-gray-400 font-black uppercase text-sm tracking-widest">No matching results for "{query}"</p>
             <p className="text-xs text-gray-300 mt-1">Try searching for "MTN", "GCN", or a friend's name.</p>
          </div>
        ) : (
          <div className="space-y-10 animate-in slide-in-from-bottom-4">
            {/* User Results */}
            {results.users.length > 0 && (
              <div className="space-y-4">
                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2 flex items-center">
                  <UserIcon size={12} className="mr-2" /> 
                  {user.language === 'rw' ? 'Abantu' : 'People'}
                </h4>
                <div className="space-y-2">
                  {results.users.map(u => (
                    <button key={u.id} className="w-full p-4 bg-white border border-gray-100 rounded-2xl flex items-center justify-between hover:border-blue-200 transition-all shadow-sm">
                      <div className="flex items-center space-x-3 text-left">
                         <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center font-black">{u.name.charAt(0)}</div>
                         <div>
                            <p className="text-sm font-black text-gray-900">{u.name}</p>
                            <p className="text-[9px] text-gray-400 font-bold uppercase">{u.referral_code}</p>
                         </div>
                      </div>
                      <ArrowRight size={16} className="text-gray-300" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Offer Results */}
            {results.offers.length > 0 && (
              <div className="space-y-4">
                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2 flex items-center">
                  <ShoppingCart size={12} className="mr-2" /> 
                  {user.language === 'rw' ? 'Isoko' : 'P2P Market'}
                </h4>
                <div className="space-y-2">
                  {results.offers.map(o => (
                    <button onClick={() => onNavigate('p2p')} key={o.id} className="w-full p-4 bg-white border border-gray-100 rounded-2xl flex items-center justify-between hover:border-blue-200 transition-all shadow-sm">
                      <div className="flex items-center space-x-3 text-left">
                         <div className="w-10 h-10 bg-green-50 text-green-600 rounded-xl flex items-center justify-center font-black"><Tag size={20}/></div>
                         <div>
                            <p className="text-sm font-black text-gray-900">{o.amount_gcn} GCN Listing</p>
                            <p className="text-[9px] text-gray-400 font-bold uppercase">{o.seller_name} • {o.price_per_gcn} RWF</p>
                         </div>
                      </div>
                      <ArrowRight size={16} className="text-gray-300" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Transaction Results */}
            {results.transactions.length > 0 && (
              <div className="space-y-4">
                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2 flex items-center">
                  <History size={12} className="mr-2" /> 
                  {user.language === 'rw' ? 'Amateka' : 'History'}
                </h4>
                <div className="space-y-2">
                  {results.transactions.map(tx => (
                    <button onClick={() => onNavigate('wallet')} key={tx.id} className="w-full p-4 bg-white border border-gray-100 rounded-2xl flex items-center justify-between hover:border-blue-200 transition-all shadow-sm">
                      <div className="flex items-center space-x-3 text-left">
                         <div className="w-10 h-10 bg-gray-50 text-gray-500 rounded-xl flex items-center justify-center font-black"><History size={18}/></div>
                         <div>
                            <p className="text-sm font-black text-gray-900">{tx.description}</p>
                            <p className="text-[9px] text-gray-400 font-bold uppercase">{tx.amount_gcn} GCN • {new Date(tx.timestamp).toLocaleDateString()}</p>
                         </div>
                      </div>
                      <ArrowRight size={16} className="text-gray-300" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="p-6 bg-gray-50/50 border-t border-gray-100 flex items-center space-x-3">
          <Info size={16} className="text-blue-600" />
          <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Global Indexer v2 • Search Gorilla Lab DB</p>
      </div>
    </div>
  );
};

export default GlobalSearch;
