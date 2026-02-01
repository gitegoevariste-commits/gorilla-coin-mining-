
import { User, Role, Transaction, TransactionType, TransactionStatus, P2POffer, P2PMessage, SupportTicket, SupportTicketStatus, SystemSettings, FounderFund, Notification, P2PBuyOrder } from '../types';
import { WELCOME_BONUS, REFERRAL_COMMISSION } from '../constants';
import { gemini } from './geminiService';

const DEFAULT_RWANDA_FLAG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'%3E%3Crect width='512' height='256' fill='%2300A1DE'/%3E%3Crect y='256' width='512' height='128' fill='%23FAD201'/%3E%3Crect y='384' width='512' height='128' fill='%2320603D'/%3E%3Ccircle cx='420' cy='100' r='35' fill='%23FAD201'/%3E%3C/svg%3E";
const TRADE_TIMEOUT_MINS = 20;
const MINING_DURATION = 24 * 60 * 60 * 1000;

class MockDB {
  private users: User[] = [
    {
      id: '1',
      name: 'Evariste Gitego',
      phone: '250785790765',
      email: 'gitegoevariste@gmail.com',
      referral_code: 'GITEGO55',
      role: Role.FOUNDER,
      language: 'rw',
      balance_gcn: 0,
      balance_rwf: 0,
      mining_level: 5,
      referral_count: 55,
      tax_enabled: true,
      unread_notifications: 0,
      profile_image: DEFAULT_RWANDA_FLAG,
      is_online: true
    }
  ];

  private transactions: Transaction[] = [];
  private p2pOffers: P2POffer[] = [];
  private buyOrders: P2PBuyOrder[] = [];
  private supportTickets: SupportTicket[] = [];
  private notifications: Notification[] = [];
  private activeUserId: string | null = null;
  private pendingTradeCodes: Record<string, string> = {}; // offerId -> 6digitCode
  
  private settings: SystemSettings = {
    gcn_to_rwf_rate: 25,
    daily_mining_limit: 24,
    withdrawal_minimum: 240,
    founder_commission: 25,
    user_tax_percent: 15,
    p2p_fee_percent: 2.5,
    global_tax_enabled: true
  };

  private founderFund: FounderFund = {
    total_collected_gcn: 0,
    total_collected_rwf: 0
  };

  constructor() {
    this.loadFromStorage();
    this.simulateOnlineStatus();
    this.startBackgroundChecks();
  }

  private startBackgroundChecks() {
    setInterval(() => {
      this.checkTradeExpirations();
      this.checkMiningExpirations();
      this.saveToStorage();
    }, 10000); // Check every 10 seconds
  }

  private async checkMiningExpirations() {
    const now = Date.now();
    for (const user of this.users) {
      if (user.last_mining_start) {
        const endTime = new Date(user.last_mining_start).getTime() + MINING_DURATION;
        // If 24h passed AND we haven't notified for this specific cycle yet
        if (now >= endTime && user.last_mining_notified !== user.last_mining_start) {
          user.last_mining_notified = user.last_mining_start; // Mark as notified
          
          const emailBody = await gemini.generateMiningFinishedEmail(user.name, user.language);
          
          this.notifications.push({
            id: 'notif-mine-' + Math.random().toString(36).substr(2, 5),
            user_id: user.id,
            title: user.language === 'rw' ? 'Ibihembo byawe biriteguye!' : 'Your Rewards are Ready!',
            message: user.language === 'rw' ? 'Gucukura (Mining) byarangiye. Garuka ufate ibihembo byawe!' : 'Your mining cycle is complete. Return to claim your GCN!',
            content: emailBody,
            type: 'SYSTEM',
            read: false,
            timestamp: new Date().toISOString()
          });
          
          user.unread_notifications = (user.unread_notifications || 0) + 1;
          this.saveToStorage();
        }
      }
    }
  }

