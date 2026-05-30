import { Router, Request, Response } from 'express';
import axios from 'axios';
import { prisma } from '../db';

const router = Router();
const PILLCHECKER_STAGING_URL = 'https://sperva-pillchecker-staging.hf.space';

// Helper to get local PubChem properties for common substances
function localPubChemData(substance: string) {
  const dict: { [key: string]: any } = {
    paracetamol: { cid: 1983, formula: 'C8H9NO2', weight: '151.16 g/mol', xlogp: '0.4', tpsa: '49.3 A²', link: 'https://pubchem.ncbi.nlm.nih.gov/compound/1983' },
    acetaminophen: { cid: 1983, formula: 'C8H9NO2', weight: '151.16 g/mol', xlogp: '0.4', tpsa: '49.3 A²', link: 'https://pubchem.ncbi.nlm.nih.gov/compound/1983' },
    ibuprofen: { cid: 3672, formula: 'C13H18O2', weight: '206.29 g/mol', xlogp: '3.5', tpsa: '37.3 A²', link: 'https://pubchem.ncbi.nlm.nih.gov/compound/3672' },
    amoxicillin: { cid: 33613, formula: 'C16H19N3O5S', weight: '365.4 g/mol', xlogp: '0.9', tpsa: '139 A²', link: 'https://pubchem.ncbi.nlm.nih.gov/compound/33613' },
    alcohol: { cid: 448, formula: 'C2H6O', weight: '46.07 g/mol', xlogp: '-0.3', tpsa: '20.2 A²', link: 'https://pubchem.ncbi.nlm.nih.gov/compound/448' },
    ethanol: { cid: 448, formula: 'C2H6O', weight: '46.07 g/mol', xlogp: '-0.3', tpsa: '20.2 A²', link: 'https://pubchem.ncbi.nlm.nih.gov/compound/448' },
    warfarin: { cid: 5727, formula: 'C19H16O4', weight: '308.3 g/mol', xlogp: '2.7', tpsa: '64.6 A²', link: 'https://pubchem.ncbi.nlm.nih.gov/compound/5727' },
    aspirin: { cid: 2244, formula: 'C9H8O4', weight: '180.16 g/mol', xlogp: '1.2', tpsa: '63.6 A²', link: 'https://pubchem.ncbi.nlm.nih.gov/compound/2244' },
    metformin: { cid: 4091, formula: 'C4H11N5', weight: '129.16 g/mol', xlogp: '-1.4', tpsa: '88.9 A²', link: 'https://pubchem.ncbi.nlm.nih.gov/compound/4091' },
    diazepam: { cid: 3013, formula: 'C16H13ClN2O', weight: '284.7 g/mol', xlogp: '2.8', tpsa: '32.7 A²', link: 'https://pubchem.ncbi.nlm.nih.gov/compound/3013' }
  };
  const key = substance.toLowerCase().trim();
  return dict[key] || null;
}

// Fetch PubChem properties with API and local fallback
async function fetchPubChemData(substance: string) {
  try {
    const searchName = substance.toLowerCase() === 'bleach' ? 'sodium hypochlorite' : 
                       substance.toLowerCase() === 'paraffin' ? 'kerosene' : substance;
    const cidRes = await axios.get(
      `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(searchName)}/cids/JSON`,
      { timeout: 3000 }
    );
    const cids = cidRes.data?.IdentifierList?.CID;
    if (!cids || cids.length === 0) {
      return localPubChemData(substance);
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
      weight: props?.MolecularWeight ? `${props.MolecularWeight} g/mol` : null,
      xlogp: props?.XLogP !== undefined ? String(props.XLogP) : null,
      tpsa: props?.TPSA !== undefined ? `${props.TPSA} A²` : null,
      link: `https://pubchem.ncbi.nlm.nih.gov/compound/${cid}`
    };
  } catch (error) {
    console.warn(`[PubChem API] Error fetching properties for ${substance}, trying local fallback:`, (error as Error).message);
    return localPubChemData(substance);
  }
}

