import { Router, Response } from 'express';
import { prisma } from '../db';
import { authenticateStaff, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// Get search results for KB
router.get('/search', async (req, res) => {
  try {
    const { q, category } = req.query;
    const queryStr = q ? String(q).toLowerCase() : '';
    const catStr = category ? String(category) : undefined;

    const entries = await prisma.knowledgeBaseEntry.findMany({
      where: {
        isActive: true,
        ...(catStr ? { category: catStr } : {}),
      },
    });

    // Client-side text matching to replicate RAG search
    const filtered = entries.filter((entry) => {
      if (!queryStr) return true;
      const inName = entry.name.toLowerCase().includes(queryStr);
      let inAliases = false;
      try {
        const aliases = JSON.parse(entry.aliases) as string[];
        inAliases = aliases.some(alias => alias.toLowerCase().includes(queryStr));
      } catch (e) {}
      
      const inToxicity = entry.toxicityProfile.toLowerCase().includes(queryStr);
      const inSymptoms = entry.symptoms.toLowerCase().includes(queryStr);
      return inName || inAliases || inToxicity || inSymptoms;
    });

    res.json(filtered);
  } catch (error: any) {
    console.error('KB Search Error:', error);
    res.status(500).json({ error: 'Server error searching knowledge base' });
  }
});

// Get single entry
router.get('/entry/:id', async (req, res) => {
  try {
    const entry = await prisma.knowledgeBaseEntry.findUnique({
      where: { id: req.params.id },
    });
    if (!entry || !entry.isActive) {
      return res.status(404).json({ error: 'Knowledge base entry not found' });
    }
    res.json(entry);
  } catch (error: any) {
    res.status(500).json({ error: 'Server error retrieving entry' });
  }
});

// Create entry (Staff only)
router.post('/entry', authenticateStaff, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, aliases, category, toxicityProfile, symptoms, management, antidote, doNotDo, localAvailability, sources } = req.body;
    if (!name || !category || !toxicityProfile || !symptoms || !management) {
      return res.status(400).json({ error: 'Missing required KB fields' });
    }

    const entry = await prisma.knowledgeBaseEntry.create({
      data: {
        name,
        aliases: typeof aliases === 'string' ? aliases : JSON.stringify(aliases || []),
        category,
        toxicityProfile,
        symptoms,
        management,
        antidote,
        doNotDo,
        localAvailability,
        sources: typeof sources === 'string' ? sources : JSON.stringify(sources || []),
        lastReviewed: new Date(),
        reviewedBy: req.user?.userId || 'system',
      },
    });
    res.status(201).json(entry);
  } catch (error: any) {
    console.error('Error creating KB:', error);
    res.status(500).json({ error: 'Server error creating knowledge base entry' });
  }
});

// Update entry (Staff only)
router.put('/entry/:id', authenticateStaff, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, aliases, category, toxicityProfile, symptoms, management, antidote, doNotDo, localAvailability, sources } = req.body;
    
    const entry = await prisma.knowledgeBaseEntry.findUnique({ where: { id: req.params.id } });
    if (!entry || !entry.isActive) {
      return res.status(404).json({ error: 'Knowledge base entry not found' });
    }

    const updated = await prisma.knowledgeBaseEntry.update({
      where: { id: req.params.id },
      data: {
        ...(name ? { name } : {}),
        ...(aliases ? { aliases: typeof aliases === 'string' ? aliases : JSON.stringify(aliases) } : {}),
        ...(category ? { category } : {}),
        ...(toxicityProfile ? { toxicityProfile } : {}),
        ...(symptoms ? { symptoms } : {}),
        ...(management ? { management } : {}),
        antidote,
        doNotDo,
        localAvailability,
        ...(sources ? { sources: typeof sources === 'string' ? sources : JSON.stringify(sources) } : {}),
        lastReviewed: new Date(),
        reviewedBy: req.user?.userId || entry.reviewedBy,
      },
    });
    res.json(updated);
  } catch (error: any) {
    console.error('Error updating KB:', error);
    res.status(500).json({ error: 'Server error updating knowledge base entry' });
  }
});

// Soft Delete (Staff only)
router.delete('/entry/:id', authenticateStaff, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const entry = await prisma.knowledgeBaseEntry.findUnique({ where: { id: req.params.id } });
    if (!entry || !entry.isActive) {
      return res.status(404).json({ error: 'Knowledge base entry not found' });
    }

    await prisma.knowledgeBaseEntry.update({
      where: { id: req.params.id },
      data: { isActive: false },
    });
    res.json({ success: true, message: 'Knowledge base entry successfully archived.' });
  } catch (error: any) {
    res.status(500).json({ error: 'Server error deleting entry' });
  }
});

export default router;