  private checkTradeExpirations() {
    const now = new Date();
    this.p2pOffers.forEach(offer => {
      if (
        offer.expires_at && 
        new Date(offer.expires_at) < now && 
        offer.status !== 'COMPLETED' && 
        offer.status !== 'CANCELLED' &&
        offer.buyer_id
      ) {
        this.voidTrade(offer.id, "Trade timed out after 20 minutes.");
      }
    });
  }

  private voidTrade(offerId: string, reason: string) {
    const offer = this.p2pOffers.find(o => o.id === offerId);
    if (!offer) return;

    // Return GCN to seller
    if (offer.seller_id === 'SYSTEM_REVENUE') {
      this.founderFund.total_collected_gcn += offer.amount_gcn;
    } else {
      const seller = this.users.find(u => u.id === offer.seller_id);
      if (seller) {
        seller.balance_gcn += offer.amount_gcn;
        seller.balance_rwf = seller.balance_gcn * this.settings.gcn_to_rwf_rate;
      }
    }

    // Apply 20-minute cooldown
    const cooldownEnd = new Date(Date.now() + TRADE_TIMEOUT_MINS * 60 * 1000).toISOString();
    
    if (offer.buyer_id) {
      const buyer = this.users.find(u => u.id === offer.buyer_id);
      if (buyer) buyer.cooldown_until = cooldownEnd;
      
      this.notifications.push({
        id: 'notif-' + Math.random().toString(36).substr(2, 5),
        user_id: offer.buyer_id,
        title: 'Trade Suspended',
        message: `Your trade expired. You are suspended from trading for ${TRADE_TIMEOUT_MINS} minutes.`,
        type: 'SYSTEM',
        read: false,
        timestamp: new Date().toISOString()
      });
    }

    if (offer.seller_id !== 'SYSTEM_REVENUE') {
      const seller = this.users.find(u => u.id === offer.seller_id);
      if (seller) seller.cooldown_until = cooldownEnd;
    }

    offer.status = 'CANCELLED';
    this.saveToStorage();
  }

  private simulateOnlineStatus() {
    setInterval(() => {
      this.users.forEach(u => {
        if (u.id !== '1') u.is_online = Math.random() > 0.4;
      });
      this.saveToStorage();
    }, 30000);
  }

  private saveToStorage() {
    localStorage.setItem('gcn_users', JSON.stringify(this.users));
    localStorage.setItem('gcn_transactions', JSON.stringify(this.transactions));
    localStorage.setItem('gcn_p2p_offers', JSON.stringify(this.p2pOffers));
    localStorage.setItem('gcn_buy_orders', JSON.stringify(this.buyOrders));
    localStorage.setItem('gcn_support_tickets', JSON.stringify(this.supportTickets));
    localStorage.setItem('gcn_notifications', JSON.stringify(this.notifications));
    localStorage.setItem('gcn_settings', JSON.stringify(this.settings));
    localStorage.setItem('gcn_founder_fund', JSON.stringify(this.founderFund));
    if (this.activeUserId) localStorage.setItem('gcn_active_user_id', this.activeUserId);
  }

  private loadFromStorage() {
    const u = localStorage.getItem('gcn_users');
    const t = localStorage.getItem('gcn_transactions');
    const p = localStorage.getItem('gcn_p2p_offers');
    const b = localStorage.getItem('gcn_buy_orders');
    const s = localStorage.getItem('gcn_support_tickets');
    const n = localStorage.getItem('gcn_notifications');
    const set = localStorage.getItem('gcn_settings');
    const fund = localStorage.getItem('gcn_founder_fund');
    const active = localStorage.getItem('gcn_active_user_id');

    if (u) this.users = JSON.parse(u);
    if (t) this.transactions = JSON.parse(t);
    if (p) this.p2pOffers = JSON.parse(p);
    if (b) this.buyOrders = JSON.parse(b);
    if (s) this.supportTickets = JSON.parse(s);
    if (n) this.notifications = JSON.parse(n);
    if (set) this.settings = JSON.parse(set);
    if (fund) this.founderFund = JSON.parse(fund);
    if (active) this.activeUserId = active;
  }

