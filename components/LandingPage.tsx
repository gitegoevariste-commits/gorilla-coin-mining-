
import React, { useState } from 'react';
import { TRANSLATIONS, WELCOME_BONUS } from '../constants';
import { Language, User } from '../types';
import { db } from '../services/mockDb';
import { ChevronLeft, Mail, Phone, User as UserIcon, Lock, Loader2, ArrowRight, Gift, CheckCircle2, Sparkles, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import CoinLogo from './CoinLogo';
import TermsModal from './TermsModal';

interface LandingPageProps {
  onLogin: (user: User) => void;
  onRegister: (user: User) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
}

type ViewMode = 'WELCOME' | 'LOGIN' | 'REGISTER' | 'SUCCESS_TRANSITION';

const LandingPage: React.FC<LandingPageProps> = ({ onLogin, onRegister, language, setLanguage }) => {
  const t = TRANSLATIONS[language];
  const [view, setView] = useState<ViewMode>('WELCOME');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [registeredUser, setRegisteredUser] = useState<User | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [referral, setReferral] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptedTerms) {
      setError(language === 'rw' ? "Nyamuneka emera amasezerano n'ibisabwa mbere yo gukomeza." : "Please agree to the terms and conditions before proceeding.");
      return;
    }
    if (password.length < 6) {
      setError(language === 'rw' ? "Ijambo ry'ibanga rigomba kugira inyuguti 6 cyangwa kurenga." : "Password must be at least 6 characters long.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
        const user = await db.signup({ name, email, phone, password, referral });
        setRegisteredUser(user);
        setView('SUCCESS_TRANSITION');
        setTimeout(() => {
            onRegister(user);
        }, 3000);
    } catch (err: any) {
        setError(err.message);
    } finally {
        setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
        const user = await db.login(email || phone);
        onLogin(user);
    } catch (err: any) {
        setError(err.message);
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gray-50">
      {showTermsModal && (
        <TermsModal language={language} onClose={() => setShowTermsModal(false)} />
      )}
      
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-500">
        <div className="rw-gradient p-10 flex flex-col items-center text-center relative">
          {(view !== 'WELCOME' && view !== 'SUCCESS_TRANSITION') && (
              <button 
                onClick={() => { setView('WELCOME'); setError(null); }}
                className="absolute left-6 top-10 text-white/80 hover:text-white transition-all bg-white/10 p-2 rounded-full backdrop-blur-md"
              >
                  <ChevronLeft size={20} />
              </button>
          )}
          
          <CoinLogo size={120} className="mb-6 scale-110" />
          
          <h1 className="text-3xl font-black text-white mb-1 tracking-tighter italic">GORILLA COIN</h1>
          <p className="text-white/80 text-[10px] font-black tracking-widest uppercase">
             {t.motto}
          </p>
        </div>
        
        <div className="p-8">
          {view === 'WELCOME' && (
            <div className="space-y-8 animate-in slide-in-from-bottom-4">
              <div className="space-y-3 text-center">
                <h2 className="text-2xl font-black text-gray-800 leading-tight">{t.welcome}</h2>
                <p className="text-gray-500 text-sm leading-relaxed px-2">
                  {t.description}
                </p>
              </div>

              <div className="flex justify-center space-x-3">
                 <button 
                    onClick={() => setLanguage('rw')}
                    className={`px-5 py-2.5 rounded-2xl text-xs font-black transition-all border-2 ${language === 'rw' ? 'bg-blue-600 border-blue-600 text-white shadow-xl shadow-blue-100' : 'bg-white border-gray-100 text-gray-400'}`}
                 >
                    KINYARWANDA
                 </button>
                 <button 
                    onClick={() => setLanguage('en')}
                    className={`px-5 py-2.5 rounded-2xl text-xs font-black transition-all border-2 ${language === 'en' ? 'bg-blue-600 border-blue-600 text-white shadow-xl shadow-blue-100' : 'bg-white border-gray-100 text-gray-400'}`}
                 >
                    ENGLISH
                 </button>
              </div>

              <div className="space-y-3">
                <button 
                  onClick={() => setView('LOGIN')}
                  className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black text-sm shadow-xl shadow-blue-100 active:scale-95 transition-all flex items-center justify-center"
                >
                  {t.login.toUpperCase()}
                  <ArrowRight size={16} className="ml-2" />
                </button>
                <button 
                  onClick={() => setView('REGISTER')}
                  className="w-full py-5 bg-white border-2 border-gray-100 text-gray-600 rounded-2xl font-black text-sm active:scale-95 transition-all"
                >
                  {t.register.toUpperCase()}
                </button>
              </div>
              <p className="text-[10px] text-gray-300 text-center font-black uppercase tracking-widest">Powered by Gorilla Labs Rwanda</p>
            </div>
          )}

          {view === 'LOGIN' && (
            <form onSubmit={handleLogin} className="space-y-5 animate-in slide-in-from-right-4">
                <div className="text-center mb-6">
                    <h2 className="text-2xl font-black text-gray-900">{t.login}</h2>
                    <p className="text-xs text-gray-400 font-medium">Access your GCN assets</p>
                </div>

                {error && <div className="bg-red-50 text-red-500 p-3 rounded-xl text-[10px] font-black border border-red-100 text-center uppercase tracking-wide">{error}</div>}

                <div className="space-y-4">
                    <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                        <input 
                            type="text" 
                            placeholder={t.email_address + " / " + t.phone_number}
                            className="w-full pl-12 pr-4 py-4 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-600 focus:outline-none"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                        <input 
                            type={showPassword ? "text" : "password"} 
                            placeholder={t.password}
                            className="w-full pl-12 pr-12 py-4 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-600 focus:outline-none"
                            required
                        />
                         <button 
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 hover:text-blue-600"
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                </div>

                <button 
                    type="submit"
                    disabled={loading}
                    className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black text-sm shadow-xl shadow-blue-100 active:scale-95 transition-all flex items-center justify-center"
                >
                    {loading ? <Loader2 className="animate-spin" size={20} /> : t.login.toUpperCase()}
                </button>

                <p className="text-center text-xs text-gray-400 font-bold">
                    {t.no_account} <span onClick={() => setView('REGISTER')} className="text-blue-600 cursor-pointer">Iyandikishe hano</span>
                </p>
            </form>
          )}

          {view === 'REGISTER' && (
            <form onSubmit={handleRegister} className="space-y-4 animate-in slide-in-from-right-4">
                <div className="text-center mb-4">
                    <h2 className="text-2xl font-black text-gray-900">{t.register}</h2>
                    <p className="text-xs text-gray-400 font-medium italic">Join the Rwandan Digital Revolution</p>
                </div>

                {error && <div className="bg-red-50 text-red-500 p-3 rounded-xl text-[10px] font-black border border-red-100 text-center uppercase tracking-wide">{error}</div>}

                <div className="space-y-3">
                    <div className="relative">
                        <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                        <input 
                            type="text" 
                            placeholder={t.full_name}
                            className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-600 focus:outline-none"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>
                    <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                        <input 
                            type="email" 
                            placeholder={t.email_address}
                            className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-600 focus:outline-none"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className="relative">
                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                        <input 
                            type="tel" 
                            placeholder={t.phone_number}
                            className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-600 focus:outline-none"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            required
                        />
                    </div>
                    
                    <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                        <input 
                            type={showPassword ? "text" : "password"} 
                            placeholder={language === 'rw' ? "Ijambo ry'ibanga rikomeye" : "Create a strong password"}
                            className="w-full pl-12 pr-12 py-3.5 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-600 focus:outline-none"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                        <button 
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 hover:text-blue-600"
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                    
                    <div className="pt-2">
                        <div className="flex items-center justify-between mb-2 px-1">
                            <div className="flex items-center space-x-2">
                                <Gift size={14} className="text-blue-600" />
                                <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Referral Bonus</span>
                            </div>
                            <span className="text-[9px] font-black text-green-600 bg-green-50 px-2 py-0.5 rounded-full">+{WELCOME_BONUS} GCN FOR YOU</span>
                        </div>
                        <div className="relative">
                            <ArrowRight className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-300" size={18} />
                            <input 
                                type="text" 
                                placeholder={t.referral_code}
                                className="w-full pl-12 pr-4 py-3.5 bg-blue-50/50 border border-blue-100 rounded-2xl text-sm font-bold text-blue-900 placeholder:text-blue-300 focus:ring-2 focus:ring-blue-600 focus:outline-none"
                                value={referral}
                                onChange={(e) => setReferral(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="flex items-center space-x-3 px-1 py-2">
                      <div 
                        onClick={() => setAcceptedTerms(!acceptedTerms)}
                        className={`w-5 h-5 rounded-md border-2 transition-all flex items-center justify-center cursor-pointer ${acceptedTerms ? 'bg-blue-600 border-blue-600' : 'bg-white border-gray-200'}`}
                      >
                        {acceptedTerms && <CheckCircle2 size={12} className="text-white" />}
                      </div>
                      <p className="text-[10px] font-bold text-gray-400">
                        {t.terms_agree} <span onClick={(e) => { e.stopPropagation(); setShowTermsModal(true); }} className="text-blue-600 underline cursor-pointer">{t.terms_link}</span>
                      </p>
                    </div>
                </div>

                <button 
                    type="submit"
                    disabled={loading || !acceptedTerms}
                    className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black text-sm shadow-xl shadow-blue-100 active:scale-95 transition-all flex items-center justify-center mt-2 disabled:opacity-50"
                >
                    {loading ? <Loader2 className="animate-spin" size={20} /> : t.create_account.toUpperCase()}
                </button>

                <p className="text-center text-xs text-gray-400 font-bold">
                    {t.already_have_account} <span onClick={() => setView('LOGIN')} className="text-blue-600 cursor-pointer">Injira hano</span>
                </p>
            </form>
          )}

          {view === 'SUCCESS_TRANSITION' && (
              <div className="text-center space-y-8 animate-in zoom-in-95 py-10">
                  <div className="relative flex justify-center">
                    <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center animate-bounce">
                        <CheckCircle2 size={64} className="text-green-500" />
                    </div>
                    <Sparkles className="absolute top-0 right-1/4 text-yellow-400 animate-pulse" size={24} />
                  </div>
                  
                  <div className="space-y-2">
                      <h2 className="text-2xl font-black text-gray-900 leading-tight">Registration Successful!</h2>
                      <p className="text-sm text-gray-500 font-medium px-4">
                        We're creating your digital wallet and sending an AI-personalized welcome email to your inbox.
                      </p>
                  </div>

                  <div className="flex flex-col items-center space-y-3">
                      <div className="flex items-center space-x-2 text-blue-600">
                          <Loader2 className="animate-spin" size={16} />
                          <span className="text-[10px] font-black uppercase tracking-widest">Generating Welcome Pack...</span>
                      </div>
                      <div className="w-full h-1 bg-gray-100 rounded-full max-w-[200px] overflow-hidden">
                          <div className="h-full bg-blue-600 rounded-full animate-[progress_3s_ease-in-out]"></div>
                      </div>
                  </div>

                  <style dangerouslySetInnerHTML={{ __html: `
                    @keyframes progress {
                        from { width: 0%; }
                        to { width: 100%; }
                    }
                  `}} />
              </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
