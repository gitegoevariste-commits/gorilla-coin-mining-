
import { GoogleGenAI } from "@google/genai";

export class GeminiService {
  private getClient() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async generateSupportResponse(userMessage: string) {
    try {
      const ai = this.getClient();
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `You are a support assistant for Gorilla Coin (GCN), a Rwandan crypto/mining app. 
        Answer the following user question politely in Kinyarwanda or English based on the input:
        "${userMessage}"`,
        config: {
            temperature: 0.7,
            topP: 0.9,
        }
      });
      return response.text;
    } catch (error) {
      console.error("Gemini support error:", error);
      return "Muraho, twabonye ubutumwa bwanyu. Turagusubiza vuba!";
    }
  }

  async generateWelcomeEmail(userName: string, email: string, language: 'rw' | 'en') {
    try {
      const ai = this.getClient();
      const prompt = language === 'rw' 
        ? `Andika ubutumwa burebure kandi bwiza bwo guha ikaze umukoresha mushya witwa ${userName} (email: ${email}) wifatanije na Gorilla Coin. 
           Koresha imvugo ya kinyarwanda yiyubashye, ugaragaze ishema ryo kuba umunyarwanda mu bukungu bushingiye ku ikoranabuhanga. 
           Garuka ku ndangagaciro zacu: Ubumwe, Ubutwari, n'Amahoro. 
           Ubu butumwa bugomba kuba bumeze nka email yemewe (Official Email) iturutse kuri Gorilla Labs.`
        : `Write a detailed and professional welcome email for a new user named ${userName} (email: ${email}) joining the Gorilla Coin (GCN) platform. 
           The tone should be inspiring and forward-looking, emphasizing Rwanda's digital revolution. 
           Include our motto: Unity, Patriotism, Peace. 
           Thank them for joining the most secure rewards ecosystem in the region. 
           The message should look like a formal "Official Welcome" email from Gorilla Labs HQ.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          temperature: 0.8,
        }
      });
      return response.text;
    } catch (error) {
      console.error("Gemini email error:", error);
      return language === 'rw' 
        ? `Murakaza neza muri Gorilla Coin, ${userName}! Twishimiye ko mwiyandikishije muri ubu bukungu bwa digital.`
        : `Welcome to Gorilla Coin, ${userName}! We are thrilled to have you as part of our digital economy.`;
    }
  }

  async generateMiningFinishedEmail(userName: string, language: 'rw' | 'en') {
    try {
      const ai = this.getClient();
      const prompt = language === 'rw'
        ? `Andika ubutumwa bugufi kandi bushishikariza ${userName} kugaruka muri Gorilla Coin kuko igihe cyo gucukura (Mining) kirangiye.
           Bamenyeshe ko bakeneye gukanda rimwe gusa (one tap) kugira ngo bakureho ibihembo byabo (Claim) maze batangire gucukura bwa kabiri.
           Koresha imvugo ishingiye ku ishema rya cyera ry'u Rwanda (Patriotism) kandi usekeje gato (Engaging).`
        : `Write a short and engaging email reminder for ${userName}. Their mining session is complete. 
           Tell them to return to the Gorilla Coin app and claim their rewards with just one tap. 
           Mention that the rewards are ready to be added to their digital wallet. 
           Keep it professional, encouraging, and patriotic. Focus on the ease of "One Tap" mining.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { temperature: 0.7 }
      });
      return response.text;
    } catch (error) {
      return language === 'rw' 
        ? `Muraho ${userName}, igihe cyo gucukura kirangiye. Garuka ubashe gufata ibihembo byawe uyu munsi!`
        : `Hello ${userName}, your mining cycle is complete. Come back and claim your rewards today!`;
    }
  }

  async generateTransactionEmail(userName: string, type: 'BUY' | 'SELL', amount: number, rwfValue: number, txId: string, language: 'rw' | 'en') {
    try {
      const ai = this.getClient();
      const prompt = language === 'rw'
        ? `Andika ubutumwa bw'ikoranabuhanga (Official Confirmation) bugenewe ${userName} kuko yasoje neza igikorwa cyo ${type === 'BUY' ? 'kugura' : 'kugurisha'} GCN ${amount}.
           Agaciro k'iki gikorwa ni ${rwfValue.toLocaleString()} RWF.
           Tx ID: ${txId}.
           Koresha imvugo y'ubunyamwuga mu Kinyarwanda, unashimire uruhare wbabo mu bukungu bwa digital mu Rwanda.
           Indangagaciro: Ubumwe, Ubutwari, Amahoro.`
        : `Write an official transaction confirmation email for ${userName} for a successful ${type === 'BUY' ? 'purchase' : 'sale'} of ${amount} GCN.
           Total Value: ${rwfValue.toLocaleString()} RWF.
           Transaction ID: ${txId}.
           Use a professional tone, thanking them for contributing to Rwanda's digital economy.
           Motto: Unity, Patriotism, Peace.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { temperature: 0.6 }
      });
      return response.text;
    } catch (error) {
      return language === 'rw' 
        ? `Igikorwa cyanyu cyo ${type === 'BUY' ? 'kugura' : 'kugurisha'} GCN ${amount} cyagenze neza.`
        : `Your ${type === 'BUY' ? 'purchase' : 'sale'} of ${amount} GCN was successful.`;
    }
  }

  async generateIdentityVerificationEmail(userName: string, code: string, language: 'rw' | 'en') {
    try {
      const ai = this.getClient();
      const prompt = language === 'rw'
        ? `Andika ubutumwa bwa "Security Alert" bugenewe ${userName}. Bagomba gukoresha iyi kode: ${code} kugira ngo bemeze ko ari bo barimo gukora igikorwa (transaction).
           Ubutumwa bugomba kuba bugaragaza ko ari ibintu by'umutekano ukomeye kandi biburira umukoresha kutaha iyi kode undi muntu uwo ari we wese.`
        : `Write a high-priority "Security Verification" email for ${userName}. They need to use this code: ${code} to authorize their transaction.
           The tone should be urgent and professional, warning the user never to share this code with anyone.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { temperature: 0.4 }
      });
      return response.text;
    } catch (error) {
      return language === 'rw' 
        ? `Kode yawe yo kwemeza igikorwa ni: ${code}. Ntuyihe undi muntu.`
        : `Your transaction verification code is: ${code}. Do not share it with anyone.`;
    }
  }

  async analyzeMarketTrends(transactions: any[]) {
      try {
          const ai = this.getClient();
          const response = await ai.models.generateContent({
              model: 'gemini-3-flash-preview',
              contents: `Analyze these recent transaction logs for Gorilla Coin and provide a short summary of user activity: ${JSON.stringify(transactions)}`,
          });
          return response.text;
      } catch (error) {
          return "Market is stable.";
      }
  }
}

export const gemini = new GeminiService();
