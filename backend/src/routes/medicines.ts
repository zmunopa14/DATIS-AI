import { Router, Response } from 'express';
import axios from 'axios';
import { prisma } from '../db';
import { authenticateStaff, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// Search medicines
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    const queryStr = q ? String(q).toLowerCase().trim() : '';

    if (!queryStr) {
      return res.json([]);
    }

    // 1. Search local SQLite medicines
    const medicines = await prisma.medicine.findMany({
      where: { isActive: true },
    });

    const filtered = medicines.filter((med) => {
      const inGeneric = med.genericName.toLowerCase().includes(queryStr);
      const inClass = med.drugClass.toLowerCase().includes(queryStr);
      let inBrands = false;
      try {
        const brands = JSON.parse(med.brandNames) as string[];
        inBrands = brands.some(brand => brand.toLowerCase().includes(queryStr));
      } catch (e) {}
      
      const inUses = med.uses.toLowerCase().includes(queryStr);
      return inGeneric || inClass || inBrands || inUses;
    });

    // 2. Query PubChem database for the search query
    const pubchemLocalDict: { [key: string]: any } = {
      acetone: { cid: 180, formula: 'C3H6O', weight: '58.08 g/mol', xlogp: '-0.2', tpsa: '17.1 A²', link: 'https://pubchem.ncbi.nlm.nih.gov/compound/180' },
      ethanol: { cid: 448, formula: 'C2H6O', weight: '46.07 g/mol', xlogp: '-0.3', tpsa: '20.2 A²', link: 'https://pubchem.ncbi.nlm.nih.gov/compound/448' },
      methanol: { cid: 887, formula: 'CH4O', weight: '32.04 g/mol', xlogp: '-0.7', tpsa: '20.2 A²', link: 'https://pubchem.ncbi.nlm.nih.gov/compound/887' },
      paracetamol: { cid: 1983, formula: 'C8H9NO2', weight: '151.16 g/mol', xlogp: '0.4', tpsa: '49.3 A²', link: 'https://pubchem.ncbi.nlm.nih.gov/compound/1983' },
      aspirin: { cid: 2244, formula: 'C9H8O4', weight: '180.16 g/mol', xlogp: '1.2', tpsa: '63.6 A²', link: 'https://pubchem.ncbi.nlm.nih.gov/compound/2244' },
      ibuprofen: { cid: 3672, formula: 'C13H18O2', weight: '206.29 g/mol', xlogp: '3.5', tpsa: '37.3 A²', link: 'https://pubchem.ncbi.nlm.nih.gov/compound/3672' },
      amoxicillin: { cid: 33613, formula: 'C16H19N3O5S', weight: '365.4 g/mol', xlogp: '0.9', tpsa: '139 A²', link: 'https://pubchem.ncbi.nlm.nih.gov/compound/33613' }
    };

    let pubchemProps: any = null;
    let pubchemCid: number | null = null;

    try {
      console.log(`[PubChem Search] Querying API for: ${queryStr}`);
      const cidRes = await axios.get(
        `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(queryStr)}/cids/JSON`,
        { timeout: 3000 }
      );
      const cids = cidRes.data?.IdentifierList?.CID;
      if (cids && cids.length > 0) {
        pubchemCid = cids[0];
        const propRes = await axios.get(
          `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${pubchemCid}/property/MolecularFormula,MolecularWeight,XLogP,TPSA/JSON`,
          { timeout: 3000 }
        );
        const props = propRes.data?.PropertyTable?.Properties?.[0];
        pubchemProps = {
          cid: pubchemCid,
          formula: props?.MolecularFormula || null,
          weight: props?.MolecularWeight ? `${props.MolecularWeight} g/mol` : null,
          xlogp: props?.XLogP !== undefined ? String(props.XLogP) : null,
          tpsa: props?.TPSA !== undefined ? `${props.TPSA} A²` : null,
          link: `https://pubchem.ncbi.nlm.nih.gov/compound/${pubchemCid}`
        };
      }
    } catch (apiErr: any) {
      console.warn(`[PubChem Search API] Failed or timed out, trying local dictionary fallback:`, apiErr.message);
      const localMatch = pubchemLocalDict[queryStr];
      if (localMatch) {
        pubchemProps = localMatch;
        pubchemCid = localMatch.cid;
      }
    }

    const combined: any[] = [...filtered];

    if (pubchemProps) {
      const displayName = queryStr.charAt(0).toUpperCase() + queryStr.slice(1);
      const localMatchIdx = combined.findIndex(med => med.genericName.toLowerCase() === queryStr);

      if (localMatchIdx !== -1) {
        // Enrich local record with PubChem properties
        combined[localMatchIdx] = {
          ...combined[localMatchIdx],
          pubchem: pubchemProps
        };
      } else {
        // Create simulated medicine monograph for non-local PubChem chemical
        const simulatedMed: any = {
          id: `pubchem-${pubchemCid}`,
          genericName: displayName,
          brandNames: JSON.stringify([displayName]),
          drugClass: 'PubChem Chemical Compound',
          uses: `This chemical compound is retrieved from the NIH PubChem Database. Formula: ${pubchemProps.formula || 'N/A'}. Molecular Weight: ${pubchemProps.weight || 'N/A'}. TPSA: ${pubchemProps.tpsa || 'N/A'}.`,
          sideEffects: 'Not documented in standard local clinical medicine registries.',
          seriousADRs: `Lipophilicity (XLogP): ${pubchemProps.xlogp || 'N/A'}. Polar Surface Area (TPSA): ${pubchemProps.tpsa || 'N/A'}.`,
          overdoseProfile: `Reference chemical registered under PubChem CID: ${pubchemCid}. For industrial or laboratory exposures, review standard safety data sheets (SDS).`,
          antidote: 'Supportive care. Consult professional toxicologists or local SDS guidelines.',
          interactions: 'Subject to chemical-specific interactions. Consult safety sheets.',
          contraindications: 'Avoid direct occupational skin contact, inhalation, or ingestion without appropriate clinical protection.',
          pregnancyCategory: 'N/A',
          onEDLIZ: false,
          sources: JSON.stringify(['NIH PubChem Database']),
          isActive: true,
          createdAt: new Date(),
          pubchem: pubchemProps
        };
        combined.push(simulatedMed);
      }
    }

    res.json(combined);
  } catch (error: any) {
    console.error('Error searching medicines:', error);
    res.status(500).json({ error: 'Server error searching medicines' });
  }
});