  get currentUser(): User {
    const user = this.users.find(u => u.id === this.activeUserId);
    if (user) user.is_online = true;
    return user || this.users[0];
  }

  private isSuspended(user?: User): boolean {
    if (!user?.cooldown_until) return false;
    return new Date(user.cooldown_until) > new Date();
  }

  async signup(data: { name: string, email: string, phone: string, password?: string, referral: string }) {
    await new Promise(r => setTimeout(r, 1000));
    if (this.users.find(u => u.email === data.email || u.phone === data.phone)) {
        throw new Error("Konti isanzwe ihari!");
    }
    
    let startingBalance = 0;
    const newUserId = Math.random().toString(36).substr(2, 9);

    if (data.referral) {
        const inviter = this.users.find(u => 
          u.referral_code.toUpperCase() === data.referral.toUpperCase() ||
          u.phone === data.referral || 
          u.email.toLowerCase() === data.referral.toLowerCase() || 
          u.id === data.referral
        );

        if (inviter) {
            startingBalance = WELCOME_BONUS;
            inviter.balance_gcn += REFERRAL_COMMISSION;
            inviter.balance_rwf = inviter.balance_gcn * this.settings.gcn_to_rwf_rate;
            inviter.referral_count = (inviter.referral_count || 0) + 1;

            this.transactions.push({
                id: 'tx-ref-' + Math.random().toString(36).substr(2, 5),
                user_id: inviter.id,
                type: TransactionType.DEPOSIT,
                amount_gcn: REFERRAL_COMMISSION,
                amount_rwf: REFERRAL_COMMISSION * this.settings.gcn_to_rwf_rate,
                status: TransactionStatus.COMPLETED,
                timestamp: new Date().toISOString(),
                description: `Referral Commission (${data.name})`
            });
        }
    }

    const newUser: User = {
        id: newUserId,
        name: data.name,
        phone: data.phone,
        email: data.email,
        referral_code: data.phone,
        role: Role.USER,
        language: 'rw',
        balance_gcn: startingBalance,
        balance_rwf: startingBalance * this.settings.gcn_to_rwf_rate,
        mining_level: 1,
        referral_count: 0,
        tax_enabled: true,
        unread_notifications: 0,
        profile_image: DEFAULT_RWANDA_FLAG,
        is_online: true
    };

    // Trigger AI Welcome Email Simulation
    const emailBody = await gemini.generateWelcomeEmail(data.name, data.email, newUser.language);

    this.notifications.push({
        id: 'notif-' + Math.random().toString(36).substr(2, 5),
        user_id: newUserId,
        title: newUser.language === 'rw' ? 'Murakaza Neza muri Gorilla Coin!' : 'Welcome to Gorilla Coin!',
        message: newUser.language === 'rw' ? `Muraho ${data.name.split(' ')[0]}! Twishimiye ko mwifatanije natwe...` : `Hello ${data.name.split(' ')[0]}! We are thrilled to have you...`,
        content: emailBody,
        type: 'WELCOME',
        read: false,
        timestamp: new Date().toISOString()
    });
    newUser.unread_notifications = 1;

    this.users.push(newUser);
    this.activeUserId = newUser.id;
    this.saveToStorage();
    return newUser;
  }

  async login(emailOrPhone: string) {
    const user = this.users.find(u => u.email.toLowerCase() === emailOrPhone.toLowerCase() || u.phone === emailOrPhone);
    if (!user) throw new Error("Konti ntabwo ibonetse.");
    user.is_online = true;
    this.activeUserId = user.id;
    this.saveToStorage();
    return user;
  }