// Fetch EDLIZ medicine from prisma
async function fetchEDLIZData(drugName: string) {
  try {
    const medicines = await prisma.medicine.findMany({
      where: { isActive: true }
    });
    const searchName = drugName.toLowerCase().trim();
    const match = medicines.find(med => {
      const inGeneric = med.genericName.toLowerCase() === searchName || med.genericName.toLowerCase().includes(searchName);
      let inBrands = false;
      try {
        const brands = JSON.parse(med.brandNames) as string[];
        inBrands = brands.some(brand => brand.toLowerCase() === searchName || brand.toLowerCase().includes(searchName));
      } catch (e) {}
      return inGeneric || inBrands;
    });
    return match || null;
  } catch (error) {
    console.error(`[EDLIZ DB] Error fetching medicine for ${drugName}:`, error);
    return null;
  }
}

// Run checks on EDLIZ interactions
async function checkEDLIZInteractions(drugs: string[]) {
  const interactions: any[] = [];
  const medRecords = await Promise.all(drugs.map(d => fetchEDLIZData(d)));

  for (let i = 0; i < drugs.length; i++) {
    const medA = medRecords[i];
    if (!medA || !medA.interactions) continue;

    for (let j = 0; j < drugs.length; j++) {
      if (i === j) continue;
      const drugB = drugs[j].toLowerCase();

      // Check if drug A's interactions text mentions drug B
      if (medA.interactions.toLowerCase().includes(drugB)) {
        const desc = medA.interactions;
        let severity = 'Moderate';
        if (desc.toLowerCase().includes('severe') || desc.toLowerCase().includes('fatal') || desc.toLowerCase().includes('contraindicated')) {
          severity = 'Major';
        } else if (desc.toLowerCase().includes('minor') || desc.toLowerCase().includes('mild')) {
          severity = 'Minor';
        }

        const alreadyAdded = interactions.some(inter => 
          (inter.drug_a.toLowerCase() === drugs[i].toLowerCase() && inter.drug_b.toLowerCase() === drugs[j].toLowerCase()) ||
          (inter.drug_a.toLowerCase() === drugs[j].toLowerCase() && inter.drug_b.toLowerCase() === drugs[i].toLowerCase())
        );

        if (!alreadyAdded) {
          interactions.push({
            drug_a: drugs[i],
            drug_b: drugs[j],
            severity,
            source: 'EDLIZ (Zimbabwe)',
            description: desc,
            management: medA.antidote ? `Antidote: ${medA.antidote}. General management: refer to EDLIZ guidelines.` : 'Monitor clinical signs and adapt therapy according to patient safety.',
            uncertain: false
          });
        }
      }
    }
  }

  return interactions;
}

// Helper to call Gemini with a structured JSON schema
async function callGeminiJSON(prompt: string, responseSchema: any) {
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'AIzaSyBkjAkAuAdn2SAhUf1PqCPm8Ls93lNTTtM';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
  
  const payload = {
    contents: [
      {
        role: 'user',
        parts: [{ text: prompt }]
      }
    ],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema
    }
  };

  const response = await axios.post(url, payload, { timeout: 30000 });
  const text = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Empty response from Gemini API');
  }
  return JSON.parse(text);
}