// List all medicines with filtering and pagination
router.get('/', async (req, res) => {
  try {
    const { drugClass, onEDLIZ } = req.query;
    
    let whereClause: any = { isActive: true };
    if (drugClass) {
      whereClause.drugClass = String(drugClass);
    }
    if (onEDLIZ) {
      whereClause.onEDLIZ = onEDLIZ === 'true';
    }

    const medicines = await prisma.medicine.findMany({
      where: whereClause,
      orderBy: { genericName: 'asc' },
    });

    res.json(medicines);
  } catch (error: any) {
    res.status(500).json({ error: 'Server error listing medicines' });
  }
});

// Get single medicine
router.get('/:id', async (req, res) => {
  try {
    const medicine = await prisma.medicine.findUnique({
      where: { id: req.params.id },
    });
    if (!medicine || !medicine.isActive) {
      return res.status(404).json({ error: 'Medicine not found' });
    }
    res.json(medicine);
  } catch (error: any) {
    res.status(500).json({ error: 'Server error retrieving medicine' });
  }
});

// Add medicine (Staff only)
router.post('/', authenticateStaff, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { genericName, brandNames, drugClass, uses, sideEffects, seriousADRs, overdoseProfile, antidote, interactions, contraindications, pregnancyCategory, onEDLIZ, sources } = req.body;
    
    if (!genericName || !drugClass || !uses || !overdoseProfile || !contraindications) {
      return res.status(400).json({ error: 'Missing required medicine fields' });
    }

    const medicine = await prisma.medicine.create({
      data: {
        genericName,
        brandNames: typeof brandNames === 'string' ? brandNames : JSON.stringify(brandNames || []),
        drugClass,
        uses,
        sideEffects: sideEffects || '',
        seriousADRs: seriousADRs || '',
        overdoseProfile,
        antidote,
        interactions: interactions || '',
        contraindications,
        pregnancyCategory,
        onEDLIZ: onEDLIZ === true || onEDLIZ === 'true',
        sources: typeof sources === 'string' ? sources : JSON.stringify(sources || []),
      },
    });

    res.status(201).json(medicine);
  } catch (error: any) {
    console.error('Error adding medicine:', error);
    res.status(500).json({ error: 'Server error adding medicine' });
  }
});

// Update medicine (Staff only)
router.put('/:id', authenticateStaff, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { genericName, brandNames, drugClass, uses, sideEffects, seriousADRs, overdoseProfile, antidote, interactions, contraindications, pregnancyCategory, onEDLIZ, sources } = req.body;
    
    const med = await prisma.medicine.findUnique({ where: { id: req.params.id } });
    if (!med || !med.isActive) {
      return res.status(404).json({ error: 'Medicine not found' });
    }

    const updated = await prisma.medicine.update({
      where: { id: req.params.id },
      data: {
        ...(genericName ? { genericName } : {}),
        ...(brandNames ? { brandNames: typeof brandNames === 'string' ? brandNames : JSON.stringify(brandNames) } : {}),
        ...(drugClass ? { drugClass } : {}),
        ...(uses ? { uses } : {}),
        ...(sideEffects !== undefined ? { sideEffects } : {}),
        ...(seriousADRs !== undefined ? { seriousADRs } : {}),
        ...(overdoseProfile ? { overdoseProfile } : {}),
        antidote,
        ...(interactions !== undefined ? { interactions } : {}),
        ...(contraindications ? { contraindications } : {}),
        pregnancyCategory,
        ...(onEDLIZ !== undefined ? { onEDLIZ: onEDLIZ === true || onEDLIZ === 'true' } : {}),
        ...(sources ? { sources: typeof sources === 'string' ? sources : JSON.stringify(sources) } : {}),
      },
    });

    res.json(updated);
  } catch (error: any) {
    console.error('Error updating medicine:', error);
    res.status(500).json({ error: 'Server error updating medicine' });
  }
});

export default router;
