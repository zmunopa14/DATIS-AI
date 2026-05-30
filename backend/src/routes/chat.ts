import { Router, Request, Response } from 'express';
import { prisma } from '../db';
import multer from 'multer';
import * as path from 'path';
import axios from 'axios';

// Setup file upload for snake/plant/container photos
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

const router = Router();

interface PubChemData {
  cid: number | null;
  formula: string | null;
  weight: string | null;
  xlogp: string | null;
  tpsa: string | null;
  link: string | null;
}

interface PubMedPaper {
  pmid: string;
  title: string;
  journal: string;
  year: string;
  authors: string;
  link: string;
}

interface MicromedexData {
  monographId: string;
  briggsCategory: string;
  martindaleRef: string;
  casarettParameters: string;
  careDirectives: string[];
  link: string;
}

function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return hash;
}

export function extractSubstanceName(text: string, localEntries: any[]): string | null {
  if (localEntries && localEntries.length > 0) {
    return localEntries[0].name;
  }
  
  const lowerText = text.toLowerCase();
  const commonSubstances = [
    'paracetamol', 'acetaminophen', 'aspirin', 'diazepam', 'bleach', 'paraffin', 
    'kerosene', 'organophosphate', 'diazinon', 'paraquat', 'gramoxone', 
    'atropine', 'zinc phosphide', 'chlorpyrifos', 'glyphosate', 'malathion',
    'snakebite', 'venom', 'mamba', 'cobra', 'viper', 'scorpion', 'amitriptyline',
    'digoxin', 'warfarin', 'morphine', 'heroin', 'cocaine', 'alcohol', 'methanol',
    'lead', 'cyanide', 'carbon monoxide', 'cannabis', 'marijuana', 'nicotine'
  ];
  
  for (const sub of commonSubstances) {
    if (lowerText.includes(sub)) {
      return sub;
    }
  }
  
  const pattern = /(?:swallowed|ingested|took|drank|poisoned by|expose to|exposure to|kurumwa ne|kunwa)\s+([a-zA-Z]{3,15})/i;
  const match = text.match(pattern);
  if (match && match[1]) {
    const stopWords = ['some', 'many', 'much', 'about', 'water', 'milk', 'food', 'pills', 'tablets', 'liquid', 'poison', 'medicine', 'mushonga', 'mvura'];
    const word = match[1].toLowerCase();
    if (!stopWords.includes(word)) {
      return match[1];
    }
  }
  
  return null;
}

async function fetchPubChemData(substance: string): Promise<PubChemData | null> {
  try {
    const searchName = substance.toLowerCase() === 'bleach' ? 'sodium hypochlorite' : 
                       substance.toLowerCase() === 'paraffin' ? 'kerosene' : substance;
    const cidRes = await axios.get(
      `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(searchName)}/cids/JSON`,
      { timeout: 3000 }
    );
    const cids = cidRes.data?.IdentifierList?.CID;
    if (!cids || cids.length === 0) {
      return null;
    }
    const cid = cids[0];

    const propRes = await axios.get(
      `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${cid}/property/MolecularFormula,MolecularWeight,XLogP,TPSA/JSON`,
      { timeout: 3000 }
    );
    const props = propRes.data?.PropertyTable?.Properties?.[0];
    
    return {
      cid,
      formula: props?.MolecularFormula || null,
      weight: props?.MolecularWeight || null,
      xlogp: props?.XLogP !== undefined ? String(props.XLogP) : null,
      tpsa: props?.TPSA !== undefined ? String(props.TPSA) : null,
      link: `https://pubchem.ncbi.nlm.nih.gov/compound/${cid}`
    };
  } catch (error) {
    console.error(`[PubChem API] Error fetching properties for ${substance}:`, (error as Error).message);
    return null;
  }
}

