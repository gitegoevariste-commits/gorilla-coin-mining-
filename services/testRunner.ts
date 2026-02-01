
import { db } from './mockDb';
import { REFERRAL_COMMISSION } from '../constants';

export interface TestResult {
  name: string;
  passed: boolean;
  message: string;
  details?: any;
}

class TestRunner {
  async runReferralCommissionTest(): Promise<TestResult> {
    try {
      const inviter = db.getAllUsers().find(u => u.referral_code === 'GITEGO55');
      if (!inviter) {
        return { name: 'Referral Commission Test', passed: false, message: 'Inviter (GITEGO55) not found in database.' };
      }

      const initialBalance = inviter.balance_gcn;
      const initialRefCount = inviter.referral_count || 0;
      
      const testUserEmail = `test_${Math.random().toString(36).substr(2, 5)}@gorilla.test`;
      const testUserName = "Test Subject Alpha";
      
      // Perform Registration
      const newUser = await db.signup({
        name: testUserName,
        email: testUserEmail,
        phone: `2507000${Math.floor(Math.random() * 1000000)}`,
        referral: inviter.referral_code
      });

      // Refresh inviter data from "DB"
      const updatedInviter = db.getAllUsers().find(u => u.id === inviter.id)!;
      
      const balanceDiff = updatedInviter.balance_gcn - initialBalance;
      const refCountDiff = (updatedInviter.referral_count || 0) - initialRefCount;
      
      const hasTransaction = db.getTransactions(inviter.id).some(tx => 
        tx.description.includes(testUserName) && tx.amount_gcn === REFERRAL_COMMISSION
      );

      const passed = balanceDiff === REFERRAL_COMMISSION && refCountDiff === 1 && hasTransaction;

      return {
        name: 'Referral Commission Test',
        passed,
        message: passed 
          ? `Successfully awarded ${REFERRAL_COMMISSION} GCN to ${inviter.name}.` 
          : `Failed: Expected +${REFERRAL_COMMISSION} GCN, got +${balanceDiff}. Ref count diff: ${refCountDiff}. Transaction found: ${hasTransaction}`,
        details: {
          inviter: updatedInviter.name,
          addedBalance: balanceDiff,
          addedRefCount: refCountDiff,
          transactionFound: hasTransaction
        }
      };
    } catch (error: any) {
      return { name: 'Referral Commission Test', passed: false, message: `Error during test: ${error.message}` };
    }
  }
}

export const testRunner = new TestRunner();
