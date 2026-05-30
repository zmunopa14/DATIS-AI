import { Router, Request, Response } from 'express';
import { prisma } from '../db';

const router = Router();

// Evaluate wizard inputs and output structured toxic advice
router.post('/assess', async (req: Request, res: Response) => {
  try {
    const { exposureRoute, substanceCategory, substanceName, ageGroup, pregnant, chronicConditions, quantity, timeElapsed, symptoms = [] } = req.body;

    if (!exposureRoute || !substanceCategory || !ageGroup) {
      return res.status(400).json({ error: 'Missing required assessment parameters' });
    }

    // Default assessment template
    let riskLevel = 'LOW';
    let actions: string[] = ['Keep the patient comfortable.', 'Monitor for any developments of new symptoms.'];
    let doNotDo: string[] = ['Do not induce vomiting unless advised by a poison specialist.', 'Do not give drugs or home remedies without consulting DATIS.'];
    let hospitalAdvice = 'Observation at home is suitable for now. If symptoms develop, visit your nearest clinic.';
    let explanation = 'Based on the provided details, this is currently flagged as low immediate danger.';
    
    // Look up substance in knowledge base
    const queryStr = substanceName ? substanceName.toLowerCase() : substanceCategory.toLowerCase();
    const kbEntries = await prisma.knowledgeBaseEntry.findMany({ where: { isActive: true } });
    const entry = kbEntries.find(e => 
      queryStr.includes(e.name.toLowerCase()) || 
      JSON.parse(e.aliases).some((alias: string) => queryStr.includes(alias.toLowerCase()))
    );

    // Assess risk level based on inputs
    const isChild = ageGroup === 'INFANT' || ageGroup === 'CHILD';
    const isElderly = ageGroup === 'ELDERLY';
    const isPregnant = pregnant === 'YES' || pregnant === true;
    const isUnconscious = symptoms.includes('Unconscious') || symptoms.includes('Drowsy');
    const hasDyspnea = symptoms.includes('Difficulty breathing');
    const hasTwitches = symptoms.includes('Muscle twitching');
    const isCorrosive = substanceCategory === 'HOUSEHOLD' && (queryStr.includes('bleach') || queryStr.includes('jik') || queryStr.includes('caustic') || queryStr.includes('lye') || queryStr.includes('drain') || queryStr.includes('acid') || queryStr.includes('hydroxide'));
    const isHydrocarbon = queryStr.includes('paraffin') || queryStr.includes('kerosene') || queryStr.includes('oil');
    const isHighPotency = queryStr.includes('mamba') || queryStr.includes('organophosphate') || queryStr.includes('zinc') || queryStr.includes('rat poison') || queryStr.includes('paraquat') || queryStr.includes('mushroom') || queryStr.includes('death cap');

    // Escalation Matrix
    if (isUnconscious || hasDyspnea || isHighPotency || (isChild && (isCorrosive || isHydrocarbon || isHighPotency))) {
      riskLevel = 'EMERGENCY';
      hospitalAdvice = 'EMERGENCY: Proceed to the nearest hospital casualty department IMMEDIATELY.';
      explanation = 'CRITICAL: Severe symptoms, highly toxic agents, or high-risk pediatric chemical exposure requires urgent medical intervention.';
    } else if (isChild || isElderly || isPregnant || hasTwitches || isCorrosive || isHydrocarbon || symptoms.includes('Vomiting') || symptoms.includes('Sweating')) {
      riskLevel = 'HIGH';
      hospitalAdvice = 'HIGH RISK: Visit your nearest clinic or hospital emergency room for evaluation.';
      explanation = 'High risk parameters detected. Close clinical observation and potential antidotal therapy are recommended.';
    } else if (substanceCategory === 'UNKNOWN' || symptoms.length > 0) {
      riskLevel = 'CAUTION';
      hospitalAdvice = 'CAUTION: Closely monitor the patient. Contact DATIS or prepare to visit a clinic if symptoms worsen.';
      explanation = 'The substance is unknown or minor symptoms are present. Do not leave the patient unattended.';
    }

    // Set Actions and Do Not Do based on Substance Type
    if (isCorrosive) {
      actions = [
        'Rinse the mouth with water immediately.',
        'Give 1-2 small sips of water or milk to dilute the chemical (if patient is awake and able to swallow).',
        'Wash any splashed chemical off skin or eyes with running water for 15-20 minutes.'
      ];
      doNotDo = [
        'DO NOT INDUCE VOMITING! Corrosives will burn the throat and esophagus a second time on the way up.',
        'DO NOT give activated charcoal (it does not bind to corrosives and impairs endoscopic visualization).',
        'DO NOT try to neutralize with acids (e.g. vinegar, lemon juice) as this causes thermal heat damage.'
      ];
    } else if (isHydrocarbon) {
      actions = [
        'Ensure the patient is in an upright position to prevent aspiration.',
        'Administer fresh air and oxygen if available.',
        'Wash contaminated skin immediately with soap and water.'
      ];
      doNotDo = [
        'DO NOT INDUCE VOMITING! Paraffin has a low viscosity and high volatility; vomiting will cause severe chemical pneumonitis (lung damage).',
        'DO NOT perform gastric lavage.'
      ];
    } else if (queryStr.includes('mamba') || queryStr.includes('snake') || exposureRoute === 'BITE') {
      const isMamba = queryStr.includes('mamba');
      actions = [
        'Keep the patient completely still and calm. Movement speeds venom absorption.',
        'Apply a broad pressure immobilization bandage (similar to a sprain wrap) over the entire bitten limb (especially for neurotoxic snakebites).',
        'Immobilize the limb using a splint.',
        'Transport immediately to a hospital stocked with SAIMR Polyvalent Antivenom.'
      ];
      doNotDo = [
        'DO NOT apply a tight arterial tourniquet (this cuts off blood flow and causes tissue death/amputations).',
        'DO NOT cut the bite site or try to suck out the venom.',
        'DO NOT apply ice or chemical packs.',
        'DO NOT let the patient walk or run.'
      ];
    } else if (entry) {
      actions = [
        `Refer to the clinical protocol for ${entry.name}.`,
        'Remove any contaminated clothes and wash skin thoroughly with soap and water.',
        entry.management.split('.')[0] || 'Observe patient closely.'
      ];
      if (entry.doNotDo) {
        doNotDo = [entry.doNotDo];
      }
    }

    // Save audit log
    await prisma.queryAuditLog.create({
      data: {
        province: 'Harare', // Default or user-provided
        userType: 'PUBLIC',
        language: 'EN',
        queryCategory: entry?.category || 'TOXIN',
        riskLevel,
        wasEscalated: riskLevel === 'EMERGENCY' || riskLevel === 'HIGH',
        responseTime: 50,
      },
    });

    res.json({
      riskLevel,
      actions,
      doNotDo,
      hospitalAdvice,
      explanation,
      matchedEntry: entry ? {
        id: entry.id,
        name: entry.name,
        antidote: entry.antidote,
        localAvailability: entry.localAvailability,
        sources: JSON.parse(entry.sources)
      } : null
    });

  } catch (error: any) {
    console.error('Poison Help Wizard Error:', error);
    res.status(500).json({ error: 'Server error assessing exposure' });
  }
});

