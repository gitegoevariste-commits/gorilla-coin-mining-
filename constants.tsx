
import { TranslationSet } from './types';

export const GCN_TO_RWF = 25;
export const MINING_REWARD = 24;
export const MINING_DURATION_MS = 24 * 60 * 60 * 1000;

// Referral System Rewards
export const WELCOME_BONUS = 0;      // For the new user (Reset to 0)
export const REFERRAL_COMMISSION = 5; // For the inviter

export interface ExtendedTranslationSet extends TranslationSet {
  full_name: string;
  phone_number: string;
  email_address: string;
  referral_code: string;
  password: string;
  create_account: string;
  already_have_account: string;
  no_account: string;
  back: string;
  terms_agree: string;
  terms_link: string;
}

export const TERMS_CONTENT = {
  rw: {
    title: "Amasezerano n'Ibisabwa (Terms & Conditions)",
    sections: [
      {
        title: "1. Imiterere ya Gorilla Coin",
        content: "Gorilla Coin (GCN) ni urubuga rwo gushimira abakoresha ikoranabuhanga mu Rwanda. Ntabwo ari banki cyangwa ikigo cy'imari. GCN ni amanota (rewards) ashobora gucuruzwa hagati y'abakoresha."
      },
      {
        title: "2. Umutekano wa Konti",
        content: "Umukoresha ni we ufite inshingano zo kubika neza ijambo rye ry'ibanga. Ntugomba guha undi muntu kode yo kwemeza igikorwa (2FA code) woherejwe muri Email."
      },
      {
        title: "3. Amateka y'Isoko (P2P)",
        content: "Iyo utangiye igikorwa cyo kugura cyangwa kugurisha, ufite iminota 20 gusa yo gushyiraho gihamya. Iyo urengeje igihe cyangwa ukagaragaza uburiganya, konti yawe ihagarikwa mu gihe runaka (Cooldown)."
      },
      {
        title: "4. Imisoro no Gucukura",
        content: "Ubwumane n'ubwitange mu kubaka igihugu: Buri gikorwa cyo gucukura (Mining) gikurwaho umusoro wa 15% ujya mu kigega rusange cya Founder Fund cyunganira imikorere y'urubuga."
      },
      {
        title: "5. Referral System",
        content: "Ntabwo byemewe kwiyandikisha inshuro nyinshi ukoresheje kode yawe (Self-referral). Ubashije kubikora konti ze zose zishobora gufungwa burundu."
      }
    ]
  },
  en: {
    title: "Terms & Conditions",
    sections: [
      {
        title: "1. Nature of Platform",
        content: "Gorilla Coin (GCN) is a digital rewards platform for Rwandan citizens. It is not a bank or financial institution. GCN represents internal reward points tradable between users."
      },
      {
        title: "2. Account Security",
        content: "Users are solely responsible for maintaining the confidentiality of their passwords. Never share your 2FA identity verification codes with anyone."
      },
      {
        title: "3. P2P Trading Rules",
        content: "Trades must be completed within 20 minutes. Failure to provide proof of payment or fraudulent behavior will result in an automatic cooling-off period (suspension)."
      },
      {
        title: "4. Taxation & Mining",
        content: "To support the ecosystem, a 15% National Mining Tax is automatically deducted from all mining rewards and sent to the Founder Fund for platform maintenance."
      },
      {
        title: "5. Referral Integrity",
        content: "Abuse of the referral system, including self-referral or automated account creation, is strictly prohibited and may result in permanent account termination."
      }
    ]
  }
};

export const TRANSLATIONS: Record<'rw' | 'en', any> = {
  rw: {
    welcome: "Gorilla Coin ni urubuga rwa Rwanda",
    description: "Ruguha amahirwe yo gucukura, gucuruza no kubikuza muri GCN mu buryo bworoshye kandi bwizewe.",
    login: "Injira",
    register: "Iyandikishe",
    dashboard: "Ibiro",
    wallet: "Uruhashya",
    mining: "Gucukura",
    p2p: "Isoko",
    withdraw: "Kubikuza",
    profile: "Imikorere",
    support: "Ubufasha",
    start_mining: "Tangira Gucukura",
    mining_active: "Gucukura Birakomeje",
    balance: "Imari",
    history: "Amateka",
    motto: "UBUMWE · UBUTWARI · AMAHORO",
    full_name: "Izina Ryose",
    phone_number: "Nimero ya Terefoni",
    email_address: "Imeri",
    referral_code: "Kode y'ubumwebumwe (Referral)",
    password: "Ijambo ry'ibanga",
    create_account: "Fungura Konti",
    already_have_account: "Usanganywe konti? Injira",
    no_account: "Ntabwo ufite konti? Iyandikishe",
    back: "Subira inyuma",
    terms_agree: "Nemeye",
    terms_link: "Amasezerano n'Ibisabwa"
  },
  en: {
    welcome: "Gorilla Coin is Rwanda’s Digital Platform",
    description: "Providing opportunities to mine, trade, and withdraw GCN safely in Rwandan Francs.",
    login: "Login",
    register: "Register",
    dashboard: "Dashboard",
    wallet: "Wallet",
    mining: "Mining",
    p2p: "P2P Market",
    withdraw: "Withdraw",
    profile: "Profile",
    support: "Support",
    start_mining: "Start Mining",
    mining_active: "Mining in Progress",
    balance: "Balance",
    history: "History",
    motto: "UNITY · PATRIOTISM · PEACE",
    full_name: "Full Name",
    phone_number: "Phone Number",
    email_address: "Email Address",
    referral_code: "Referral Code",
    password: "Password",
    create_account: "Create Account",
    already_have_account: "Already have an account? Login",
    no_account: "Don't have an account? Register",
    back: "Go Back",
    terms_agree: "I agree to the",
    terms_link: "Terms & Conditions"
  }
};
