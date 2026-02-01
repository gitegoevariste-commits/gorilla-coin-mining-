
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  LayoutDashboard, 
  Wallet, 
  Pickaxe, 
  Users, 
  UserCircle, 
  HelpCircle,
  LogOut,
  Globe,
  Bell,
  ShieldAlert,
  Crown,
  X,
  Sparkles,
  Search as SearchIcon
} from 'lucide-react';
import { TRANSLATIONS } from './constants';
import { Role, User, Language } from './types';
import { db } from './services/mockDb';

// Sub-components
import Dashboard from './components/Dashboard';
import WalletView from './components/WalletView';
import Mining from './components/Mining';
import P2PMarket from './components/P2PMarket';
import Profile from './components/Profile';
import Support from './components/Support';
import LandingPage from './components/LandingPage';
import AdminDashboard from './components/AdminDashboard';
import FounderDashboard from './components/FounderDashboard';
import NotificationCenter from './components/NotificationCenter';
import CoinLogo from './components/CoinLogo';
import GlobalSearch from './components/GlobalSearch';

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentPage, setCurrentPage] = useState('home');
  const [language, setLanguage] = useState<Language>('rw');
  const [user, setUser] = useState<User | null>(null);
  const [showToast, setShowToast] = useState<{title: string, msg: string} | null>(null);
  const [showSearch, setShowSearch] = useState(false);

  // Sync state helper to be called after DB operations
  const syncUser = useCallback(() => {
    if (!user) return;
    const updatedUser = db.currentUser;
    setUser({ ...updatedUser });
    if (updatedUser.language !== language) {
        setLanguage(updatedUser.language);
    }
  }, [language, user]);

  const t = useMemo(() => TRANSLATIONS[language], [language]);

  const handleLogin = (authenticatedUser: User, isNewUser: boolean = false) => {
      setUser(authenticatedUser);
      setLanguage(authenticatedUser.language);
      setIsLoggedIn(true);
      setCurrentPage('dashboard');

      if (isNewUser) {
        setTimeout(() => {
          setShowToast({
            title: authenticatedUser.language === 'rw' ? 'Murakaza Neza!' : 'Welcome!',
            msg: authenticatedUser.language === 'rw' 
              ? `Uhawe ikaze muri Gorilla Coin, ${authenticatedUser.name.split(' ')[0]}!` 
              : `Welcome to Gorilla Coin, ${authenticatedUser.name.split(' ')[0]}!`
          });
        }, 1500);
      }
  };

  const NavItem = ({ icon: Icon, label, id }: { icon: any, label: string, id: string }) => (
    <button
      onClick={() => {
        setCurrentPage(id);
        setShowSearch(false);
      }}
      className={`flex flex-col items-center justify-center w-full py-2 space-y-1 transition-colors ${
        currentPage === id ? 'text-blue-600' : 'text-gray-500 hover:text-blue-400'
      }`}
    >
      <Icon size={20} />
      <span className="text-[10px] font-medium uppercase">{label}</span>
    </button>
  );

  if (!isLoggedIn || !user) {
    return <LandingPage onLogin={(u) => handleLogin(u, false)} onRegister={(u) => handleLogin(u, true)} language={language} setLanguage={setLanguage} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pb-20">
      {/* Search Overlay */}
      {showSearch && (
        <GlobalSearch 
          user={user} 
          onClose={() => setShowSearch(false)} 
          onNavigate={(page) => {
            setCurrentPage(page);
            setShowSearch(false);
          }}
        />
      )}

      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-20 left-4 right-4 z-[100] animate-in slide-in-from-top-10 duration-500">
          <div className="bg-white rounded-2xl shadow-2xl border border-blue-100 p-4 flex items-center space-x-4 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 rw-gradient"></div>
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shrink-0 shadow-lg">
              <Sparkles size={20} />
            </div>
            <div className="flex-1">
              <h4 className="text-xs font-black text-blue-600 uppercase tracking-widest">{showToast.title}</h4>
              <p className="text-[11px] text-gray-600 font-bold">{showToast.msg}</p>
            </div>
            <button onClick={() => setShowToast(null)} className="p-2 text-gray-300 hover:text-gray-500">
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Top Header */}
      <header className="rw-gradient px-4 py-4 flex items-center justify-between shadow-lg sticky top-0 z-50">
        <div className="flex items-center space-y-0.5">
           <CoinLogo size={36} className="mr-3" />
           <h1 className="text-white font-black tracking-tight italic">GORILLA COIN</h1>
        </div>
        <div className="flex items-center space-x-3">
          <button 
            onClick={() => setShowSearch(true)}
            className="text-white p-2 bg-white/10 rounded-full hover:bg-white/20 transition-all"
            title="Search"
          >
            <SearchIcon size={20} />
          </button>

          {user.role === Role.FOUNDER && (
             <button 
              onClick={() => setCurrentPage('founder')}
              className="text-white p-2 bg-yellow-400/30 rounded-full hover:bg-yellow-400/50 transition-all border border-yellow-400/20 shadow-lg"
              title="Founder Central"
            >
              <Crown size={18} className="text-yellow-200" />
            </button>
          )}
          {(user.role === Role.FOUNDER || user.role === Role.ADMIN) && (
            <button 
              onClick={() => setCurrentPage('admin')}
              className="text-white p-2 bg-white/20 rounded-full hover:bg-white/30 transition-all"
              title="Admin Panel"
            >
              <ShieldAlert size={18} />
            </button>
          )}
          <button 
            onClick={() => {
                const nextLang = language === 'rw' ? 'en' : 'rw';
                setLanguage(nextLang);
                db.updateUser(user.id, { language: nextLang });
            }}
            className="text-white text-xs font-bold border border-white/30 px-2 py-1 rounded bg-white/10"
          >
            {language === 'rw' ? 'EN' : 'KINYA'}
          </button>
          
          {/* Notification Bell with Badge */}
          <div className="relative">
            <button 
                onClick={() => setCurrentPage('notifications')}
                className={`p-2 rounded-full transition-all ${currentPage === 'notifications' ? 'bg-white text-blue-600' : 'text-white'}`}
            >
                <Bell size={20} />
            </button>
            {(user.unread_notifications || 0) > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-blue-600 animate-pulse">
                    {user.unread_notifications}
                </span>
            )}
          </div>

          <UserCircle size={24} className="text-white cursor-pointer" onClick={() => setCurrentPage('profile')} />
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-md mx-auto p-4 animate-in fade-in duration-500">
        {currentPage === 'dashboard' && <Dashboard user={user} t={t} onNavigate={setCurrentPage} />}
        {currentPage === 'wallet' && <WalletView user={user} t={t} />}
        {currentPage === 'mining' && <Mining user={user} t={t} setUser={setUser} />}
        {currentPage === 'p2p' && <P2PMarket user={user} t={t} onComplete={syncUser} onNavigateToInbox={() => setCurrentPage('notifications')} />}
        {currentPage === 'profile' && <Profile user={user} t={t} onLogout={() => { setIsLoggedIn(false); setUser(null); }} onUpdate={syncUser} />}
        {currentPage === 'support' && <Support user={user} t={t} language={language} />}
        {currentPage === 'admin' && <AdminDashboard user={user} onBack={() => setCurrentPage('dashboard')} />}
        {currentPage === 'founder' && <FounderDashboard user={user} onBack={() => setCurrentPage('dashboard')} onUpdate={syncUser} />}
        {currentPage === 'notifications' && <NotificationCenter user={user} onUpdate={syncUser} />}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-2 flex justify-between items-center h-16 shadow-[0_-2px_10px_rgba(0,0,0,0.05)] z-50">
        <NavItem icon={LayoutDashboard} label={t.dashboard} id="dashboard" />
        <NavItem icon={Wallet} label={t.wallet} id="wallet" />
        <NavItem icon={Pickaxe} label={t.mining} id="mining" />
        <NavItem icon={Users} label={t.p2p} id="p2p" />
        <NavItem icon={HelpCircle} label={t.support} id="support" />
      </nav>

      <footer className="w-full text-center py-4 text-[10px] text-gray-400">
        {t.motto}
      </footer>
    </div>
  );
};

export default App;