  getNotifications(userId: string): Notification[] {
    return this.notifications.filter(n => n.user_id === userId).sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  getSystemSettings(): SystemSettings { return this.settings; }
  async updateSystemSettings(newSettings: Partial<SystemSettings>) {
    this.settings = { ...this.settings, ...newSettings };
    this.users.forEach(u => u.balance_rwf = u.balance_gcn * this.settings.gcn_to_rwf_rate);
    this.saveToStorage();
    return true;
  }

  getFounderFund(): FounderFund { return this.founderFund; }
  
  async addTransaction(tx: Omit<Transaction, 'id' | 'timestamp'>) {
    const user = this.users.find(u => u.id === tx.user_id);
    if (!user) return null;
    
    let finalAmount = tx.amount_gcn;
    
    if (tx.type === TransactionType.MINING) {
        const gross = this.settings.daily_mining_limit * (user.referral_count >= 50 ? 2.0 : user.referral_count >= 20 ? 1.3 : 1.0);
        const tax = gross * (this.settings.user_tax_percent / 100);
        finalAmount = gross - tax;
        user.balance_gcn += finalAmount;
        this.founderFund.total_collected_gcn += tax;
        this.founderFund.total_collected_rwf += tax * this.settings.gcn_to_rwf_rate;
    }
    
    user.balance_rwf = user.balance_gcn * this.settings.gcn_to_rwf_rate;
    const newTx: Transaction = { ...tx, amount_gcn: finalAmount, id: 'tx-' + Math.random().toString(36).substr(2, 5), timestamp: new Date().toISOString() };
    this.transactions.push(newTx);
    this.saveToStorage();
    return newTx;
  }

  getTransactions(userId: string) { return this.transactions.filter(t => t.user_id === userId).sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()); }
  getP2POffers() { return this.p2pOffers; }
  getBuyOrders() { return this.buyOrders; }
  getMyP2PTrades(userId: string) { return this.p2pOffers.filter(o => o.seller_id === userId || o.buyer_id === userId); }
  getSupportTickets() { return this.supportTickets; }
  getAllUsers() { return this.users; }
  getAdminStats() { return { totalUsers: this.users.length, totalGcn: this.users.reduce((a,b)=>a+b.balance_gcn, 0), openTickets: this.supportTickets.filter(t=>t.status===SupportTicketStatus.OPEN).length, totalTransactions: this.transactions.length, platformRevenueGcn: this.founderFund.total_collected_gcn }; }

  async createBuyOrder(userId: string, amount: number, price: number, method: 'MTN' | 'AIRTEL' | 'BANK') {
    const buyer = this.users.find(u => u.id === userId);
    if (!buyer || this.isSuspended(buyer)) return false;
    
    const newOrder: P2PBuyOrder = {
        id: 'buy-' + Math.random().toString(36).substr(2, 5),
        buyer_id: userId,
        buyer_name: buyer.name,
        amount_gcn: amount,
        price_per_gcn: price,
        payment_method: method,
        status: 'OPEN',
        timestamp: new Date().toISOString()
    };
    this.buyOrders.push(newOrder);
    this.saveToStorage();
    return true;
  }

  async fulfillBuyOrderWithTreasury(orderId: string) {
    const order = this.buyOrders.find(o => o.id === orderId);
    if (!order || this.founderFund.total_collected_gcn < order.amount_gcn) return false;
    
    const buyer = this.users.find(u => u.id === order.buyer_id);
    if (!buyer) return false;

    this.founderFund.total_collected_gcn -= order.amount_gcn;
    this.founderFund.total_collected_rwf = this.founderFund.total_collected_gcn * this.settings.gcn_to_rwf_rate;
    
    buyer.balance_gcn += order.amount_gcn;
    buyer.balance_rwf = buyer.balance_gcn * this.settings.gcn_to_rwf_rate;

    order.status = 'COMPLETED';
    const txId = 'tx-treasury-' + Math.random().toString(36).substr(2, 5);
    
    this.transactions.push({
        id: txId,
        user_id: buyer.id,
        type: TransactionType.TREASURY_LIQUIDATION,
        amount_gcn: order.amount_gcn,
        amount_rwf: order.amount_gcn * order.price_per_gcn,
        status: TransactionStatus.COMPLETED,
        timestamp: new Date().toISOString(),
        description: `Direct GCN Purchase from Gorilla Treasury`
    });

    // Send AI Confirmation Email Simulation
    const emailBody = await gemini.generateTransactionEmail(buyer.name, 'BUY', order.amount_gcn, order.amount_gcn * order.price_per_gcn, txId, buyer.language);
    this.notifications.push({
        id: 'notif-tx-' + Math.random().toString(36).substr(2, 5),
        user_id: buyer.id,
        title: buyer.language === 'rw' ? 'Kugura GCN Byagenze Neza' : 'Purchase Successful',
        message: buyer.language === 'rw' ? `Waguze GCN ${order.amount_gcn} muri Treasury.` : `You bought ${order.amount_gcn} GCN from Treasury.`,
        content: emailBody,
        type: 'P2P',
        read: false,
        timestamp: new Date().toISOString()
    });
    buyer.unread_notifications = (buyer.unread_notifications || 0) + 1;

    this.saveToStorage();
    return true;
  }

