import express from 'express';
import cors from 'cors';
import * as dotenv from 'dotenv';
import * as path from 'path';
import * as fs from 'fs';
import cron from 'node-cron';

// Routes
import authRouter from './routes/auth';
import chatRouter from './routes/chat';
import kbRouter from './routes/kb';
import medicinesRouter from './routes/medicines';
import adminRouter from './routes/admin';
import poisonHelpRouter from './routes/poisonHelp';
import whatsappRouter from './routes/whatsapp';
import enquiriesRouter from './routes/enquiries';
import pillcheckerRouter from './routes/pillchecker';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Ensure upload directories exist
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded images statically
app.use('/uploads', express.static(uploadDir));

// API Mounts
app.use('/api/auth', authRouter);
app.use('/api/chat', chatRouter);
app.use('/api/kb', kbRouter);
app.use('/api/medicines', medicinesRouter);
app.use('/api/admin', adminRouter);
app.use('/api/poison-help', poisonHelpRouter);
app.use('/api/whatsapp', whatsappRouter);
app.use('/api/enquiries', enquiriesRouter);
app.use('/api/pillchecker', pillcheckerRouter);

// Basic health check route
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date() });
});

// Chronological cron job simulating knowledge base updates (Midnight check)
cron.schedule('0 0 * * *', () => {
  console.log('[CRON] Running daily DATIS Knowledge Base sources validity refresh...');
  // Simulated audit check: verify if any new clinical drug advisories are issued by MoHCC or WHO
});

// Serve frontend build static files
const frontendDistDir = path.join(__dirname, '../../frontend/dist');
app.use(express.static(frontendDistDir));

// Run immediate simulated sync on boot
console.log('[STARTUP] Scheduled background tasks initialized.');

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/health') || req.path.startsWith('/uploads')) {
    return next();
  }
  res.sendFile(path.join(frontendDistDir, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`[SERVER] AskTox DATIS AI backend running on port ${PORT}`);
});