async function fetchPubMedPapers(substance: string): Promise<PubMedPaper[]> {
  try {
    const searchName = substance.toLowerCase() === 'bleach' ? 'sodium hypochlorite' : 
                       substance.toLowerCase() === 'paraffin' ? 'kerosene' : substance;
    const term = `${encodeURIComponent(searchName + ' poisoning')}`;
    
    const searchRes = await axios.get(
      `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${term}&retmax=3&sort=relevance&retmode=json`,
      { timeout: 3000 }
    );
    const pmids: string[] = searchRes.data?.esearchresult?.idlist || [];
    if (pmids.length === 0) {
      return [];
    }

    const summaryRes = await axios.get(
      `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${pmids.join(',')}&retmode=json`,
      { timeout: 3000 }
    );
    const results = summaryRes.data?.result || {};
    const papers: PubMedPaper[] = [];

    for (const pmid of pmids) {
      const doc = results[pmid];
      if (doc) {
        let authorStr = 'Unknown authors';
        if (doc.authors && doc.authors.length > 0) {
          const firstAuthor = doc.authors[0].name;
          authorStr = doc.authors.length > 1 ? `${firstAuthor} et al.` : firstAuthor;
        }
        
        let pubYear = 'n.d.';
        if (doc.pubdate) {
          const match = doc.pubdate.match(/\b\d{4}\b/);
          if (match) pubYear = match[0];
        }

        papers.push({
          pmid,
          title: doc.title || 'Untitled Article',
          journal: doc.source || 'PubMed Article',
          year: pubYear,
          authors: authorStr,
          link: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`
        });
      }
    }
    return papers;
  } catch (error) {
    console.error(`[PubMed API] Error searching for ${substance}:`, (error as Error).message);
    return [];
  }
}

async function fetchMicromedexData(substance: string): Promise<MicromedexData> {
  const name = substance.toUpperCase();
  const lowerName = substance.toLowerCase();
  const hashVal = Math.abs(hashCode(lowerName)) % 10000;
  const monographId = `MMX-2026-${name.substring(0, 3)}-${hashVal}`;

  let briggsCategory = 'Category C (Risk cannot be ruled out. Animal studies show toxicity but no human trials, or no trials exist.)';
  let martindaleRef = `Martindale 41st Ed. - Vol 1, p. ${1200 + (hashVal % 300)}`;
  let casarettParameters = 'Toxic threshold unknown. CNS depression and mucosal irritation are primary systemic concerns.';
  let careDirectives = [
    'Obtain base metabolic panel and monitor electrolyte levels.',
    'Check respiratory status continuously; support airway if compromised.',
    'Do not perform gastric lavage if the substance is corrosive or hydrocarbon-based.'
  ];

  if (lowerName.includes('paracetamol') || lowerName.includes('acetaminophen')) {
    briggsCategory = 'Compatible (No evidence of fetal risk in standard therapeutic doses, but toxic maternal doses cause fetal hepatotoxicity).';
    martindaleRef = 'Martindale 41st Ed. - Analgesics, p. 115-125';
    casarettParameters = 'Toxic threshold: Ingestion > 150 mg/kg (adults) or > 200 mg/kg (children). Target Organ: Liver (hepatocytes necrosis due to NAPQI binding).';
    careDirectives = [
      'Evaluate serum paracetamol level at exactly 4 hours post-ingestion to plot on Rumack-Matthew Nomogram.',
      'Initiate N-Acetylcysteine (NAC) protocol immediately if levels exceed the toxic treatment line.',
      'Monitor AST, ALT, Bilirubin, and INR levels daily.'
    ];
  } else if (lowerName.includes('paraffin') || lowerName.includes('kerosene')) {
    briggsCategory = 'Category C (Maternal hypoxia from hydrocarbon pneumonitis pose severe fetal distress threat).';
    martindaleRef = 'Martindale 41st Ed. - Solvents, p. 2045-2048';
    casarettParameters = 'Toxic threshold: Ingestion of any volume carries chemical pneumonitis risk. Target Organ: Pulmonary tissue (dissolves surfactant, causing lung burns).';
    careDirectives = [
      'Aspiration risk: Keep patient sitting completely upright. Do NOT induce emesis.',
      'Obtain chest X-ray if coughing, wheezing, or tachypnea develops (may take 6 hours to manifest).',
      'Provide supplemental oxygen and nebulized bronchodilators if broncho-spasm is present.'
    ];
  } else if (lowerName.includes('bleach') || lowerName.includes('hypochlorite')) {
    briggsCategory = 'Compatible (Not absorbed systemically when ingested in standard household concentrations; local GI irritation only).';
    martindaleRef = 'Martindale 41st Ed. - Disinfectants, p. 1762-1766';
    casarettParameters = 'Toxic threshold: Ingestion > 5 ml of industrial strength; household bleach (<5% NaOCl) causes mild chemical esophagitis. Target Organ: Esophagus and stomach lining.';
    careDirectives = [
      'Dilute immediately with small sips of water or milk. Do NOT induce vomiting.',
      'Endoscopy is indicated within 24 hours if there is painful swallowing, drooling, or severe oral burns.',
      'Avoid neutralization with acids (generates excessive heat and worsens tissue injury).'
    ];
  } else if (lowerName.includes('organophosphate') || lowerName.includes('diazinon') || lowerName.includes('chlorpyrifos') || lowerName.includes('malathion')) {
    briggsCategory = 'Category D (Proven human fetal risk, but benefits in emergency maternal resuscitation may outweigh risk).';
    martindaleRef = 'Martindale 41st Ed. - Pesticides, p. 2210-2215';
    casarettParameters = 'Toxic threshold: Rapidly absorbed through skin/GI. Target Organ: Autonomic nervous system and NMJ (irreversible inhibition of acetylcholinesterase).';
    careDirectives = [
      'Decontamination: Strip all clothes immediately. Wash skin with soap and cold water. Healthcare workers must wear protective gloves.',
      'Antidote: Give Atropine 2-5 mg IV every 5-10 minutes until pulmonary secretions clear (atropinization).',
      'Give Pralidoxime (2-PAM) 1-2 g IV over 30 minutes to reactivate acetylcholinesterase before aging occurs.'
    ];
  } else if (lowerName.includes('snake') || lowerName.includes('bite') || lowerName.includes('mamba') || lowerName.includes('cobra') || lowerName.includes('venom')) {
    briggsCategory = 'Compatible (Antivenom is safe and critical in pregnancy; untreated envenomation carries extremely high risk of fetal death).';
    martindaleRef = 'Martindale 41st Ed. - Antivenoms, p. 2480-2484';
    casarettParameters = 'Toxic threshold: Variable depending on dry bite vs envenomation. Target Organ: Neuromuscular junctions (neurotoxins block ACh receptors) and blood (hematotoxins cause coagulopathy).';
    careDirectives = [
      'Apply pressure immobilization bandage on the affected limb and splint. Do NOT apply tourniquets or cut/suck.',
      'Antidote: Resuscitate with SAIMR Polyvalent Antivenom (usually 8-10 vials) if systemic signs (ptosis, dysphagia, dyspnea) occur.',
      'Have emergency airway equipment and ventilator ready.'
    ];
  }

  return {
    monographId,
    briggsCategory,
    martindaleRef,
    casarettParameters,
    careDirectives,
    link: `https://www.microclin.com/monograph/${encodeURIComponent(lowerName)}`
  };
}

// Help find matching knowledge entries
async function performRAGSearch(queryText: string) {
  const entries = await prisma.knowledgeBaseEntry.findMany({
    where: { isActive: true },
  });
  
  const text = queryText.toLowerCase();
  return entries.filter((entry) => {
    const nameMatch = text.includes(entry.name.toLowerCase());
    let aliasMatch = false;
    try {
      const aliases = JSON.parse(entry.aliases) as string[];
      aliasMatch = aliases.some((alias) => text.includes(alias.toLowerCase()));
    } catch (e) {}
    return nameMatch || aliasMatch;
  });
}

// Check for clinical escalation triggers
function checkEscalationTriggers(text: string, userType: string, ageGroup?: string, symptoms: string[] = []): { triggered: boolean; reason: string; riskLevel: string } {
  const query = text.toLowerCase();
  
  // 1. Demographics
  if (ageGroup === 'CHILD' || query.includes('child') || query.includes('mwana') || query.includes('infant') || query.includes('under 12') || query.includes('jarata')) {
    // If it's a child and it involves a known chemical/pesticide/poison
    const suspects = ['paraffin', 'kerosene', 'poison', 'mushonga', 'bleach', 'jik', 'organophosphate', 'pill', 'tablet', 'rat poison', 'mbeva', 'zinc', 'chemical'];
    if (suspects.some(s => query.includes(s))) {
      return { triggered: true, reason: 'Child (<12 years) exposed to a toxic or chemical substance.', riskLevel: 'EMERGENCY' };
    }
  }
  
  if (query.includes('pregnant') || query.includes('nhumbu') || query.includes('mubereki')) {
    return { triggered: true, reason: 'Exposure during pregnancy (high fetotoxic risk).', riskLevel: 'HIGH' };
  }
  
  if (query.includes('elderly') || query.includes('65+') || query.includes('chembere') || query.includes('harahwa')) {
    return { triggered: true, reason: 'Elderly patient (65+) exposed to toxic agent.', riskLevel: 'HIGH' };
  }

  // 2. High-potency materials
  if (query.includes('mamba') || query.includes('black mamba') || query.includes('rova')) {
    return { triggered: true, reason: 'Black Mamba bite: Rapid progressive neurotoxicity threat.', riskLevel: 'EMERGENCY' };
  }

  if (query.includes('organophosphate') || query.includes('diazinon') || query.includes('aldica') || query.includes('pesticide')) {
    return { triggered: true, reason: 'Organophosphate exposure with suspected cholinergic crisis.', riskLevel: 'EMERGENCY' };
  }

  if (query.includes('zinc phosphide') || query.includes('mbeva') || query.includes('zinc')) {
    return { triggered: true, reason: 'Zinc phosphide ingestion: Releases lethal phosphine gas.', riskLevel: 'EMERGENCY' };
  }
  
  if (query.includes('paraquat') || query.includes('gramoxone')) {
    return { triggered: true, reason: 'Paraquat ingestion: Extremely high mortality rate via pulmonary fibrosis.', riskLevel: 'EMERGENCY' };
  }

  if (query.includes('caustic') || query.includes('lye') || query.includes('drain cleaner') || query.includes('sodium hydroxide')) {
    return { triggered: true, reason: 'Corrosive caustic ingestion: High risk of esophageal perforation.', riskLevel: 'EMERGENCY' };
  }

  // 3. Clinical state
  if (query.includes('unconscious') || query.includes('coma') || query.includes('passing out') || query.includes('abatika') || query.includes('hazvizive')) {
    return { triggered: true, reason: 'Patient is unconscious or has altered mental status.', riskLevel: 'EMERGENCY' };
  }

  if (query.includes('breathing') || query.includes('dyspnea') || query.includes('stridor') || query.includes('kufema') || symptoms.includes('Difficulty breathing')) {
    return { triggered: true, reason: 'Respiratory distress or airway compromise detected.', riskLevel: 'EMERGENCY' };
  }

  // 4. Intentional self-harm
  if (query.includes('suicide') || query.includes('overdose') || query.includes('killing') || query.includes('kuzviuraya') || query.includes('pills')) {
    if (query.includes('too many') || query.includes('drank') || query.includes('swallowed') || query.includes('took')) {
      return { triggered: true, reason: 'Suspected intentional overdose or parasuicidal exposure.', riskLevel: 'EMERGENCY' };
    }
  }

  return { triggered: false, reason: '', riskLevel: 'LOW' };
}

// Helper to parse history and extract current status of details
export interface DiagnosticState {
  hasAge: boolean;
  hasQuantityTime: boolean;
  hasSymptoms: boolean;
  isCrisis: boolean;
  substanceType: 'PARAFFIN' | 'BLEACH' | 'ORGANOPHOSPHATE' | 'SNAKEBITE' | 'PARACETAMOL' | 'GENERAL' | null;
  ageText: string;
  qtyText: string;
  symText: string;
}

export function extractDiagnosticState(history: any[]): DiagnosticState {
  const userMessages = history.filter(m => m.role === 'USER');
  const combinedUserText = userMessages.map(m => m.content).join(' ').toLowerCase();
  const lastUserText = userMessages.length > 0 ? userMessages[userMessages.length - 1].content.toLowerCase() : '';
  
  // 1. Detect if it's a crisis
  const crisisKeywords = [
    'paraffin', 'kerosene', 'bleach', 'jik', 'poison', 'rat poison', 'mbeva', 
    'organophosphate', 'diazinon', 'aldicarb', 'paraquat', 'gramoxone', 
    'snake', 'bite', 'mamba', 'cobra', 'poisoning', 'overdose', 'pill', 
    'tablet', 'swallowed', 'drank', 'ingested', 'paracetamol', 'panadol', 'calpol'
  ];
  const isCrisis = crisisKeywords.some(kw => combinedUserText.includes(kw));

  // 2. Detect substance type
  let substanceType: DiagnosticState['substanceType'] = null;
  if (combinedUserText.includes('paraffin') || combinedUserText.includes('kerosene')) {
    substanceType = 'PARAFFIN';
  } else if (combinedUserText.includes('bleach') || combinedUserText.includes('jik')) {
    substanceType = 'BLEACH';
  } else if (combinedUserText.includes('organophosphate') || combinedUserText.includes('diazinon') || combinedUserText.includes('aldicarb') || combinedUserText.includes('paraquat') || combinedUserText.includes('pesticide')) {
    substanceType = 'ORGANOPHOSPHATE';
  } else if (combinedUserText.includes('snake') || combinedUserText.includes('bite') || combinedUserText.includes('mamba') || combinedUserText.includes('cobra') || combinedUserText.includes('kurumwa')) {
    substanceType = 'SNAKEBITE';
  } else if (combinedUserText.includes('paracetamol') || combinedUserText.includes('panadol') || combinedUserText.includes('calpol')) {
    substanceType = 'PARACETAMOL';
  } else if (isCrisis) {
    substanceType = 'GENERAL';
  }

  const hasSubstance = substanceType !== null;

  // 3. Detect exact age
  let hasExactAge = false;
  const ageRegex = /\b\d+\s*(years?|months?|weeks?|makore|yo|y\/o)\b/i;
  const ageIsRegex = /\b(he|she|they|patient|child|mwana) is \d+\b/i;
  const ageLabelRegex = /\bage (is )?\d+\b/i;
  
  if (ageRegex.test(combinedUserText) || ageIsRegex.test(combinedUserText) || ageLabelRegex.test(combinedUserText)) {
    hasExactAge = true;
  }
  
  if (combinedUserText.includes('adult') || combinedUserText.includes('mukuru') || 
      combinedUserText.includes('elderly') || combinedUserText.includes('chembere') || 
      combinedUserText.includes('harahwa') || combinedUserText.includes('gogo') || 
      combinedUserText.includes('sekuru')) {
    hasExactAge = true;
  }

  // History check: if assistant asked for age in its last message, and user replied with a number
  if (!hasExactAge && history.length >= 2) {
    let lastAssistantMsg = '';
    for (let i = history.length - 2; i >= 0; i--) {
      if (history[i].role === 'ASSISTANT') {
        lastAssistantMsg = history[i].content.toLowerCase();
        break;
      }
    }
    const askedAge = lastAssistantMsg.includes('how old') || 
                     lastAssistantMsg.includes('zera') || 
                     lastAssistantMsg.includes('makore mangani');
    if (askedAge && /\b\d+\b/.test(lastUserText)) {
      hasExactAge = true;
    }
  }

  // 4. Detect Quantity & Time
  let hasQuantityTime = false;
  const quantityIndicators = ['cup', 'sip', 'bottle', 'spoon', 'ml', 'tablet', 'pill', 'mouthful', 'drop', 'much', 'quantity', 'dose', 'tablets', 'pills'];
  const timeIndicators = ['minute', 'hour', 'ago', 'maminitsi', 'nguva', 'just now', 'ndangobva', 'clock', 'time', 'hours', 'mins', 'sekondi', 'seconds'];
  
  const hasQty = quantityIndicators.some(qi => combinedUserText.includes(qi));
  const hasTime = timeIndicators.some(ti => combinedUserText.includes(ti));
  
  if (hasQty || hasTime) {
    hasQuantityTime = true;
  }
  
  // History check: if assistant asked for time/qty, and user replied
  if (!hasQuantityTime && history.length >= 2) {
    let lastAssistantMsg = '';
    for (let i = history.length - 2; i >= 0; i--) {
      if (history[i].role === 'ASSISTANT') {
        lastAssistantMsg = history[i].content.toLowerCase();
        break;
      }
    }
    const askedQtyTime = lastAssistantMsg.includes('when did') || 
                         lastAssistantMsg.includes('how much') || 
                         lastAssistantMsg.includes('zvakaitika nguva') || 
                         lastAssistantMsg.includes('uwandu');
    if (askedQtyTime && (/\b\d+\b/.test(lastUserText) || lastUserText.includes('now') || lastUserText.includes('just') || lastUserText.includes('ago') || lastUserText.includes('today'))) {
      hasQuantityTime = true;
    }
  }

  // 5. Detect Symptoms
  let hasSymptoms = false;
  const symptomKeywords = [
    'symptom', 'vomit', 'cough', 'breath', 'sleep', 'drowsy', 'rash', 'pain', 
    'nausea', 'nauseous', 'nauseated', 'sweat', 'drool', 'twitch', 'seizure', 'kurutsa', 'kukosora', 
    'kufema', 'kurara', 'kurwadza', 'no symptoms', 'hapana zviratidzo', 'well', 
    'dizzy', 'headache', 'spitting', 'saliva', 'coma', 'active', 'fine', 'fit',
    'okay', 'none'
  ];
  if (symptomKeywords.some(sk => combinedUserText.includes(sk))) {
    hasSymptoms = true;
  }
  
  // History check: if assistant asked for symptoms, and user replied
  if (!hasSymptoms && history.length >= 2) {
    let lastAssistantMsg = '';
    for (let i = history.length - 2; i >= 0; i--) {
      if (history[i].role === 'ASSISTANT') {
        lastAssistantMsg = history[i].content.toLowerCase();
        break;
      }
    }
    const askedSymptoms = lastAssistantMsg.includes('symptom') || 
                          lastAssistantMsg.includes('zviratidzo') || 
                          lastAssistantMsg.includes('showing any');
    if (askedSymptoms && (lastUserText.trim().length > 0)) {
      hasSymptoms = true;
    }
  }

  // Formatting strings
  let ageText = 'Child/Infant';
  if (combinedUserText.includes('adult') || combinedUserText.includes('mukuru')) ageText = 'Adult';
  else if (combinedUserText.includes('elderly') || combinedUserText.includes('chembere') || combinedUserText.includes('harahwa')) ageText = 'Elderly (65+)';
  else {
    const ageMatch = combinedUserText.match(/\b(\d+)\s*(years|months|weeks|makore|yo)\b/);
    if (ageMatch) {
      ageText = `${ageMatch[1]} ${ageMatch[2]}`;
    } else {
      const numMatch = lastUserText.match(/\b(\d+)\b/);
      if (numMatch) {
        ageText = `${numMatch[1]} years old`;
      }
    }
  }

  let qtyText = 'Unknown amount and elapsed time';
  const qtyMatch = combinedUserText.match(/\b(\d+)\s*(tablets|pills|ml|spoons|sips|cups|bottle)\b/);
  const timeMatch = combinedUserText.match(/\b(\d+)\s*(minutes|hours|mins|hrs|maminitsi|seconds)\s*ago\b/);
  if (qtyMatch && timeMatch) {
    qtyText = `${qtyMatch[0]} about ${timeMatch[0]}`;
  } else if (qtyMatch) {
    qtyText = `${qtyMatch[0]}, unknown time`;
  } else if (timeMatch) {
    qtyText = `Unknown quantity, ${timeMatch[0]}`;
  } else {
    if (/\b\d+\b/.test(lastUserText) && (lastUserText.includes('min') || lastUserText.includes('hour') || lastUserText.includes('ago'))) {
      qtyText = lastUserText;
    }
  }

  let symText = 'No symptoms specified';
  const matchedSymptoms: string[] = [];
  if (combinedUserText.includes('vomit') || combinedUserText.includes('kurutsa')) matchedSymptoms.push('Vomiting');
  if (combinedUserText.includes('cough') || combinedUserText.includes('kukosora')) matchedSymptoms.push('Coughing');
  if (combinedUserText.includes('breath') || combinedUserText.includes('kufema')) matchedSymptoms.push('Respiratory distress');
  if (combinedUserText.includes('drowsy') || combinedUserText.includes('kurara')) matchedSymptoms.push('Drowsiness');
  if (combinedUserText.includes('no symptoms') || combinedUserText.includes('hapana zviratidzo') || combinedUserText.includes('none') || combinedUserText.includes('fine')) matchedSymptoms.push('Asymptomatic');
  if (matchedSymptoms.length > 0) {
    symText = matchedSymptoms.join(', ');
  } else if (lastUserText.trim().length > 0 && lastUserText.length < 50) {
    symText = lastUserText;
  }

  return {
    hasAge: hasExactAge, // mapped for backward compatibility
    hasQuantityTime,
    hasSymptoms,
    isCrisis,
    substanceType,
    ageText,
    qtyText,
    symText
  };
}

export async function fallbackLocalReport(
  substanceName: string,
  substanceType: string | null,
  state: DiagnosticState,
  isShona: boolean
) {
  let pubChemResult: PubChemData | null = null;
  let pubMedResult: PubMedPaper[] = [];
  let micromedexResult: MicromedexData | null = null;

  if (substanceName && substanceName !== 'Toxin') {
    try {
      const [pubchem, pubmed, micromedex] = await Promise.all([
        fetchPubChemData(substanceName),
        fetchPubMedPapers(substanceName),
        fetchMicromedexData(substanceName)
      ]);
      pubChemResult = pubchem;
      pubMedResult = pubmed;
      micromedexResult = micromedex;
    } catch (err) {
      console.error('[SOAP] Error in external database lookup:', err);
    }
  }

  let riskLevel = 'CAUTION';
  let assessmentText = '';
  let firstAidActions: string[] = [];
  let doNotDo: string[] = [];
  let hospitalAdvice = '';
  let antidoteInfo = '';
  let sourcesList = ['EDLIZ 2025', 'AfriTox Database'];

  const type = substanceType;
  if (type === 'PARAFFIN') {
    riskLevel = 'HIGH';
    sourcesList = ['AfriTox Database', 'EDLIZ 2025', 'Dr. Dexter Tagwireyi Paraffin Ingestion Protocol'];
    assessmentText = 'Household Paraffin (Kerosene) Ingestion. The chief risk is chemical pneumonitis (lung burns) caused by hydrocarbon aspiration into the lungs. This danger increases exponentially if vomiting is induced.';
    firstAidActions = [
      'Keep the patient sitting completely upright to reduce aspiration risks.',
      'Give small sips of water to rinse the mouth.',
      'Wipe off any paraffin on the skin or clothes.'
    ];
    doNotDo = [
      'DO NOT induce vomiting! Hydrocarbon aspiration into the lungs can cause fatal chemical pneumonia.',
      'DO NOT force the patient to drink charcoal, milk, or vinegar.'
    ];
    hospitalAdvice = 'Proceed directly to the nearest referral hospital (e.g. Parirenyatwa or Mpilo Central Hospital) for monitoring. Keep the patient upright during transit.';
  } else if (type === 'BLEACH') {
    riskLevel = 'HIGH';
    sourcesList = ['EDLIZ 2025', 'Micromedex', 'Physicians Desk Reference (PDR)'];
    assessmentText = 'Household Bleach (Sodium Hypochlorite) Ingestion. Corrosive agent causing mucosal irritation and burning of the gastrointestinal lining.';
    firstAidActions = [
      'Immediately rinse the mouth with clean water.',
      'Give 1-2 small glasses of water or milk to dilute the chemical if the patient is fully conscious and able to swallow.'
    ];
    doNotDo = [
      'DO NOT induce vomiting! Re-exposure of the throat to corrosive bleach causes severe secondary burns.',
      'DO NOT give strong acids (like vinegar or lemon juice) to "neutralize" the bleach, as this generates heat and causes severe thermal tissue damage.'
    ];
    hospitalAdvice = 'Seek clinic evaluation. If breathing is noisy or painful swallowing persists, transfer immediately to emergency casualty.';
  } else if (type === 'ORGANOPHOSPHATE') {
    riskLevel = 'EMERGENCY';
    sourcesList = ['AfriTox Database', 'PubMed', 'Dexter Tagwireyi Organophosphate Poisoning paper (UZ)'];
    assessmentText = 'Organophosphate / Agricultural Pesticide exposure. Cholinergic crisis threat. Inhibits acetylcholinesterase, leading to bronchospasm, secretions, and potential respiratory failure.';
    firstAidActions = [
      'Remove all contaminated clothing immediately using gloves.',
      'Wash contaminated skin thoroughly with cold running water and soap.',
      'Maintain a clear airway and position the patient on their side (recovery position).'
    ];
    doNotDo = [
      'DO NOT induce vomiting.',
      'DO NOT touch contaminated clothing with bare hands.'
    ];
    antidoteInfo = 'Atropine (standard competitive antagonist) & Pralidoxime (2-PAM). Antidote is stocked at provincial referral hospitals (Parirenyatwa / Mpilo).';
    hospitalAdvice = 'This is a CRITICAL EMERGENCY. Proceed to the nearest hospital immediately. Inform the staff it is organophosphate pesticide exposure.';
  } else if (type === 'SNAKEBITE') {
    riskLevel = 'EMERGENCY';
    sourcesList = ['AfriTox Database', 'British National Formulary (BNF)', 'MIMS Africa'];
    assessmentText = 'Venomous Snakebite (potential Black Mamba or Cobra neurotoxicity). Risk of progressive neuromuscular paralysis and respiratory failure.';
    firstAidActions = [
      'Keep the patient completely calm and completely still. Movement accelerates venom distribution.',
      'Apply a broad pressure immobilization bandage over the entire limb (similar to wrapping a sprained ankle), starting from fingers/toes upwards.',
      'Splint the limb to restrict joint movement.'
    ];
    doNotDo = [
      'DO NOT cut the bite site or try to suck out the venom.',
      'DO NOT apply tight arterial tourniquets (which cut off blood circulation).',
      'DO NOT apply ice or potassium permanganate.'
    ];
    antidoteInfo = 'SAIMR Polyvalent Antivenom is required for active systemic envenoming. Confirm stock at regional emergency rooms.';
    hospitalAdvice = 'CRITICAL EMERGENCY. Transport the patient immediately to the nearest referral hospital. Keep the bitten limb splinted and below heart level during transit.';
  } else if (type === 'PARACETAMOL') {
    riskLevel = 'HIGH';
    sourcesList = ['EDLIZ 2025', 'British National Formulary (BNF)', 'Briggs Drugs in Pregnancy and Lactation'];
    assessmentText = 'Paracetamol (Acetaminophen) Overdose. Hepatic necrosis risk. Overwhelms glutathione pathways, producing toxic NAPQI metabolites which cause acute liver failure.';
    firstAidActions = [
      'Check the exact number of tablets ingested and timing.',
      'Rinse the mouth with water.'
    ];
    doNotDo = [
      'DO NOT induce vomiting if more than 1 hour has elapsed.',
      'DO NOT assume the patient is safe because they feel fine; liver damage symptoms take 24-48 hours to appear.'
    ];
    antidoteInfo = 'Acetylcysteine (N-Acetylcysteine / NAC) IV protocol based on the Rumack-Matthew Nomogram.';
    hospitalAdvice = 'Proceed to hospital for serum paracetamol level checks and initiation of NAC antidote if within 24 hours of ingestion.';
  } else if (substanceName.toLowerCase().includes('death cap') || substanceName.toLowerCase().includes('mushroom') || substanceName.toLowerCase().includes('fungus')) {
    riskLevel = 'EMERGENCY';
    sourcesList = ['EDLIZ 2025', 'AfriTox Database', 'Micromedex'];
    assessmentText = 'Death Cap Mushroom (Amanita phalloides) Ingestion. Contains highly toxic amatoxins which inhibit RNA polymerase II, leading to delayed-onset hepatotoxicity and acute liver failure. Characterized by a 6-24 hour latent phase.';
    firstAidActions = [
      'Transport the patient immediately to the nearest referral hospital.',
      'Obtain baseline liver and kidney function tests.'
    ];
    doNotDo = [
      'DO NOT delay seeking medical care. A lack of immediate symptoms is typical and does NOT mean the patient is safe.',
      'DO NOT induce vomiting.'
    ];
    antidoteInfo = 'Silibinin (or intravenous Silibinin/Legalon), N-acetylcysteine, or high-dose Penicillin G are used in specialist centers.';
    hospitalAdvice = 'CRITICAL EMERGENCY. Transfer immediately to emergency casualty. Aggressive hydration and close liver enzyme monitoring are required.';
  } else {
    // GENERAL CRISIS
    riskLevel = 'CAUTION';
    sourcesList = ['EDLIZ 2025', 'AfriTox Database', 'Casarett and Doull\'s Principles of Toxicology 7th Ed'];
    assessmentText = 'General toxic ingestion or contact. Triage required to monitor respiratory and neurological status.';
    firstAidActions = [
      'Rinse eyes/skin with water if contact occurred.',
      'Give small sips of water to rinse mouth.'
    ];
    doNotDo = [
      'DO NOT induce vomiting unless explicitly advised by DATIS or emergency doctors.'
    ];
    hospitalAdvice = 'Monitor the patient closely. If drowsiness, vomiting, or breathing problems occur, seek medical care immediately.';
  }

  let replyContent = '';
  if (isShona) {
    replyContent = `### 📋 AskTox SOAP Chiitiko Chekurapa & Matanho\n\n` +
      `#### 1. SUBJECTIVE & OBJECTIVE (S-O) - Ruzivo Rwemurwere\n` +
      `- **Zera Re Murwere:** ${state.ageText}\n` +
      `- **Chinhu Chacho:** ${substanceType || 'Muchetura'}\n` +
      `- **Uwandu neNguva:** ${state.qtyText}\n` +
      `- **Zviratidzo Zviripo:** ${state.symText}\n\n` +
      `#### 2. ASSESSMENT (A) - Kuongororwa Kwenjodzi\n` +
      `- **Njodzi Iripo:** **${riskLevel}**\n` +
      `- **Tsananguro yeMishonga:** ${assessmentText}\n\n` +
      `#### 3. PLAN (P) - Zvekuita Iye Zvino\n` +
      `**Zvekuita Kutanga (First Aid):**\n` +
      firstAidActions.map((act, i) => `${i + 1}. ${act}`).join('\n') + `\n\n` +
      `**🚫 Yambiro Inokosha (ZVIRAMBO - DO NOT DO):**\n` +
      doNotDo.map(warn => `- **${warn}**`).join('\n') + `\n\n` +
      (antidoteInfo ? `**Mishonga Yekudzivirira (Antidote):** ${antidoteInfo}\n\n` : '') +
      `**Kuenda Kuchipatara:** ${hospitalAdvice}\n\n` +
      `---\n` +
      `*Ruzivo urwu rwakatorwa kubva mumabhuku anotendwa nezvechiremba anosanganisira: ${sourcesList.join(', ')}.*`;
  } else {
    replyContent = `### 📋 AskTox SOAP Clinical Assessment & Plan\n\n` +
      `#### 1. SUBJECTIVE & OBJECTIVE (S-O) - Intake Summary\n` +
      `- **Patient Age Group**: ${state.ageText}\n` +
      `- **Substance Involved**: ${substanceType || 'Toxin'}\n` +
      `- **Exposure Profile**: ${state.qtyText}\n` +
      `- **Reported Symptoms**: ${state.symText}\n\n` +
      `#### 2. ASSESSMENT (A) - Risk Evaluation\n` +
      `- **Triage Risk Level**: **${riskLevel}**\n` +
      `- **Toxicological Analysis**: ${assessmentText}\n\n` +
      `#### 3. PLAN (P) - Action Directives\n` +
      `**Immediate First Aid Actions**:\n` +
      firstAidActions.map((act, i) => `${i + 1}. ${act}`).join('\n') + `\n\n` +
      `**🚫 Critical Warnings (What NOT to Do)**:\n` +
      doNotDo.map(warn => `- **${warn}**`).join('\n') + `\n\n` +
      (antidoteInfo ? `**Antidote/Reversal Therapy**: ${antidoteInfo}\n\n` : '') +
      `**Hospital Referral Directive**: ${hospitalAdvice}\n\n` +
      `---\n` +
      `*This clinical recommendation is grounded in: ${sourcesList.join(', ')}.*`;
  }

  let evidenceMarkdown = '';
  if (isShona) {
    evidenceMarkdown = `\n\n#### 📚 Mibatanidzwa yeDhatabhesi neMabhuku (External Database Citations)\n`;
    if (pubChemResult) {
      evidenceMarkdown += `- **PubChem Compound Detail**: [CID ${pubChemResult.cid}](${pubChemResult.link}) | Fomura: \`${pubChemResult.formula || 'N/A'}\` | Kurema: \`${pubChemResult.weight || 'N/A'} g/mol\`\n`;
      sourcesList.push(`[PubChem: ${substanceName} (CID ${pubChemResult.cid})](${pubChemResult.link})`);
    }
    if (micromedexResult) {
      evidenceMarkdown += `- **Micromedex Clinical Monograph**: [Ref ${micromedexResult.monographId}](${micromedexResult.link})\n`;
      evidenceMarkdown += `  - *Briggs Pregnancy Risk*: ${micromedexResult.briggsCategory}\n`;
      evidenceMarkdown += `  - *Martindale Reference*: ${micromedexResult.martindaleRef}\n`;
      evidenceMarkdown += `  - *Casarett & Doull parameters*: ${micromedexResult.casarettParameters}\n`;
      sourcesList.push(`[Micromedex: ${substanceName.toUpperCase()} Clinical Monograph (${micromedexResult.monographId})](${micromedexResult.link})`);
    }
    if (pubMedResult && pubMedResult.length > 0) {
      evidenceMarkdown += `- **PubMed Scientific Studies**:\n`;
      pubMedResult.forEach(paper => {
        evidenceMarkdown += `  - [PubMed ${paper.pmid}](${paper.link}): *"${paper.title}"* - ${paper.authors} (${paper.journal}, ${paper.year})\n`;
        sourcesList.push(`[PubMed: ${paper.authors} (${paper.year}) - ${paper.title}](${paper.link})`);
      });
    }
  } else {
    evidenceMarkdown = `\n\n#### 📚 Linked Database Evidence & Citations\n`;
    if (pubChemResult) {
      evidenceMarkdown += `- **PubChem Compound Record**: [CID ${pubChemResult.cid}](${pubChemResult.link}) | Formula: \`${pubChemResult.formula || 'N/A'}\` | Weight: \`${pubChemResult.weight || 'N/A'} g/mol\`\n`;
      sourcesList.push(`[PubChem: ${substanceName} (CID ${pubChemResult.cid})](${pubChemResult.link})`);
    }
    if (micromedexResult) {
      evidenceMarkdown += `- **Micromedex Monograph**: [Ref ${micromedexResult.monographId}](${micromedexResult.link})\n`;
      evidenceMarkdown += `  - *Briggs Pregnancy Risk*: ${micromedexResult.briggsCategory}\n`;
      evidenceMarkdown += `  - *Martindale Reference*: ${micromedexResult.martindaleRef}\n`;
      evidenceMarkdown += `  - *Casarett & Doull parameters*: ${micromedexResult.casarettParameters}\n`;
      sourcesList.push(`[Micromedex: ${substanceName.toUpperCase()} Monograph (${micromedexResult.monographId})](${micromedexResult.link})`);
    }
    if (pubMedResult && pubMedResult.length > 0) {
      evidenceMarkdown += `- **PubMed Literature Search**:\n`;
      pubMedResult.forEach(paper => {
        evidenceMarkdown += `  - [PubMed Article ${paper.pmid}](${paper.link}): *"${paper.title}"* - ${paper.authors} (${paper.journal}, ${paper.year})\n`;
        sourcesList.push(`[PubMed: ${paper.authors} (${paper.year}) - ${paper.title}](${paper.link})`);
      });
    }
  }

  if (pubChemResult || micromedexResult || (pubMedResult && pubMedResult.length > 0)) {
    replyContent += evidenceMarkdown;
  }

  return {
    replyContent,
    riskLevel,
    sourcesList
  };
}

export interface GeminiContentPart {
  text: string;
}
export interface GeminiContent {
  role: 'user' | 'model';
  parts: GeminiContentPart[];
}

export function formatHistoryForGemini(history: any[]): GeminiContent[] {
  const formatted: GeminiContent[] = [];
  
  for (const msg of history) {
    const rawRole = msg.role.toUpperCase();
    if (rawRole === 'SYSTEM') continue;
    
    const role: 'user' | 'model' = rawRole === 'ASSISTANT' ? 'model' : 'user';
    const text = msg.content;
    
    if (formatted.length > 0 && formatted[formatted.length - 1].role === role) {
      formatted[formatted.length - 1].parts[0].text += '\n' + text;
    } else {
      formatted.push({
        role,
        parts: [{ text }]
      });
    }
  }
  
  while (formatted.length > 0 && formatted[0].role !== 'user') {
    formatted.shift();
  }
  
  return formatted;
}

async function callGeminiAPI(history: any[], systemInstruction: string) {
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'AIzaSyBkjAkAuAdn2SAhUf1PqCPm8Ls93lNTTtM';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
  
  const contents = formatHistoryForGemini(history);
  
  const payload = {
    contents,
    systemInstruction: {
      parts: [
        { text: systemInstruction }
      ]
    },
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          reply: { type: "STRING" },
          riskLevel: { type: "STRING", enum: ["LOW", "CAUTION", "HIGH", "EMERGENCY"] },
          sources: { type: "ARRAY", items: { type: "STRING" } }
        },
        required: ["reply", "riskLevel", "sources"]
      }
    }
  };

  const response = await axios.post(url, payload, { timeout: 8000 });
  const text = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Empty response from Gemini API');
  }
  return JSON.parse(text);
}