// Categories endpoint
router.get('/categories', (req, res) => {
  res.json({
    categories: [
      { id: 'DRUG', name: 'Medicines / Prescription Drugs', subcategories: ['Painkillers', 'Diabetic Drugs', 'Cardiovascular', 'Antibiotics', 'Sedatives'] },
      { id: 'HOUSEHOLD', name: 'Household Chemicals', subcategories: ['Bleach / Cleansers', 'Paraffin / Hydrocarbons', 'Acid / Drain cleaners', 'Cosmetics'] },
      { id: 'PESTICIDE', name: 'Pesticides / Agrochemicals', subcategories: ['Organophosphates', 'Zinc Phosphide (Rat Poison)', 'Paraquat Herbicide', 'Glyphosate'] },
      { id: 'PLANT', name: 'Plants & Mushrooms', subcategories: ['Elephant Ear Plant', 'Death Cap Mushroom', 'Castor Bean', 'Datura Stramonium'] },
      { id: 'ANIMAL', name: 'Snakes, Scorpions & Spiders', subcategories: ['Black Mamba', 'Puff Adder', 'Cobras', 'Thick-tailed Scorpion', 'Button Spider'] },
      { id: 'UNKNOWN', name: 'Unknown / Other substance', subcategories: ['Unidentified powder/liquid', 'Mixed ingestion'] }
    ]
  });
});

export default router;
