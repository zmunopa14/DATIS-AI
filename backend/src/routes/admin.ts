import { Router, Response } from 'express';
import { prisma } from '../db';
import { authenticateStaff, requireRole, AuthenticatedRequest } from '../middleware/auth';
import * as bcrypt from 'bcrypt';

const router = Router();

// Apply auth to all admin endpoints
router.use(authenticateStaff);

// GET /queries - list all queries (for staff review)
router.get('/queries', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { riskLevel, userType, province, category } = req.query;

    const messages = await prisma.message.findMany({
      where: {
        role: 'USER', // Only user queries
        ...(riskLevel ? { riskLevel: String(riskLevel) } : {}),
        session: {
          ...(userType ? { userType: String(userType) } : {}),
          ...(province ? { province: String(province) } : {}),
        },
      },
      include: {
        session: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(messages);
  } catch (error: any) {
    console.error('Error fetching admin queries:', error);
    res.status(500).json({ error: 'Server error fetching queries' });
  }
});

// GET /queries/:id - get specific thread details
router.get('/queries/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userMsg = await prisma.message.findUnique({
      where: { id: req.params.id },
      include: { session: true },
    });

    if (!userMsg) return res.status(404).json({ error: 'Query not found' });

    // Fetch the full history of the session
    const fullHistory = await prisma.message.findMany({
      where: { sessionId: userMsg.sessionId },
      orderBy: { createdAt: 'asc' },
    });

    // Fetch related escalation case if it exists
    const escalation = await prisma.escalationCase.findFirst({
      where: { sessionId: userMsg.sessionId, messageId: userMsg.id },
    });

    res.json({
      query: userMsg,
      history: fullHistory,
      escalation,
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Server error retrieving query thread' });
  }
});

// PUT /queries/:id/countersign - Trainee review workflow
router.put('/queries/:id/countersign', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { status, reviewNote } = req.body; // status: APPROVED | NEEDS_CORRECTION | ESCALATED
    const reviewerId = req.user?.userId;
    const reviewerRole = req.user?.role;

    if (reviewerRole === 'TRAINEE') {
      return res.status(403).json({ error: 'Trainees cannot countersign queries.' });
    }

    const escalation = await prisma.escalationCase.findFirst({
      where: { messageId: req.params.id },
    });

    if (!escalation) {
      return res.status(404).json({ error: 'Escalation case not found for this message' });
    }

    const updated = await prisma.escalationCase.update({
      where: { id: escalation.id },
      data: {
        status: status === 'APPROVED' ? 'RESOLVED' : 'REVIEWED',
        reviewNote: reviewNote || `Countersigned by ${req.user?.email}.`,
        reviewedBy: reviewerId,
        resolvedAt: status === 'APPROVED' ? new Date() : null,
      },
    });

    res.json(updated);
  } catch (error: any) {
    console.error('Error countersigning:', error);
    res.status(500).json({ error: 'Server error during countersign workflow' });
  }
});

// GET /escalations - List escalated cases
router.get('/escalations', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const cases = await prisma.escalationCase.findMany({
      orderBy: { createdAt: 'desc' },
    });

    const populated = await Promise.all(
      cases.map(async (c) => {
        const msg = await prisma.message.findUnique({ where: { id: c.messageId } });
        const session = await prisma.session.findUnique({ where: { id: c.sessionId } });
        return {
          ...c,
          messageText: msg?.content || '',
          userType: session?.userType || 'PUBLIC',
          profession: session?.profession || null,
          province: session?.province || 'Unknown',
          language: session?.language || 'EN',
        };
      })
    );

    res.json(populated);
  } catch (error: any) {
    res.status(500).json({ error: 'Server error listing escalations' });
  }
});

// PUT /escalations/:id/resolve - Resolve escalation
router.put('/escalations/:id/resolve', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { reviewNote } = req.body;
    const caseItem = await prisma.escalationCase.findUnique({ where: { id: req.params.id } });
    if (!caseItem) return res.status(404).json({ error: 'Escalation case not found' });

    const updated = await prisma.escalationCase.update({
      where: { id: req.params.id },
      data: {
        status: 'RESOLVED',
        reviewNote: reviewNote || 'Resolved by DATIS pharmacist.',
        reviewedBy: req.user?.userId,
        resolvedAt: new Date(),
      },
    });

    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: 'Server error resolving case' });
  }
});