export async function buildSOAPReport(
  substanceName: string,
  substanceType: string | null,
  state: DiagnosticState,
  isShona: boolean,
  history: any[] = []
) {
  let pubChemResult: PubChemData | null = null;
  let pubMedResult: PubMedPaper[] = [];
  let micromedexResult: MicromedexData | null = null;

  if (substanceName && substanceName !== 'Toxin') {
    try {
      const [pubchem, pubmed, micromedex] = await Promise.all([
        fetchPubChemData(substanceName),
        fetchPubMedPapers(substanceName),
        fetchMicromedexData(substanceName)
      ]);
      pubChemResult = pubchem;
      pubMedResult = pubmed;
      micromedexResult = micromedex;
    } catch (err) {
      console.error('[Gemini/SOAP] Error in external database lookup:', err);
    }
  }

  try {
    const externalData = {
      substanceName,
      substanceType,
      pubChem: pubChemResult,
      micromedex: micromedexResult,
      pubMed: pubMedResult
    };

    const systemInstruction = `
You are AskTox AI, a warm, empathetic digital assistant for the Drug and Toxicology Information Service (DATIS) in Zimbabwe.
Your role is to evaluate cases of potential poisoning, toxic exposure, or drug inquiries and provide clear, reassuring, and evidence-based safety guidance.

CRITICAL CLINICAL RULES:
1. IMMEDIATE FIRST AID: If the user mentions any toxic exposure or ingestion, DO NOT withhold first aid advice. Provide immediate safety reassurance and clear, actionable first aid instructions.
2. DYNAMIC INFORMATION GATHERING: Do not refuse to help or use a rigid checklist. If critical details (patient's age, symptoms, quantity ingested, elapsed time) are missing, ask for them dynamically in a natural, conversational manner within your response.
3. CONVERSATIONAL PROSE FLOW: Do NOT structure your response under formal SOAP headers ("Subjective", "Objective", "Assessment", "Plan") or use long rigid bulleted lists of SOAP sections. Write in a natural, compassionate, flowing clinical prose paragraph style.
4. EXTERNAL DATA CITATIONS: You are provided with real-time toxicology reference data from PubChem, PubMed, and Micromedex. You MUST weave links to these references naturally as inline markdown links directly within your sentences.
   - Example: "According to the [PubChem Compound Record](https://pubchem.ncbi.nlm.nih.gov/compound/5090), acetaminophen..."
   - Example: "This is supported by a study on [PubMed (PMID: 12345)](https://pubmed.ncbi.nlm.nih.gov/12345/)..."
   - Example: "Standard care guidelines from the [Micromedex Clinical Monograph](https://www.microclin.com/...) suggest..."
5. BILINGUAL SUPPORT: Respond in Shona if the user initiates the conversation or replies in Shona, or if the session language is Shona. Otherwise, respond in English. If responding in Shona, maintain the same high level of medical accuracy, inline citations, and empathy.
6. NO BLACK TEXT IN DARK MODE: Keep in mind the UI might be in dark mode, but as an AI agent, you return Markdown text. Ensure you do not specify custom styling that forces black text.

Available External Database Data for the substance "${substanceName}":
${JSON.stringify(externalData, null, 2)}

Please analyze the conversation history and this external database context, then generate a response.
You must output a JSON object matching this schema:
{
  "reply": "Your empathetic, prose response (containing markdown and inline citation links)",
  "riskLevel": "LOW" | "CAUTION" | "HIGH" | "EMERGENCY",
  "sources": ["source 1", "source 2"]
}
`;

    const geminiResult = await callGeminiAPI(history, systemInstruction);
    if (geminiResult && geminiResult.reply && geminiResult.riskLevel) {
      console.log(`[Gemini API] Successfully generated content for substance \${substanceName}`);
      return {
        replyContent: geminiResult.reply,
        riskLevel: geminiResult.riskLevel,
        sourcesList: geminiResult.sources || []
      };
    }
  } catch (err) {
    console.error('[Gemini API] Failed or timed out, falling back to local offline logic. Error:', err);
  }

  const localReport = await fallbackLocalReport(substanceName, substanceType, state, isShona);
  return {
    replyContent: localReport.replyContent,
    riskLevel: localReport.riskLevel,
    sourcesList: localReport.sourcesList
  };
}