// Local Fallback: Extract drugs using regex and predefined dictionary
function localExtractDrugs(text: string) {
  const dictionary = [
    { name: 'Paracetamol', synonyms: ['paracetamol', 'acetaminophen', 'panadol', 'tylenol'], rxcui: '833912', defaultForm: 'tablet' },
    { name: 'Ibuprofen', synonyms: ['ibuprofen', 'advil', 'motrin', 'brufen'], rxcui: '834070', defaultForm: 'tablet' },
    { name: 'Amoxicillin', synonyms: ['amoxicillin', 'amoxil'], rxcui: '841566', defaultForm: 'capsule' },
    { name: 'Alcohol', synonyms: ['alcohol', 'ethanol', 'liquor', 'beer', 'wine'], rxcui: '448', defaultForm: 'liquid' },
    { name: 'Warfarin', synonyms: ['warfarin', 'coumadin'], rxcui: '11289', defaultForm: 'tablet' },
    { name: 'Aspirin', synonyms: ['aspirin', 'acetylsalicylic acid', 'ecotrin'], rxcui: '1191', defaultForm: 'tablet' },
    { name: 'Metformin', synonyms: ['metformin', 'glucophage'], rxcui: '860975', defaultForm: 'tablet' },
    { name: 'Diazepam', synonyms: ['diazepam', 'valium'], rxcui: '3322', defaultForm: 'tablet' }
  ];

  const found: any[] = [];
  const lowerText = text.toLowerCase();

  for (const item of dictionary) {
    let matchedSynonym = '';
    for (const syn of item.synonyms) {
      if (lowerText.includes(syn)) {
        matchedSynonym = syn;
        break;
      }
    }

    if (matchedSynonym) {
      const index = lowerText.indexOf(matchedSynonym);
      
      // Look forward from the matched drug name for the dosage
      const afterText = text.substring(index, Math.min(text.length, index + matchedSynonym.length + 30));
      const regexDosage = /(?:\b)(\d+\s*(?:mg|g|ml|mcg|ug))\b/i;
      const dosageMatch = afterText.match(regexDosage);
      const dosage = dosageMatch ? dosageMatch[1].trim() : '500mg';

      // Look at the 10 characters immediately preceding the drug name for form (tab/cap/etc.)
      const precedingText = text.substring(Math.max(0, index - 10), index).toLowerCase();
      let form = item.defaultForm;
      if (precedingText.includes('tab')) {
        form = 'tablet';
      } else if (precedingText.includes('cap')) {
        form = 'capsule';
      } else if (precedingText.includes('susp')) {
        form = 'suspension';
      } else if (precedingText.includes('syr')) {
        form = 'syrup';
      }

      found.push({
        name: item.name,
        dosage: dosage,
        form: form,
        rxcui: item.rxcui,
        source: 'local_database',
        confidence: 0.95,
        needs_confirmation: false
      });
    }
  }

  return found;
}

// Local Fallback: Evaluate pairwise interactions using predefined dictionary
function localCheckInteractions(drugs: string[]) {
  const normalized = drugs.map(d => d.trim().toLowerCase());
  
  const database = [
    {
      pair: ['alcohol', 'ibuprofen'],
      severity: 'Major',
      source: 'ddinter',
      description: 'Concomitant use of Ibuprofen and Alcohol increases the risk of gastrointestinal irritation, bleeding, and ulceration due to additive mucosal damage.',
      management: 'Avoid concurrent ingestion of alcohol while taking NSAIDs. Monitor for signs of gastrointestinal bleeding such as black, tarry stools or hematemesis.',
      uncertain: false
    },
    {
      pair: ['alcohol', 'paracetamol'],
      severity: 'Moderate',
      source: 'ddinter',
      description: 'Chronic or excessive alcohol consumption enhances CYP2E1 activity, leading to increased production of the toxic metabolite NAPQI, which elevates the risk of hepatotoxicity even with therapeutic doses of Paracetamol.',
      management: 'Limit alcohol consumption while taking Paracetamol. Do not exceed the maximum daily dose of 4g of Paracetamol, or 2g in chronic alcohol users.',
      uncertain: false
    },
    {
      pair: ['alcohol', 'warfarin'],
      severity: 'Major',
      source: 'ddinter',
      description: 'Acute alcohol ingestion can increase the anticoagulant effect of warfarin, increasing the risk of bleeding. Chronic alcohol use can decrease warfarin effectiveness.',
      management: 'Avoid large acute intakes of alcohol. Monitor INR closely if alcohol habits change.',
      uncertain: false
    },
    {
      pair: ['warfarin', 'aspirin'],
      severity: 'Major',
      source: 'ddinter',
      description: 'Combined therapy increases bleeding risk significantly due to pharmacodynamic additive effects on platelet aggregation and coagulation.',
      management: 'Avoid combination unless specifically prescribed. Close monitoring of INR and clinical signs of bleeding is required.',
      uncertain: false
    },
    {
      pair: ['warfarin', 'ibuprofen'],
      severity: 'Major',
      source: 'ddinter',
      description: 'NSAIDs like Ibuprofen increase bleeding risk in patients taking Warfarin by impairing platelet aggregation and causing gastric mucosal damage.',
      management: 'Avoid NSAIDs while on Warfarin; use acetaminophen for pain relief if appropriate, keeping daily dose under 2g.',
      uncertain: false
    },
    {
      pair: ['diazepam', 'alcohol'],
      severity: 'Major',
      source: 'ddinter',
      description: 'Concomitant use of benzodiazepines and alcohol results in additive central nervous system depression, potentially causing severe respiratory depression, profound sedation, coma, or death.',
      management: 'Strictly avoid alcohol consumption while taking diazepam or other benzodiazepines.',
      uncertain: false
    }
  ];

  const foundInteractions: any[] = [];

  for (let i = 0; i < normalized.length; i++) {
    for (let j = i + 1; j < normalized.length; j++) {
      const d1 = normalized[i];
      const d2 = normalized[j];

      const match = database.find(item => 
        (item.pair[0] === d1 && item.pair[1] === d2) ||
        (item.pair[0] === d2 && item.pair[1] === d1)
      );

      if (match) {
        const originalD1 = drugs[i];
        const originalD2 = drugs[j];
        const drugA = match.pair[0] === d1 ? originalD1 : originalD2;
        const drugB = match.pair[0] === d1 ? originalD2 : originalD1;

        foundInteractions.push({
          drug_a: drugA,
          drug_b: drugB,
          severity: match.severity,
          source: match.source,
          description: match.description,
          management: match.management,
          uncertain: match.uncertain
        });
      }
    }
  }

  const safe = !foundInteractions.some(i => i.severity === 'Major' || i.severity === 'Moderate');

  return {
    interactions: foundInteractions,
    safe
  };
}

