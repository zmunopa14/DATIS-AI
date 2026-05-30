import { Router, Request, Response } from 'express';
import { prisma } from '../db';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'datis-ai-secret-key-2026';

// Public anonymous session creation (no names collected)
router.post('/session', async (req: Request, res: Response) => {
  try {
    const { password, userType, profession, language, province, district } = req.body;
    if (!password || !userType || !language) {
      return res.status(400).json({ error: 'Missing required session fields' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const session = await prisma.session.create({
      data: {
        passwordHash,
        userType,
        profession: userType === 'HEALTH_PROF' ? profession : null,
        language,
        province,
        district,
      },
    });

    const token = jwt.sign(
      { sessionId: session.id, role: 'SESSION_' + userType },
      JWT_SECRET,
      { expiresIn: '30d' }
    );
    res.json({ token, sessionId: session.id, userType, language });
  } catch (error: any) {
    console.error('Error creating public session:', error);
    res.status(500).json({ error: 'Server error creating session' });
  }
});

// Resume public session
router.post('/session/resume', async (req: Request, res: Response) => {
  try {
    const { sessionId, password } = req.body;
    if (!sessionId || !password) {
      return res.status(400).json({ error: 'Session ID and password are required' });
    }
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
    });
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }
    if (!session.passwordHash) {
      return res.status(401).json({ error: 'This session does not support resume' });
    }
    const match = await bcrypt.compare(password, session.passwordHash);
    if (!match) {
      return res.status(401).json({ error: 'Invalid password' });
    }

    const token = jwt.sign(
      { sessionId: session.id, role: 'SESSION_' + session.userType },
      JWT_SECRET,
      { expiresIn: '30d' }
    );
    res.json({
      token,
      sessionId: session.id,
      userType: session.userType,
      language: session.language,
      profession: session.profession,
      province: session.province,
      district: session.district,
    });
  } catch (error: any) {
    console.error('Error resuming session:', error);
    res.status(500).json({ error: 'Server error resuming session' });
  }
});

// Staff user login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    const staff = await prisma.staffUser.findUnique({
      where: { email },
    });
    if (!staff || !staff.isActive) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const match = await bcrypt.compare(password, staff.passwordHash);
    if (!match) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const accessToken = jwt.sign(
      { userId: staff.id, email: staff.email, role: staff.role },
      JWT_SECRET,
      { expiresIn: '2h' }
    );
    const refreshToken = jwt.sign(
      { userId: staff.id },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.json({ accessToken, refreshToken, role: staff.role, email: staff.email });
  } catch (error: any) {
    console.error('Error logging in staff:', error);
    res.status(500).json({ error: 'Server error logging in' });
  }
});

// Refresh Token
router.post('/refresh', async (req: Request, res: Response) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(401).json({ error: 'Refresh token is required' });
  try {
    const decoded = jwt.verify(refreshToken, JWT_SECRET) as any;
    const staff = await prisma.staffUser.findUnique({ where: { id: decoded.userId } });
    if (!staff || !staff.isActive) {
      return res.status(401).json({ error: 'User is inactive or not found' });
    }
    const accessToken = jwt.sign(
      { userId: staff.id, email: staff.email, role: staff.role },
      JWT_SECRET,
      { expiresIn: '2h' }
    );
    res.json({ accessToken });
  } catch (err) {
    return res.status(403).json({ error: 'Invalid refresh token' });
  }
});

export default router;