  async createRevenueP2POffer(amount: number, minAmount: number, price: number, method: 'MTN' | 'AIRTEL' | 'BANK') {
    if (this.founderFund.total_collected_gcn < amount) return false;

    this.founderFund.total_collected_gcn -= amount;
    this.founderFund.total_collected_rwf = this.founderFund.total_collected_gcn * this.settings.gcn_to_rwf_rate;

    const newOffer: P2POffer = {
      id: 'p2p-rev-' + Math.random().toString(36).substr(2, 5),
      seller_id: 'SYSTEM_REVENUE',
      seller_name: 'Gorilla Treasury',
      seller_phone: 'TREASURY',
      amount_gcn: amount,
      min_amount_gcn: minAmount,
      price_per_gcn: price,
      payment_method: method,
      status: 'OPEN',
      messages: []
    };
    this.p2pOffers.push(newOffer);
    this.saveToStorage();
    return true;
  }

  async createOffer(userId: string, amount: number, minAmount: number, price: number, method: 'MTN' | 'AIRTEL' | 'BANK', paymentPhone: string, paymentName: string) {
    const user = this.users.find(u => u.id === userId);
    if (!user || user.balance_gcn < amount || this.isSuspended(user)) return false;

    user.balance_gcn -= amount;
    user.balance_rwf = user.balance_gcn * this.settings.gcn_to_rwf_rate;
    const newOffer: P2POffer = { 
      id: 'p2p-' + Math.random().toString(36).substr(2, 5), 
      seller_id: userId, 
      seller_name: paymentName, 
      seller_phone: paymentPhone, 
      amount_gcn: amount, 
      min_amount_gcn: minAmount, 
      price_per_gcn: price, 
      payment_method: method, 
      status: 'OPEN', 
      messages: [] 
    };
    this.p2pOffers.push(newOffer);
    this.saveToStorage();
    return true;
  }

  async initiateP2PBuy(buyerId: string, offerId: string, requestedAmount: number, buyerMethod: 'MTN' | 'AIRTEL' | 'BANK') {
    const buyer = this.users.find(u => u.id === buyerId);
    if (!buyer || this.isSuspended(buyer)) return false;

    const offer = this.p2pOffers.find(o => o.id === offerId);
    if (!offer || offer.status !== 'OPEN') return false;
    
    // Identity Verification Flow
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    this.pendingTradeCodes[offerId] = code;
    
    const emailBody = await gemini.generateIdentityVerificationEmail(buyer.name, code, buyer.language);
    this.notifications.push({
        id: 'notif-sec-' + Math.random().toString(36).substr(2, 5),
        user_id: buyerId,
        title: buyer.language === 'rw' ? 'Kode yo Kwemeza Igikorwa' : 'Transaction Identity Code',
        message: buyer.language === 'rw' ? 'Koresha iyi kode kugira ngo ukomeze igikorwa cyawe...' : 'Use this code to authorize your trade...',
        content: emailBody,
        type: 'SYSTEM',
        read: false,
        timestamp: new Date().toISOString()
    });
    buyer.unread_notifications = (buyer.unread_notifications || 0) + 1;

    offer.status = 'REQUESTED';
    offer.buyer_id = buyerId;
    offer.buyer_name = buyer.name;
    offer.buyer_payment_method = buyerMethod;
    offer.requested_amount_gcn = requestedAmount;
    offer.expires_at = new Date(Date.now() + TRADE_TIMEOUT_MINS * 60 * 1000).toISOString();
    offer.security_token = Math.floor(1000 + Math.random() * 9000).toString();
    
    this.saveToStorage();
    return { success: true, offerId };
  }