// GET /analytics - Aggregated national statistics
router.get('/analytics', async (req: AuthenticatedRequest, res: Response) => {
  try {
    // 1. Province counts (Geographic Heatmap)
    const provinceLogs = await prisma.queryAuditLog.groupBy({
      by: ['province'],
      _count: { id: true },
    });

    // 1.5 District counts
    const districtLogs = await prisma.queryAuditLog.groupBy({
      by: ['district'],
      _count: { id: true },
    });
    
    // 2. User type breakdown
    const userTypeLogs = await prisma.queryAuditLog.groupBy({
      by: ['userType'],
      _count: { id: true },
    });

    // 3. Category distribution
    const categoryLogs = await prisma.queryAuditLog.groupBy({
      by: ['queryCategory'],
      _count: { id: true },
    });

    // 4. Language distribution
    const languageLogs = await prisma.queryAuditLog.groupBy({
      by: ['language'],
      _count: { id: true },
    });

    // 5. Total cases, escalations, response times
    const totalCount = await prisma.queryAuditLog.count();
    const escalationCount = await prisma.queryAuditLog.count({ where: { wasEscalated: true } });
    
    const avgResponse = await prisma.queryAuditLog.aggregate({
      _avg: { responseTime: true },
    });

    // 6. Chronological daily query volume (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const chronologicalLogs = await prisma.queryAuditLog.findMany({
      where: { createdAt: { gte: thirtyDaysAgo } },
      select: { createdAt: true, riskLevel: true },
    });

    // Aggregate daily volumes in JavaScript
    const dailyMap: { [key: string]: { date: string; volume: number; emergency: number } } = {};
    for (let i = 0; i < 30; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const str = d.toISOString().split('T')[0];
      dailyMap[str] = { date: str, volume: 0, emergency: 0 };
    }

    chronologicalLogs.forEach((log) => {
      const dayStr = log.createdAt.toISOString().split('T')[0];
      if (dailyMap[dayStr]) {
        dailyMap[dayStr].volume += 1;
        if (log.riskLevel === 'EMERGENCY' || log.riskLevel === 'HIGH') {
          dailyMap[dayStr].emergency += 1;
        }
      }
    });

    const dailyVolumes = Object.values(dailyMap).sort((a, b) => a.date.localeCompare(b.date));

    res.json({
      summary: {
        totalQueries: totalCount,
        escalatedCases: escalationCount,
        averageResponseMs: Math.round(avgResponse._avg.responseTime || 450),
      },
      provinces: provinceLogs.map(p => ({ name: p.province || 'Unknown', count: p._count.id })),
      districts: districtLogs.map(d => ({ name: d.district || 'Unknown', count: d._count.id })),
      userTypes: userTypeLogs.map(u => ({ name: u.userType, count: u._count.id })),
      categories: categoryLogs.map(c => ({ name: c.queryCategory, count: c._count.id })),
      languages: languageLogs.map(l => ({ name: l.language === 'SN' ? 'Shona' : 'English', count: l._count.id })),
      dailyVolumes,
    });
  } catch (error: any) {
    console.error('Analytics Fetch Error:', error);
    res.status(500).json({ error: 'Server error generating analytics' });
  }
});

// GET /users - list admin/staff users (Super Admin only)
router.get('/users', requireRole(['SUPER_ADMIN']), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const users = await prisma.staffUser.findMany({
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });
    res.json(users);
  } catch (error: any) {
    res.status(500).json({ error: 'Server error listing staff users' });
  }
});

// POST /users - Create new staff account (Super Admin only)
router.post('/users', requireRole(['SUPER_ADMIN']), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password || !role) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    const existing = await prisma.staffUser.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ error: 'Email already registered.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await prisma.staffUser.create({
      data: {
        email,
        passwordHash,
        role,
      },
    });

    res.status(201).json({
      id: created.id,
      email: created.email,
      role: created.role,
      isActive: created.isActive,
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Server error creating staff user' });
  }
});

export default router;