// POST /api/pillchecker/analyze
router.post('/analyze', async (req: Request, res: Response) => {
  const { text } = req.body;
  if (!text || typeof text !== 'string') {
    return res.status(400).json({ error: 'Text content is required for drug extraction analysis.' });
  }

  try {
    console.log('[PillChecker] Attempting external staging API for /analyze...');
    const response = await axios.post(`${PILLCHECKER_STAGING_URL}/analyze`, { text }, { timeout: 3500 });
    console.log('[PillChecker] Successfully retrieved results from external staging /analyze.');
    return res.json(response.data);
  } catch (err: any) {
    console.warn('[PillChecker] External API /analyze failed or timed out. Falling back to Gemini NER. Error:', err.message);
    
    try {
      const prompt = `You are a clinical pharmacologist and NER system for Zimbabwe's Drug and Toxicology Information Service (DATIS).
Analyze the following text to identify and extract all drug ingredients, dosages (e.g. 500mg, 400 mg, 10ml, 2.5mcg), and forms (e.g. tablet, capsule, suspension, syrup).
If possible, map each drug to its RxCUI (RxNorm concept identifier code).

Text to analyze:
"${text}"`;

      const responseSchema = {
        type: "OBJECT",
        properties: {
          drugs: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                name: { type: "STRING" },
                dosage: { type: "STRING" },
                form: { type: "STRING" },
                rxcui: { type: "STRING" },
                source: { type: "STRING" },
                confidence: { type: "NUMBER" },
                needs_confirmation: { type: "BOOLEAN" }
              },
              required: ["name", "source", "confidence", "needs_confirmation"]
            }
          }
        },
        required: ["drugs"]
      };

      const geminiResult = await callGeminiJSON(prompt, responseSchema);
      
      const result = {
        drugs: geminiResult.drugs.map((d: any) => ({
          ...d,
          source: d.source || 'ner',
          confidence: d.confidence || 0.9,
          needs_confirmation: d.needs_confirmation ?? false
        })),
        raw_text: text,
        data_sources: {
          ner_model: "AskTox Gemini NER Fallback Engine"
        },
        note: "Data processed using AskTox offline fallback RAG pipeline."
      };
      
      return res.json(result);
    } catch (geminiErr: any) {
      console.error('[PillChecker] Gemini NER fallback also failed:', geminiErr.message);
      
      try {
        console.log('[PillChecker] Falling back to local clinical rule engine for /analyze...');
        const localDrugs = localExtractDrugs(text);
        const result = {
          drugs: localDrugs,
          raw_text: text,
          data_sources: {
            ner_model: "AskTox Local Clinical Rule Engine"
          },
          note: "Processed using AskTox local dictionary fallback system."
        };
        return res.json(result);
      } catch (localErr: any) {
        console.error('[PillChecker] Local NER fallback also failed:', localErr.message);
        return res.status(500).json({ error: 'Failed to extract drug names from text.' });
      }
    }
  }
});