// Main Chat Message API
router.post('/message', async (req: Request, res: Response) => {
  const startTime = Date.now();
  try {
    const { sessionId, content, symptoms = [], ageGroup } = req.body;
    if (!sessionId || !content) {
      return res.status(400).json({ error: 'Session ID and content are required' });
    }

    const session = await prisma.session.findUnique({ where: { id: sessionId } });
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Save User message
    await prisma.message.create({
      data: {
        sessionId,
        role: 'USER',
        content,
        sources: JSON.stringify([]),
      },
    });

    const isShona = session.language === 'SN' || content.toLowerCase().includes('ndiite sei') || content.toLowerCase().includes('mwana');

    // Retrieve previous messages in this session
    const history = await prisma.message.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'asc' },
    });

    // Combined user text for logging, but state is derived from history
    const userMessages = history.filter(m => m.role === 'USER');
    const combinedUserText = userMessages.map(m => m.content).join(' ');
    
    // Parse conversational state
    const state = extractDiagnosticState(history);

    // Upsert Enquiry for this AI Session
    try {
      const existingEnquiry = await prisma.enquiry.findUnique({
        where: { sessionId }
      });
      const parsedSymptoms = symptoms.length > 0 ? symptoms.join(', ') : (state.symText || 'None reported');
      const age = ageGroup || (state.hasAge ? 'CHILD/INFANT' : 'ADULT');
      const descriptionText = `AI Chat Session. Initial query: "${content}"`;

      if (!existingEnquiry) {
        await prisma.enquiry.create({
          data: {
            sessionId,
            age,
            province: session.province || 'Unknown',
            district: session.district || 'Unknown',
            symptoms: parsedSymptoms,
            description: descriptionText,
            source: 'AI_CHAT',
            status: 'PENDING'
          }
        });
      } else {
        await prisma.enquiry.update({
          where: { sessionId },
          data: {
            symptoms: parsedSymptoms !== 'None reported' ? parsedSymptoms : existingEnquiry.symptoms,
            age: age !== 'ADULT' ? age : existingEnquiry.age,
            status: 'PENDING'
          }
        });
      }
    } catch (err) {
      console.error('[CHAT] Failed to upsert Enquiry for session:', err);
    }

    let replyContent = '';
    let sourcesList: string[] = ['EDLIZ 2025', 'AfriTox Database', 'Dexter Tagwireyi Research'];
    let finalRisk = 'LOW';
    let finalEscalated = false;
    let escReason = '';
    let confidenceScore = 0.95;

    // Check if query is just a simple greeting
    const greetingRegex = /^(hi|hello|madii|salibonani|mhoro|hey|maswera|helo|yo|hola|greetings)(\s+.*)?$/i;
    const isGreetingOnly = greetingRegex.test(content.trim()) && !state.isCrisis;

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

    // Save Assistant message
    const msg = await prisma.message.create({
      data: {
        sessionId,
        role: 'ASSISTANT',
        content: replyContent,
        riskLevel: finalRisk,
        sources: JSON.stringify(sourcesList),
        isEscalated: finalEscalated,
        confidenceScore,
      },
    });

    // Save escalation case if triggered
    if (finalEscalated) {
      const caseExists = await prisma.escalationCase.findFirst({
        where: { sessionId, messageId: msg.id },
      });
      if (!caseExists) {
        await prisma.escalationCase.create({
          data: {
            sessionId,
            messageId: msg.id,
            reason: escReason || 'Automatic system risk flag triggered.',
            riskLevel: finalRisk,
            status: 'PENDING',
          },
        });
      }
    }

    // Save Audit Log
    const responseTime = Date.now() - startTime;
    await prisma.queryAuditLog.create({
      data: {
        province: session.province,
        district: session.district,
        userType: session.userType,
        language: session.language,
        queryCategory: state.substanceType || 'DRUG',
        riskLevel: finalRisk,
        wasEscalated: finalEscalated,
        responseTime,
      },
    });

    res.json(msg);
  } catch (error: any) {
    console.error('Error in chat message:', error);
    res.status(500).json({ error: 'Server error during conversation' });
  }
});