  async verifyTradeCode(offerId: string, enteredCode: string) {
    if (this.pendingTradeCodes[offerId] === enteredCode) {
        delete this.pendingTradeCodes[offerId];
        return true;
    }
    return false;
  }

  async approveP2PRequest(offerId: string) {
    const offer = this.p2pOffers.find(o => o.id === offerId);
    if (offer) { 
      offer.status = 'ESCROW'; 
      offer.expires_at = new Date(Date.now() + TRADE_TIMEOUT_MINS * 60 * 1000).toISOString();
      this.saveToStorage(); 
      return true; 
    }
    return false;
  }

  async releaseEscrow(offerId: string) {
    const offer = this.p2pOffers.find(o => o.id === offerId);
    if (!offer || !offer.buyer_id || !offer.requested_amount_gcn) return false;
    const buyer = this.users.find(u => u.id === offer.buyer_id);
    const seller = this.users.find(u => u.id === offer.seller_id);
    if (!buyer) return false;

    const tradeAmount = offer.requested_amount_gcn;
    const fee = tradeAmount * (this.settings.p2p_fee_percent / 100);
    const netAmount = tradeAmount - fee;
    
    buyer.balance_gcn += netAmount;
    buyer.balance_rwf = buyer.balance_gcn * this.settings.gcn_to_rwf_rate;
    this.founderFund.total_collected_gcn += fee;
    
    const leftover = offer.amount_gcn - tradeAmount;
    if (leftover > 0) {
        if (offer.seller_id === 'SYSTEM_REVENUE') this.founderFund.total_collected_gcn += leftover;
        else {
            if (seller) { 
                seller.balance_gcn += leftover; 
                seller.balance_rwf = seller.balance_gcn * this.settings.gcn_to_rwf_rate; 
            }
        }
    }
    
    offer.status = 'COMPLETED';
    offer.expires_at = undefined;
    const txId = 'tx-p2p-' + Math.random().toString(36).substr(2, 5);
    
    this.transactions.push({ 
        id: txId, 
        user_id: buyer.id, 
        type: TransactionType.P2P_BUY, 
        amount_gcn: netAmount, 
        amount_rwf: netAmount * this.settings.gcn_to_rwf_rate, 
        status: TransactionStatus.COMPLETED, 
        timestamp: new Date().toISOString(), 
        description: `P2P Buy from ${offer.seller_name}` 
    });

    const buyerEmailBody = await gemini.generateTransactionEmail(buyer.name, 'BUY', tradeAmount, tradeAmount * offer.price_per_gcn, txId, buyer.language);
    this.notifications.push({
        id: 'notif-buy-' + Math.random().toString(36).substr(2, 5),
        user_id: buyer.id,
        title: buyer.language === 'rw' ? 'Kugura GCN Byakunze' : 'Purchase Successful',
        message: buyer.language === 'rw' ? `Wahawe GCN ${netAmount.toFixed(2)}.` : `Received ${netAmount.toFixed(2)} GCN.`,
        content: buyerEmailBody,
        type: 'P2P',
        read: false,
        timestamp: new Date().toISOString()
    });
    buyer.unread_notifications = (buyer.unread_notifications || 0) + 1;

    if (seller) {
        const sellerEmailBody = await gemini.generateTransactionEmail(seller.name, 'SELL', tradeAmount, tradeAmount * offer.price_per_gcn, txId, seller.language);
        this.notifications.push({
            id: 'notif-sell-' + Math.random().toString(36).substr(2, 5),
            user_id: seller.id,
            title: seller.language === 'rw' ? 'Kugurisha GCN Byakunze' : 'Sale Successful',
            message: seller.language === 'rw' ? `Wagurishije GCN ${tradeAmount.toFixed(2)}.` : `Sold ${tradeAmount.toFixed(2)} GCN.`,
            content: sellerEmailBody,
            type: 'P2P',
            read: false,
            timestamp: new Date().toISOString()
        });
        seller.unread_notifications = (seller.unread_notifications || 0) + 1;
    }

    this.saveToStorage();
    return true;
  }