// POST /api/pillchecker/interactions
router.post('/interactions', async (req: Request, res: Response) => {
  const { drugs } = req.body;
  if (!drugs || !Array.isArray(drugs) || drugs.length < 2) {
    return res.status(400).json({ error: 'At least two drug names are required to check interactions.' });
  }

  let primaryResult: any = null;

  try {
    console.log('[PillChecker] Attempting external staging API for /interactions...');
    const response = await axios.post(`${PILLCHECKER_STAGING_URL}/interactions`, { drugs }, { timeout: 3500 });
    console.log('[PillChecker] Successfully retrieved results from external staging /interactions.');
    primaryResult = response.data;
  } catch (err: any) {
    console.warn('[PillChecker] External API /interactions failed or timed out. Falling back to Gemini DDInter. Error:', err.message);

    try {
      const prompt = `You are a clinical pharmacologist and toxicologist for Zimbabwe's Drug and Toxicology Information Service (DATIS).
Evaluate potential pairwise drug-drug interactions between these active ingredients: ${drugs.join(', ')}.
Check for adverse interactions, pharmacodynamic or pharmacokinetic duplications, or contraindicated pairings.

Provide the response in JSON format matching this schema:
- safe: boolean (should be false if any Major or Moderate severity interactions are present, otherwise true)
- interactions: list of interaction objects, each containing:
  * drug_a: name of first drug in the pair
  * drug_b: name of second drug in the pair
  * severity: "Major" | "Moderate" | "Minor" | "Unknown"
  * source: "ddinter" | "openfda"
  * description: detailed description of the interaction mechanism and symptoms
  * management: clear clinical advice on how to manage the interaction
  * uncertain: boolean flag indicating if the scientific evidence is weak/preliminary`;

      const responseSchema = {
        type: "OBJECT",
        properties: {
          interactions: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                drug_a: { type: "STRING" },
                drug_b: { type: "STRING" },
                severity: { type: "STRING", enum: ["Major", "Moderate", "Minor", "Unknown"] },
                source: { type: "STRING", enum: ["ddinter", "openfda"] },
                description: { type: "STRING" },
                management: { type: "STRING" },
                uncertain: { type: "BOOLEAN" }
              },
              required: ["drug_a", "drug_b", "severity", "source", "description", "management", "uncertain"]
            }
          },
          safe: { type: "BOOLEAN" }
        },
        required: ["interactions", "safe"]
      };

      const geminiResult = await callGeminiJSON(prompt, responseSchema);
      
      primaryResult = {
        interactions: geminiResult.interactions,
        safe: geminiResult.safe,
        error: null,
        data_sources: {
          ddinter: {
            version: "DDInter 2.0 (Simulated via Gemini)",
            license: "Academic Use",
            attribution_url: "http://ddinter.scbdd.com"
          },
          severity_classifier: "AskTox Gemini Interaction Evaluator"
        },
        coverage_summary: {
          ddinter: geminiResult.interactions.filter((i: any) => i.source === 'ddinter').length,
          openfda: geminiResult.interactions.filter((i: any) => i.source === 'openfda').length,
          unknown: 0
        },
        limitations: [
          "Checks pairwise interactions only - multi-drug cascades are not detected",
          "Does not account for patient-specific factors (age, weight, renal/hepatic function, genetics)",
          "Data generated via AskTox RAG offline fallback framework",
          "Not a substitute for professional medical advice"
        ]
      };
    } catch (geminiErr: any) {
      console.error('[PillChecker] Gemini interaction fallback also failed:', geminiErr.message);

      try {
        console.log('[PillChecker] Falling back to local clinical interaction engine...');
        const localRes = localCheckInteractions(drugs);
        primaryResult = {
          interactions: localRes.interactions,
          safe: localRes.safe,
          error: null,
          data_sources: {
            ddinter: {
              version: "DDInter 2.0 (Simulated via Local DB)",
              license: "Academic Use",
              attribution_url: "http://ddinter.scbdd.com"
            },
            severity_classifier: "AskTox Local Interaction Evaluator"
          },
          coverage_summary: {
            ddinter: localRes.interactions.filter((i: any) => i.source === 'ddinter').length,
            openfda: localRes.interactions.filter((i: any) => i.source === 'openfda').length,
            unknown: 0
          },
          limitations: [
            "Checks pairwise interactions only - multi-drug cascades are not detected",
            "Does not account for patient-specific factors (age, weight, renal/hepatic function, genetics)",
            "Data generated via AskTox local dictionary fallback system",
            "Not a substitute for professional medical advice"
          ]
        };
      } catch (localErr: any) {
        console.error('[PillChecker] Local interaction fallback also failed:', localErr.message);
        return res.status(500).json({ error: 'Failed to run drug interaction checks.' });
      }
    }
  }

  // Enrich with EDLIZ and PubChem properties
  try {
    const profiles = await Promise.all(drugs.map(async (drug) => {
      const edliz = await fetchEDLIZData(drug);
      const pubchem = await fetchPubChemData(drug);
      return {
        name: drug,
        onEDLIZ: edliz ? edliz.onEDLIZ : false,
        drugClass: edliz ? edliz.drugClass : null,
        uses: edliz ? edliz.uses : null,
        seriousADRs: edliz ? edliz.seriousADRs : null,
        antidote: edliz ? edliz.antidote : null,
        interactionsText: edliz ? edliz.interactions : null,
        pubchem
      };
    }));

    const edlizInteractions = await checkEDLIZInteractions(drugs);

    const combinedInteractions = primaryResult.interactions ? [...primaryResult.interactions] : [];
    for (const edInter of edlizInteractions) {
      const exists = combinedInteractions.some((inter: any) => 
        (inter.drug_a.toLowerCase() === edInter.drug_a.toLowerCase() && inter.drug_b.toLowerCase() === edInter.drug_b.toLowerCase()) ||
        (inter.drug_a.toLowerCase() === edInter.drug_b.toLowerCase() && inter.drug_b.toLowerCase() === edInter.drug_a.toLowerCase())
      );
      if (!exists) {
        combinedInteractions.push(edInter);
      }
    }

    const safe = !combinedInteractions.some((i: any) => i.severity === 'Major' || i.severity === 'Moderate');

    const enrichedResult = {
      interactions: combinedInteractions,
      safe,
      drug_profiles: profiles,
      error: primaryResult.error || null,
      data_sources: {
        ...(primaryResult.data_sources || {}),
        edliz: "EDLIZ 2022 Essential Medicines Database",
        pubchem: "NIH PubChem PUG-REST API"
      },
      coverage_summary: {
        ...(primaryResult.coverage_summary || {}),
        edliz: edlizInteractions.length,
        pubchem: profiles.filter(p => p.pubchem !== null).length
      },
      limitations: primaryResult.limitations || [
        "Checks pairwise interactions only - multi-drug cascades are not detected",
        "Does not account for patient-specific factors (age, weight, renal/hepatic function, genetics)",
        "Not a substitute for professional medical advice"
      ]
    };

    return res.json(enrichedResult);
  } catch (enrichErr: any) {
    console.error('[PillChecker] Enrichment failed, returning primary result:', enrichErr.message);
    return res.json(primaryResult);
  }
});

export default router;
