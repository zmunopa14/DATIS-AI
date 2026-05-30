import { Router, Response } from 'express';
import { prisma } from '../db';
import multer from 'multer';
import * as path from 'path';
import { authenticateStaff, AuthenticatedRequest } from '../middleware/auth';
import axios from 'axios';

const router = Router();

// Setup file upload for enquiries
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads/'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// POST /api/enquiries - Public direct enquiry submission
router.post('/', upload.single('photo'), async (req: any, res: Response) => {
  try {
    const { age, province, district, symptoms, description } = req.body;

    if (!age || !province || !district || !description) {
      return res.status(400).json({ error: 'Age, province, district, and description are required.' });
    }

    const photoPath = req.file ? `/uploads/${req.file.filename}` : null;

    // Create the enquiry
    const enquiry = await prisma.enquiry.create({
      data: {
        age,
        province,
        district,
        symptoms: symptoms || 'None reported',
        description,
        photoPath,
        source: 'FORM',
        status: 'PENDING'
      }
    });

    // Save to QueryAuditLog for dashboard analytics
    await prisma.queryAuditLog.create({
      data: {
        province,
        district,
        userType: 'PUBLIC',
        language: 'EN',
        queryCategory: 'DIRECT_ENQUIRY',
        riskLevel: 'LOW',
        wasEscalated: true,
        responseTime: 150
      }
    });

    res.status(201).json({
      success: true,
      enquiryId: enquiry.id,
      message: 'Enquiry submitted successfully'
    });
  } catch (error: any) {
    console.error('[ENQUIRIES] Error submitting enquiry:', error);
    res.status(500).json({ error: 'Server error submitting enquiry' });
  }
});

// GET /api/enquiries - Fetch all enquiries (Staff authentication required)
router.get('/', authenticateStaff, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const enquiries = await prisma.enquiry.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(enquiries);
  } catch (error: any) {
    console.error('[ENQUIRIES] Error fetching enquiries:', error);
    res.status(500).json({ error: 'Server error retrieving enquiries' });
  }
});

// POST /api/enquiries/:id/respond - Send response to an enquiry (Staff authentication required)
router.post('/:id/respond', authenticateStaff, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { response } = req.body;
    const staffEmail = req.user?.email || 'staff@datis.ac.zw';

    if (!response) {
      return res.status(400).json({ error: 'Response content is required' });
    }

    const enquiry = await prisma.enquiry.findUnique({
      where: { id }
    });

    if (!enquiry) {
      return res.status(404).json({ error: 'Enquiry not found' });
    }

    const updated = await prisma.enquiry.update({
      where: { id },
      data: {
        status: 'RESPONDED',
        response,
        respondedBy: staffEmail,
        respondedAt: new Date()
      }
    });

    // Sync to Message history if sessionId is present
    if (enquiry.sessionId) {
      try {
        await prisma.message.create({
          data: {
            sessionId: enquiry.sessionId,
            role: 'ASSISTANT',
            content: response,
            sources: JSON.stringify(['DATIS Clinician Monitoring Team']),
            riskLevel: 'LOW'
          }
        });
        console.log(`[ENQUIRY RESPOND] Sync\'d clinician response to Message history for session ${enquiry.sessionId}`);
      } catch (err) {
        console.error('[ENQUIRY RESPOND] Failed to sync response to Message history:', err);
      }

      // If WhatsApp source, forward back to WhatsApp user
      if (enquiry.source === 'WHATSAPP') {
        try {
          const session = await prisma.session.findUnique({
            where: { id: enquiry.sessionId }
          });
          if (session && session.waId) {
            const token = process.env.WHATSAPP_ACCESS_TOKEN;
            const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
            if (token && phoneId) {
              await axios.post(
                `https://graph.facebook.com/v20.0/${phoneId}/messages`,
                {
                  messaging_product: 'whatsapp',
                  to: session.waId,
                  type: 'text',
                  text: { body: response }
                },
                {
                  headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                  }
                }
              );
              console.log(`[ENQUIRY RESPOND] Forwarded response to WhatsApp number ${session.waId}`);
            } else {
              console.warn('[ENQUIRY RESPOND] WhatsApp API config missing, logged response locally.');
            }
          }
        } catch (err: any) {
          console.error('[ENQUIRY RESPOND] Failed to forward WhatsApp message:', err?.response?.data || err.message);
        }
      }
    }

    res.json({
      success: true,
      enquiry: updated
    });
  } catch (error: any) {
    console.error('[ENQUIRIES] Error responding to enquiry:', error);
    res.status(500).json({ error: 'Server error responding to enquiry' });
  }
});

export default router;
