import { Router, Request, Response } from 'express';
import { prisma } from '../db';
import axios from 'axios';

const router = Router();

import { buildSOAPReport, extractDiagnosticState, DiagnosticState, extractSubstanceName } from './chat';

// 1. Webhook Verification for Meta (GET /webhook)
router.get('/webhook', (req: Request, res: Response) => {
  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN || 'DATIS_WHATSAPP_TOKEN';
  
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode && token) {
    if (mode === 'subscribe' && token === verifyToken) {
      console.log('[WHATSAPP] Webhook verified successfully.');
      return res.status(200).send(challenge);
    } else {
      console.warn('[WHATSAPP] Webhook verification failed. Token mismatch.');
      return res.sendStatus(403);
    }
  }
  return res.sendStatus(400);
});

// 2. Incoming Messages Webhook (POST /webhook)
router.post('/webhook', async (req: Request, res: Response) => {
  const startTime = Date.now();
  try {
    let from = '';
    let body = '';
    let profileName = 'WhatsApp User';

    // Parse Meta API standard format
    if (req.body.object === 'whatsapp_business_account') {
      const entry = req.body.entry?.[0];
      const change = entry?.changes?.[0];
      const message = change?.value?.messages?.[0];
      const contact = change?.value?.contacts?.[0];

      if (message) {
        from = message.from; // Phone number e.g. "263777123456"
        body = message.text?.body || '';
        profileName = contact?.profile?.name || 'WhatsApp User';
      }
    } else {
      // Support flat JSON for the frontend Simulator testing
      from = req.body.from || '';
      body = req.body.body || '';
      profileName = req.body.name || 'WhatsApp User';
    }

    if (!from || !body) {
      // Return 200 to acknowledge Meta webhook empty payloads/statuses
      return res.status(200).json({ status: 'ignored', reason: 'No message content' });
    }

    console.log(`[WHATSAPP] Message received from ${from} (${profileName}): "${body}"`);

    // 1. Resolve or Create Session by waId
    let session = await prisma.session.findUnique({
      where: { waId: from }
    });

    if (!session) {
      session = await prisma.session.create({
        data: {
          waId: from,
          userType: 'PUBLIC',
          language: 'EN', // Default to English, can detect Shona
          province: 'UNKNOWN',
        }
      });
      console.log(`[WHATSAPP] Created new session for waId ${from}`);
    }

    // Determine language
    const isShona = session.language === 'SN' || body.toLowerCase().includes('ndiite sei') || body.toLowerCase().includes('mwana');
    if (isShona && session.language !== 'SN') {
      await prisma.session.update({
        where: { id: session.id },
        data: { language: 'SN' }
      });
    }

    // 2. Save User Message
    await prisma.message.create({
      data: {
        sessionId: session.id,
        role: 'USER',
        content: body,
        sources: JSON.stringify([]),
      }
    });

    // 3. Fetch full session history
    const history = await prisma.message.findMany({
      where: { sessionId: session.id },
      orderBy: { createdAt: 'asc' },
    });

    const userMessages = history.filter(m => m.role === 'USER');
    const combinedUserText = userMessages.map(m => m.content).join(' ');

    // 4. Parse state
    const state = extractDiagnosticState(history);

    // Upsert Enquiry for this WhatsApp Session so it logs as PENDING and flashes on the staff portal
    try {
      const existingEnquiry = await prisma.enquiry.findUnique({
        where: { sessionId: session.id }
      });
      const parsedSymptoms = state.symText || 'None reported';
      const age = state.hasAge ? 'CHILD/INFANT' : 'ADULT';
      const descriptionText = `WhatsApp Session (${profileName}). Initial query: "${body}"`;

      if (!existingEnquiry) {
        await prisma.enquiry.create({
          data: {
            sessionId: session.id,
            age,
            province: session.province || 'Unknown',
            district: 'Unknown',
            symptoms: parsedSymptoms,
            description: descriptionText,
            photoPath: null,
            source: 'WHATSAPP',
            status: 'PENDING'
          }
        });
      } else {
        await prisma.enquiry.update({
          where: { sessionId: session.id },
          data: {
            symptoms: parsedSymptoms !== 'None reported' ? parsedSymptoms : existingEnquiry.symptoms,
            age: age !== 'ADULT' ? age : existingEnquiry.age,
            status: 'PENDING'
          }
        });
      }
    } catch (err) {
      console.error('[WHATSAPP] Failed to upsert Enquiry for session:', err);
    }

    let replyContent = '';
    let sourcesList: string[] = ['EDLIZ 2025', 'AfriTox Database', 'Dexter Tagwireyi Research'];
    let finalRisk = 'LOW';
    let finalEscalated = false;
    let escReason = '';
    let confidenceScore = 0.95;

    const greetingRegex = /^(hi|hello|madii|salibonani|mhoro|hey|maswera|helo|yo|hola|greetings)(\s+.*)?$/i;
    const isGreetingOnly = greetingRegex.test(body.trim()) && !state.isCrisis;

    if (isGreetingOnly) {
      if (isShona) {
        replyContent = `Madii henyu! Ndini AskTox AI Mubatsiri wenyu. Ndingakubatsirai nei nhasi zvine chekuita nechepfu kana mishonga?`;
      } else {
        replyContent = `Hi! I am AskTox AI, your digital assistant for the Drug and Toxicology Information Service (DATIS). How can I assist you with any poisoning or medicine queries today?`;
      }
    } else {
      const substanceName = extractSubstanceName(combinedUserText, []) || state.substanceType || 'Toxin';
      const report = await buildSOAPReport(substanceName, state.substanceType, state, isShona, history);
      replyContent = report.replyContent;
      finalRisk = report.riskLevel;
      sourcesList = report.sourcesList;
      if (finalRisk === 'EMERGENCY' || finalRisk === 'HIGH') {
        finalEscalated = true;
        escReason = `${substanceName} exposure flagged as ${finalRisk} risk.`;
      }

      // Append standard footer
      if (isShona) {
        replyContent += `\n\n---\n*Ndapota yeuka: AskTox AI mubatsiri wekuongorora. Kuti uwane rubatsiro rwepachiremba rwakakwana, taura neDATIS nharembozha pa (+263 242 790821) kana kuenda kuchipatara nekukurumidza.*`;
      } else {
        replyContent += `\n\n---\n*Reminder: AskTox AI is a clinical decision aid. For direct poison support, contact the DATIS Hotline at (+263 242 790821) or transfer the patient to the nearest medical room.*`;
      }
    }

    // 5. Save Assistant Message
    const assistantMsg = await prisma.message.create({
      data: {
        sessionId: session.id,
        role: 'ASSISTANT',
        content: replyContent,
        riskLevel: finalRisk,
        sources: JSON.stringify(sourcesList),
        isEscalated: finalEscalated,
        confidenceScore,
      }
    });

    // 6. Handle Escalation Case if triggered
    if (finalEscalated) {
      const caseExists = await prisma.escalationCase.findFirst({
        where: { sessionId: session.id, messageId: assistantMsg.id }
      });
      if (!caseExists) {
        await prisma.escalationCase.create({
          data: {
            sessionId: session.id,
            messageId: assistantMsg.id,
            reason: escReason || 'Automatic system risk flag triggered.',
            riskLevel: finalRisk,
            status: 'PENDING'
          }
        });
      }
    }

    // 7. Audit Log
    const responseTime = Date.now() - startTime;
    await prisma.queryAuditLog.create({
      data: {
        province: session.province,
        userType: session.userType,
        language: session.language,
        queryCategory: state.substanceType || 'DRUG',
        riskLevel: finalRisk,
        wasEscalated: finalEscalated,
        responseTime
      }
    });

    // 8. Forward message back via WhatsApp Cloud API (if configured)
    const token = process.env.WHATSAPP_ACCESS_TOKEN;
    const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    if (token && phoneId) {
      try {
        await axios.post(
          `https://graph.facebook.com/v20.0/${phoneId}/messages`,
          {
            messaging_product: 'whatsapp',
            to: from,
            type: 'text',
            text: { body: replyContent }
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );
        console.log(`[WHATSAPP] Message successfully forwarded back to ${from} via Meta API.`);
      } catch (err: any) {
        console.error('[WHATSAPP] Failed to forward message via Meta API:', err?.response?.data || err.message);
      }
    }

    // Respond back to webhook caller (useful for the Simulator)
    res.json({
      success: true,
      sender: from,
      reply: replyContent,
      session: session.id,
      riskLevel: finalRisk
    });
  } catch (error: any) {
    console.error('[WHATSAPP] Error in webhook message:', error);
    res.status(500).json({ error: 'Server error during WhatsApp webhook processing' });
  }
});

// Fetch simulated WhatsApp history by phone number
router.get('/history/:phone', async (req: Request, res: Response) => {
  try {
    const { phone } = req.params;
    const session = await prisma.session.findUnique({
      where: { waId: phone },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' }
        }
      }
    });
    
    if (!session) {
      return res.json([]);
    }
    
    res.json(session.messages);
  } catch (error: any) {
    console.error('[WHATSAPP] Error fetching history:', error);
    res.status(500).json({ error: 'Server error retrieving WhatsApp history' });
  }
});

export default router;