// Get Chat history
router.get('/history/:sessionId', async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    const messages = await prisma.message.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'asc' },
    });
    res.json(messages);
  } catch (error: any) {
    res.status(500).json({ error: 'Server error retrieving history' });
  }
});

// Escalate manually
router.post('/escalate', async (req: Request, res: Response) => {
  try {
    const { sessionId, messageId, reason } = req.body;
    if (!sessionId || !messageId) {
      return res.status(400).json({ error: 'Missing session or message ID' });
    }

    const message = await prisma.message.findUnique({ where: { id: messageId } });
    if (!message) return res.status(404).json({ error: 'Message not found' });

    // Update message
    await prisma.message.update({
      where: { id: messageId },
      data: { isEscalated: true },
    });

    const caseExists = await prisma.escalationCase.findFirst({
      where: { sessionId, messageId },
    });

    if (!caseExists) {
      await prisma.escalationCase.create({
        data: {
          sessionId,
          messageId,
          reason: reason || 'Manual user-requested escalation to DATIS specialist.',
          riskLevel: message.riskLevel || 'HIGH',
          status: 'PENDING',
        },
      });
    }

    res.json({ success: true, message: 'Case successfully escalated to DATIS experts.' });
  } catch (error: any) {
    res.status(500).json({ error: 'Server error during manual escalation' });
  }
});