  async withdrawFounderFund(founderId: string) {
    const founder = this.users.find(u => u.id === founderId);
    if (!founder || founder.role !== Role.FOUNDER || this.founderFund.total_collected_gcn <= 0) return false;
    const amountGcn = this.founderFund.total_collected_gcn;
    founder.balance_gcn += amountGcn;
    this.founderFund.total_collected_gcn = 0;
    this.founderFund.total_collected_rwf = 0;
    this.saveToStorage();
    return true;
  }

  async founderInterventionRelease(offerId: string) { return this.releaseEscrow(offerId); }
  async founderInterventionCancel(offerId: string) { 
    this.voidTrade(offerId, "Admin Canceled");
    return true; 
  }

  async sendP2PMessage(offerId: string, senderId: string, text: string) {
    const offer = this.p2pOffers.find(o => o.id === offerId);
    if (!offer) return false;
    offer.messages.push({ id: Math.random().toString(), sender_id: senderId, sender_name: this.users.find(u=>u.id===senderId)?.name || 'System', text, timestamp: new Date().toISOString() });
    this.saveToStorage();
    return true;
  }

  async uploadProof(offerId: string, image: string, text: string) {
    const offer = this.p2pOffers.find(o => o.id === offerId);
    if (offer) { 
      offer.status = 'PAID'; 
      offer.proof_image = image; 
      offer.proof_text = text; 
      offer.expires_at = new Date(Date.now() + 10 * 60 * 1000).toISOString();
      this.saveToStorage(); 
      return true; 
    }
    return false;
  }

  async replyToTicket(id: string, reply: string) {
    const tk = this.supportTickets.find(t => t.id === id);
    if (tk) { tk.reply = reply; tk.status = SupportTicketStatus.CLOSED; this.saveToStorage(); return true; }
    return false;
  }

  async toggleUserTax(id: string) {
    const u = this.users.find(user => user.id === id);
    if (u) { u.tax_enabled = !u.tax_enabled; this.saveToStorage(); return true; }
    return false;
  }

  async startMining(userId: string) {
    const user = this.users.find(u => u.id === userId);
    if (user) { 
        user.last_mining_start = new Date().toISOString(); 
        user.last_mining_notified = undefined; // Reset notification state for new cycle
        this.saveToStorage(); 
        return true; 
    }
    return false;
  }

  async markNotificationRead(notifId: string) {
    const n = this.notifications.find(notif => notif.id === notifId);
    if (n) { n.read = true; this.saveToStorage(); return true; }
    return false;
  }

  async submitSupportTicket(userId: string, subject: string, message: string) {
    const tk = { id: Math.random().toString(36).substr(2, 5), user_id: userId, subject, message, status: SupportTicketStatus.OPEN, timestamp: new Date().toISOString() };
    this.supportTickets.push(tk);
    this.saveToStorage();
    return tk;
  }

  async updateUser(id: string, data: Partial<User>) {
    const u = this.users.find(user => user.id === id);
    if (u) { Object.assign(u, data); this.saveToStorage(); return true; }
    return false;
  }

  getMiningPower(user: User): number {
    if (user.referral_count >= 50) return 2.0;
    if (user.referral_count >= 20) return 1.3;
    return 1.0;
  }
}

export const db = new MockDB();