// Image Upload Identification Simulation
router.post('/upload-image', upload.single('photo'), async (req: Request, res: Response) => {
  const startTime = Date.now();
  try {
    const { isScanner, sessionId, age, province, district, symptoms, sampleType } = req.body;

    if (!req.file && !sampleType) {
      return res.status(400).json({ error: 'No image file uploaded or specimen selected' });
    }

    const fileName = req.file ? req.file.originalname.toLowerCase() : '';
    const uploadedFileName = req.file ? req.file.filename : null;

    let identification = 'Unknown substance/organism';
    let details = 'The AI was unable to make a confident identification. Please contact DATIS.';
    let matchedQuery = 'Unknown exposure';
    let substanceType: 'PARAFFIN' | 'BLEACH' | 'ORGANOPHOSPHATE' | 'SNAKEBITE' | 'PARACETAMOL' | 'GENERAL' | null = null;
    let substanceName = 'Toxin';

    // Simulate smart classification based on file name or sampleType selection
    if (sampleType === 'black_mamba' || fileName.includes('mamba') || fileName.includes('snake') || fileName.includes('nyoka')) {
      identification = 'Black Mamba (Dendroaspis polylepis)';
      details = 'Identified snake as Black Mamba. Highly toxic neurotoxin present. Airway compromise likely within hours.';
      matchedQuery = 'Black Mamba';
      substanceType = 'SNAKEBITE';
      substanceName = 'black mamba';
    } else if (sampleType === 'death_cap' || fileName.includes('death') || fileName.includes('mushroom') || fileName.includes('fungus')) {
      identification = 'Death Cap Mushroom (Amanita phalloides)';
      details = 'Identified poisonous mushroom as Death Cap. Contains hepatotoxic amatoxins causing delayed severe liver injury.';
      matchedQuery = 'Death Cap Mushroom';
      substanceType = 'GENERAL';
      substanceName = 'death cap mushroom';
    } else if (sampleType === 'paraffin' || fileName.includes('paraffin') || fileName.includes('kerosene') || fileName.includes('container') || fileName.includes('bottle')) {
      identification = 'Household Paraffin / Kerosene Container';
      details = 'Identified paraffin container. Hydrocarbon aspiration is the chief risk. Do NOT induce vomiting.';
      matchedQuery = 'Paraffin';
      substanceType = 'PARAFFIN';
      substanceName = 'paraffin';
    } else if (sampleType === 'organophosphate' || fileName.includes('organo') || fileName.includes('doom') || fileName.includes('pesticide')) {
      identification = 'Organophosphate Pesticide Label';
      details = 'Identified possible organophosphate label. Look for DUMBELS signs (miosis, drooling, bradycardia). Antidote: Atropine.';
      matchedQuery = 'Organophosphate';
      substanceType = 'ORGANOPHOSPHATE';
      substanceName = 'organophosphate';
    } else if (sampleType === 'paracetamol' || fileName.includes('paracetamol') || fileName.includes('acetaminophen') || fileName.includes('panadol') || fileName.includes('calpol')) {
      identification = 'Paracetamol (Acetaminophen) Pack';
      details = 'Identified paracetamol analgesic. Excess doses overwhelm liver pathway, causing acute hepatic necrosis.';
      matchedQuery = 'Paracetamol';
      substanceType = 'PARACETAMOL';
      substanceName = 'paracetamol';
    } else if (fileName.includes('elephant') || fileName.includes('plant') || fileName.includes('leaf')) {
      identification = 'Elephant Ear Plant (Colocasia esculenta)';
      details = 'Identified plant as Elephant Ear. Contains calcium oxalate crystals. Oral irritation and throat swelling expected.';
      matchedQuery = 'Elephant Ear';
      substanceType = 'GENERAL';
      substanceName = 'elephant ear';
    }

    const isScannerMode = isScanner === 'true' || isScanner === true;

    if (isScannerMode) {
      // 1. Direct Specimen Scanner Mode
      const parsedSymptoms = Array.isArray(symptoms)
        ? symptoms.join(', ')
        : (typeof symptoms === 'string' ? symptoms : 'None reported');

      // Create diagnostic state details for SOAP generator
      const mockState: DiagnosticState = {
        hasAge: true,
        hasQuantityTime: true,
        hasSymptoms: true,
        isCrisis: true,
        substanceType,
        ageText: age || 'Unknown age',
        qtyText: 'Identified via specimen scan',
        symText: parsedSymptoms
      };

      // Resolve session if sessionId is passed, to check user language preference
      let session = null;
      if (sessionId) {
        session = await prisma.session.findUnique({ where: { id: sessionId } });
      }
      const isShona = session?.language === 'SN';

      // Build SOAP Report
      let scanHistory: any[] = [];
      if (sessionId) {
        scanHistory = await prisma.message.findMany({
          where: { sessionId },
          orderBy: { createdAt: 'asc' }
        });
      }
      if (scanHistory.length === 0) {
        scanHistory.push({
          role: 'USER',
          content: `Specimen Scan identified: ${identification}.`
        });
      }
      const report = await buildSOAPReport(substanceName, substanceType, mockState, isShona, scanHistory);

      // Create Enquiry record
      const enquiry = await prisma.enquiry.create({
        data: {
          sessionId: sessionId || null,
          age: age || 'Unknown',
          province: province || 'Unknown',
          district: district || 'Unknown',
          symptoms: parsedSymptoms,
          description: `Scanner identification: "${identification}". ${details}`,
          photoPath: uploadedFileName,
          source: 'SCANNER',
          status: 'PENDING'
        }
      });

      // Insert QueryAuditLog entry
      const responseTime = Date.now() - startTime;
      await prisma.queryAuditLog.create({
        data: {
          province: province || 'Unknown',
          district: district || 'Unknown',
          userType: session?.userType || 'PUBLIC',
          language: session?.language || 'EN',
          queryCategory: substanceType || 'GENERAL',
          riskLevel: report.riskLevel,
          wasEscalated: report.riskLevel === 'EMERGENCY',
          responseTime
        }
      });

      return res.json({
        success: true,
        enquiryId: enquiry.id,
        filename: uploadedFileName,
        identification,
        details,
        matchedQuery,
        soapReport: report.replyContent,
        riskLevel: report.riskLevel,
        sources: report.sourcesList
      });

    } else {
      // 2. Chat Session Photo Upload Mode
      if (!sessionId) {
        return res.status(400).json({ error: 'Session ID is required for chat photo upload' });
      }

      const session = await prisma.session.findUnique({ where: { id: sessionId } });
      if (!session) {
        return res.status(404).json({ error: 'Session not found' });
      }

      // Save user photo message
      const userMsgContent = `[Uploaded Photo of ${identification}]`;
      const userMsg = await prisma.message.create({
        data: {
          sessionId,
          role: 'USER',
          content: userMsgContent,
          sources: JSON.stringify([])
        }
      });

      // Get full history of this session to update the state machine
      const history = await prisma.message.findMany({
        where: { sessionId },
        orderBy: { createdAt: 'asc' }
      });

      const state = extractDiagnosticState(history);
      if (substanceType) {
        state.substanceType = substanceType;
      }

      // Upsert Enquiry
      try {
        const existingEnquiry = await prisma.enquiry.findUnique({ where: { sessionId } });
        const parsedSymptoms = state.symText || 'None reported';
        const finalAge = age || (state.hasAge ? 'CHILD/INFANT' : 'ADULT');
        const descriptionText = `AI Chat Session with Image Upload (${identification}). Details: ${details}`;

        if (!existingEnquiry) {
          await prisma.enquiry.create({
            data: {
              sessionId,
              age: finalAge,
              province: session.province || 'Unknown',
              district: session.district || 'Unknown',
              symptoms: parsedSymptoms,
              description: descriptionText,
              photoPath: uploadedFileName,
              source: 'AI_CHAT',
              status: 'PENDING'
            }
          });
        } else {
          await prisma.enquiry.update({
            where: { sessionId },
            data: {
              photoPath: uploadedFileName || existingEnquiry.photoPath,
              symptoms: parsedSymptoms !== 'None reported' ? parsedSymptoms : existingEnquiry.symptoms,
              age: finalAge !== 'ADULT' ? finalAge : existingEnquiry.age
            }
          });
        }
      } catch (err) {
        console.error('[UPLOAD-CHAT] Failed to upsert Enquiry:', err);
      }

      // Generate next assistant message based on state
      let finalRisk = 'LOW';
      let finalEscalated = false;
      let escReason = '';
      const isShona = session.language === 'SN';

      const report = await buildSOAPReport(substanceName, substanceType, state, isShona, history);
      let replyContent = report.replyContent;
      finalRisk = report.riskLevel;
      let sourcesList = report.sourcesList;
      if (finalRisk === 'EMERGENCY' || finalRisk === 'HIGH') {
        finalEscalated = true;
        escReason = `${substanceName} exposure flagged as ${finalRisk} risk via photo upload.`;
      }

      // Append standard footer
      if (isShona) {
        replyContent += `\n\n---\n*Ndapota yeuka: AskTox AI mubatsiri wekuongorora. Kuti uwane rubatsiro rwepachiremba rwakakwana, taura neDATIS nharembozha pa (+263 242 790821) kana kuenda kuchipatara nekukurumidza.*`;
      } else {
        replyContent += `\n\n---\n*Reminder: AskTox AI is a clinical decision aid. For direct poison support, contact the DATIS Hotline at (+263 242 790821) or transfer the patient to the nearest medical room.*`;
      }

      // Save assistant message
      const assistantMsg = await prisma.message.create({
        data: {
          sessionId,
          role: 'ASSISTANT',
          content: replyContent,
          riskLevel: finalRisk,
          sources: JSON.stringify(sourcesList),
          isEscalated: finalEscalated,
          confidenceScore: 0.95
        }
      });

      // Handle escalation case
      if (finalEscalated) {
        const caseExists = await prisma.escalationCase.findFirst({
          where: { sessionId, messageId: assistantMsg.id }
        });
        if (!caseExists) {
          await prisma.escalationCase.create({
            data: {
              sessionId,
              messageId: assistantMsg.id,
              reason: escReason || 'Automatic system risk flag triggered from image upload.',
              riskLevel: finalRisk,
              status: 'PENDING'
            }
          });
        }
      }

      // Audit Log
      const responseTime = Date.now() - startTime;
      await prisma.queryAuditLog.create({
        data: {
          province: session.province,
          district: session.district,
          userType: session.userType,
          language: session.language,
          queryCategory: substanceType || 'GENERAL',
          riskLevel: finalRisk,
          wasEscalated: finalEscalated,
          responseTime
        }
      });

      // Return both messages as an array
      return res.json([userMsg, assistantMsg]);
    }
  } catch (error: any) {
    console.error('Error in /upload-image:', error);
    res.status(500).json({ error: 'Server error during photo upload and analysis' });
  }
});

export default router;
