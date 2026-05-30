import React, { useState, useEffect, useRef } from 'react';
import { 
  ShieldAlert, 
  MessageSquare, 
  BookOpen, 
  AlertTriangle, 
  UserCheck, 
  Globe, 
  ArrowRight, 
  Plus, 
  Search, 
  Clock, 
  MapPin, 
  Phone, 
  User, 
  Lock, 
  Check, 
  Upload, 
  ChevronRight, 
  ChevronDown,
  ChevronUp,
  TrendingUp, 
  Compass, 
  Layers, 
  Volume2, 
  FileText, 
  Loader2, 
  Settings, 
  LogOut,
  RefreshCw,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  HelpCircle,
  AlertCircle,
  Sun,
  Moon,
  Camera,
  Server,
  ExternalLink,
  Heart,
  Pill,
  Sparkles,
  PlusCircle,
  Activity,
  Menu,
  X,
  MessageCircle
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

const API_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' ? 'http://localhost:3001/api' : '/api';

// --- TRANSLATION ENGINE ---
const TRANSLATIONS = {
  EN: {
    heroTitle: "Zimbabwe National Drug & Toxicology Information Service",
    heroSubtitle: "AskTox — DATIS AI Portal",
    tagline: "Grounded in clinical science, deployed for rapid decision-support across Zimbabwe's 10 provinces.",
    emergencyBtn: "Emergency Quick Action",
    publicPortalBtn: "Public Help Portal",
    staffPortalBtn: "DATIS Staff Login",
    helplineTitle: "Immediate Emergency Helplines",
    helplineSub: "Housed at University of Zimbabwe, College of Health Sciences.",
    hararePhone: "Harare Office: +263 242 790821",
    byoPhone: "Bulawayo Office: +263 292 888711",
    publicDesc: "Free, anonymous toxicological guidance. Get instant treatment support, look up local medicines, or run the guided assessment wizard.",
    staffDesc: "Secure access for DATIS pharmacists, clinical supervisors, and pre-reg trainees to review query histories, countersign trainee logs, and update monographs.",
    
    // Tabs & Nav
    navHome: "Home",
    navChat: "AskTox AI Chat",
    navWizard: "Poison Help Wizard",
    navMedicines: "Medicines Library",
    navEmergency: "Emergency Actions",
    navStaffDashboard: "Dashboard",
    navStaffQueue: "Review Queue",
    navStaffKB: "Manage KB",
    navStaffMeds: "Manage Medicines",
    navStaffUsers: "Manage Staff",
    
    // Common
    anonymousSession: "Anonymous Session",
    createSessionTitle: "Start Anonymous Session",
    userTypeLabel: "I am a:",
    generalPublic: "General Public / Patient",
    healthProfessional: "Health Professional / Doctor / Nurse",
    professionLabel: "Profession / Specialization",
    languageLabel: "Preferred Language",
    provinceLabel: "Province",
    sessionPasswordHint: "Set a temporary session password. You will need this to resume your chat history later.",
    startBtn: "Initialize Session",
    resumeSessionTitle: "Resume Existing Session",
    sessionCodeLabel: "Anonymous Session ID",
    resumeBtn: "Resume Session",
    loading: "Processing request...",
    backToHome: "Back to Home",
    logout: "Log Out",
    riskLevel: "Risk Level",
    sources: "Reference Sources",
    escalateBtn: "Escalate to DATIS Specialist",
    escalationSent: "Case successfully escalated to a DATIS Specialist.",
    
    // Poison Help Wizard
    wizardTitle: "Poison Help Wizard",
    wizardStep1: "1. Exposure Route",
    wizardStep2: "2. Substance Category",
    wizardStep3: "3. Patient Details",
    wizardStep4: "4. Quantity & Time",
    wizardStep5: "5. Symptoms Checklist",
    wizardStep6: "6. Assessment Review",
    routeSwallowed: "Swallowed / Ingested",
    routeInhaled: "Inhaled / Gaseous",
    routeSkin: "Skin Contact / Splash",
    routeBite: "Animal Bite / Sting",
    subCategoryLabel: "Substance Category",
    subNameLabel: "Substance Name (if known)",
    ageGroupLabel: "Age Group",
    pregnantLabel: "Is the patient pregnant?",
    chronicLabel: "Chronic Health Conditions / Comorbidities",
    quantityLabel: "Estimated Quantity Ingested/Exposed",
    timeLabel: "Time Elapsed (Hours ago)",
    symptomsLabel: "Current Symptoms (Select all that apply)",
    submitAssessment: "Generate Risk Assessment & Protocols",
    assessmentResultTitle: "Instant Toxicological Guidance",
    hospitalAdviceLabel: "Hospital Transfer Advice",
    doNotDoLabel: "CRITICAL WARNINGS (DO NOT DO)",
    firstAidLabel: "Immediate First-Aid Actions",
    
    // Slideshow texts
    slide1Title: "Kerosene / Paraffin Ingestions",
    slide1Desc: "Paraffin ingestion is highly common in pediatric cases when stored in soft drink bottles. Never induce vomiting, as aspiration causes fatal chemical pneumonitis.",
    slide2Title: "Black Mamba & Cobra Bites",
    slide2Desc: "Zimbabwe is home to highly neurotoxic and cytotoxic snakes. Apply a pressure-immobilization bandage immediately and transfer to an antivenom-equipped facility.",
    slide3Title: "Organophosphate Exposure",
    slide3Desc: "Agricultural crop sprays pose severe occupational hazards. Wash skin with soap immediately. Monitor for cholinergic crisis (salivation, pinpoint pupils).",
    slide4Title: "Zimbabwe's Medicine Formulary",
    slide4Desc: "Lookup overdosage guidelines, contraindications, and pregnancy classifications matching EDLIZ standards for essential medicines.",
    navScanner: "Specimen Scanner",
    navPillChecker: "Pill Checker & Interactions",
    pillCheckerTitle: "Pill Checker & Interactions",
    pillCheckerSubtitle: "Zimbabwe Drug Interaction Engine & Prescription Extractor",
    scannerTitle: "Harmful Specimen Scanner",
    scannerDesc: "Upload a photo or select a sample specimen below. Configure patient demographics and symptoms, then run the scanner for instant database lookups and clinical guidance.",
    scanBtn: "Scan Specimen",
    scanningActive: "Scanning Specimen...",
    identifiedTitle: "Identified Specimen",
    resultsSummary: "Results Summary",
    selectSamplePrompt: "Select a Sample Specimen to Test",
    dragDropPrompt: "Drag and drop an image, or click to upload",
    scannerResults: "Scanner Diagnostic Results",
    enquiryLoggedAlert: "Persistent Enquiry Logged in Staff Database",
    symptomsHeader: "Patient Symptoms",
    demographicsHeader: "Patient Demographics",
    ageLabel: "Patient Age"
  },
  SN: {
    heroTitle: "Bazi rekuZimbabwe rekuwaniswa kweRuzivo rweMishonga neMuchetura",
    heroSubtitle: "AskTox — Muongorori weDATIS AI",
    tagline: "Ruzivo rwezvekurapa rwakasimbiswa kuitira kubatsira kukurumidza kuita sarudzo mumatunhu gumi eZimbabwe.",
    emergencyBtn: "Matanho Ekukurumidza aEmergency",
    publicPortalBtn: "Rubatsiro rweRuzhinji",
    staffPortalBtn: "Kupinda kweVashandi veDATIS",
    helplineTitle: "Nhamba dzeFoni dzekukurumidza",
    helplineSub: "Inowanikwa paUniversity of Zimbabwe, College of Health Sciences.",
    hararePhone: "Harare Office: +263 242 790821",
    byoPhone: "Bulawayo Office: +263 292 888711",
    publicDesc: "Rubatsiro rusina mubhadharo uye rwakavharika. Wana mazano ezvekuita, tsvaga ruzivo rwemishonga yemuZimbabwe, kana kushandisa chirongwa chekuongorora muchetura.",
    staffDesc: "Kupinda kwakachengeteka kwevanachiremba nemishonga veDATIS nemadzitateguru ezvekurapa kuti vaongorore mibvunzo, vatendese manyorerwo evadzidzi, uye kugadzirisa mabhuku emishonga.",
    
    // Tabs & Nav
    navHome: "Musha",
    navChat: "Kukurukurirana neAskTox AI",
    navWizard: "Gwara reMuchetura",
    navMedicines: "Dura reMishonga",
    navEmergency: "Matanho eEmergency",
    navStaffDashboard: "Dashboard yevashandi",
    navStaffQueue: "Mibvunzo Yokutarisa",
    navStaffKB: "Kugadzirisa Ruzivo",
    navStaffMeds: "Kugadzirisa Mishonga",
    navStaffUsers: "Kugadzirisa Vashandi",

    // Common
    anonymousSession: "Chirongwa Chakavharika",
    createSessionTitle: "Tanga Chirongwa Chitsva",
    userTypeLabel: "Ndiri:",
    generalPublic: "Munhuwo Zvake / Murwere",
    healthProfessional: "Chiremba / Mukoti / Muzvinamishonga",
    professionLabel: "Basa Chairo / Hunyanzvi",
    languageLabel: "Mutauro Waunoda",
    provinceLabel: "Dunhu rawakabva",
    sessionPasswordHint: "Gadzira password yechinguva. Uchada iyi kuti udzoke panyaya dzako dzawambotaura.",
    startBtn: "Tanga Chirongwa",
    resumeSessionTitle: "Dzorera Chirongwa Chekare",
    sessionCodeLabel: "Kodhi yeChirongwa Chekare",
    resumeBtn: "Dzorera Chirongwa",
    loading: "Zviri kugadzirwa...",
    backToHome: "Dzokera Kumusha",
    logout: "Buda Mubasa",
    riskLevel: "Njodzi yacho",
    sources: "Kwakatorwa Ruzivo",
    escalateBtn: "Tumira kuNyanzvi dzeDATIS",
    escalationSent: "Nyaya yako yatumirwa kune nyanzvi dzeDATIS, mirira rubatsiro zvino.",

    // Poison Help Wizard
    wizardTitle: "Gwara rekuongorora Muchetura",
    wizardStep1: "1. Nzira yabatwa nayo",
    wizardStep2: "2. Mhando yechinhu",
    wizardStep3: "3. Zvemurwere",
    wizardStep4: "4. Huwandu nenguva",
    wizardStep5: "5. Zviratidzo zviri pamurwere",
    wizardStep6: "6. Ongororo Yokupedzisira",
    routeSwallowed: "Kumedza / Kunwa",
    routeInhaled: "Kufema mumhepo",
    routeSkin: "Kubata neganda / Kupfapfairwa",
    routeBite: "Kurumwa nemhuka / Nyoka",
    subCategoryLabel: "Mhando yeChinhu yacho",
    subNameLabel: "Zita rechinhu chacho (kana richizivikanwa)",
    ageGroupLabel: "Zera reMurwere",
    pregnantLabel: "Murwere ane nhumbu here?",
    chronicLabel: "Zvirwere zvekugara nazvo",
    quantityLabel: "Huwandu hwadyiwa kana kunwiwa",
    timeLabel: "Nguva yapfuura (Maawa)",
    symptomsLabel: "Zviratidzo zviri kuoneka (Sarudza zviripo)",
    submitAssessment: "Ongorora Njodzi neMatanho Ekutanga",
    assessmentResultTitle: "Mazano Ekukurumidza eZvekurapa",
    hospitalAdviceLabel: "Mazano ekuenda kuChipatara",
    doNotDoLabel: "Yambiro Inokosha (USAITE IZI!)",
    firstAidLabel: "Matanho Okutanga Kuitira Murwere",

    // Slideshow texts
    slide1Title: "Kumedza Parafini",
    slide1Desc: "Kunwa parafini kunonyanya kuitika kuvana nekuda kwekuchengeterwa mumabhodhoro ezvinwiwa. **USAEDZA KURUTSA** murwere nekuti zvinopinza parafini mumapapu zvokonzera rufu.",
    slide2Title: "Kurumwa neMamba kana Rova",
    slide2Desc: "MuZimbabwe mune nyoka dzinotyisa zvikuru. Sunga gumbo rakarumwa zvinyoro-nyoro kudzivirira kupararira kwemuchetura, woenda kuchipatara chikuru nekukurumidza.",
    slide3Title: "Muchetura weMishonga yeZvirimwa",
    slide3Desc: "Mishonga inopfapfairwa zvirimwa inokwanisa kukuvadza vanhu. Geza ganda nemvura nesipo nekukurumidza. Cherechedza zviratidzo zvekudzipwa kana kufemereka.",
    slide4Title: "Dura reMishonga yeZimbabwe",
    slide4Desc: "Tsvaga mirau yekushandisa mishonga, yambiro yezvinokuvadza, uye mupanda wemadzimai ane nhumbu zvinoenderana nezvinodiwa neEDLIZ.",
    navScanner: "Muongorori weZvipuka",
    navPillChecker: "Kuongorora Mapiritsi neKudyidzana Kwawo",
    pillCheckerTitle: "Kuongorora Mapiritsi neKudyidzana Kwemishonga",
    pillCheckerSubtitle: "Chirongwa cheZimbabwe cheKuongorora Mishonga neKudyidzana Kwayo",
    scannerTitle: "Muongorori weZvipuka neMishonga Inokuvadza",
    scannerDesc: "Isa mufananidzo kana kusarudza chishandiso pazasi. Isa ruzivo rwemurwere nezviratidzo, wobva watanga kuongorora kuti uwane mazano echiremba nekukurumidza.",
    scanBtn: "Tanga Kuongorora",
    scanningActive: "Kutarisa Chinhu Iye Zvino...",
    identifiedTitle: "Chinhu Chazivikanwa",
    resultsSummary: "Pfupiso yeMhinduro",
    selectSamplePrompt: "Sarudza chimwe chinhu chekuyedza pazasi",
    dragDropPrompt: "Kweva uise mufananidzo pano, kana kudzvanya kuti uise",
    scannerResults: "Mhinduro dzeMuongorori",
    enquiryLoggedAlert: "Nyaya yako yachengetwa mudura revashandi veDATIS",
    symptomsHeader: "Zviratidzo zveMurwere",
    demographicsHeader: "Ruzivo rweMurwere nenzvimbo",
    ageLabel: "Zera reMurwere"
  }
};

export const PROVINCE_DISTRICT_MAP: { [key: string]: string[] } = {
  'Harare': ['Harare', 'Chitungwiza', 'Epworth'],
  'Bulawayo': ['Bulawayo'],
  'Manicaland': ['Mutare', 'Chipinge', 'Rusape', 'Nyanga', 'Chimanimani', 'Buhera', 'Mutasa'],
  'Mashonaland Central': ['Bindura', 'Mount Darwin', 'Mazowe', 'Guruve', 'Rushinga', 'Centenary', 'Shamva', 'Mbire'],
  'Mashonaland East': ['Marondera', 'Goromonzi', 'Murewa', 'Mutoko', 'Seke', 'Wedza', 'Mudzi', 'Uzumba-Maramba-Pfungwe'],
  'Mashonaland West': ['Chinhoyi', 'Kadoma', 'Chegutu', 'Kariba', 'Hurungwe', 'Makonde', 'Zvimba'],
  'Masvingo': ['Masvingo', 'Chiredzi', 'Mwenezi', 'Gutu', 'Bikita', 'Zaka', 'Chivi'],
  'Matabeleland North': ['Hwange', 'Lupane', 'Binga', 'Bubi', 'Nkayi', 'Tsholotsho', 'Umguza'],
  'Matabeleland South': ['Gwanda', 'Beitbridge', 'Bulilima', 'Mangwe', 'Insiza', 'Matobo', 'Umzingwane'],
  'Midlands': ['Gweru', 'Kwekwe', 'Shurugwi', 'Gokwe North', 'Gokwe South', 'Mberengwa', 'Zvishavane', 'Chirumhanzu']
};

const SYMPTOMS_LIST = [
  'Vomiting / Nausea',
  'Drowsiness / Lethargy',
  'Difficulty Breathing',
  'Convulsions / Seizures',
  'Skin Rash / Burns',
  'Abdominal Pain',
  'Drooling / Excessive Saliva',
  'Miosis (Constricted Pupils)',
  'Dizziness / Headache',
  'Rapid Heart Rate'
];

const renderContentWithLinks = (text: string) => {
  if (!text) return '';
  const parts: (string | React.ReactNode)[] = [];
  const linkRegex = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
  let lastIndex = 0;
  let match;
  
  while ((match = linkRegex.exec(text)) !== null) {
    const matchIndex = match.index;
    if (matchIndex > lastIndex) {
      parts.push(text.substring(lastIndex, matchIndex));
    }
    const linkText = match[1];
    const url = match[2];
    parts.push(
      <a
        key={matchIndex}
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-sky-400 hover:text-sky-300 underline font-semibold transition-colors"
      >
        {linkText}
      </a>
    );
    lastIndex = linkRegex.lastIndex;
  }
  
  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }
  
  return parts.length > 0 ? parts : text;
};

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('asktox_theme') as 'light' | 'dark') || 'light';
  });

  const playHissSound = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      
      const bufferSize = ctx.sampleRate * 1.5;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      const noiseNode = ctx.createBufferSource();
      noiseNode.buffer = buffer;
      
      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.value = 8000;
      bandpass.Q.value = 1.5;
      
      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.value = 6000;
      
      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.25, ctx.currentTime + 0.08);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.4);
      
      noiseNode.connect(bandpass);
      bandpass.connect(highpass);
      highpass.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      noiseNode.start();
      noiseNode.stop(ctx.currentTime + 1.5);
    } catch (err) {
      console.error("Failed to play hiss sound:", err);
    }
  };

  const [portal, setPortal] = useState<'public' | 'staff'>('public');
  const [lang, setLang] = useState<'EN' | 'SN'>('EN');
  const [publicTab, setPublicTab] = useState<'home' | 'chat' | 'wizard' | 'medicines' | 'emergency' | 'enquiry' | 'scanner' | 'pillchecker'>('home');
  const [staffTab, setStaffTab] = useState<'dashboard' | 'queries' | 'medicines' | 'kb' | 'users' | 'enquiries'>('dashboard');

  // --- SPECIMEN SCANNER STATE ---
  const [scannerSelectedCard, setScannerSelectedCard] = useState<string | null>(null);
  const [scannerAge, setScannerAge] = useState('');
  const [scannerProvince, setScannerProvince] = useState('Harare');
  const [scannerDistrict, setScannerDistrict] = useState('Harare');
  const [scannerSymptoms, setScannerSymptoms] = useState<string[]>([]);
  const [scannerPhoto, setScannerPhoto] = useState<File | null>(null);
  const [scannerPhotoUrl, setScannerPhotoUrl] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scannerResult, setScannerResult] = useState<any | null>(null);
  const [scannerError, setScannerError] = useState<string | null>(null);

  // --- PUBLIC SESSION & CHAT STATE ---
  const [session, setSession] = useState<{ token: string; sessionId: string; userType: string; language: string; district?: string } | null>(() => {
    const saved = localStorage.getItem('asktox_public_session');
    return saved ? JSON.parse(saved) : null;
  });
  const [sessionPassword, setSessionPassword] = useState('');
  const [sessionUserType, setSessionUserType] = useState('PUBLIC');
  const [sessionProfession, setSessionProfession] = useState('');
  const [sessionProvince, setSessionProvince] = useState('Harare');
  const [sessionDistrict, setSessionDistrict] = useState('Harare');
  const [resumeSessionId, setResumeSessionId] = useState('');
  const [resumePassword, setResumePassword] = useState('');
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [showResumeModal, setShowResumeModal] = useState(false);
  const [isInitializingSession, setIsInitializingSession] = useState(false);

  // --- PUBLIC DIRECT ENQUIRY FORM STATE ---
  const [enquiryAge, setEnquiryAge] = useState('');
  const [enquiryProvince, setEnquiryProvince] = useState('Harare');
  const [enquiryDistrict, setEnquiryDistrict] = useState('Harare');
  const [enquiryDescription, setEnquiryDescription] = useState('');
  const [enquirySymptoms, setEnquirySymptoms] = useState<string[]>([]);
  const [enquiryPhoto, setEnquiryPhoto] = useState<File | null>(null);
  const [enquiryPhotoUrl, setEnquiryPhotoUrl] = useState<string | null>(null);
  const [isSubmittingEnquiry, setIsSubmittingEnquiry] = useState(false);
  const [enquirySubmitResult, setEnquirySubmitResult] = useState<{ success: boolean; enquiryId?: string; message: string } | null>(null);

  // --- STAFF ENQUIRIES VIEW STATE ---
  const [enquiriesList, setEnquiriesList] = useState<any[]>([]);
  const [isLoadingEnquiries, setIsLoadingEnquiries] = useState(false);
  const [selectedEnquiry, setSelectedEnquiry] = useState<any | null>(null);
  const [enquiryHistory, setEnquiryHistory] = useState<any[]>([]);
  const [isLoadingEnquiryHistory, setIsLoadingEnquiryHistory] = useState(false);
  const [staffResponseText, setStaffResponseText] = useState('');
  const [isSubmittingResponse, setIsSubmittingResponse] = useState(false);
  const [activeExpanded, setActiveExpanded] = useState(true);
  const [resolvedExpanded, setResolvedExpanded] = useState(true);
  
  // Chat messages
  const [messages, setMessages] = useState<any[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [chatSymptoms, setChatSymptoms] = useState<string[]>([]);
  const [chatAgeGroup, setChatAgeGroup] = useState('ADULT');
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [escalationReason, setEscalationReason] = useState('');
  const [activeEscalateMsgId, setActiveEscalateMsgId] = useState<string | null>(null);
  const [escalationNotification, setEscalationNotification] = useState<string | null>(null);
  
  // Image identification states
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [imageResult, setImageResult] = useState<any>(null);

  // --- SIDEBAR STATE ---
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // --- PILLCHECKER STATE ---
  const [pillcheckerText, setPillcheckerText] = useState('');
  const [pillcheckerDrugs, setPillcheckerDrugs] = useState<any[]>([]);
  const [pillcheckerInputDrug, setPillcheckerInputDrug] = useState('');
  const [isAnalyzingText, setIsAnalyzingText] = useState(false);
  const [isCheckingInteractions, setIsCheckingInteractions] = useState(false);
  const [pillcheckerResult, setPillcheckerResult] = useState<any | null>(null);
  const [pillcheckerError, setPillcheckerError] = useState<string | null>(null);

  // --- MEDICINES STATE ---
  const [medicines, setMedicines] = useState<any[]>([]);
  const [medQuery, setMedQuery] = useState('');
  const [medClassFilter, setMedClassFilter] = useState('');
  const [medEdlizFilter, setMedEdlizFilter] = useState('');
  const [selectedMed, setSelectedMed] = useState<any>(null);
  const [isMedsLoading, setIsMedsLoading] = useState(false);

  // --- KNOWLEDGE BASE STATE ---
  const [kbEntries, setKbEntries] = useState<any[]>([]);
  const [kbQuery, setKbQuery] = useState('');
  const [kbCategoryFilter, setKbCategoryFilter] = useState('');
  const [selectedKb, setSelectedKb] = useState<any>(null);
  const [isKbLoading, setIsKbLoading] = useState(false);

  // --- WIZARD STATE ---
  const [wizardStep, setWizardStep] = useState(1);
  const [wizardData, setWizardData] = useState({
    exposureRoute: '',
    substanceCategory: '',
    substanceName: '',
    ageGroup: '',
    pregnant: '',
    chronicConditions: '',
    quantity: '',
    timeElapsed: '',
    symptoms: [] as string[]
  });
  const [isSubmittingWizard, setIsSubmittingWizard] = useState(false);
  const [wizardResult, setWizardResult] = useState<any>(null);

  // --- STAFF AUTH & CONTROL STATE ---
  const [staffToken, setStaffToken] = useState<string | null>(() => localStorage.getItem('asktox_staff_token'));
  const [staffEmail, setStaffEmail] = useState<string | null>(() => localStorage.getItem('asktox_staff_email'));
  const [staffRole, setStaffRole] = useState<string | null>(() => localStorage.getItem('asktox_staff_role'));
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Trainee countersign dashboard
  const [adminQueries, setAdminQueries] = useState<any[]>([]);
  const [adminEscalations, setAdminEscalations] = useState<any[]>([]);
  const [selectedQueryThread, setSelectedQueryThread] = useState<any>(null);
  const [countersignStatus, setCountersignStatus] = useState('APPROVED');
  const [countersignNote, setCountersignNote] = useState('');
  const [isCountersigning, setIsCountersigning] = useState(false);

  // Analytics dashboard data
  const [analytics, setAnalytics] = useState<any>(null);
  const [isAnalyticsLoading, setIsAnalyticsLoading] = useState(false);

  // KB/Medicine Management Forms
  const [isKbModalOpen, setIsKbModalOpen] = useState(false);
  const [kbForm, setKbForm] = useState({
    id: '',
    name: '',
    aliases: [] as string[],
    category: 'DRUG',
    toxicityProfile: '',
    symptoms: '',
    management: '',
    antidote: '',
    doNotDo: '',
    localAvailability: '',
    sources: [] as string[]
  });
  const [isMedModalOpen, setIsMedModalOpen] = useState(false);
  const [medForm, setMedForm] = useState({
    id: '',
    genericName: '',
    brandNames: [] as string[],
    drugClass: '',
    uses: '',
    sideEffects: '',
    seriousADRs: '',
    overdoseProfile: '',
    antidote: '',
    interactions: '',
    contraindications: '',
    pregnancyCategory: 'A',
    onEDLIZ: false,
    sources: [] as string[]
  });

  // Staff account creation (Super Admin)
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffPassword, setNewStaffPassword] = useState('');
  const [newStaffRole, setNewStaffRole] = useState('PHARMACIST');
  const [staffUsers, setStaffUsers] = useState<any[]>([]);
  const [isCreatingUser, setIsCreatingUser] = useState(false);

  // --- HERO SLIDESHOW TIMER ---
  const [activeSlide, setActiveSlide] = useState(0);
  const slides = [
    { title: TRANSLATIONS[lang].slide1Title, desc: TRANSLATIONS[lang].slide1Desc, color: 'from-amber-600/30' },
    { title: TRANSLATIONS[lang].slide2Title, desc: TRANSLATIONS[lang].slide2Desc, color: 'from-rose-600/30' },
    { title: TRANSLATIONS[lang].slide3Title, desc: TRANSLATIONS[lang].slide3Desc, color: 'from-green-600/30' },
    { title: TRANSLATIONS[lang].slide4Title, desc: TRANSLATIONS[lang].slide4Desc, color: 'from-blue-600/30' }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [lang]);

  // Load public medicines and KB on mounting/tab changes
  useEffect(() => {
    if (publicTab === 'medicines') {
      fetchMedicines();
    }
  }, [publicTab, medQuery, medClassFilter, medEdlizFilter]);

  useEffect(() => {
    // If staff is logged in, pull queries or dashboard
    if (staffToken) {
      if (staffTab === 'dashboard') {
        fetchAnalytics();
      } else if (staffTab === 'queries') {
        fetchAdminQueries();
        fetchAdminEscalations();
      } else if (staffTab === 'enquiries') {
        fetchEnquiries();
      } else if (staffTab === 'medicines') {
        fetchMedicines();
      } else if (staffTab === 'kb') {
        fetchKbEntries();
      } else if (staffTab === 'users' && staffRole === 'SUPER_ADMIN') {
        fetchStaffUsers();
      }
    }
  }, [staffTab, staffToken]);

  // Handle chat window scroll to bottom
  const chatBottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Load conversation history for selected enquiry if sessionId is present
  useEffect(() => {
    const fetchEnquiryHistory = async () => {
      if (!selectedEnquiry?.sessionId) {
        setEnquiryHistory([]);
        return;
      }
      setIsLoadingEnquiryHistory(true);
      try {
        const res = await fetch(`${API_BASE}/chat/history/${selectedEnquiry.sessionId}`);
        const data = await res.json();
        setEnquiryHistory(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error fetching enquiry chat history:", err);
      } finally {
        setIsLoadingEnquiryHistory(false);
      }
    };

    fetchEnquiryHistory();
  }, [selectedEnquiry]);

  // --- API FUNCTION LOGICS ---
  const fetchMedicines = async () => {
    setIsMedsLoading(true);
    try {
      let url = `${API_BASE}/medicines`;
      if (medQuery) {
        url = `${API_BASE}/medicines/search?q=${encodeURIComponent(medQuery)}`;
      } else {
        const params: string[] = [];
        if (medClassFilter) params.push(`drugClass=${encodeURIComponent(medClassFilter)}`);
        if (medEdlizFilter) params.push(`onEDLIZ=${medEdlizFilter === 'true'}`);
        if (params.length) url += `?${params.join('&')}`;
      }
      const res = await fetch(url);
      const data = await res.json();
      setMedicines(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    } finally {
      setIsMedsLoading(false);
    }
  };

  const fetchKbEntries = async () => {
    setIsKbLoading(true);
    try {
      let url = `${API_BASE}/kb/search`;
      const params: string[] = [];
      if (kbQuery) params.push(`q=${encodeURIComponent(kbQuery)}`);
      if (kbCategoryFilter) params.push(`category=${kbCategoryFilter}`);
      if (params.length) url += `?${params.join('&')}`;
      
      const res = await fetch(url);
      const data = await res.json();
      setKbEntries(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    } finally {
      setIsKbLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    setIsAnalyticsLoading(true);
    try {
      const res = await fetch(`${API_BASE}/admin/analytics`, {
        headers: { Authorization: `Bearer ${staffToken}` }
      });
      if (res.status === 401 || res.status === 403) {
        handleStaffLogout();
        return;
      }
      const data = await res.json();
      setAnalytics(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAnalyticsLoading(false);
    }
  };

  const fetchAdminQueries = async () => {
    try {
      const res = await fetch(`${API_BASE}/admin/queries`, {
        headers: { Authorization: `Bearer ${staffToken}` }
      });
      const data = await res.json();
      setAdminQueries(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchAdminEscalations = async () => {
    try {
      const res = await fetch(`${API_BASE}/admin/escalations`, {
        headers: { Authorization: `Bearer ${staffToken}` }
      });
      const data = await res.json();
      setAdminEscalations(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchStaffUsers = async () => {
    try {
      const res = await fetch(`${API_BASE}/admin/users`, {
        headers: { Authorization: `Bearer ${staffToken}` }
      });
      const data = await res.json();
      setStaffUsers(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchEnquiries = async () => {
    setIsLoadingEnquiries(true);
    try {
      const res = await fetch(`${API_BASE}/enquiries`, {
        headers: { Authorization: `Bearer ${staffToken}` }
      });
      if (res.status === 401 || res.status === 403) {
        handleStaffLogout();
        return;
      }
      const data = await res.json();
      setEnquiriesList(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingEnquiries(false);
    }
  };

  const submitEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enquiryAge || !enquiryProvince || !enquiryDistrict || !enquiryDescription) {
      alert("Please fill in all required fields.");
      return;
    }
    setIsSubmittingEnquiry(true);
    setEnquirySubmitResult(null);

    const formData = new FormData();
    formData.append('age', enquiryAge);
    formData.append('province', enquiryProvince);
    formData.append('district', enquiryDistrict);
    formData.append('symptoms', enquirySymptoms.join(', '));
    formData.append('description', enquiryDescription);
    if (enquiryPhoto) {
      formData.append('photo', enquiryPhoto);
    }

    try {
      const res = await fetch(`${API_BASE}/enquiries`, {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        setEnquirySubmitResult({
          success: true,
          enquiryId: data.enquiryId,
          message: 'Your enquiry has been submitted successfully to DATIS staff. Reference code: ' + data.enquiryId
        });
        // Reset form
        setEnquiryAge('');
        setEnquiryDescription('');
        setEnquirySymptoms([]);
        setEnquiryPhoto(null);
        setEnquiryPhotoUrl(null);
      } else {
        setEnquirySubmitResult({
          success: false,
          message: data.error || 'Failed to submit enquiry.'
        });
      }
    } catch (e) {
      console.error(e);
      setEnquirySubmitResult({
        success: false,
        message: 'An error occurred during submission.'
      });
    } finally {
      setIsSubmittingEnquiry(false);
    }
  };

  const handleScanSpecimen = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scannerAge || !scannerProvince || !scannerDistrict) {
      alert("Please specify age, province, and district.");
      return;
    }
    if (!scannerPhotoUrl && !scannerSelectedCard) {
      alert("Please upload an image file or choose one of the sample specimens.");
      return;
    }

    setIsScanning(true);
    setScannerResult(null);
    setScannerError(null);

    // If Black Mamba is selected, play the hissing sound when scan is triggered!
    if (scannerSelectedCard === 'black_mamba') {
      playHissSound();
    }

    // Wait 2.5 seconds to show the premium scanning animation
    setTimeout(async () => {
      const formData = new FormData();
      formData.append('isScanner', 'true');
      formData.append('age', scannerAge);
      formData.append('province', scannerProvince);
      formData.append('district', scannerDistrict);
      formData.append('symptoms', scannerSymptoms.join(', '));
      
      if (scannerSelectedCard) {
        formData.append('sampleType', scannerSelectedCard);
      }
      if (scannerPhoto) {
        formData.append('photo', scannerPhoto);
      }
      if (session?.sessionId) {
        formData.append('sessionId', session.sessionId);
      }

      try {
        const res = await fetch(`${API_BASE}/chat/upload-image`, {
          method: 'POST',
          body: formData
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setScannerResult(data);
        } else {
          setScannerError(data.error || 'Failed to scan specimen.');
        }
      } catch (err) {
        console.error(err);
        setScannerError('An error occurred during specimen scan.');
      } finally {
        setIsScanning(false);
      }
    }, 2500);
  };

  const respondToEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEnquiry || !staffResponseText) return;
    setIsSubmittingResponse(true);
    try {
      const res = await fetch(`${API_BASE}/enquiries/${selectedEnquiry.id}/respond`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${staffToken}`
        },
        body: JSON.stringify({ response: staffResponseText })
      });
      const data = await res.json();
      if (data.success) {
        setStaffResponseText('');
        setSelectedEnquiry(data.enquiry);
        fetchEnquiries(); // refresh list
        alert("Response submitted successfully!");
      } else {
        alert(data.error || "Failed to submit response.");
      }
    } catch (e) {
      console.error(e);
      alert("An error occurred while submitting response.");
    } finally {
      setIsSubmittingResponse(false);
    }
  };

  // --- ACTIONS LOGIC ---

  // Initialize public anonymous session
  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionPassword) return;
    setIsInitializingSession(true);
    try {
      const res = await fetch(`${API_BASE}/auth/session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: sessionPassword,
          userType: sessionUserType,
          profession: sessionProfession,
          language: lang,
          province: sessionProvince,
          district: sessionDistrict
        })
      });
      const data = await res.json();
      if (data.token) {
        setSession(data);
        localStorage.setItem('asktox_public_session', JSON.stringify(data));
        setShowSessionModal(false);
        setPublicTab('chat');
        // Fetch fresh chat history (empty on creation)
        setMessages([]);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsInitializingSession(false);
    }
  };

  // Resume anonymous session
  const handleResumeSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeSessionId || !resumePassword) return;
    setIsInitializingSession(true);
    try {
      const res = await fetch(`${API_BASE}/auth/session/resume`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: resumeSessionId,
          password: resumePassword
        })
      });
      const data = await res.json();
      if (data.token) {
        const fullSession = { token: data.token, sessionId: data.sessionId, userType: data.userType, language: data.language, district: data.district };
        setSession(fullSession);
        localStorage.setItem('asktox_public_session', JSON.stringify(fullSession));
        setLang(data.language as 'EN' | 'SN');
        if (data.district) setSessionDistrict(data.district);
        setShowResumeModal(false);
        setPublicTab('chat');
        // Fetch chat history
        const histRes = await fetch(`${API_BASE}/chat/history/${data.sessionId}`);
        const histData = await histRes.json();
        setMessages(Array.isArray(histData) ? histData : []);
      } else {
        alert("Invalid Session ID or Password.");
      }
    } catch (error) {
      console.error(error);
      alert("Error resuming session.");
    } finally {
      setIsInitializingSession(false);
    }
  };

  // Send a message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !session) return;
    const userText = inputMessage;
    setInputMessage('');
    setIsSendingMessage(true);

    // Optimistically update UI
    setMessages(prev => [...prev, { role: 'USER', content: userText, createdAt: new Date() }]);

    try {
      const res = await fetch(`${API_BASE}/chat/message`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.token}` 
        },
        body: JSON.stringify({
          sessionId: session.sessionId,
          content: userText,
          symptoms: chatSymptoms,
          ageGroup: chatAgeGroup
        })
      });
      const aiReply = await res.json();
      setMessages(prev => [...prev, aiReply]);
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { role: 'ASSISTANT', content: 'Connection error. Please verify the backend is running.', riskLevel: 'LOW', sources: '[]' }]);
    } finally {
      setIsSendingMessage(false);
    }
  };

  // Escalate a query
  const handleEscalate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEscalateMsgId || !session) return;
    try {
      const res = await fetch(`${API_BASE}/chat/escalate`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.token}` 
        },
        body: JSON.stringify({
          sessionId: session.sessionId,
          messageId: activeEscalateMsgId,
          reason: escalationReason
        })
      });
      const data = await res.json();
      if (data.success) {
        setEscalationNotification(TRANSLATIONS[lang].escalationSent);
        // Refresh local message list to reflect escalation flag
        const histRes = await fetch(`${API_BASE}/chat/history/${session.sessionId}`);
        const histData = await histRes.json();
        setMessages(Array.isArray(histData) ? histData : []);
        setTimeout(() => setEscalationNotification(null), 5000);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setActiveEscalateMsgId(null);
      setEscalationReason('');
    }
  };

  // Photo Uploader Simulation
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !session) return;
    setImageFile(file);
    setIsUploadingImage(true);
    setImageResult(null);

    const formData = new FormData();
    formData.append('photo', file);
    if (session?.sessionId) {
      formData.append('sessionId', session.sessionId);
    }

    try {
      const res = await fetch(`${API_BASE}/chat/upload-image`, {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        setMessages(prev => [...prev, ...data]);
      } else if (data.success) {
        setImageResult(data);
        setMessages(prev => [
          ...prev, 
          { role: 'USER', content: `[Uploaded Photo for Analysis: ${file.name}]`, createdAt: new Date() },
          { 
            role: 'ASSISTANT', 
            content: `**IMAGE IDENTIFICATION MATCH:**\n**Substance/Organism:** ${data.identification}\n\n**Analysis Details:** ${data.details}\n\n*Would you like to load the clinical protocol for ${data.matchedQuery}?*`,
            riskLevel: data.identification.includes('Mamba') || data.identification.includes('Pesticide') ? 'EMERGENCY' : 'CAUTION',
            sources: JSON.stringify(['DATIS Visual Specimen Reference Guide 2026']),
            isEscalated: false,
            confidenceScore: 0.88
          }
        ]);
      } else {
        alert(data.error || 'Failed to upload and analyze image.');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to upload and analyze image.');
    } finally {
      setIsUploadingImage(false);
      setImageFile(null);
    }
  };

  // Guided Wizard Submission
  const handleWizardSubmit = async () => {
    setIsSubmittingWizard(true);
    try {
      const res = await fetch(`${API_BASE}/poison-help/assess`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(wizardData)
      });
      const data = await res.json();
      setWizardResult(data);
      setWizardStep(6);
    } catch (e) {
      console.error(e);
      alert('Error processing assessment.');
    } finally {
      setIsSubmittingWizard(false);
    }
  };



  // Staff Login
  const handleStaffLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError(null);
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });
      const data = await res.json();
      if (data.accessToken) {
        setStaffToken(data.accessToken);
        setStaffEmail(data.email);
        setStaffRole(data.role);
        localStorage.setItem('asktox_staff_token', data.accessToken);
        localStorage.setItem('asktox_staff_email', data.email);
        localStorage.setItem('asktox_staff_role', data.role);
        setStaffTab('dashboard');
      } else {
        setLoginError(data.error || 'Invalid credentials');
      }
    } catch (error) {
      setLoginError('Server connection failure.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleStaffLogout = () => {
    setStaffToken(null);
    setStaffEmail(null);
    setStaffRole(null);
    localStorage.removeItem('asktox_staff_token');
    localStorage.removeItem('asktox_staff_email');
    localStorage.removeItem('asktox_staff_role');
    setSelectedQueryThread(null);
  };

  // --- PILLCHECKER LOGIC ---
  const handleAnalyzeText = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pillcheckerText.trim()) return;
    setIsAnalyzingText(true);
    setPillcheckerError(null);
    try {
      const res = await fetch(`${API_BASE}/pillchecker/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: pillcheckerText })
      });
      const data = await res.json();
      if (res.ok && data.drugs) {
        setPillcheckerDrugs(data.drugs);
      } else {
        setPillcheckerError(data.error || 'Failed to extract drugs.');
      }
    } catch (err: any) {
      console.error(err);
      setPillcheckerError('Network error while extracting drugs.');
    } finally {
      setIsAnalyzingText(false);
    }
  };

  const handleCheckInteractions = async () => {
    if (pillcheckerDrugs.length < 2) {
      setPillcheckerError('At least two drug names are required to check interactions.');
      return;
    }
    setIsCheckingInteractions(true);
    setPillcheckerError(null);
    setPillcheckerResult(null);
    const drugNames = pillcheckerDrugs.map(d => d.name);
    try {
      const res = await fetch(`${API_BASE}/pillchecker/interactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ drugs: drugNames })
      });
      const data = await res.json();
      if (res.ok) {
        setPillcheckerResult(data);
      } else {
        setPillcheckerError(data.error || 'Failed to run drug interaction checks.');
      }
    } catch (err: any) {
      console.error(err);
      setPillcheckerError('Network error while running interaction checks.');
    } finally {
      setIsCheckingInteractions(false);
    }
  };

  // Supervisor countersign action
  const handleCountersign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedQueryThread || !staffToken) return;
    setIsCountersigning(true);
    try {
      const res = await fetch(`${API_BASE}/admin/queries/${selectedQueryThread.query.id}/countersign`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${staffToken}`
        },
        body: JSON.stringify({
          status: countersignStatus,
          reviewNote: countersignNote
        })
      });
      const data = await res.json();
      if (data.id) {
        alert(`Successfully countersigned thread status as ${countersignStatus}.`);
        setSelectedQueryThread(null);
        setCountersignNote('');
        fetchAdminQueries();
        fetchAdminEscalations();
      } else {
        alert(data.error || 'Failed to submit review.');
      }
    } catch (err) {
      console.error(err);
      alert('Error during countersigning workflow.');
    } finally {
      setIsCountersigning(false);
    }
  };

  // Resolve escalation
  const handleResolveEscalation = async (escId: string) => {
    try {
      const res = await fetch(`${API_BASE}/admin/escalations/${escId}/resolve`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${staffToken}`
        },
        body: JSON.stringify({ reviewNote: 'Resolved directly by DATIS expert team.' })
      });
      if (res.ok) {
        alert('Escalation resolved.');
        fetchAdminQueries();
        fetchAdminEscalations();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Create Staff User (Super Admin only)
  const handleCreateStaffUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreatingUser(true);
    try {
      const res = await fetch(`${API_BASE}/admin/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${staffToken}`
        },
        body: JSON.stringify({ email: newStaffEmail, password: newStaffPassword, role: newStaffRole })
      });
      const data = await res.json();
      if (data.id) {
        alert(`Created staff user ${data.email} successfully.`);
        setNewStaffEmail('');
        setNewStaffPassword('');
        fetchStaffUsers();
      } else {
        alert(data.error || 'Failed to create user');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsCreatingUser(false);
    }
  };

  // CRUD - Knowledge Base Submit
  const handleKbFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const isEdit = !!kbForm.id;
      const url = isEdit ? `${API_BASE}/kb/entry/${kbForm.id}` : `${API_BASE}/kb/entry`;
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${staffToken}`
        },
        body: JSON.stringify(kbForm)
      });
      const data = await res.json();
      if (data.id) {
        alert(isEdit ? 'Updated entry.' : 'Created entry.');
        setIsKbModalOpen(false);
        setKbForm({
          id: '', name: '', aliases: [], category: 'DRUG',
          toxicityProfile: '', symptoms: '', management: '',
          antidote: '', doNotDo: '', localAvailability: '', sources: []
        });
        fetchKbEntries();
      } else {
        alert(data.error || 'Operation failed');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // CRUD - KB Soft Delete
  const handleKbDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to archive this entry? (Soft-delete only)')) return;
    try {
      const res = await fetch(`${API_BASE}/kb/entry/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${staffToken}` }
      });
      if (res.ok) {
        alert('Archived successfully.');
        fetchKbEntries();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // CRUD - Medicines Submit
  const handleMedFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const isEdit = !!medForm.id;
      const url = isEdit ? `${API_BASE}/medicines/${medForm.id}` : `${API_BASE}/medicines`;
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${staffToken}`
        },
        body: JSON.stringify(medForm)
      });
      const data = await res.json();
      if (data.id) {
        alert(isEdit ? 'Updated medicine monograph.' : 'Added medicine.');
        setIsMedModalOpen(false);
        setMedForm({
          id: '', genericName: '', brandNames: [], drugClass: '',
          uses: '', sideEffects: '', seriousADRs: '', overdoseProfile: '',
          antidote: '', interactions: '', contraindications: '', pregnancyCategory: 'A',
          onEDLIZ: false, sources: []
        });
        fetchMedicines();
      } else {
        alert(data.error || 'Operation failed');
      }
    } catch (err) {
      console.error(err);
    }
  };
  const sidebarContent = (
    <div className="flex flex-col h-full bg-slate-950 dark:bg-slate-900">
      {/* Brand logo & UZ Shield */}
      <div className="flex items-center gap-3 p-6 border-b border-white/5 select-none cursor-pointer" onClick={() => {
        if (portal === 'public') setPublicTab('home');
        else setStaffTab('dashboard');
        setSidebarOpen(false);
      }}>
        <div className="bg-uz-navy p-2 rounded-lg border border-uz-gold flex items-center justify-center transition-all hover:scale-105">
          <span className="text-uz-gold font-bold text-lg tracking-wider font-sans">UZ</span>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-extrabold text-lg tracking-tight text-white font-sans">AskTox</h1>
            <span className="text-[9px] uppercase font-bold tracking-widest bg-brand-500/20 text-brand-500 px-1.5 py-0.5 rounded border border-brand-500/20">DATIS AI</span>
          </div>
          <p className="text-[10px] text-slate-400 font-medium">Zimbabwe Poison Help Service</p>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        <span className="px-3 text-[10px] uppercase font-extrabold tracking-wider text-slate-500 block mb-2">
          {portal === 'public' ? 'Patient & Public Services' : 'Clinical Portal'}
        </span>
        {portal === 'public' ? (
          <nav className="space-y-1">
            <button 
              onClick={() => { setPublicTab('home'); setSidebarOpen(false); }} 
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-xl transition-all hover:scale-[1.02] hover:-translate-y-0.5 active:scale-95 duration-200 cursor-pointer ${publicTab === 'home' ? 'bg-uz-navy text-uz-gold border border-uz-gold/30 shadow' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}`}
            >
              <Compass size={16} />
              <span>{TRANSLATIONS[lang].navHome}</span>
            </button>
            <button 
              onClick={() => { setPublicTab('chat'); setSidebarOpen(false); }} 
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-xl transition-all hover:scale-[1.02] hover:-translate-y-0.5 active:scale-95 duration-200 cursor-pointer ${publicTab === 'chat' ? 'bg-uz-navy text-uz-gold border border-uz-gold/30 shadow' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}`}
            >
              <MessageCircle size={16} />
              <span>{TRANSLATIONS[lang].navChat}</span>
            </button>
            <button 
              onClick={() => { setPublicTab('wizard'); setSidebarOpen(false); }} 
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-xl transition-all hover:scale-[1.02] hover:-translate-y-0.5 active:scale-95 duration-200 cursor-pointer ${publicTab === 'wizard' ? 'bg-uz-navy text-uz-gold border border-uz-gold/30 shadow' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}`}
            >
              <HelpCircle size={16} />
              <span>{TRANSLATIONS[lang].navWizard}</span>
            </button>
            <button 
              onClick={() => { setPublicTab('scanner'); playHissSound(); setSidebarOpen(false); }} 
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-xl transition-all hover:scale-[1.02] hover:-translate-y-0.5 active:scale-95 duration-200 cursor-pointer ${publicTab === 'scanner' ? 'bg-uz-navy text-uz-gold border border-uz-gold/30 shadow' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}`}
            >
              <Camera size={16} />
              <span>{TRANSLATIONS[lang].navScanner}</span>
            </button>
            <button 
              onClick={() => { setPublicTab('pillchecker'); setSidebarOpen(false); }} 
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-xl transition-all hover:scale-[1.02] hover:-translate-y-0.5 active:scale-95 duration-200 cursor-pointer ${publicTab === 'pillchecker' ? 'bg-uz-navy text-uz-gold border border-uz-gold/30 shadow' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}`}
            >
              <Pill size={16} />
              <span>{TRANSLATIONS[lang].navPillChecker}</span>
            </button>
            <button 
              onClick={() => { setPublicTab('medicines'); setSidebarOpen(false); }} 
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-xl transition-all hover:scale-[1.02] hover:-translate-y-0.5 active:scale-95 duration-200 cursor-pointer ${publicTab === 'medicines' ? 'bg-uz-navy text-uz-gold border border-uz-gold/30 shadow' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}`}
            >
              <Pill size={16} />
              <span>{TRANSLATIONS[lang].navMedicines}</span>
            </button>
            <button 
              onClick={() => { setPublicTab('enquiry'); setSidebarOpen(false); }} 
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-xl transition-all hover:scale-[1.02] hover:-translate-y-0.5 active:scale-95 duration-200 cursor-pointer ${publicTab === 'enquiry' ? 'bg-uz-navy text-uz-gold border border-uz-gold/30 shadow' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}`}
            >
              <FileText size={16} />
              <span>Submit Enquiry</span>
            </button>
            <button 
              onClick={() => { setPublicTab('emergency'); setSidebarOpen(false); }} 
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-bold rounded-xl transition-all hover:scale-[1.02] hover:-translate-y-0.5 active:scale-95 duration-200 cursor-pointer ${publicTab === 'emergency' ? 'bg-red-950/60 border border-red-500/40 text-red-100 shadow' : 'text-red-400 hover:text-red-300 hover:bg-red-950/10'}`}
            >
              <ShieldAlert size={16} />
              <span>{TRANSLATIONS[lang].navEmergency}</span>
            </button>
            <a 
              href="https://wa.me/263787348881" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="w-full flex items-center justify-between px-3 py-2.5 text-xs font-bold rounded-xl text-emerald-400 hover:text-emerald-300 hover:bg-emerald-950/15 border border-transparent hover:border-emerald-500/20 transition-all hover:scale-[1.02] hover:-translate-y-0.5 active:scale-95 duration-200 cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <MessageCircle size={16} className="fill-emerald-400/10" />
                <span>AskTox WhatsApp</span>
              </div>
              <ExternalLink size={12} className="opacity-60" />
            </a>
          </nav>
        ) : (
          staffToken && (
            <nav className="space-y-1">
              <button 
                onClick={() => { setStaffTab('dashboard'); setSidebarOpen(false); }} 
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-xl transition-all hover:scale-[1.02] hover:-translate-y-0.5 active:scale-95 duration-200 cursor-pointer ${staffTab === 'dashboard' ? 'bg-uz-navy text-uz-gold border border-uz-gold/30 shadow' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}`}
              >
                <Server size={16} />
                <span>{TRANSLATIONS[lang].navStaffDashboard}</span>
              </button>
              <button 
                onClick={() => { setStaffTab('queries'); setSidebarOpen(false); }} 
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-xl transition-all hover:scale-[1.02] hover:-translate-y-0.5 active:scale-95 duration-200 cursor-pointer ${staffTab === 'queries' ? 'bg-uz-navy text-uz-gold border border-uz-gold/30 shadow' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}`}
              >
                <MessageCircle size={16} />
                <span>{TRANSLATIONS[lang].navStaffQueue}</span>
              </button>
              <button 
                onClick={() => { setStaffTab('enquiries'); setSidebarOpen(false); }} 
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-xl transition-all hover:scale-[1.02] hover:-translate-y-0.5 active:scale-95 duration-200 cursor-pointer ${staffTab === 'enquiries' ? 'bg-uz-navy text-uz-gold border border-uz-gold/30 shadow' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}`}
              >
                <FileText size={16} />
                <span>{lang === 'EN' ? 'Patient Enquiries' : 'Mibvunzo yeVarwere'}</span>
              </button>
              <button 
                onClick={() => { setStaffTab('kb'); setSidebarOpen(false); }} 
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-xl transition-all hover:scale-[1.02] hover:-translate-y-0.5 active:scale-95 duration-200 cursor-pointer ${staffTab === 'kb' ? 'bg-uz-navy text-uz-gold border border-uz-gold/30 shadow' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}`}
              >
                <HelpCircle size={16} />
                <span>{TRANSLATIONS[lang].navStaffKB}</span>
              </button>
              <button 
                onClick={() => { setStaffTab('medicines'); setSidebarOpen(false); }} 
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-xl transition-all hover:scale-[1.02] hover:-translate-y-0.5 active:scale-95 duration-200 cursor-pointer ${staffTab === 'medicines' ? 'bg-uz-navy text-uz-gold border border-uz-gold/30 shadow' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}`}
              >
                <Pill size={16} />
                <span>{TRANSLATIONS[lang].navStaffMeds}</span>
              </button>
              {staffRole === 'SUPER_ADMIN' && (
                <button 
                  onClick={() => { setStaffTab('users'); setSidebarOpen(false); }} 
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-xl transition-all hover:scale-[1.02] hover:-translate-y-0.5 active:scale-95 duration-200 cursor-pointer ${staffTab === 'users' ? 'bg-uz-navy text-uz-gold border border-uz-gold/30 shadow' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}`}
                >
                  <Settings size={16} />
                  <span>{TRANSLATIONS[lang].navStaffUsers}</span>
                </button>
              )}
              <button 
                onClick={() => { handleStaffLogout(); setSidebarOpen(false); }}
                className="w-full flex items-center gap-3 px-3 py-2.5 text-xs font-bold rounded-xl text-red-400 hover:bg-red-950/15 transition-all hover:scale-[1.02] hover:-translate-y-0.5 active:scale-95 duration-200 cursor-pointer"
              >
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </nav>
          )
        )}
      </div>

      {/* Sidebar Controls Footer */}
      <div className="p-4 border-t border-white/5 space-y-3 bg-slate-950/40">
        {/* Language Switcher */}
        <button 
          onClick={() => setLang(l => l === 'EN' ? 'SN' : 'EN')} 
          className="w-full flex items-center justify-between bg-white/5 hover:bg-white/10 active:scale-95 border border-white/10 text-white font-bold py-2 px-3 rounded-xl shadow-sm transition-all duration-200 cursor-pointer text-xs"
        >
          <div className="flex items-center gap-2">
            <Globe size={13} className="text-uz-gold" />
            <span>Language / Mutauro</span>
          </div>
          <span className="text-[10px] px-2 py-0.5 bg-uz-navy text-uz-gold rounded font-bold border border-uz-gold/20">
            {lang}
          </span>
        </button>

        {/* Theme Switcher */}
        <button 
          onClick={() => setTheme(t => {
            const next = t === 'light' ? 'dark' : 'light';
            localStorage.setItem('asktox_theme', next);
            return next;
          })}
          className="w-full flex items-center justify-between bg-white/5 hover:bg-white/10 active:scale-95 border border-white/10 text-white font-bold py-2 px-3 rounded-xl shadow-sm transition-all duration-200 cursor-pointer text-xs"
        >
          <div className="flex items-center gap-2">
            {theme === 'light' ? <Moon size={13} className="text-uz-gold" /> : <Sun size={13} className="text-uz-gold" />}
            <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
          </div>
          <span className="text-[9px] text-slate-400 capitalize">{theme}</span>
        </button>

        {/* Portal Switcher */}
        <button
          onClick={() => {
            setPortal(p => p === 'public' ? 'staff' : 'public');
            setSelectedQueryThread(null);
            setSidebarOpen(false);
          }}
          className="w-full flex items-center justify-center gap-2 bg-uz-gold hover:bg-uz-gold/90 active:scale-95 text-uz-navy font-black py-2.5 px-3 rounded-xl transition-all duration-200 shadow-md cursor-pointer text-xs uppercase tracking-wider"
        >
          <User size={13} />
          <span>{portal === 'public' ? 'Staff Portal' : 'Public Portal'}</span>
        </button>
      </div>
    </div>
  );


  return (
    <div className={`min-h-screen flex flex-col font-sans grid-bg transition-colors duration-300 ${theme === 'light' ? 'light light-theme-bg text-slate-800' : 'dark dark-theme-bg text-slate-100'}`}>
      
      {/* Floating Animated Mesh Blobs */}
      <div className="blob-container bg-slate-950 dark:bg-slate-900">
        <div className="blob w-[50vw] h-[50vw] bg-indigo-600/15 top-[-10%] left-[-10%] blob-1" />
        <div className="blob w-[60vw] h-[60vw] bg-emerald-500/10 bottom-[-10%] right-[-10%] blob-2" />
        <div className="blob w-[35vw] h-[35vw] bg-purple-500/10 top-[40%] left-[30%] blob-3" />
      </div>

      {/* Floating Background Pictures */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[15%] right-[5%] w-64 h-64 rounded-full overflow-hidden border border-white/10 opacity-[0.06] dark:opacity-[0.04] filter grayscale scale-95 md:scale-100 blur-[1px] animate-float-picture-1">
          <img src="/pharmacist_working.png" alt="Pharmacist" className="w-full h-full object-cover" />
        </div>
        <div className="absolute bottom-[15%] left-[5%] w-72 h-72 rounded-full overflow-hidden border border-white/10 opacity-[0.06] dark:opacity-[0.04] filter grayscale scale-95 md:scale-100 blur-[1px] animate-float-picture-2">
          <img src="/doctor_advising.png" alt="Doctor" className="w-full h-full object-cover" />
        </div>
      </div>

      {/* Drifting Medical Icons */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0 text-slate-400/10 dark:text-white/5">
        <Heart className="absolute top-[20%] left-[15%] w-10 h-10 animate-float-icon-1" />
        <Pill className="absolute top-[60%] right-[20%] w-12 h-12 animate-float-icon-2" />
        <Activity className="absolute bottom-[20%] right-[40%] w-14 h-14 animate-float-icon-1" />
        <Sparkles className="absolute top-[40%] left-[45%] w-8 h-8 animate-float-icon-2" />
        <PlusCircle className="absolute bottom-[40%] left-[25%] w-10 h-10 animate-float-icon-1" />
      </div>

      {/* Main Layout Container hosting Left Sidebar and Right Main Content */}
      <div className="flex-1 flex flex-col relative">

        {/* UNIFIED DRAWER SIDEBAR */}
        {sidebarOpen && (
          <>
            {/* Backdrop overlay */}
            <div 
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-black/60 z-50 backdrop-blur-sm transition-opacity duration-300"
            />
            {/* Sliding Panel */}
            <aside className="fixed inset-y-0 left-0 w-72 bg-slate-950 dark:bg-slate-900 z-50 border-r border-white/5 dark:border-white/10 overflow-y-auto transition-transform duration-300 shadow-2xl">
              <div className="flex justify-end p-4 border-b border-white/5 bg-slate-950/20">
                <button 
                  onClick={() => setSidebarOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>
              {sidebarContent}
            </aside>
          </>
        )}

        {/* RIGHT MAIN PANEL */}
        <div className="flex-1 flex flex-col min-h-screen relative z-10">
          
          {/* TOP HEADER (Sticky) */}
          <header className="flex items-center justify-between p-4 bg-slate-950/90 backdrop-blur border-b border-white/5 sticky top-0 z-30">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              <Menu size={20} />
            </button>
            
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => {
              if (portal === 'public') setPublicTab('home');
              else setStaffTab('dashboard');
            }}>
              <div className="bg-uz-navy p-1.5 rounded border border-uz-gold flex items-center justify-center">
                <span className="text-uz-gold font-extrabold text-sm tracking-wider font-sans">UZ</span>
              </div>
              <h1 className="font-extrabold text-base tracking-tight text-white font-sans">AskTox</h1>
            </div>

            <button
              onClick={() => {
                setPortal(p => p === 'public' ? 'staff' : 'public');
                setSelectedQueryThread(null);
              }}
              className="bg-uz-gold text-uz-navy font-bold text-[10px] py-1.5 px-3 rounded-lg uppercase tracking-wider transition-all duration-200 active:scale-95 shadow cursor-pointer"
            >
              {portal === 'public' ? 'Staff' : 'Public'}
            </button>
          </header>

          {/* EMERGENCY HELPLINE TICKER (Top of main content) */}
          <div className="bg-gradient-to-r from-red-950/80 to-slate-900 border-b border-red-500/20 px-4 py-2.5 text-xs text-slate-200 flex flex-col sm:flex-row justify-between items-center gap-2 relative z-20 shadow-md">
            <div className="flex items-center gap-2">
              <span className="font-bold flex items-center gap-1 text-amber-400 animate-pulse uppercase tracking-wider">
                <ShieldAlert size={14} /> EMERGENCY HOTLINES:
              </span>
              <a href={`tel:${TRANSLATIONS[lang].hararePhone}`} className="text-white hover:text-uz-gold hover:underline transition-colors font-bold">
                Harare: {TRANSLATIONS[lang].hararePhone}
              </a>
              <span className="text-slate-500 hidden sm:inline">|</span>
              <a href={`tel:${TRANSLATIONS[lang].byoPhone}`} className="text-white hover:text-uz-gold hover:underline transition-colors font-bold">
                Bulawayo: {TRANSLATIONS[lang].byoPhone}
              </a>
            </div>
            
            {/* Quick language toggle in mobile/emergency banner */}
            <button 
              onClick={() => setLang(l => l === 'EN' ? 'SN' : 'EN')} 
              className="flex items-center gap-1 bg-white/5 hover:bg-white/10 active:scale-95 text-[10px] text-white font-bold py-1 px-2.5 rounded-full border border-white/10 shadow-sm cursor-pointer transition-colors"
            >
              <Globe size={11} className="text-uz-gold" />
              <span>{lang === 'EN' ? 'Shona' : 'English'}</span>
            </button>
          </div>

          {/* --- MAIN PORTAL SCREEN ROUTING --- */}
          <main className="flex-1 w-full p-4 sm:p-6 lg:p-8 relative z-10">
        
        {/* ======================================================== */}
        {/* ================= PUBLIC PORTAL VIEW =================== */}
        {/* ======================================================== */}
        {portal === 'public' && (
          <div>
            
            {/* 1. PUBLIC HOME / LANDING */}
            {publicTab === 'home' && (
              <div className="space-y-12">
                {/* Hero Slideshow Block */}
                <div className="relative overflow-hidden rounded-3xl border border-white/10 glass shadow-2xl">
                  {/* Rotating Gradient & Details */}
                  <div className={`p-8 sm:p-12 lg:p-16 bg-gradient-to-br ${slides[activeSlide].color} to-slate-950 transition-all duration-1000 flex flex-col md:flex-row justify-between items-center gap-8`}>
                    
                    <div className="space-y-6 max-w-2xl text-center md:text-left">
                      <span className="text-xs uppercase font-extrabold tracking-widest text-uz-gold bg-uz-gold/10 border border-uz-gold/20 py-1 px-3 rounded-full">
                        {TRANSLATIONS[lang].heroSubtitle}
                      </span>
                      <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight text-white">
                        {TRANSLATIONS[lang].heroTitle}
                      </h2>
                      <p className="text-base sm:text-lg text-slate-300 leading-relaxed font-normal">
                        {TRANSLATIONS[lang].tagline}
                      </p>
                      
                      {/* Action buttons */}
                      <div className="flex flex-wrap gap-4 justify-center md:justify-start">
                        <button 
                          onClick={() => {
                            if (session) setPublicTab('chat');
                            else setShowSessionModal(true);
                          }} 
                          className="bg-brand-600 hover:bg-brand-700 text-white font-extrabold py-3 px-6 rounded-xl transition-all hover:scale-[1.02] active:scale-95 shadow flex items-center gap-2"
                        >
                          <span>{TRANSLATIONS[lang].publicPortalBtn}</span>
                          <ArrowRight size={16} />
                        </button>
                        <button 
                          onClick={() => setPublicTab('emergency')} 
                          className="bg-transparent hover:bg-white/5 border-2 border-red-500 text-red-400 font-extrabold py-3 px-6 rounded-xl transition-colors flex items-center gap-2 shadow"
                        >
                          <ShieldAlert size={16} className="animate-pulse" />
                          <span>{TRANSLATIONS[lang].emergencyBtn}</span>
                        </button>
                        <button 
                          onClick={() => {
                            setPortal('staff');
                            setSelectedQueryThread(null);
                          }}
                          className="bg-uz-gold hover:bg-uz-gold/90 text-uz-navy font-extrabold py-3 px-6 rounded-xl transition-all hover:scale-[1.02] hover:-translate-y-0.5 active:scale-95 shadow flex items-center gap-2 duration-200 cursor-pointer"
                        >
                          <User size={16} />
                          <span>DATIS Staff Login</span>
                        </button>
                      </div>
                    </div>

                    {/* Slideshow Image/Visual card */}
                    <div className="w-full max-w-sm glass-card rounded-2xl p-6 border border-white/10 shadow-lg relative min-h-[220px] flex flex-col justify-between overflow-hidden group">
                      <div className="absolute top-4 right-4 flex gap-1 z-20">
                        {slides.map((_, idx) => (
                          <div key={idx} className={`w-2 h-2 rounded-full ${idx === activeSlide ? 'bg-uz-gold w-4' : 'bg-slate-700'} transition-all`} />
                        ))}
                      </div>

                      {/* Dynamic illustrative specimen assets with sound effects and animations */}
                      {activeSlide === 1 && (
                        <img 
                          src="/black_mamba_snake.png" 
                          alt="Black Mamba Snake" 
                          onClick={playHissSound}
                          className="w-32 h-32 object-contain absolute -right-2 -bottom-2 animate-slither snake-wiggle hover:scale-110 transition-transform duration-300 cursor-pointer select-none z-10" 
                        />
                      )}
                      {activeSlide === 3 && (
                        <img 
                          src="/thick_tailed_scorpion.png" 
                          alt="Thick-Tailed Scorpion" 
                          onClick={playHissSound}
                          className="w-28 h-28 object-contain absolute -right-2 -bottom-2 animate-crawl scorpion-shake hover:scale-110 transition-transform duration-300 cursor-pointer select-none z-10" 
                        />
                      )}

                      <div className="space-y-4 relative z-0">
                        <div className="p-2.5 bg-white/5 rounded-lg w-fit border border-white/5 text-uz-gold">
                          <AlertTriangle size={20} />
                        </div>
                        <h3 className="font-bold text-lg text-white transition-all duration-500 max-w-[70%]">{slides[activeSlide].title}</h3>
                        <p className="text-xs text-slate-400 leading-relaxed transition-all duration-500 max-w-[70%]">{slides[activeSlide].desc}</p>
                      </div>
                      <button 
                        onClick={() => setPublicTab('wizard')}
                        className="text-xs font-bold text-uz-gold hover:text-white transition-colors flex items-center gap-1 mt-4 relative z-0"
                      >
                        <span>{lang === 'EN' ? 'Analyze this exposure now' : 'Ongorora dambudziko iri izvi'}</span>
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Grid portal details */}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                  
                  {/* Card 1: AskTox AI */}
                  <div 
                    onClick={() => {
                      if (session) setPublicTab('chat');
                      else setShowSessionModal(true);
                    }}
                    className="glass-card p-6 rounded-2xl flex flex-col justify-between hover:border-uz-gold/30 hover:scale-[1.02] hover:-translate-y-0.5 active:scale-98 transition-all duration-300 cursor-pointer shadow-md group"
                  >
                    <div className="space-y-4">
                      <div className="p-3 bg-uz-navy/60 rounded-xl w-fit border border-uz-gold/10 text-uz-gold group-hover:scale-110 transition-transform">
                        <MessageSquare size={24} />
                      </div>
                      <h3 className="font-bold text-lg text-white">
                        {lang === 'EN' ? 'AskTox AI Assistant' : 'AskTox AI Mubatsiri'}
                      </h3>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {lang === 'EN'
                          ? 'Interactive clinical assistant. Provide symptoms, upload labels or specimen photos (snakes, plants) to get structured safety instructions and check antidote availability.'
                          : 'Mubatsiri anoongorora zvekurapa. Nyora zviratidzo zvako kana kuisa mufananidzo wezvipuka kana mishonga kuti uwane nhanho dzekuponesa hupenyu.'}
                      </p>
                    </div>
                    <div className="mt-6 flex items-center gap-1.5 text-xs font-extrabold text-uz-gold group-hover:text-white transition-colors">
                      <span>{lang === 'EN' ? 'Start secure chat' : 'Tanga kukurukura zvakachengeteka'}</span>
                      <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>

                  {/* Card 2: Guided Wizard */}
                  <div 
                    onClick={() => setPublicTab('wizard')}
                    className="glass-card p-6 rounded-2xl flex flex-col justify-between hover:border-uz-gold/30 hover:scale-[1.02] hover:-translate-y-0.5 active:scale-98 transition-all duration-300 cursor-pointer shadow-md group"
                  >
                    <div className="space-y-4">
                      <div className="p-3 bg-brand-900/40 rounded-xl w-fit border border-brand-500/20 text-brand-500 group-hover:scale-110 transition-transform">
                        <Compass size={24} />
                      </div>
                      <h3 className="font-bold text-lg text-white">
                        {lang === 'EN' ? 'Poison Help Wizard' : 'Gwara reMuchetura (Wizard)'}
                      </h3>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {lang === 'EN'
                          ? 'Step-by-step risk diagnostic form. Input exposure route, age, substance types, symptoms and ingestive quantity to generate instant clinical advice and warnings.'
                          : 'Fomu inoongorora njodzi dzenhanho nenhanho. Isa nzira yabatwa nayo, zera, zviratidzo nehuwandu hwekumedza kuti uwane yambiro nekurudziro.'}
                      </p>
                    </div>
                    <div className="mt-6 flex items-center gap-1.5 text-xs font-extrabold text-uz-gold group-hover:text-white transition-colors">
                      <span>{lang === 'EN' ? 'Open wizard tool' : 'Vhura chirongwa chegwara'}</span>
                      <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>

                  {/* Card 3: Medicines Library */}
                  <div 
                    onClick={() => setPublicTab('medicines')}
                    className="glass-card p-6 rounded-2xl flex flex-col justify-between hover:border-uz-gold/30 hover:scale-[1.02] hover:-translate-y-0.5 active:scale-98 transition-all duration-300 cursor-pointer shadow-md group"
                  >
                    <div className="space-y-4">
                      <div className="p-3 bg-blue-950/60 rounded-xl w-fit border border-blue-500/20 text-blue-400 group-hover:scale-110 transition-transform">
                        <BookOpen size={24} />
                      </div>
                      <h3 className="font-bold text-lg text-white">
                        {lang === 'EN' ? 'Medicines Library' : 'Dura reMishonga'}
                      </h3>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {lang === 'EN'
                          ? 'Browse Zimbabwe EDLIZ essential medicines catalog. Find dosages, adverse drug reactions, contraindications, and pregnancy classifications.'
                          : 'Tsvaga mishonga inowanikwa muZimbabwe EDLIZ. Wana zviratidzo zvezvikonzero zvekurwara, matanho nezvinodiwa pakuzvitakura.'}
                      </p>
                    </div>
                    <div className="mt-6 flex items-center gap-1.5 text-xs font-extrabold text-uz-gold group-hover:text-white transition-colors">
                      <span>{lang === 'EN' ? 'Search catalog' : 'Tsvaga mudura remishonga'}</span>
                      <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>

                  {/* Card 4: Pill Checker */}
                  <div 
                    onClick={() => setPublicTab('pillchecker')}
                    className="glass-card p-6 rounded-2xl flex flex-col justify-between hover:border-uz-gold/30 hover:scale-[1.02] hover:-translate-y-0.5 active:scale-98 transition-all duration-300 cursor-pointer shadow-md group"
                  >
                    <div className="space-y-4">
                      <div className="p-3 bg-indigo-950/60 rounded-xl w-fit border border-indigo-500/20 text-indigo-400 group-hover:scale-110 transition-transform">
                        <Pill size={24} />
                      </div>
                      <h3 className="font-bold text-lg text-white">
                        {lang === 'EN' ? 'Pill Checker & Interactions' : 'Muongorori weMapiritsi'}
                      </h3>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {lang === 'EN'
                          ? 'Extract standardized active ingredient names from unstructured prescription logs (OCR) and audit adverse drug interaction risks.'
                          : 'Bvisa mazita emishonga kubva mumanyoro ezvekurapa uye tarisa kudyidzana pakati pemishonga iyoyo.'}
                      </p>
                    </div>
                    <div className="mt-6 flex items-center gap-1.5 text-xs font-extrabold text-uz-gold group-hover:text-white transition-colors">
                      <span>{lang === 'EN' ? 'Analyze medications' : 'Tanga kuongorora mishonga'}</span>
                      <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>

                  {/* Card 4: WhatsApp Hotline */}
                  <a 
                    href="https://wa.me/263787348881"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-card p-6 rounded-2xl flex flex-col justify-between hover:border-uz-gold/30 hover:scale-[1.02] hover:-translate-y-0.5 active:scale-98 transition-all duration-300 cursor-pointer shadow-md group text-left"
                  >
                    <div className="space-y-4">
                      <div className="p-3 bg-emerald-950/60 rounded-xl w-fit border border-emerald-500/20 text-emerald-400 group-hover:scale-110 transition-transform">
                        <MessageCircle size={24} className="fill-emerald-400/10" />
                      </div>
                      <h3 className="font-bold text-lg text-white">
                        {lang === 'EN' ? 'AskTox on WhatsApp' : 'AskTox paWhatsApp'}
                      </h3>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {lang === 'EN'
                          ? 'Chat directly with our automated stateful clinical bot in WhatsApp. Empathetic triage guidance, immediate support, and direct links to UZ pharmacists.'
                          : 'Taura nemubatsiri wedu weDATIS paWhatsApp. Kupa ruzivo rwekutanga pamusoro pemuchetura nerubatsiro rwekukurumidza.'}
                      </p>
                    </div>
                    <div className="mt-6 flex items-center gap-1.5 text-xs font-extrabold text-uz-gold group-hover:text-white transition-colors">
                      <span>{lang === 'EN' ? 'Open WhatsApp Chat' : 'Vhura Kukurukurirana'}</span>
                      <ExternalLink size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </div>
                  </a>

                </div>

                {/* Visual Clinical & Research Desk */}
                <div className="grid md:grid-cols-2 gap-8">
                  {/* Doctor-Patient Interaction Card */}
                  <div 
                    onClick={() => {
                      if (session) setPublicTab('chat');
                      else setShowSessionModal(true);
                    }}
                    className="glass-card rounded-3xl overflow-hidden border border-white/10 hover:border-uz-gold/30 hover:scale-[1.02] duration-500 transition-all cursor-pointer group shadow-2xl relative"
                  >
                    <div className="h-64 overflow-hidden relative">
                      <img 
                        src="/doctor_consulting.png" 
                        alt="Doctor Consulting Patient" 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 filter brightness-95 group-hover:brightness-100" 
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />
                      <div className="absolute top-4 left-4">
                        <span className="text-[10px] uppercase font-bold tracking-widest bg-brand-500/80 text-white px-2 py-1 rounded border border-brand-400/30 backdrop-blur-sm">
                          {lang === 'EN' ? 'Clinical Support' : 'Rutsigiro rweChipatara'}
                        </span>
                      </div>
                    </div>
                    <div className="p-8 space-y-4">
                      <h3 className="text-xl font-bold text-white group-hover:text-uz-gold transition-colors flex items-center gap-2">
                        <UserCheck className="text-uz-gold animate-pulse" size={20} />
                        <span>{lang === 'EN' ? 'Interactive Patient Consultation' : 'Kukurukurirana neMurwere'}</span>
                      </h3>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {lang === 'EN'
                          ? 'At AskTox, our AI and on-duty clinical experts work hand-in-hand. We provide empathetic, step-by-step guidance to patient inquiries, ensuring correct first-aid and medical database-grounded advice for all poisoning emergencies.'
                          : 'Pano paAskTox, chirongwa chedu cheAI pamwe nenyanzvi dzezvekurapa dzinotsigira vanhu chero nguva. Tinopa mhinduro dzine tsitsi, matanho nenhanho kumatambudziko ekuwanikwa nemuchetura.'}
                      </p>
                      <div className="flex items-center gap-2 text-xs font-semibold text-uz-gold group-hover:translate-x-2 transition-transform duration-300">
                        <span>{lang === 'EN' ? 'Initiate Patient Portal' : 'Pinda mune zverubatsiro'}</span>
                        <ChevronRight size={14} />
                      </div>
                    </div>
                  </div>

                  {/* Toxicology Laboratory Desk */}
                  <div 
                    onClick={() => {
                      setPublicTab('scanner');
                      playHissSound();
                    }}
                    className="glass-card rounded-3xl overflow-hidden border border-white/10 hover:border-uz-gold/30 hover:scale-[1.02] duration-500 transition-all cursor-pointer group shadow-2xl relative"
                  >
                    <div className="h-64 overflow-hidden relative">
                      <img 
                        src="/toxicology_lab.png" 
                        alt="Clinical Toxicology Lab" 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 filter brightness-95 group-hover:brightness-100" 
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />
                      <div className="absolute top-4 left-4">
                        <span className="text-[10px] uppercase font-bold tracking-widest bg-emerald-600/80 text-white px-2 py-1 rounded border border-emerald-400/30 backdrop-blur-sm">
                          {lang === 'EN' ? 'Forensic Science' : 'Sainzi yeMuchetura'}
                        </span>
                      </div>
                    </div>
                    <div className="p-8 space-y-4">
                      <h3 className="text-xl font-bold text-white group-hover:text-uz-gold transition-colors flex items-center gap-2">
                        <Compass className="text-uz-gold" size={20} />
                        <span>{lang === 'EN' ? 'Forensic Specimen Scanning & Research' : 'Kutariswa kweMuchetura'}</span>
                      </h3>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {lang === 'EN'
                          ? 'Our high-tech toxicology lab analyzes critical exposures and identifies unknown specimens (from toxic fauna to chemical containers). Check antidotes, read PubMed research citations, and lookup PubChem formulas in real-time.'
                          : 'Lab yedu yemhando yepamusoro inotsvaga nekuziva zvipuka kana mishonga isingazivikanwe (kubva pamasanganiswa emakemikari kusvika kuzvipuka). Wana ruzivo rwePubMed nePubChem panguva iyoyo.'}
                      </p>
                      <div className="flex items-center gap-2 text-xs font-semibold text-uz-gold group-hover:translate-x-2 transition-transform duration-300">
                        <span>{lang === 'EN' ? 'Launch Specimen Scanner' : 'Vhura Muongorori weZvipuka'}</span>
                        <ChevronRight size={14} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* History Session Resume Banner */}
                <div className="p-6 rounded-2xl border border-white/5 glass-light flex flex-col sm:flex-row justify-between items-center gap-4">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-slate-800 rounded-lg text-slate-400">
                      <Clock size={20} />
                    </div>
                    <div>
                      <h4 className="font-semibold text-white">
                        {lang === 'EN' ? 'Resume Previous Anonymous Session?' : 'Dzorera Hurukuro Yakapfuura?'}
                      </h4>
                      <p className="text-xs text-slate-400">
                        {lang === 'EN'
                          ? 'If you have a saved session code, resume it now to review previous clinical advice.'
                          : 'Kana uine kodhi yawakachengeta, idzorere iye zvino kuti uone mazano ezvekurapa awakarairwa.'}
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setShowResumeModal(true)}
                    className="w-full sm:w-auto bg-slate-800 hover:bg-slate-700 text-white font-bold py-2 px-4 rounded-lg text-xs transition-colors border border-white/5"
                  >
                    {lang === 'EN' ? 'Resume Session' : 'Dzorera Hurukuro'}
                  </button>
                </div>
              </div>
            )}

            {/* 2. ASKTOX AI CHAT */}
            {publicTab === 'chat' && (
              <div>
                {!session ? (
                  <div className="max-w-md mx-auto glass-card p-8 rounded-3xl border border-white/10 text-center space-y-6">
                    <div className="p-4 bg-uz-navy/60 rounded-full w-fit mx-auto border border-uz-gold/20 text-uz-gold">
                      <Lock size={32} />
                    </div>
                    <h3 className="text-xl font-bold">Anonymous Session Required</h3>
                    <p className="text-xs text-slate-400">
                      To protect patient identity, AskTox AI does not collect names or PII. Start an encrypted session below to talk.
                    </p>
                    <div className="flex flex-col gap-3">
                      <button onClick={() => setShowSessionModal(true)} className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 rounded-xl transition-colors">
                        Create Anonymous Session
                      </button>
                      <button onClick={() => setShowResumeModal(true)} className="bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 rounded-xl transition-colors border border-white/5">
                        Resume Existing Session
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid lg:grid-cols-4 gap-6 items-stretch">
                    
                    {/* Chat session details sidebar */}
                    <div className="lg:col-span-1 space-y-6 flex flex-col justify-between">
                      <div className="glass-card p-6 rounded-2xl space-y-6">
                        <div className="flex justify-between items-center">
                          <h3 className="font-bold text-xs uppercase text-slate-400 tracking-wider">Session Details</h3>
                          <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
                        </div>
                        
                        <div className="space-y-4 text-xs">
                          <div>
                            <span className="text-slate-400 block mb-1">Session ID:</span>
                            <code className="bg-slate-900 border border-white/5 py-1 px-2 rounded font-mono text-[10px] break-all block">{session.sessionId}</code>
                          </div>
                          <div>
                            <span className="text-slate-400 block mb-1">User Scope:</span>
                            <span className="font-semibold text-white">{session.userType === 'HEALTH_PROF' ? 'Health Professional' : 'General Public'}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block mb-1">Province:</span>
                            <span className="font-semibold text-white">{sessionProvince}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block mb-1">Language:</span>
                            <span className="font-semibold text-white">{session.language === 'SN' ? 'Shona' : 'English'}</span>
                          </div>
                        </div>

                        <div className="p-3.5 bg-brand-500/5 rounded-xl border border-brand-500/10 space-y-2">
                          <span className="text-[10px] font-black text-brand-400 flex items-center gap-1 uppercase">
                            <ShieldAlert size={10} /> Privacy Guard
                          </span>
                          <p className="text-[10px] text-slate-400 leading-normal">
                            All communications are encrypted. No personal identification data (PII) is stored or logged.
                          </p>
                        </div>
                      </div>

                      <button 
                        onClick={() => {
                          setSession(null);
                          localStorage.removeItem('asktox_public_session');
                          setMessages([]);
                        }}
                        className="w-full bg-slate-900/60 border border-white/5 hover:bg-slate-900 hover:text-red-400 font-bold py-2 rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
                      >
                        <LogOut size={14} />
                        <span>Discard Session</span>
                      </button>
                    </div>

                    {/* Active Chat Pane */}
                    <div className="lg:col-span-3 glass-card rounded-2xl flex flex-col border border-white/10 overflow-hidden h-[600px]">
                      
                      {/* Chat Header */}
                      <div className="bg-slate-900/80 px-6 py-4 border-b border-white/5 flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <MessageSquare size={16} className="text-uz-gold" />
                          <h3 className="font-bold text-sm text-white">AskTox AI Live Diagnostic Desk</h3>
                        </div>
                        <div className="flex items-center gap-2">
                          <select 
                            value={chatAgeGroup} 
                            onChange={(e) => setChatAgeGroup(e.target.value)}
                            className="bg-slate-800 border border-white/5 text-xs rounded-md px-2 py-1 text-slate-300"
                          >
                            <option value="INFANT">Infant (&lt;2y)</option>
                            <option value="CHILD">Child (2-12y)</option>
                            <option value="ADULT">Adult (12-65y)</option>
                            <option value="ELDERLY">Elderly (65+)</option>
                          </select>
                        </div>
                      </div>

                      {/* Chat Messages Log */}
                      <div className="flex-1 p-6 overflow-y-auto space-y-6">
                        {messages.length === 0 ? (
                          <div className="text-center py-20 space-y-4 max-w-md mx-auto">
                            <div className="p-3 bg-uz-navy/40 border border-uz-gold/10 rounded-full w-fit mx-auto text-uz-gold">
                              <MessageSquare size={24} />
                            </div>
                            <h4 className="font-bold text-white">Welcome to AskTox AI</h4>
                            <p className="text-xs text-slate-400 leading-relaxed">
                              Describe the poisoning scenario or ask a drug-related query. You can also upload label or specimen photos for immediate analysis.
                            </p>
                          </div>
                        ) : (
                          messages.map((msg, idx) => (
                            <div key={idx} className={`flex ${msg.role === 'USER' ? 'justify-end' : 'justify-start'}`}>
                              <div className={`max-w-xl rounded-2xl p-4 sm:p-5 border transition-all ${
                                msg.role === 'USER' 
                                  ? 'bg-slate-800 border-white/10 text-slate-100 rounded-br-none shadow' 
                                  : msg.riskLevel === 'EMERGENCY'
                                    ? 'glass-emergency border-red-500/30 rounded-bl-none shadow-lg'
                                    : 'bg-uz-navy/35 border-uz-gold/10 rounded-bl-none shadow'
                              }`}>
                                {/* Role Badge */}
                                <div className="flex justify-between items-center mb-2.5 pb-1 border-b border-white/5">
                                  <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400">
                                    {msg.role === 'USER' ? 'Patient / Inquirer' : 'AskTox AI Response'}
                                  </span>
                                  {msg.role === 'ASSISTANT' && (
                                    <div className="flex items-center gap-1.5">
                                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${
                                        msg.riskLevel === 'EMERGENCY' ? 'bg-red-600 text-white animate-pulse' :
                                        msg.riskLevel === 'HIGH' ? 'bg-orange-600 text-white' :
                                        msg.riskLevel === 'CAUTION' ? 'bg-amber-600 text-white' :
                                        'bg-emerald-600 text-white'
                                      }`}>
                                        Risk: {msg.riskLevel}
                                      </span>
                                    </div>
                                  )}
                                </div>

                                {/* Main Text */}
                                <div className="text-xs leading-relaxed whitespace-pre-line text-slate-200">
                                  {renderContentWithLinks(msg.content)}
                                </div>

                                {/* Structured Metadata for AI responses */}
                                {msg.role === 'ASSISTANT' && (
                                  <div className="mt-4 pt-3 border-t border-white/5 space-y-3">
                                    {/* Escalation status */}
                                    {msg.isEscalated ? (
                                      <div className="p-2 bg-amber-950/30 border border-amber-500/20 text-amber-400 rounded-lg text-[10px] font-bold flex items-center gap-1.5">
                                        <Check size={12} />
                                        <span>This case has been escalated to UZ clinical specialists. Monitoring active.</span>
                                      </div>
                                    ) : (
                                      <div className="flex gap-2">
                                        <button 
                                          onClick={() => {
                                            setActiveEscalateMsgId(msg.id);
                                          }}
                                          className="flex items-center gap-1 px-3 py-1 bg-amber-500 hover:bg-amber-600 text-uz-navy hover:scale-105 active:scale-95 duration-200 cursor-pointer rounded text-[10px] font-black tracking-wider uppercase transition-all shadow"
                                        >
                                          <AlertTriangle size={10} />
                                          <span>Escalate Case</span>
                                        </button>
                                      </div>
                                    )}

                                    {/* Sources */}
                                    {msg.sources && JSON.parse(msg.sources).length > 0 && (
                                      <div className="text-[10px]">
                                        <span className="text-slate-400 font-bold block mb-1">Grounded Sources:</span>
                                        <ul className="list-disc pl-4 space-y-0.5 text-slate-300">
                                          {JSON.parse(msg.sources).map((src: string, sIdx: number) => {
                                            const linkRegex = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/;
                                            const match = src.match(linkRegex);
                                            if (match) {
                                              return (
                                                <li key={sIdx}>
                                                  <a href={match[2]} target="_blank" rel="noopener noreferrer" className="text-sky-400 hover:text-sky-300 underline font-semibold transition-colors">
                                                    {match[1]}
                                                  </a>
                                                </li>
                                              );
                                            } else if (src.startsWith('http://') || src.startsWith('https://')) {
                                              return (
                                                <li key={sIdx}>
                                                  <a href={src} target="_blank" rel="noopener noreferrer" className="text-sky-400 hover:text-sky-300 underline font-semibold transition-colors">
                                                    {src}
                                                  </a>
                                                </li>
                                              );
                                            }
                                            return <li key={sIdx}>{src}</li>;
                                          })}
                                        </ul>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))
                        )}
                        <div ref={chatBottomRef} />
                      </div>

                      {/* Photo analysis progress banner */}
                      {isUploadingImage && (
                        <div className="bg-slate-900/90 py-2.5 px-6 border-t border-white/5 flex items-center gap-2 text-xs text-uz-gold">
                          <Loader2 size={14} className="animate-spin" />
                          <span>Uploading specimen photo and analyzing taxonomy...</span>
                        </div>
                      )}

                      {/* Chat Input Field */}
                      <form onSubmit={handleSendMessage} className="bg-slate-900/90 p-4 border-t border-white/5 flex gap-3 items-center">
                        {/* Image spec uploader button */}
                        <label className="cursor-pointer p-2.5 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-300 hover:text-white rounded-xl transition-all border border-white/5 flex items-center justify-center shadow">
                          <Upload size={18} />
                          <input 
                            type="file" 
                            accept="image/*" 
                            onChange={handlePhotoUpload} 
                            className="hidden" 
                          />
                        </label>

                        <input 
                          type="text" 
                          value={inputMessage}
                          onChange={(e) => setInputMessage(e.target.value)}
                          placeholder="Type your poisoning inquiry here..." 
                          className="flex-1 bg-slate-950 border border-white/5 text-slate-100 placeholder-slate-500 rounded-xl py-3 px-4 text-xs focus:outline-none focus:border-uz-gold/30"
                        />

                        <button 
                          type="submit" 
                          disabled={isSendingMessage}
                          className="bg-brand-600 hover:bg-brand-700 active:scale-95 text-white font-bold py-3 px-5 rounded-xl text-xs transition-all shadow flex items-center gap-1.5"
                        >
                          {isSendingMessage ? <Loader2 size={14} className="animate-spin" /> : <span>Send</span>}
                        </button>
                      </form>

                    </div>

                  </div>
                )}
              </div>
            )}

            {/* 3. POISON HELP WIZARD */}
            {publicTab === 'wizard' && (
              <div className="max-w-3xl mx-auto space-y-6">
                
                {/* Stepper Header */}
                <div className="glass-card rounded-2xl p-4 border border-white/5 flex justify-between items-center text-center">
                  {[1, 2, 3, 4, 5, 6].map((step) => (
                    <div key={step} className="flex-1 relative">
                      <div className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center font-bold text-xs border transition-all ${
                        wizardStep === step ? 'bg-uz-gold text-uz-navy border-uz-gold font-black shadow-md' :
                        wizardStep > step ? 'bg-uz-navy text-uz-gold border-uz-gold/30' :
                        'bg-slate-900 text-slate-500 border-white/5'
                      }`}>
                        {step}
                      </div>
                      <span className="hidden md:inline-block text-[9px] font-bold text-slate-400 mt-1 uppercase">
                        {step === 1 ? 'Route' : step === 2 ? 'Category' : step === 3 ? 'Patient' : step === 4 ? 'Quantity' : step === 5 ? 'Symptoms' : 'Result'}
                      </span>
                    </div>
                  ))}
                </div>

                {/* STEP 1: EXPOSURE ROUTE */}
                {wizardStep === 1 && (
                  <div className="glass-card p-8 rounded-3xl border border-white/10 space-y-6">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                      <Layers className="text-uz-gold" />
                      <span>{TRANSLATIONS[lang].wizardStep1}</span>
                    </h3>
                    <p className="text-xs text-slate-400">Select the mechanism of toxic exposure or contact:</p>
                    
                    <div className="grid sm:grid-cols-2 gap-4">
                      {[
                        { id: 'SWALLOWED', title: TRANSLATIONS[lang].routeSwallowed, desc: 'Ingested via mouth into gastrointestinal tract.' },
                        { id: 'INHALED', title: TRANSLATIONS[lang].routeInhaled, desc: 'Breathing in gas, chemical vapors, or dust.' },
                        { id: 'SKIN', title: TRANSLATIONS[lang].routeSkin, desc: 'Contact with eyes or skin surface splash.' },
                        { id: 'BITE', title: TRANSLATIONS[lang].routeBite, desc: 'Bite or sting from a snake, spider, or scorpion.' }
                      ].map((item) => (
                        <button
                          key={item.id}
                          onClick={() => {
                            setWizardData(prev => ({ ...prev, exposureRoute: item.id }));
                            if (item.id === 'BITE') playHissSound();
                            setWizardStep(2);
                          }}
                          className={`p-6 rounded-2xl border text-left transition-all ${
                            wizardData.exposureRoute === item.id 
                              ? 'bg-uz-navy/60 border-uz-gold text-white shadow' 
                              : 'bg-slate-900 border-white/5 hover:border-slate-800 hover:bg-slate-900/60'
                          }`}
                        >
                          <h4 className="font-bold text-sm text-white">{item.title}</h4>
                          <p className="text-xs text-slate-400 mt-1 leading-normal">{item.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* STEP 2: SUBSTANCE CATEGORY */}
                {wizardStep === 2 && (
                  <div className="glass-card p-8 rounded-3xl border border-white/10 space-y-6">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                      <Layers className="text-uz-gold" />
                      <span>{TRANSLATIONS[lang].wizardStep2}</span>
                    </h3>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="text-xs text-slate-400 block mb-1.5">{TRANSLATIONS[lang].subCategoryLabel}</label>
                        <select
                          value={wizardData.substanceCategory}
                          onChange={(e) => setWizardData(prev => ({ ...prev, substanceCategory: e.target.value }))}
                          className="w-full bg-slate-950 border border-white/5 text-slate-200 rounded-xl p-3 text-xs focus:outline-none"
                        >
                          <option value="">Select Category</option>
                          <option value="DRUG">Medicines / Drugs (Pills, Syrups)</option>
                          <option value="HOUSEHOLD">Household Chemicals (Bleach, Paraffin, Cleaners)</option>
                          <option value="PESTICIDE">Pesticides / Agrochemicals (Rat Poison, Crop sprays)</option>
                          <option value="PLANT">Plants & Mushrooms (Elephant Ear, Castor Bean)</option>
                          <option value="ANIMAL">Venomous Animals (Snakes, Scorpions, Spiders)</option>
                          <option value="UNKNOWN">Unknown / Other</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-xs text-slate-400 block mb-1.5">{TRANSLATIONS[lang].subNameLabel}</label>
                        <input
                          type="text"
                          value={wizardData.substanceName}
                          onChange={(e) => setWizardData(prev => ({ ...prev, substanceName: e.target.value }))}
                          placeholder="e.g. Kerosene, Paraffin, Diazinon, Paracetamol..."
                          className="w-full bg-slate-950 border border-white/5 text-slate-200 rounded-xl p-3 text-xs focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex justify-between pt-4 border-t border-white/5">
                      <button onClick={() => setWizardStep(1)} className="text-xs text-slate-400 hover:text-white transition-colors">
                        Back
                      </button>
                      <button 
                        disabled={!wizardData.substanceCategory}
                        onClick={() => setWizardStep(3)} 
                        className="bg-brand-600 hover:bg-brand-700 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold py-2.5 px-6 rounded-xl text-xs transition-colors"
                      >
                        Next Step
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 3: PATIENT DETAILS */}
                {wizardStep === 3 && (
                  <div className="glass-card p-8 rounded-3xl border border-white/10 space-y-6">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                      <Layers className="text-uz-gold" />
                      <span>{TRANSLATIONS[lang].wizardStep3}</span>
                    </h3>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="text-xs text-slate-400 block mb-1.5">{TRANSLATIONS[lang].ageGroupLabel}</label>
                        <div className="grid grid-cols-4 gap-2">
                          {['INFANT', 'CHILD', 'ADULT', 'ELDERLY'].map((age) => (
                            <button
                              key={age}
                              onClick={() => setWizardData(prev => ({ ...prev, ageGroup: age }))}
                              className={`py-2 px-3 border rounded-xl text-center text-xs font-bold transition-all ${
                                wizardData.ageGroup === age 
                                  ? 'bg-uz-navy border-uz-gold text-white' 
                                  : 'bg-slate-950 border-white/5 text-slate-400 hover:border-slate-800'
                              }`}
                            >
                              {age}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="text-xs text-slate-400 block mb-1.5">{TRANSLATIONS[lang].pregnantLabel}</label>
                        <div className="grid grid-cols-2 gap-2">
                          {['YES', 'NO'].map((opt) => (
                            <button
                              key={opt}
                              onClick={() => setWizardData(prev => ({ ...prev, pregnant: opt }))}
                              className={`py-2 px-3 border rounded-xl text-center text-xs font-bold transition-all ${
                                wizardData.pregnant === opt 
                                  ? 'bg-uz-navy border-uz-gold text-white' 
                                  : 'bg-slate-950 border-white/5 text-slate-400 hover:border-slate-800'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="text-xs text-slate-400 block mb-1.5">{TRANSLATIONS[lang].chronicLabel}</label>
                        <input
                          type="text"
                          value={wizardData.chronicConditions}
                          onChange={(e) => setWizardData(prev => ({ ...prev, chronicConditions: e.target.value }))}
                          placeholder="e.g. Asthma, High blood pressure, Diabetes..."
                          className="w-full bg-slate-950 border border-white/5 text-slate-200 rounded-xl p-3 text-xs focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex justify-between pt-4 border-t border-white/5">
                      <button onClick={() => setWizardStep(2)} className="text-xs text-slate-400 hover:text-white transition-colors">
                        Back
                      </button>
                      <button 
                        disabled={!wizardData.ageGroup}
                        onClick={() => setWizardStep(4)} 
                        className="bg-brand-600 hover:bg-brand-700 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold py-2.5 px-6 rounded-xl text-xs transition-colors"
                      >
                        Next Step
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 4: QUANTITY & TIME */}
                {wizardStep === 4 && (
                  <div className="glass-card p-8 rounded-3xl border border-white/10 space-y-6">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                      <Layers className="text-uz-gold" />
                      <span>{TRANSLATIONS[lang].wizardStep4}</span>
                    </h3>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="text-xs text-slate-400 block mb-1.5">{TRANSLATIONS[lang].quantityLabel}</label>
                        <input
                          type="text"
                          value={wizardData.quantity}
                          onChange={(e) => setWizardData(prev => ({ ...prev, quantity: e.target.value }))}
                          placeholder="e.g. 1 mouthful, 2 tablets, 100ml..."
                          className="w-full bg-slate-950 border border-white/5 text-slate-200 rounded-xl p-3 text-xs focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="text-xs text-slate-400 block mb-1.5">{TRANSLATIONS[lang].timeLabel}</label>
                        <input
                          type="number"
                          value={wizardData.timeElapsed}
                          onChange={(e) => setWizardData(prev => ({ ...prev, timeElapsed: e.target.value }))}
                          placeholder="e.g. 1"
                          className="w-full bg-slate-950 border border-white/5 text-slate-200 rounded-xl p-3 text-xs focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex justify-between pt-4 border-t border-white/5">
                      <button onClick={() => setWizardStep(3)} className="text-xs text-slate-400 hover:text-white transition-colors">
                        Back
                      </button>
                      <button 
                        disabled={!wizardData.quantity || !wizardData.timeElapsed}
                        onClick={() => setWizardStep(5)} 
                        className="bg-brand-600 hover:bg-brand-700 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold py-2.5 px-6 rounded-xl text-xs transition-colors"
                      >
                        Next Step
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 5: SYMPTOMS CHECKLIST */}
                {wizardStep === 5 && (
                  <div className="glass-card p-8 rounded-3xl border border-white/10 space-y-6">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                      <Layers className="text-uz-gold" />
                      <span>{TRANSLATIONS[lang].wizardStep5}</span>
                    </h3>
                    
                    <div className="grid sm:grid-cols-2 gap-3">
                      {[
                        'Vomiting / Nausea',
                        'Difficulty breathing',
                        'Drowsy / Lethargic',
                        'Unconscious / Non-responsive',
                        'Seizures / Convulsions',
                        'Sweating / Drooling',
                        'Muscle twitching',
                        'Abdominal pain / Burning throat',
                        'Skin rash / Burning eyes',
                        'No symptoms present'
                      ].map((sym) => {
                        const isChecked = wizardData.symptoms.includes(sym);
                        return (
                          <label 
                            key={sym} 
                            className={`flex items-center gap-3 p-3.5 border rounded-xl text-xs cursor-pointer select-none transition-all ${
                              isChecked 
                                ? 'bg-uz-navy/60 border-uz-gold text-white shadow' 
                                : 'bg-slate-950 border-white/5 text-slate-400 hover:border-slate-850'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {
                                if (isChecked) {
                                  setWizardData(prev => ({ ...prev, symptoms: prev.symptoms.filter(s => s !== sym) }));
                                } else {
                                  setWizardData(prev => ({ ...prev, symptoms: [...prev.symptoms, sym] }));
                                }
                              }}
                              className="accent-uz-gold"
                            />
                            <span>{sym}</span>
                          </label>
                        );
                      })}
                    </div>

                    <div className="flex justify-between pt-4 border-t border-white/5">
                      <button onClick={() => setWizardStep(4)} className="text-xs text-slate-400 hover:text-white transition-colors">
                        Back
                      </button>
                      <button 
                        disabled={isSubmittingWizard}
                        onClick={handleWizardSubmit} 
                        className="bg-brand-600 hover:bg-brand-700 text-white font-extrabold py-2.5 px-6 rounded-xl text-xs transition-colors flex items-center gap-1.5 shadow"
                      >
                        {isSubmittingWizard ? <Loader2 size={12} className="animate-spin" /> : <span>{TRANSLATIONS[lang].submitAssessment}</span>}
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 6: ASSESSMENT RESULT */}
                {wizardStep === 6 && wizardResult && (
                  <div className="space-y-6">
                    {/* Severity alert card */}
                    <div className={`p-6 rounded-3xl border ${
                      wizardResult.riskLevel === 'EMERGENCY' ? 'glass-emergency border-red-500/40 emergency-glow text-red-100' :
                      wizardResult.riskLevel === 'HIGH' ? 'bg-orange-950/45 border-orange-500/30 text-orange-200' :
                      wizardResult.riskLevel === 'CAUTION' ? 'bg-amber-950/45 border-amber-500/30 text-amber-200' :
                      'bg-emerald-950/45 border-emerald-500/30 text-emerald-200'
                    }`}>
                      <div className="flex justify-between items-start gap-4 flex-wrap">
                        <div className="space-y-2">
                          <span className="text-[10px] uppercase font-black tracking-widest bg-white/10 px-2 py-0.5 rounded border border-white/10">
                            {TRANSLATIONS[lang].assessmentResultTitle}
                          </span>
                          <h3 className="text-2xl font-black">{TRANSLATIONS[lang].riskLevel}: {wizardResult.riskLevel}</h3>
                          <p className="text-xs max-w-xl leading-normal text-white/90">{wizardResult.explanation}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => {
                              // Reset Wizard
                              setWizardStep(1);
                              setWizardData({
                                exposureRoute: '', substanceCategory: '', substanceName: '',
                                ageGroup: '', pregnant: '', chronicConditions: '',
                                quantity: '', timeElapsed: '', symptoms: []
                              });
                              setWizardResult(null);
                            }}
                            className="bg-white/10 hover:bg-white/20 text-white font-bold py-2 px-4 rounded-xl text-xs transition-colors border border-white/10"
                          >
                            New Assessment
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* First Aid & Warnings */}
                    <div className="grid md:grid-cols-2 gap-6">
                      {/* Do Not Dos */}
                      <div className="glass-card p-6 rounded-2xl border border-red-500/20 space-y-4">
                        <h4 className="font-extrabold text-sm text-red-400 flex items-center gap-2">
                          <AlertTriangle size={16} />
                          <span>{TRANSLATIONS[lang].doNotDoLabel}</span>
                        </h4>
                        <ul className="space-y-2 text-xs text-slate-300">
                          {wizardResult.doNotDo.map((warn: string, idx: number) => (
                            <li key={idx} className="flex gap-2 items-start font-bold">
                              <span className="text-red-500 font-extrabold">•</span>
                              <span>{warn}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* First aid */}
                      <div className="glass-card p-6 rounded-2xl border border-emerald-500/20 space-y-4">
                        <h4 className="font-extrabold text-sm text-emerald-400 flex items-center gap-2">
                          <CheckCircle2 size={16} />
                          <span>{TRANSLATIONS[lang].firstAidLabel}</span>
                        </h4>
                        <ol className="space-y-2 text-xs text-slate-300">
                          {wizardResult.actions.map((act: string, idx: number) => (
                            <li key={idx} className="flex gap-2 items-start">
                              <span className="text-emerald-400 font-bold">{idx + 1}.</span>
                              <span>{act}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    </div>

                    {/* Hospital Advice Card */}
                    <div className="glass-card p-6 rounded-2xl border border-white/5 text-center space-y-4">
                      <h4 className="font-bold text-sm text-white flex justify-center items-center gap-2">
                        <MapPin size={16} className="text-uz-gold" />
                        <span>{TRANSLATIONS[lang].hospitalAdviceLabel}</span>
                      </h4>
                      <p className="text-xs text-slate-300 leading-normal max-w-xl mx-auto">{wizardResult.hospitalAdvice}</p>
                      
                      {wizardResult.matchedEntry?.antidote && (
                        <div className="bg-uz-navy/40 border border-uz-gold/20 p-4 rounded-xl max-w-lg mx-auto text-left space-y-1">
                          <span className="text-[10px] uppercase font-bold text-uz-gold block">Antidote Treatment Info</span>
                          <div className="text-xs text-slate-200">
                            <strong>Generic Antidote:</strong> {wizardResult.matchedEntry.antidote}
                          </div>
                          <div className="text-xs text-slate-200">
                            <strong>Zimbabwe local availability:</strong> {wizardResult.matchedEntry.localAvailability}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            <strong>Grounded source reference:</strong> {wizardResult.matchedEntry.sources.join(', ')}
                          </div>
                        </div>
                      )}

                      <div className="pt-2">
                        <p className="text-[11px] text-slate-400 mb-2">Need immediate specialist review of this case?</p>
                        <button 
                          onClick={() => {
                            // If session exists, switch to chat and initiate escalation
                            if (session) {
                              setPublicTab('chat');
                              setMessages(prev => [
                                ...prev, 
                                { role: 'USER', content: `[Wizard Assessment: ${wizardData.substanceName || wizardData.substanceCategory} - Route: ${wizardData.exposureRoute}]`, createdAt: new Date() },
                                { role: 'ASSISTANT', content: `Wizard Case Risk Level: ${wizardResult.riskLevel}.\nAdvice: ${wizardResult.hospitalAdvice}`, riskLevel: wizardResult.riskLevel, sources: JSON.stringify(wizardResult.matchedEntry ? wizardResult.matchedEntry.sources : ['DATIS Protocol System']) }
                              ]);
                            } else {
                              setShowSessionModal(true);
                            }
                          }}
                          className="bg-uz-gold hover:bg-uz-gold/90 text-uz-navy font-black py-2.5 px-6 rounded-xl text-xs uppercase tracking-wider transition-all hover:scale-[1.02] active:scale-95 duration-200 cursor-pointer shadow-md"
                        >
                          Send details to DATIS Chat
                        </button>
                      </div>
                    </div>

                  </div>
                )}

              </div>
            )}

            {/* 4. MEDICINES LIBRARY */}
            {publicTab === 'medicines' && (
              <div className="space-y-6">
                
                {/* Search header controls */}
                <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-4">
                  <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                      <Search className="absolute left-3.5 top-3.5 text-slate-400" size={16} />
                      <input 
                        type="text" 
                        value={medQuery}
                        onChange={(e) => setMedQuery(e.target.value)}
                        placeholder="Search medicines by Generic name, Brand names, or Drug class..."
                        className="w-full bg-slate-950 border border-white/5 rounded-xl py-3 pl-10 pr-4 text-xs focus:outline-none focus:border-uz-gold/30"
                      />
                    </div>
                    <div className="flex gap-2">
                      <select 
                        value={medClassFilter} 
                        onChange={(e) => setMedClassFilter(e.target.value)}
                        className="bg-slate-950 border border-white/5 text-xs rounded-xl px-4 py-3 text-slate-300"
                      >
                        <option value="">All Therapeutic Classes</option>
                        <option value="Analgesic">Analgesics (Painkillers)</option>
                        <option value="Antidote">Antidotes</option>
                        <option value="Antimicrobial">Antimicrobials (Antibiotics)</option>
                        <option value="Cardiovascular">Cardiovascular drugs</option>
                        <option value="Anticonvulsant">Anticonvulsants</option>
                        <option value="Pesticide">Pesticide / Agricultural</option>
                      </select>
                      <select 
                        value={medEdlizFilter} 
                        onChange={(e) => setMedEdlizFilter(e.target.value)}
                        className="bg-slate-950 border border-white/5 text-xs rounded-xl px-4 py-3 text-slate-300"
                      >
                        <option value="">EDLIZ Status</option>
                        <option value="true">EDLIZ Approved formulary</option>
                        <option value="false">Non-EDLIZ standard</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Medicines List grid */}
                {isMedsLoading ? (
                  <div className="text-center py-20 text-slate-400">
                    <Loader2 className="animate-spin mx-auto mb-2" size={24} />
                    <span>Loading medicines library...</span>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-3 gap-6">
                    
                    {/* Master catalog list */}
                    <div className="md:col-span-1 glass-card rounded-2xl overflow-hidden border border-white/5 flex flex-col h-[500px]">
                      <div className="p-4 bg-slate-900/60 border-b border-white/5 text-xs font-bold text-slate-400">
                        Medicines Catalog ({medicines.length})
                      </div>
                      <div className="flex-1 overflow-y-auto divide-y divide-white/5">
                        {medicines.length === 0 ? (
                          <div className="p-8 text-center text-xs text-slate-500">No medicines match current filter criteria.</div>
                        ) : (
                          medicines.map((med) => (
                            <button
                              key={med.id}
                              onClick={() => setSelectedMed(med)}
                              className={`w-full p-4 text-left transition-colors flex justify-between items-center ${
                                selectedMed?.id === med.id ? 'bg-uz-navy/40 text-white' : 'hover:bg-white/5 text-slate-300'
                              }`}
                            >
                              <div className="space-y-1">
                                <h4 className="font-bold text-xs">{med.genericName}</h4>
                                <div className="flex gap-1.5 flex-wrap">
                                  <span className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded">{med.drugClass}</span>
                                  {med.onEDLIZ && (
                                    <span className="text-[9px] bg-uz-gold/10 text-uz-gold border border-uz-gold/25 px-1.5 py-0.5 rounded font-black">EDLIZ</span>
                                  )}
                                </div>
                              </div>
                              <ChevronRight size={14} className="text-slate-500" />
                            </button>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Detail Card Monograph view */}
                    <div className="md:col-span-2">
                      {selectedMed ? (
                        <div className="glass-card rounded-2xl p-6 border border-white/10 space-y-6">
                          <div className="border-b border-white/5 pb-4 flex justify-between items-start gap-4 flex-wrap">
                            <div>
                              <div className="flex items-center gap-2">
                                <h3 className="text-2xl font-black text-white">{selectedMed.genericName}</h3>
                                {selectedMed.onEDLIZ && (
                                  <span className="text-xs bg-uz-gold/20 text-uz-gold border border-uz-gold/30 font-bold px-2 py-0.5 rounded">EDLIZ Essential</span>
                                )}
                              </div>
                              <p className="text-xs text-slate-400 mt-1">Class: <span className="text-slate-200 font-semibold">{selectedMed.drugClass}</span></p>
                            </div>
                            <div className="text-right">
                              <span className="text-[10px] block text-slate-400 uppercase tracking-widest font-extrabold mb-1">Pregnancy Risk</span>
                              <span className="bg-uz-navy text-uz-gold border border-uz-gold/30 font-black rounded-lg px-3 py-1 text-sm">{selectedMed.pregnancyCategory}</span>
                            </div>
                          </div>

                          <div className="grid sm:grid-cols-2 gap-6 text-xs">
                            
                            <div className="space-y-4">
                              <div>
                                <span className="font-bold text-slate-400 block mb-1">Brand names in Zimbabwe:</span>
                                <div className="flex flex-wrap gap-1">
                                  {JSON.parse(selectedMed.brandNames).map((brand: string, idx: number) => (
                                    <span key={idx} className="bg-slate-900 border border-white/5 py-1 px-2.5 rounded text-white">{brand}</span>
                                  ))}
                                </div>
                              </div>

                              <div>
                                <span className="font-bold text-slate-400 block mb-1">Indicated Uses:</span>
                                <p className="text-slate-200 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-white/5">{selectedMed.uses}</p>
                              </div>

                              <div>
                                <span className="font-bold text-slate-400 block mb-1">Serious Overdose Profile:</span>
                                <p className="text-slate-200 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-white/5">{selectedMed.overdoseProfile}</p>
                              </div>
                            </div>

                            <div className="space-y-4">
                              <div>
                                <span className="font-bold text-slate-400 block mb-1">Antidote & Reversal Agents:</span>
                                <p className="text-emerald-400 font-bold leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-emerald-500/20">{selectedMed.antidote || 'Symptomatic supportive treatment.'}</p>
                              </div>

                              <div>
                                <span className="font-bold text-slate-400 block mb-1">Contraindications:</span>
                                <p className="text-slate-200 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-white/5">{selectedMed.contraindications}</p>
                              </div>

                              <div>
                                <span className="font-bold text-slate-400 block mb-1">Side Effects & ADRs:</span>
                                <p className="text-slate-200 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-white/5">{selectedMed.sideEffects || 'No side effects listed.'}</p>
                              </div>
                            </div>

                          </div>

                          {/* PubChem Compound Information */}
                          {selectedMed.pubchem && (
                            <div className="mt-4 p-4 bg-slate-950/60 rounded-2xl border border-white/5 space-y-3">
                              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                                <div className="flex items-center gap-1.5 text-uz-gold font-bold text-xs uppercase tracking-wide">
                                  <Activity size={12} />
                                  <span>NIH PubChem Molecular Information</span>
                                </div>
                                {selectedMed.pubchem.link && (
                                  <a 
                                    href={selectedMed.pubchem.link} 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="text-[10px] text-cyan-400 hover:underline flex items-center gap-0.5 font-bold"
                                  >
                                    <span>Compound sheet</span>
                                    <ExternalLink size={10} />
                                  </a>
                                )}
                              </div>
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                                <div className="space-y-0.5">
                                  <span className="text-[10px] text-slate-400 block font-semibold">Molecular Formula</span>
                                  <strong className="text-white text-sm font-black">{selectedMed.pubchem.formula || 'N/A'}</strong>
                                </div>
                                <div className="space-y-0.5">
                                  <span className="text-[10px] text-slate-400 block font-semibold">Molecular Weight</span>
                                  <strong className="text-white text-sm font-black">{selectedMed.pubchem.weight || 'N/A'}</strong>
                                </div>
                                <div className="space-y-0.5">
                                  <span className="text-[10px] text-slate-400 block font-semibold">Lipophilicity (LogP)</span>
                                  <strong className="text-white text-sm font-black">{selectedMed.pubchem.xlogp || 'N/A'}</strong>
                                </div>
                                <div className="space-y-0.5">
                                  <span className="text-[10px] text-slate-400 block font-semibold">TPSA (Surface Area)</span>
                                  <strong className="text-white text-sm font-black">{selectedMed.pubchem.tpsa || 'N/A'}</strong>
                                </div>
                              </div>
                            </div>
                          )}

                          <div className="border-t border-white/5 pt-4 text-[10px] text-slate-400 flex justify-between items-center">
                            <span>Last updated: May 2026</span>
                            <span>Sources: {JSON.parse(selectedMed.sources).join(', ')}</span>
                          </div>

                        </div>
                      ) : (
                        <div className="glass-card rounded-2xl p-16 border border-white/5 text-center text-slate-500 text-xs">
                          Select a medicine from the catalog on the left to read its detailed clinical monographs.
                        </div>
                      )}
                    </div>

                  </div>
                )}

              </div>
            )}

            {/* 5. EMERGENCY PAGE */}
            {publicTab === 'emergency' && (
              <div className="space-y-8 max-w-4xl mx-auto">
                
                {/* EMERGENCY ALERT BAR */}
                <div className="p-6 sm:p-8 rounded-3xl border border-red-500/40 glass-emergency text-center space-y-4 emergency-glow">
                  <div className="p-3 bg-red-600 rounded-full w-fit mx-auto border border-red-400/40 text-white animate-bounce">
                    <ShieldAlert size={28} />
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black text-white">
                    {lang === 'EN' ? 'IMMEDIATE POISON EMERGENCY PROTOCOLS' : 'MATANHO ECHIMBICHIMBI ECHEKUONZWA NEUCHETURA'}
                  </h3>
                  <p className="text-xs text-white/90 max-w-2xl mx-auto leading-normal">
                    {lang === 'EN'
                      ? 'If someone has ingested, inhaled, or touched a dangerous substance, follow these rules immediately. Call the national help lines at UZ right away.'
                      : 'Kana munhu anwa, afema, kana kubata chinhu chine muchetura, tevera mirau iyi nekukurumidza. Chaira nhamba dzekubatsirwa nekukasika.'}
                  </p>
                  
                  <div className="grid sm:grid-cols-2 gap-4 max-w-lg mx-auto pt-2">
                    <a href="tel:+263242790821" className="bg-slate-950 hover:bg-slate-900 text-white border border-white/10 font-bold py-3 px-4 rounded-xl text-xs flex justify-center items-center gap-2">
                      <Phone size={14} className="text-red-500" />
                      <span>{lang === 'EN' ? 'Dial Harare Office' : 'Chaira Hwihwi yeHarare'}</span>
                    </a>
                    <a href="tel:+263292888711" className="bg-slate-950 hover:bg-slate-900 text-white border border-white/10 font-bold py-3 px-4 rounded-xl text-xs flex justify-center items-center gap-2">
                      <Phone size={14} className="text-red-500" />
                      <span>{lang === 'EN' ? 'Dial Bulawayo Office' : 'Chaira Hwihwi yeBulawayo'}</span>
                    </a>
                  </div>
                </div>

                {/* Specific Emergency Guides */}
                <div className="grid md:grid-cols-2 gap-6">
                  
                  {/* Paraffin */}
                  <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-4 relative overflow-hidden group">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1 max-w-[70%]">
                        <h4 className="font-extrabold text-sm text-amber-500 uppercase tracking-wider">
                          {lang === 'EN' ? '1. Household Paraffin / Kerosene' : '1. Parafini / Mafuta eKukurumisa'}
                        </h4>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {lang === 'EN'
                            ? 'Children frequently drink paraffin. It causes serious lung burns (chemical pneumonitis) if it gets into the airway during vomiting.'
                            : 'Vana vanowanzo nwa parafini nekusaziva. Izvi zvinokonzera kutsva kwemapapu (chemical pneumonitis) kana parafini ikapinda mumhepo yekufema panguva yekurutsa.'}
                        </p>
                      </div>
                      <img 
                        src="/paraffin_bottle.png" 
                        alt="Paraffin Bottle" 
                        className="w-24 h-24 object-contain animate-float absolute -right-2 -bottom-2 md:right-2 md:bottom-2 group-hover:scale-110 transition-transform duration-300 pointer-events-none select-none z-10" 
                      />
                    </div>
                    <div className="p-3.5 bg-red-500/10 border border-red-500/20 text-red-400 font-bold text-[11px] rounded-xl max-w-[70%] md:max-w-full relative z-0">
                      {lang === 'EN'
                        ? '⚠️ DO NOT INDUCE VOMITING! Inducing vomiting is highly dangerous. Keep the patient sitting upright and seek immediate transport to a clinic.'
                        : '⚠️ USAEDZA KURUTSA! Kurutsisa murwere kune ngozi zvikuru. Garisa murwere akati twasa, woenda naye kuchipatara nekukurumidza.'}
                    </div>
                  </div>

                  {/* Organophosphate */}
                  <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-4 relative overflow-hidden group">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1 max-w-[70%]">
                        <h4 className="font-extrabold text-sm text-amber-500 uppercase tracking-wider">
                          {lang === 'EN' ? '2. Organophosphate Pesticides' : '2. Mishonga yeZvirimwa (Organophosphates)'}
                        </h4>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {lang === 'EN'
                            ? 'Includes crop chemicals and powerful rat poisons. They are absorbed through skin contact, inhalation, or swallowing.'
                            : 'Inosanganisira mishonga inopfapfairwa zvirimwa nemuchetura wemakonzo. Inopinda mumuviri nekubatwa neganda, kufemwa, kana kumedzwa.'}
                        </p>
                      </div>
                      <img 
                        src="/organophosphate_container.png" 
                        alt="Organophosphate Container" 
                        className="w-24 h-24 object-contain animate-float absolute -right-2 -bottom-2 md:right-2 md:bottom-2 group-hover:scale-110 transition-transform duration-300 pointer-events-none select-none z-10" 
                      />
                    </div>
                    <div className="p-3.5 bg-slate-900 border border-emerald-500/20 text-slate-300 text-[11px] rounded-xl space-y-1 max-w-[70%] md:max-w-full relative z-0">
                      <span className="text-emerald-400 font-bold block">
                        {lang === 'EN' ? 'First Aid Actions:' : 'Matanho Okutanga:'}
                      </span>
                      <span>
                        {lang === 'EN'
                          ? 'Remove all contaminated clothes immediately and wash skin with soap and cold water. Give oxygen if breathing is labored. Proceed to emergency room (Antidote: Atropine).'
                          : 'Bvisa mbatya dzese dzine muchetura nekukurumidza, ugeze ganda nesipo nemvura inotonhorera. Enda kuchipatara nekukurumidza (Mushonga: Atropine).'}
                      </span>
                    </div>
                  </div>

                  {/* Black Mamba */}
                  <div 
                    onClick={playHissSound} 
                    className="glass-card p-6 rounded-2xl border border-white/5 space-y-4 relative overflow-hidden group cursor-pointer"
                  >
                    <div className="flex justify-between items-start">
                      <div className="space-y-1 max-w-[70%]">
                        <h4 className="font-extrabold text-sm text-amber-500 uppercase tracking-wider">
                          {lang === 'EN' ? '3. Black Mamba Snakebite' : '3. Kurumwa neMamba (Black Mamba)'}
                        </h4>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {lang === 'EN'
                            ? 'Black Mamba venom is rapid and shuts down the neurological breathing system. Immediate action saves lives. Click to hear sound.'
                            : 'Muchetura weMamba unomhanya kwazvo uye unovharisa mfambiro wekufema. Kutora matanho nekukurumidza kunoponesa hupenyu. Dzvanya kuti unzwe.'}
                        </p>
                      </div>
                      <img 
                        src="/black_mamba_snake.png" 
                        alt="Black Mamba Snake" 
                        className="w-24 h-24 object-contain animate-slither snake-wiggle absolute -right-2 -bottom-2 md:right-2 md:bottom-2 group-hover:scale-110 transition-transform duration-300 pointer-events-none select-none z-10" 
                      />
                    </div>
                    <div className="p-3.5 bg-red-500/10 border border-red-500/20 text-red-400 font-bold text-[11px] rounded-xl space-y-1 max-w-[70%] md:max-w-full relative z-0">
                      <span>
                        {lang === 'EN' ? '⚠️ DO NOT apply tight tourniquets or cut the bite site.' : '⚠️ USACHEKE kana kusunga gumbo zvakanyanya paka kurumwa.'}
                      </span>
                      <span className="block font-normal text-slate-300 mt-1">
                        {lang === 'EN'
                          ? 'Apply a broad pressure-immobilization bandage over the entire limb (like a sprain wrap) to slow venom flow. Keep the patient completely still. Transport to UZ hospital or general hospital casualty immediately.'
                          : 'Peta gumbo rose nembatya yakafara (sekuputira panhengo yakadzvuka) kudzivirira kufamba kwemuchetura. Ita kuti murwere asazununguke. Enda kuchipatara cheUZ kana chipatara chiripedyo nekukurumidza.'}
                      </span>
                    </div>
                  </div>

                  {/* Bleach */}
                  <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-4">
                    <h4 className="font-extrabold text-sm text-amber-500 uppercase tracking-wider">
                      {lang === 'EN' ? '4. Bleach & Acids (Corrosives)' : '4. Bleach neMishonga Inopisa (Corrosives)'}
                    </h4>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {lang === 'EN'
                        ? 'Corrosives cause severe burn damage to the throat, esophagus, and stomach tissue.'
                        : 'Mishonga inopisa yakadai se-bleach kana acids inokuvadza zvakanyanya huro, mukoto wekudya, nemadziro emudumbu.'}
                    </p>
                    <div className="p-3.5 bg-red-500/10 border border-red-500/20 text-red-400 font-bold text-[11px] rounded-xl">
                      {lang === 'EN'
                        ? '⚠️ DO NOT INDUCE VOMITING! Giving vinegar, lemon juice, or charcoal is contraindicated. Rinse the mouth with water. Seek hospital review for endoscopic checks.'
                        : '⚠️ USAEDZA KURUTSA! Kupa murwere vhiniga, muto weremoni, kana marasha hakubvumidzwe. Shambadza mukanwa nemvura. Enda kuchipatara kuti unyatsoongororwa.'}
                    </div>
                  </div>

                  {/* Scorpion Sting */}
                  <div 
                    onClick={playHissSound} 
                    className="glass-card p-6 rounded-2xl border border-white/5 space-y-4 relative overflow-hidden group cursor-pointer"
                  >
                    <div className="flex justify-between items-start">
                      <div className="space-y-1 max-w-[70%]">
                        <h4 className="font-extrabold text-sm text-amber-500 uppercase tracking-wider">
                          {lang === 'EN' ? '5. Thick-Tailed Scorpion Sting' : '5. Kurumwa neRize reMuswe Wakakora'}
                        </h4>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {lang === 'EN'
                            ? 'Zimbabwe\'s Parabuthus scorpions are highly venomous. Stings lead to severe pain, sweating, high blood pressure, and neurological symptoms. Click to hear sound.'
                            : 'Mize yerudzi rweParabuthus muZimbabwe ine muchetura une ngozi kwazvo. Kurumwa kunokonzera kurwadziwa zvakanyanya, kubuda dikita, BP, uye zviratidzo zvetsinga. Dzvanya kuti unzwe.'}
                        </p>
                      </div>
                      <img 
                        src="/thick_tailed_scorpion.png" 
                        alt="Thick-Tailed Scorpion" 
                        className="w-24 h-24 object-contain animate-crawl scorpion-shake absolute -right-2 -bottom-2 md:right-2 md:bottom-2 group-hover:scale-110 transition-transform duration-300 pointer-events-none select-none z-10" 
                      />
                    </div>
                    <div className="p-3.5 bg-red-500/10 border border-red-500/20 text-red-400 font-bold text-[11px] rounded-xl space-y-1 max-w-[70%] md:max-w-full relative z-0">
                      <span>
                        {lang === 'EN' ? '⚠️ DO NOT cut or apply ice directly to the sting site.' : '⚠️ USACHEKE kana kuisa aizi yakananga pane pacharumwa.'}
                      </span>
                      <span className="block font-normal text-slate-300 mt-1">
                        {lang === 'EN'
                          ? 'Keep the patient calm and immobilize the affected area. Clean the sting site with soap and water. Manage pain locally and seek urgent hospital assessment for antivenom administration.'
                          : 'Tora matanho ekuti murwere agadzikane uye asafambisa nhengo yarumwa. Geza pacharumwa nesipo nemvura. Rapa kurwadziwa, uye tsvaga rubatsiro rwechipatara.'}
                      </span>
                    </div>
                  </div>

                  {/* Death Cap Mushroom */}
                  <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-4 relative overflow-hidden group">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1 max-w-[70%]">
                        <h4 className="font-extrabold text-sm text-amber-500 uppercase tracking-wider">
                          {lang === 'EN' ? '6. Death Cap Mushroom Ingestion' : '6. Kudya Hwowa weMuchetura (Death Cap)'}
                        </h4>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {lang === 'EN'
                            ? 'Ingesting Amanita phalloides (Death Cap) causes severe delayed liver and kidney failure. Symptoms appear 6-24 hours after ingestion.'
                            : 'Kudya hwowa hwe-Death Cap (Amanita phalloides) kunokonzera kufa kwechiropa neitsvo mushure menguva duku. Zviratidzo zvinotanga mushure memaawa matanhatu kusvika makumi maviri nemana.'}
                        </p>
                      </div>
                      <img 
                        src="/death_cap_mushroom.png" 
                        alt="Death Cap Mushroom" 
                        className="w-24 h-24 object-contain animate-float absolute -right-2 -bottom-2 md:right-2 md:bottom-2 group-hover:scale-110 transition-transform duration-300 pointer-events-none select-none z-10" 
                      />
                    </div>
                    <div className="p-3.5 bg-red-500/10 border border-red-500/20 text-red-400 font-bold text-[11px] rounded-xl space-y-1 max-w-[70%] md:max-w-full relative z-0">
                      <span>
                        {lang === 'EN' ? '⚠️ DELAYED ONSET IS DECEPTIVE!' : '⚠️ KUNONOKA KWEZVIRATIDZO KUNE NGOZI!'}
                      </span>
                      <span className="block font-normal text-slate-300 mt-1">
                        {lang === 'EN'
                          ? 'Immediate hospital transfer is critical. Do not wait for symptoms to appear. Keep leftovers for identification. Treatment involves intravenous fluids and specific liver protectants.'
                          : 'Kuenda kuchipatara nekukurumidza kwakakosha zvikuru. Usamirira kuti zviratidzo zvioneke. Chengetedza hwowa hwasara kuti chiremba aone. Kurapwa kunoda ma-IV fluids nemishonga.'}
                      </span>
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* 7. DIRECT PATIENT ENQUIRY */}
            {publicTab === 'enquiry' && (
              <div className="max-w-3xl mx-auto space-y-6">
                <div className="text-center space-y-2">
                  <h2 className="text-3xl font-black tracking-tight text-white">Direct Clinical Enquiry</h2>
                  <p className="text-slate-400 text-sm max-w-xl mx-auto font-medium">
                    Submit a query directly to Zimbabwe's Drug and Toxicology Information Service experts. Your report will be triaged by UZ clinical pharmacists.
                  </p>
                </div>

                {enquirySubmitResult ? (
                  <div className={`p-8 rounded-3xl border text-center space-y-5 ${enquirySubmitResult.success ? 'bg-emerald-950/20 border-emerald-500/20 text-emerald-400' : 'bg-red-950/20 border-red-500/20 text-red-400'}`}>
                    <div className="p-4 bg-white/5 rounded-full w-fit mx-auto border border-white/5 text-uz-gold flex items-center justify-center">
                      {enquirySubmitResult.success ? <CheckCircle2 size={32} /> : <AlertTriangle size={32} />}
                    </div>
                    <h3 className="text-xl font-bold">{enquirySubmitResult.success ? 'Enquiry Submitted Successfully' : 'Submission Failed'}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed max-w-md mx-auto">{enquirySubmitResult.message}</p>
                    {enquirySubmitResult.success && (
                      <div className="p-4 bg-slate-950 rounded-2xl max-w-xs mx-auto border border-white/5 space-y-1">
                        <span className="text-[10px] text-slate-500 uppercase font-bold block tracking-wider">Reference Code</span>
                        <span className="text-lg font-mono text-uz-gold font-bold select-all">{enquirySubmitResult.enquiryId}</span>
                      </div>
                    )}
                    <div className="pt-2">
                      <button 
                        onClick={() => setEnquirySubmitResult(null)}
                        className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 px-6 rounded-xl text-xs transition-colors border border-white/5"
                      >
                        Submit Another Enquiry
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={submitEnquiry} className="glass-card p-8 rounded-3xl border border-white/10 space-y-6 shadow-xl">
                    <div className="grid md:grid-cols-3 gap-6">
                      <div>
                        <label className="text-xs text-slate-400 block mb-1.5 font-bold">Patient Age / Age Group *</label>
                        <input 
                          type="text"
                          required
                          value={enquiryAge}
                          onChange={(e) => setEnquiryAge(e.target.value)}
                          placeholder="e.g. 3 Years, 24 Years"
                          className="w-full bg-slate-950 border border-white/5 rounded-xl p-3 text-xs focus:outline-none focus:border-uz-gold/30 text-white"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-slate-400 block mb-1.5 font-bold">Province *</label>
                        <select
                          value={enquiryProvince}
                          onChange={(e) => {
                            const newProv = e.target.value;
                            setEnquiryProvince(newProv);
                            const districts = PROVINCE_DISTRICT_MAP[newProv] || [];
                            setEnquiryDistrict(districts[0] || '');
                          }}
                          className="w-full bg-slate-950 border border-white/5 text-slate-300 rounded-xl p-3 text-xs focus:outline-none focus:border-uz-gold/30"
                        >
                          {Object.keys(PROVINCE_DISTRICT_MAP).map((prov) => (
                            <option key={prov} value={prov}>{prov}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-xs text-slate-400 block mb-1.5 font-bold">District *</label>
                        <select
                          value={enquiryDistrict}
                          onChange={(e) => setEnquiryDistrict(e.target.value)}
                          className="w-full bg-slate-950 border border-white/5 text-slate-300 rounded-xl p-3 text-xs focus:outline-none focus:border-uz-gold/30"
                        >
                          {(PROVINCE_DISTRICT_MAP[enquiryProvince] || []).map((dist) => (
                            <option key={dist} value={dist}>{dist}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs text-slate-400 block mb-2 font-bold">Symptoms Present (Check all that apply)</label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {SYMPTOMS_LIST.map((symptom) => {
                          const isChecked = enquirySymptoms.includes(symptom);
                          return (
                            <button
                              key={symptom}
                              type="button"
                              onClick={() => {
                                if (isChecked) {
                                  setEnquirySymptoms(prev => prev.filter(s => s !== symptom));
                                } else {
                                  setEnquirySymptoms(prev => [...prev, symptom]);
                                }
                              }}
                              className={`flex items-center gap-2 p-3 rounded-xl border text-[11px] text-left transition-all ${
                                isChecked 
                                  ? 'bg-uz-navy/60 border-uz-gold/30 text-uz-gold font-semibold shadow' 
                                  : 'bg-slate-950 border-white/5 text-slate-400 hover:bg-slate-900'
                              }`}
                            >
                              <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center text-[9px] ${
                                isChecked ? 'border-uz-gold bg-uz-gold text-uz-navy' : 'border-slate-700 bg-transparent'
                              }`}>
                                {isChecked && '✓'}
                              </div>
                              <span>{symptom}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="text-xs text-slate-400 block mb-1.5 font-bold">Describe what happened / Symptoms Details *</label>
                      <textarea
                        required
                        rows={4}
                        value={enquiryDescription}
                        onChange={(e) => setEnquiryDescription(e.target.value)}
                        placeholder="Provide details: substance swallowed or contacted, estimated amount/dose, time of exposure, current state of the patient, and any action taken so far..."
                        className="w-full bg-slate-950 border border-white/5 rounded-xl p-3 text-xs focus:outline-none focus:border-uz-gold/30 text-white placeholder-slate-600"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-400 block mb-1.5 font-bold">Upload Photo Attachment (Optional)</label>
                      <div className="flex flex-col sm:flex-row gap-4 items-center">
                        <label className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 border border-white/5 py-3 px-6 rounded-xl text-xs font-bold text-center text-uz-gold cursor-pointer transition-colors">
                          Choose File / Take Picture
                          <input 
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                setEnquiryPhoto(file);
                                setEnquiryPhotoUrl(URL.createObjectURL(file));
                              }
                            }}
                          />
                        </label>
                        {enquiryPhotoUrl ? (
                          <div className="flex items-center gap-3 p-2 bg-slate-950 rounded-xl border border-white/5 w-full sm:w-auto">
                            <img src={enquiryPhotoUrl} alt="Preview" className="w-12 h-12 object-cover rounded-lg" />
                            <div className="text-left">
                              <p className="text-[10px] text-white font-semibold truncate max-w-[150px]">{enquiryPhoto?.name}</p>
                              <button 
                                type="button" 
                                onClick={() => {
                                  setEnquiryPhoto(null);
                                  setEnquiryPhotoUrl(null);
                                }}
                                className="text-[9px] text-red-400 hover:underline block"
                              >
                                Remove photo
                              </button>
                            </div>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-500">No photo attached (e.g. chemical labels, specimen photos).</span>
                        )}
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={isSubmittingEnquiry}
                        className="w-full bg-uz-gold hover:bg-uz-gold/90 disabled:bg-slate-800 disabled:text-slate-500 text-uz-navy font-extrabold py-3.5 rounded-xl transition-all hover:scale-[1.01] active:scale-95 duration-200 cursor-pointer shadow-lg text-sm flex items-center justify-center gap-2"
                      >
                        {isSubmittingEnquiry ? (
                          <>
                            <div className="w-4 h-4 border-2 border-uz-navy border-t-transparent rounded-full animate-spin" />
                            <span>Submitting Enquiry...</span>
                          </>
                        ) : (
                          <span>Submit Official Enquiry</span>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* 8. SPECIMEN SCANNER VIEW */}
            {publicTab === 'scanner' && (
              <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-12">
                {/* Scanner Header */}
                <div className="text-center space-y-2">
                  <h2 className="text-3xl font-black tracking-tight text-white flex items-center justify-center gap-2">
                    <Camera className="text-uz-gold" size={28} />
                    <span>{TRANSLATIONS[lang].scannerTitle}</span>
                  </h2>
                  <p className="text-slate-400 text-sm max-w-2xl mx-auto font-medium leading-relaxed">
                    {TRANSLATIONS[lang].scannerDesc}
                  </p>
                </div>

                {/* Main Scanner Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Left Column: Specimen Picker & Photo Upload */}
                  <div className="lg:col-span-7 space-y-6">
                    {/* Step 1: Specimen Picker */}
                    <div className="glass-card p-6 rounded-3xl border border-white/10 space-y-4">
                      <div className="flex items-center gap-2 text-uz-gold font-extrabold text-sm border-b border-white/5 pb-2">
                        <span className="w-5 h-5 rounded-full bg-uz-gold text-uz-navy flex items-center justify-center text-xs font-black">1</span>
                        <span>{TRANSLATIONS[lang].selectSamplePrompt}</span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {[
                          { id: 'black_mamba', name: 'Black Mamba', filename: '/black_mamba_snake.png' },
                          { id: 'death_cap', name: 'Death Cap Mushroom', filename: '/death_cap_mushroom.png' },
                          { id: 'paraffin', name: 'Paraffin / Kerosene', filename: '/paraffin_bottle.png' },
                          { id: 'organophosphate', name: 'Organophosphate', filename: '/organophosphate_container.png' },
                          { id: 'paracetamol', name: 'Paracetamol', filename: '/paracetamol_pack.png' },
                        ].map((specimen) => {
                          const isSelected = scannerSelectedCard === specimen.id;
                          return (
                            <button
                              key={specimen.id}
                              onClick={() => {
                                setScannerSelectedCard(specimen.id);
                                setScannerPhoto(null);
                                setScannerPhotoUrl(null);
                                if (specimen.id === 'black_mamba') {
                                  playHissSound();
                                }
                              }}
                              className={`relative group flex flex-col items-center p-3 rounded-2xl border transition-all text-center ${
                                isSelected 
                                  ? 'bg-uz-navy/60 border-uz-gold shadow-[0_0_15px_rgba(212,175,55,0.25)]' 
                                  : 'bg-slate-950/40 border-white/5 hover:border-white/20 hover:bg-slate-900/40'
                              }`}
                            >
                              {/* Image Thumbnail */}
                              <div className="w-full h-24 rounded-xl overflow-hidden bg-slate-950 mb-2.5 relative border border-white/5">
                                <img 
                                  src={specimen.filename} 
                                  alt={specimen.name} 
                                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                                />
                                {isSelected && (
                                  <div className="absolute top-1 right-1 bg-uz-gold text-uz-navy rounded-full p-1 shadow flex items-center justify-center font-bold">
                                    <Check size={10} className="stroke-[3]" />
                                  </div>
                                )}
                              </div>
                              <span className={`text-[10px] font-bold ${isSelected ? 'text-uz-gold' : 'text-slate-300 group-hover:text-white'}`}>
                                {specimen.name}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Divider */}
                      <div className="relative flex py-2 items-center">
                        <div className="flex-grow border-t border-white/5"></div>
                        <span className="flex-shrink mx-4 text-slate-500 text-[10px] font-extrabold uppercase tracking-wider">OR UPLOAD PHOTO</span>
                        <div className="flex-grow border-t border-white/5"></div>
                      </div>

                      {/* Custom File Upload */}
                      <div>
                        <label className="flex flex-col items-center justify-center border border-dashed border-white/10 rounded-2xl p-6 bg-slate-950/20 hover:bg-slate-950/40 hover:border-white/20 cursor-pointer transition-all">
                          <Upload className="text-slate-400 mb-2 group-hover:scale-110 transition-transform" size={24} />
                          <span className="text-xs font-bold text-slate-300">{TRANSLATIONS[lang].dragDropPrompt}</span>
                          <span className="text-[10px] text-slate-500 mt-1">JPEG, PNG up to 10MB</span>
                          <input 
                            type="file" 
                            accept="image/*" 
                            className="hidden" 
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                setScannerPhoto(file);
                                setScannerPhotoUrl(URL.createObjectURL(file));
                                setScannerSelectedCard(null);
                              }
                            }}
                          />
                        </label>
                        {scannerPhotoUrl && (
                          <div className="mt-4 flex items-center gap-3 p-2 bg-slate-950/80 rounded-xl border border-white/5">
                            <img src={scannerPhotoUrl} alt="Uploaded preview" className="w-12 h-12 object-cover rounded-lg border border-white/10" />
                            <div className="text-left flex-1 min-w-0">
                              <p className="text-[10px] text-white font-semibold truncate">{scannerPhoto?.name}</p>
                              <p className="text-[9px] text-slate-500">{(scannerPhoto!.size / 1024 / 1024).toFixed(2)} MB</p>
                            </div>
                            <button 
                              type="button" 
                              onClick={() => {
                                setScannerPhoto(null);
                                setScannerPhotoUrl(null);
                              }}
                              className="text-[10px] font-bold text-red-400 hover:text-red-300 hover:underline px-2.5 py-1.5 bg-red-950/20 rounded-lg border border-red-500/20"
                            >
                              Remove
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Preview & Laser Scanner Frame */}
                    {(scannerSelectedCard || scannerPhotoUrl) && (
                      <div className="glass-card p-6 rounded-3xl border border-white/10 flex flex-col items-center justify-center">
                        <div className="w-full max-w-sm aspect-[4/3] rounded-2xl overflow-hidden bg-slate-950 border border-white/10 relative shadow-2xl">
                          <img 
                            src={
                              scannerPhotoUrl || 
                              (scannerSelectedCard === 'black_mamba' ? '/black_mamba_snake.png' :
                               scannerSelectedCard === 'death_cap' ? '/death_cap_mushroom.png' :
                               scannerSelectedCard === 'paraffin' ? '/paraffin_bottle.png' :
                               scannerSelectedCard === 'organophosphate' ? '/organophosphate_container.png' :
                               scannerSelectedCard === 'paracetamol' ? '/paracetamol_pack.png' : '')
                            } 
                            alt="Scanner preview" 
                            className="w-full h-full object-cover" 
                          />

                          {/* Glowing Scanner Overlay */}
                          {isScanning && (
                            <>
                              <div className="absolute inset-0 bg-cyan-950/30 backdrop-blur-[1px] transition-all" />
                              {/* Moving Laser line */}
                              <div className="absolute left-0 w-full h-[3px] bg-cyan-400 shadow-[0_0_15px_4px_rgba(34,211,238,0.8)] animate-laser-scan" />
                              <div className="absolute inset-0 flex items-center justify-center">
                                <div className="px-4 py-2 bg-slate-900/90 border border-cyan-500/30 rounded-2xl text-cyan-400 text-[10px] font-black uppercase tracking-widest animate-pulse flex items-center gap-2 shadow-2xl">
                                  <div className="w-2.5 h-2.5 bg-cyan-400 rounded-full animate-ping" />
                                  <span>{TRANSLATIONS[lang].scanningActive}</span>
                                </div>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Column: Demographics, Symptoms, and Scan Trigger */}
                  <div className="lg:col-span-5 space-y-6">
                    <form onSubmit={handleScanSpecimen} className="glass-card p-6 rounded-3xl border border-white/10 space-y-6">
                      <div className="flex items-center gap-2 text-uz-gold font-extrabold text-sm border-b border-white/5 pb-2">
                        <span className="w-5 h-5 rounded-full bg-uz-gold text-uz-navy flex items-center justify-center text-xs font-black">2</span>
                        <span>{TRANSLATIONS[lang].demographicsHeader}</span>
                      </div>

                      {/* Demographics inputs */}
                      <div className="space-y-4">
                        <div>
                          <label className="text-[11px] text-slate-400 block mb-1.5 font-bold">{TRANSLATIONS[lang].ageLabel} *</label>
                          <input 
                            type="text" 
                            required
                            value={scannerAge}
                            onChange={(e) => setScannerAge(e.target.value)}
                            placeholder="e.g. 12 years old, 35, infant" 
                            className="w-full bg-slate-950 border border-white/5 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-uz-gold/30 placeholder-slate-600 font-medium"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-[11px] text-slate-400 block mb-1.5 font-bold">{TRANSLATIONS[lang].provinceLabel} *</label>
                            <select 
                              value={scannerProvince}
                              onChange={(e) => {
                                const prov = e.target.value;
                                setScannerProvince(prov);
                                setScannerDistrict(PROVINCE_DISTRICT_MAP[prov][0]);
                              }}
                              className="w-full bg-slate-950 border border-white/5 rounded-xl py-3 px-3 text-xs text-white focus:outline-none focus:border-uz-gold/30 font-medium"
                            >
                              {Object.keys(PROVINCE_DISTRICT_MAP).map(p => (
                                <option key={p} value={p}>{p}</option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="text-[11px] text-slate-400 block mb-1.5 font-bold">District *</label>
                            <select 
                              value={scannerDistrict}
                              onChange={(e) => setScannerDistrict(e.target.value)}
                              className="w-full bg-slate-950 border border-white/5 rounded-xl py-3 px-3 text-xs text-white focus:outline-none focus:border-uz-gold/30 font-medium"
                            >
                              {(PROVINCE_DISTRICT_MAP[scannerProvince] || []).map(d => (
                                <option key={d} value={d}>{d}</option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-uz-gold font-extrabold text-sm border-b border-white/5 pb-2">
                        <span className="w-5 h-5 rounded-full bg-uz-gold text-uz-navy flex items-center justify-center text-xs font-black">3</span>
                        <span>{TRANSLATIONS[lang].symptomsHeader}</span>
                      </div>

                      {/* Symptoms list checkboxes */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {SYMPTOMS_LIST.map((symptom) => {
                          const isChecked = scannerSymptoms.includes(symptom);
                          return (
                            <button
                              type="button"
                              key={symptom}
                              onClick={() => {
                                if (isChecked) {
                                  setScannerSymptoms(prev => prev.filter(s => s !== symptom));
                                } else {
                                  setScannerSymptoms(prev => [...prev, symptom]);
                                }
                              }}
                              className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                                isChecked 
                                  ? 'bg-uz-navy/35 border-uz-gold/30 text-uz-gold font-semibold' 
                                  : 'bg-slate-950/20 border-white/5 text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              <div className={`w-4 h-4 rounded flex items-center justify-center border transition-all ${
                                isChecked ? 'bg-uz-gold border-uz-gold text-uz-navy' : 'border-slate-700'
                              }`}>
                                {isChecked && <Check size={10} className="stroke-[3]" />}
                              </div>
                              <span className="text-[11px] select-none leading-none">{symptom}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Action Button */}
                      <div className="pt-2">
                        <button
                          type="submit"
                          disabled={isScanning || (!scannerSelectedCard && !scannerPhotoUrl)}
                          className="w-full bg-uz-gold hover:bg-uz-gold/90 disabled:bg-slate-800 disabled:text-slate-500 text-uz-navy font-black py-4 rounded-xl transition-all hover:scale-[1.01] active:scale-95 duration-200 cursor-pointer shadow-lg text-xs flex items-center justify-center gap-2 uppercase tracking-wider"
                        >
                          {isScanning ? (
                            <>
                              <div className="w-4 h-4 border-2 border-uz-navy border-t-transparent rounded-full animate-spin" />
                              <span>{TRANSLATIONS[lang].scanningActive}</span>
                            </>
                          ) : (
                            <>
                              <Camera size={14} className="stroke-[3]" />
                              <span>{TRANSLATIONS[lang].scanBtn}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </form>

                    {/* Scanner Error Display */}
                    {scannerError && (
                      <div className="p-4 bg-red-950/20 border border-red-500/20 text-red-400 rounded-3xl text-xs font-bold text-center flex items-center gap-2 justify-center">
                        <AlertTriangle size={16} />
                        <span>{scannerError}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* RESULTS RENDER SECTION */}
                {scannerResult && (
                  <div className="glass-card p-8 rounded-3xl border border-white/10 space-y-8 animate-fade-in">
                    {/* Top Header Badge */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-5">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 flex items-center justify-center">
                          <CheckCircle2 size={24} />
                        </div>
                        <div>
                          <h3 className="text-lg font-black text-white">{TRANSLATIONS[lang].scannerResults}</h3>
                          <p className="text-[11px] text-slate-400">Specimen identification engine complete</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 px-4 py-2 rounded-2xl">
                        <Server size={14} />
                        <span className="text-[10px] font-black uppercase tracking-wider">{TRANSLATIONS[lang].enquiryLoggedAlert}</span>
                      </div>
                    </div>

                    {/* Specific match card */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-slate-950/40 border border-white/5 p-6 rounded-3xl">
                      <div className="md:col-span-8 space-y-2">
                        <span className="text-[9px] font-black text-uz-gold bg-uz-navy/60 border border-uz-gold/20 px-2.5 py-1 rounded-full uppercase tracking-widest">
                          {TRANSLATIONS[lang].identifiedTitle}
                        </span>
                        <h4 className="text-xl font-extrabold text-white">{scannerResult.identification}</h4>
                        <p className="text-xs text-slate-300 leading-relaxed font-medium">
                          {scannerResult.details}
                        </p>
                      </div>

                      {/* Details sidebar */}
                      <div className="md:col-span-4 flex flex-col justify-between border-l border-white/5 pl-6 gap-4">
                        <div>
                          <span className="text-[10px] text-slate-500 font-bold block uppercase tracking-wider mb-1">Triage Priority</span>
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-black text-[10px] tracking-wide uppercase border ${
                            scannerResult.riskLevel === 'EMERGENCY'
                              ? 'bg-red-950/40 border-red-500/30 text-red-400'
                              : scannerResult.riskLevel === 'HIGH'
                              ? 'bg-orange-950/40 border-orange-500/30 text-orange-400'
                              : 'bg-yellow-950/40 border-yellow-500/30 text-yellow-400'
                          }`}>
                            <ShieldAlert size={10} />
                            <span>{scannerResult.riskLevel}</span>
                          </span>
                        </div>

                        <div>
                          <span className="text-[10px] text-slate-500 font-bold block uppercase tracking-wider mb-1">Enquiry Reference Code</span>
                          <span className="font-mono text-sm font-black text-uz-gold select-all bg-slate-950 px-2.5 py-1.5 rounded-lg border border-white/5 block w-fit">
                            {scannerResult.enquiryId}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Markdown SOAP report rendered with links */}
                    <div className="space-y-3">
                      <span className="text-[10px] text-slate-500 font-bold block uppercase tracking-wider">Clinical SOAP Assessment & Plan</span>
                      <div className="bg-slate-950 border border-white/5 rounded-3xl p-6 overflow-y-auto max-h-[500px] text-slate-200 text-xs font-medium leading-relaxed whitespace-pre-wrap select-text selection:bg-uz-gold selection:text-uz-navy">
                        {renderContentWithLinks(scannerResult.soapReport)}
                      </div>
                    </div>

                    {/* Custom Database Citations Grid */}
                    {scannerResult.sources && scannerResult.sources.length > 0 && (
                      <div className="space-y-4">
                        <span className="text-[10px] text-slate-500 font-bold block uppercase tracking-wider">Linked Medical Databases</span>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          {scannerResult.sources.map((source: string, idx: number) => {
                            const cleanText = source.replace(/\[|\]/g, '').split('(')[0].trim();
                            const linkMatch = source.match(/\((https?:\/\/[^\s)]+)\)/);
                            const linkUrl = linkMatch ? linkMatch[1] : null;

                            return (
                              <div key={idx} className="bg-slate-950/40 border border-white/5 p-4 rounded-2xl flex flex-col justify-between gap-3 hover:border-white/10 transition-all">
                                <div>
                                  <span className="text-[9px] text-slate-500 font-extrabold uppercase tracking-widest block mb-1">
                                    {cleanText.includes('PubMed') ? 'PubMed Link' : cleanText.includes('PubChem') ? 'PubChem Link' : 'Micromedex Link'}
                                  </span>
                                  <p className="text-[10px] font-bold text-white leading-normal truncate">{cleanText}</p>
                                </div>
                                {linkUrl ? (
                                  <a 
                                    href={linkUrl} 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-uz-navy text-uz-gold border border-uz-gold/20 hover:border-uz-gold/40 rounded-xl text-[10px] font-bold transition-all w-fit mt-1"
                                  >
                                    <ExternalLink size={10} />
                                    <span>Access Monograph</span>
                                  </a>
                                ) : (
                                  <span className="text-[9px] text-slate-500 font-semibold mt-1">Reference database entry</span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* 9. PILL CHECKER & INTERACTIONS VIEW */}
            {publicTab === 'pillchecker' && (
              <div className="max-w-7xl mx-auto space-y-8 animate-fade-in pb-12">
                {/* Pill Checker Header */}
                <div className="text-center space-y-2">
                  <h2 className="text-3xl font-black tracking-tight text-white flex items-center justify-center gap-2">
                    <Pill className="text-uz-gold animate-pulse" size={28} />
                    <span>{TRANSLATIONS[lang].pillCheckerTitle}</span>
                  </h2>
                  <p className="text-slate-400 text-sm max-w-2xl mx-auto font-medium leading-relaxed">
                    {TRANSLATIONS[lang].pillCheckerSubtitle}
                  </p>
                </div>

                {/* Pill Checker Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  
                  {/* Left Column: Raw Text Extraction (col-span-4) */}
                  <div className="lg:col-span-4 space-y-6">
                    <div className="glass-card p-6 rounded-3xl border border-white/10 space-y-4">
                      <div className="flex items-center gap-2 text-uz-gold font-extrabold text-sm border-b border-white/5 pb-2">
                        <FileText size={16} />
                        <span>1. {lang === 'EN' ? 'Prescription OCR/Text Log' : 'Nhoroondo yeMishonga'}</span>
                      </div>
                      
                      <p className="text-xs text-slate-400 leading-relaxed font-medium">
                        {lang === 'EN'
                          ? 'Paste raw prescription text, patient logs, or OCR output to extract standardized active drug ingredients.'
                          : 'Nama manyoro ezvekurapa pano kuti chirongwa chitsvage mazita emishonga nemishonga iri kushandiswa.'}
                      </p>

                      <form onSubmit={handleAnalyzeText} className="space-y-4">
                        <textarea
                          value={pillcheckerText}
                          onChange={(e) => setPillcheckerText(e.target.value)}
                          placeholder={lang === 'EN' 
                            ? "e.g. Rx:\nTab Paracetamol 500mg TDS x 5 days\nCap Amoxicillin 250mg TDS\nTab Ibuprofen 400mg BD PRN"
                            : "Mienzaniso:\nParacetamol 500mg\nAmoxicillin 250mg\nIbuprofen 400mg"
                          }
                          className="w-full h-48 bg-slate-950 border border-white/5 rounded-xl p-4 text-xs text-white focus:outline-none focus:border-uz-gold/30 resize-none font-mono placeholder:text-slate-600 custom-scrollbar"
                        />
                        <button
                          type="submit"
                          disabled={isAnalyzingText || !pillcheckerText.trim()}
                          className="w-full bg-uz-gold hover:bg-uz-gold/90 disabled:bg-slate-800 disabled:text-slate-500 text-uz-navy font-extrabold py-3 rounded-xl transition-all hover:scale-[1.01] active:scale-95 duration-200 cursor-pointer shadow-lg text-xs flex items-center justify-center gap-2"
                        >
                          {isAnalyzingText ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>{lang === 'EN' ? 'Analyzing Text...' : 'Kuongorora Gwaro...'}</span>
                            </>
                          ) : (
                            <>
                              <Sparkles size={14} />
                              <span>{lang === 'EN' ? 'Extract Ingredients' : 'Bvisa Mishonga'}</span>
                            </>
                          )}
                        </button>
                      </form>
                    </div>
                  </div>

                  {/* Middle Column: Active Audit List (col-span-3) */}
                  <div className="lg:col-span-3 space-y-6">
                    <div className="glass-card p-6 rounded-3xl border border-white/10 space-y-4">
                      <div className="flex items-center gap-2 text-uz-gold font-extrabold text-sm border-b border-white/5 pb-2">
                        <Pill size={16} />
                        <span>2. {lang === 'EN' ? 'Ingredient Audit List' : 'Mishonga Irikuzorapwa'}</span>
                      </div>

                      <p className="text-xs text-slate-400 leading-relaxed font-medium">
                        {lang === 'EN'
                          ? 'Add active ingredients to the check-list. You can manually enter ingredients below.'
                          : 'Wedzera mazita emishonga muurongwa. Unogona kutaipa mazita acho pasi apa.'}
                      </p>

                      {/* Manual Add Input */}
                      <form 
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!pillcheckerInputDrug.trim()) return;
                          const newDrug = {
                            name: pillcheckerInputDrug.trim(),
                            dosage: '',
                            form: '',
                            rxcui: '',
                            source: 'manual',
                            confidence: 1.0,
                            needs_confirmation: false
                          };
                          setPillcheckerDrugs([...pillcheckerDrugs, newDrug]);
                          setPillcheckerInputDrug('');
                        }}
                        className="flex gap-2"
                      >
                        <input
                          type="text"
                          value={pillcheckerInputDrug}
                          onChange={(e) => setPillcheckerInputDrug(e.target.value)}
                          placeholder={lang === 'EN' ? 'Add ingredient...' : 'Mishonga...' }
                          className="flex-1 bg-slate-950 border border-white/5 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-uz-gold/30"
                        />
                        <button
                          type="submit"
                          className="p-2 bg-uz-navy border border-uz-gold/20 hover:border-uz-gold/40 text-uz-gold rounded-xl transition-all hover:scale-105 active:scale-95 duration-200 cursor-pointer flex items-center justify-center"
                        >
                          <PlusCircle size={16} />
                        </button>
                      </form>

                      {/* Ingredient list container */}
                      <div className="space-y-2 max-h-60 overflow-y-auto pr-1 custom-scrollbar">
                        {pillcheckerDrugs.length === 0 ? (
                          <div className="text-center py-8 border border-dashed border-white/5 rounded-2xl">
                            <span className="text-slate-500 text-xs block font-semibold">
                              {lang === 'EN' ? 'No active ingredients' : 'Hapana mishonga muurongwa'}
                            </span>
                            <span className="text-[10px] text-slate-600 leading-relaxed mt-1 block px-4">
                              {lang === 'EN'
                                ? 'Use text extraction on the left or add manually above to check.'
                                : 'Bvisa mishonga kubva kuruboshwe kana kuwedzera pasi apa.'}
                            </span>
                          </div>
                        ) : (
                          pillcheckerDrugs.map((drug, index) => (
                            <div 
                              key={index} 
                              className="flex items-center justify-between bg-slate-950/60 border border-white/5 p-3 rounded-xl hover:border-white/10 transition-all gap-2"
                            >
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-bold text-white truncate capitalize">{drug.name}</span>
                                  {drug.needs_confirmation && (
                                    <span className="text-[8px] bg-amber-500/10 border border-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded-full font-bold animate-pulse">
                                      {lang === 'EN' ? 'Confirm' : 'Tarisa'}
                                    </span>
                                  )}
                                </div>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {drug.dosage && (
                                    <span className="text-[9px] bg-slate-900 text-slate-400 px-1.5 py-0.5 rounded-md font-semibold">
                                      {drug.dosage}
                                    </span>
                                  )}
                                  {drug.form && (
                                    <span className="text-[9px] bg-slate-900 text-slate-400 px-1.5 py-0.5 rounded-md font-semibold capitalize">
                                      {drug.form}
                                    </span>
                                  )}
                                  <span className="text-[8px] text-slate-500 font-bold tracking-wider uppercase ml-auto">
                                    {drug.source || 'manual'}
                                  </span>
                                </div>
                              </div>
                              <button
                                onClick={() => setPillcheckerDrugs(pillcheckerDrugs.filter((_, idx) => idx !== index))}
                                className="p-1.5 text-slate-500 hover:text-red-400 rounded-lg hover:bg-red-500/10 transition-colors"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Action buttons */}
                      {pillcheckerDrugs.length > 0 && (
                        <div className="space-y-2 pt-2 border-t border-white/5">
                          <button
                            onClick={handleCheckInteractions}
                            disabled={isCheckingInteractions || pillcheckerDrugs.length < 2}
                            className="w-full bg-uz-gold hover:bg-uz-gold/90 disabled:bg-slate-800 disabled:text-slate-500 text-uz-navy font-black py-2.5 rounded-xl transition-all hover:scale-[1.01] active:scale-95 duration-200 cursor-pointer shadow-md text-xs flex items-center justify-center gap-1.5"
                          >
                            {isCheckingInteractions ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                <span>{lang === 'EN' ? 'Checking Risks...' : 'Kuongorora...'}</span>
                              </>
                            ) : (
                              <>
                                <Activity size={14} />
                                <span>{lang === 'EN' ? 'Audit Interactions' : 'Kudyidzana Kwemishonga'}</span>
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => {
                              setPillcheckerDrugs([]);
                              setPillcheckerResult(null);
                              setPillcheckerError(null);
                            }}
                            className="w-full bg-slate-900 border border-white/5 text-slate-300 hover:bg-slate-800 hover:text-white font-bold py-2 rounded-xl text-xs transition-all active:scale-95 duration-200 cursor-pointer"
                          >
                            {lang === 'EN' ? 'Clear List' : 'Kuchenura Rondedzero'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Interaction Audit Dashboard (col-span-5) */}
                  <div className="lg:col-span-5 space-y-6">
                    <div className="glass-card p-6 rounded-3xl border border-white/10 space-y-4 min-h-[400px] flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-uz-gold font-extrabold text-sm border-b border-white/5 pb-2 mb-4">
                          <Activity size={16} />
                          <span>3. {lang === 'EN' ? 'Interaction Risk Report' : 'Mhedzisiro yeKudyidzana'}</span>
                        </div>

                        {pillcheckerError && (
                          <div className="p-4 bg-red-950/30 border border-red-500/20 text-red-400 rounded-2xl text-xs font-semibold flex items-start gap-2 animate-shake">
                            <AlertCircle size={16} className="shrink-0 mt-0.5" />
                            <span>{pillcheckerError}</span>
                          </div>
                        )}

                        {isCheckingInteractions && (
                          <div className="flex flex-col items-center justify-center py-16 space-y-4 text-center">
                            <div className="relative">
                              <div className="w-12 h-12 border-4 border-uz-gold border-t-transparent rounded-full animate-spin" />
                              <Activity className="absolute inset-0 m-auto text-uz-gold animate-pulse" size={16} />
                            </div>
                            <div className="space-y-1">
                              <h4 className="text-sm font-bold text-white">Running Safety Audit</h4>
                              <p className="text-[10px] text-slate-500 max-w-xs leading-normal">
                                Auditing pairwise combinations against DDInter & openFDA adverse interaction registries...
                              </p>
                            </div>
                          </div>
                        )}

                        {!isCheckingInteractions && !pillcheckerResult && !pillcheckerError && (
                          <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
                            <div className="p-4 bg-slate-900 rounded-full border border-white/5 text-slate-500">
                              <Activity size={32} />
                            </div>
                            <div className="space-y-1">
                              <h4 className="text-xs font-bold text-slate-400">
                                {lang === 'EN' ? 'No Active Audit Report' : 'Hapana Gwaro reKuongorora Riripo'}
                              </h4>
                              <p className="text-[10px] text-slate-500 max-w-xs leading-normal">
                                {lang === 'EN'
                                  ? 'Enter at least two drug active ingredients in the audit list and click "Audit Interactions" to begin.'
                                  : 'Wedzera mishonga inodarika miviri kuitira kuti chirongwa chiongorore kudyidzana kwayo.'}
                              </p>
                            </div>
                          </div>
                        )}

                        {!isCheckingInteractions && pillcheckerResult && (
                          <div className="space-y-4 animate-fade-in">
                            {/* Summary Badge */}
                            {pillcheckerResult.safe ? (
                              <div className="flex items-center gap-3 bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 p-4 rounded-2xl">
                                <CheckCircle2 className="shrink-0" size={20} />
                                <div>
                                  <h4 className="text-xs font-black uppercase tracking-wider">
                                    {lang === 'EN' ? 'No Major Interactions Found' : 'Hapana Kudyidzana Kwakashata'}
                                  </h4>
                                  <p className="text-[10px] text-emerald-500/80 leading-normal mt-0.5">
                                    {lang === 'EN'
                                      ? 'Pairwise check concluded. No contraindicated or high-severity interactions were found in medical databases.'
                                      : 'Kuongorora kwapera. Hapana kudyidzana kunokuvadza kwawanikwa mumatura edu.'}
                                  </p>
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-center gap-3 bg-red-950/40 border border-red-500/25 text-red-400 p-4 rounded-2xl">
                                <AlertCircle className="shrink-0" size={20} />
                                <div>
                                  <h4 className="text-xs font-black uppercase tracking-wider">
                                    {lang === 'EN' ? 'Interactions Detected' : 'Kudyidzana Kwawanikwa'}
                                  </h4>
                                  <p className="text-[10px] text-red-500/80 leading-normal mt-0.5">
                                    {lang === 'EN'
                                      ? `We found ${pillcheckerResult.interactions?.length || 0} potential pairwise drug-drug interaction(s). Please review details below.`
                                      : `Tawana kudyidzana kwemishonga ${pillcheckerResult.interactions?.length || 0} kungave nekukanganisa kurapwa.`}
                                  </p>
                                </div>
                              </div>
                            )}

                            {/* Interaction Cards List */}
                            {pillcheckerResult.interactions && pillcheckerResult.interactions.length > 0 && (
                              <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1 custom-scrollbar">
                                {pillcheckerResult.interactions.map((inter: any, idx: number) => {
                                  const severityColors = 
                                    inter.severity === 'Major' 
                                      ? 'bg-red-950/40 border-red-500/30 text-red-400' 
                                      : inter.severity === 'Moderate'
                                      ? 'bg-orange-950/40 border-orange-500/30 text-orange-400'
                                      : 'bg-cyan-950/40 border-cyan-500/30 text-cyan-400';

                                  return (
                                    <div key={idx} className="bg-slate-950 border border-white/5 rounded-2xl p-4 space-y-3">
                                      <div className="flex items-center justify-between gap-2">
                                        <h5 className="text-xs font-black text-white capitalize">
                                          {inter.drug_a} + {inter.drug_b}
                                        </h5>
                                        <div className="flex items-center gap-1.5">
                                          {inter.uncertain && (
                                            <span className="text-[8px] bg-slate-900 text-slate-500 border border-white/5 px-2 py-0.5 rounded-full font-bold">
                                              Uncertain
                                            </span>
                                          )}
                                          <span className={`text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${severityColors}`}>
                                            {inter.severity}
                                          </span>
                                        </div>
                                      </div>

                                      <p className="text-[11px] text-slate-300 leading-relaxed font-medium">
                                        {inter.description}
                                      </p>

                                      <div className="p-2.5 bg-slate-900/60 rounded-xl border border-white/5 text-[10px] text-slate-400 leading-normal">
                                        <strong className="text-slate-300 font-bold block mb-0.5 uppercase tracking-wide text-[8px]">
                                          Clinical Management:
                                        </strong>
                                        {inter.management}
                                      </div>

                                      <div className="flex items-center justify-between text-[8px] text-slate-500 font-bold">
                                        <span>Source: {inter.source === 'ddinter' ? 'DDInter Database' : inter.source === 'openfda' ? 'openFDA Registry' : inter.source}</span>
                                        {inter.source === 'ddinter' && (
                                          <a 
                                            href="http://ddinter.scbdd.com" 
                                            target="_blank" 
                                            rel="noopener noreferrer" 
                                            className="text-uz-gold hover:underline flex items-center gap-0.5"
                                          >
                                            <span>ddinter.scbdd.com</span>
                                            <ExternalLink size={8} />
                                          </a>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            {/* Clinical & Chemical Properties (EDLIZ & PubChem) */}
                            {pillcheckerResult.drug_profiles && pillcheckerResult.drug_profiles.length > 0 && (
                              <div className="space-y-3 pt-3 border-t border-white/5">
                                <h5 className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                                  {lang === 'EN' ? 'Clinical Profiles & Chemical Properties' : 'Rondedzero yeKliniki neKudyidzana'}
                                </h5>
                                <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1 custom-scrollbar">
                                  {pillcheckerResult.drug_profiles.map((profile: any, pidx: number) => (
                                    <div key={pidx} className="bg-slate-950/40 border border-white/5 rounded-2xl p-3 space-y-2">
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-black text-white capitalize">{profile.name}</span>
                                        {profile.onEDLIZ ? (
                                          <span className="text-[8px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-bold">
                                            EDLIZ Essential
                                          </span>
                                        ) : (
                                          <span className="text-[8px] bg-slate-900 border border-white/5 text-slate-500 px-2 py-0.5 rounded-full font-bold">
                                            Specialized Agent
                                          </span>
                                        )}
                                      </div>

                                      {profile.drugClass && (
                                        <p className="text-[9px] text-slate-400 font-medium">
                                          Class: <strong className="text-slate-300 capitalize">{profile.drugClass}</strong>
                                        </p>
                                      )}

                                      {profile.uses && (
                                        <div className="text-[9px] text-slate-400 leading-relaxed">
                                          <strong className="text-slate-300">Uses:</strong> {profile.uses}
                                        </div>
                                      )}

                                      {profile.seriousADRs && (
                                        <div className="text-[9px] text-slate-400 leading-relaxed">
                                          <strong className="text-red-400">Serious Risks:</strong> {profile.seriousADRs}
                                        </div>
                                      )}

                                      {profile.antidote && (
                                        <div className="text-[9px] text-emerald-400 leading-relaxed font-semibold">
                                          <strong>Antidote:</strong> {profile.antidote}
                                        </div>
                                      )}

                                      {profile.pubchem && (
                                        <div className="mt-1 p-2 bg-slate-900/60 rounded-xl border border-white/5 space-y-1.5">
                                          <div className="flex items-center justify-between text-[8px] text-slate-500 font-bold border-b border-white/5 pb-1">
                                            <span>NIH PubChem Compound (CID: {profile.pubchem.cid})</span>
                                            {profile.pubchem.link && (
                                              <a 
                                                href={profile.pubchem.link} 
                                                target="_blank" 
                                                rel="noopener noreferrer" 
                                                className="text-uz-gold hover:underline flex items-center gap-0.5"
                                              >
                                                <span>Compound Record</span>
                                                <ExternalLink size={6} />
                                              </a>
                                            )}
                                          </div>
                                          <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[8px] text-slate-400 font-medium">
                                            <div>Formula: <strong className="text-slate-300">{profile.pubchem.formula || 'N/A'}</strong></div>
                                            <div>Weight: <strong className="text-slate-300">{profile.pubchem.weight || 'N/A'}</strong></div>
                                            <div>LogP: <strong className="text-slate-300">{profile.pubchem.xlogp || 'N/A'}</strong></div>
                                            <div>TPSA: <strong className="text-slate-300">{profile.pubchem.tpsa || 'N/A'}</strong></div>
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Database citations summary if available */}
                            {pillcheckerResult.data_sources && (
                              <div className="text-[9px] text-slate-500 font-medium leading-relaxed pt-2 border-t border-white/5 space-y-1">
                                <span className="block font-bold uppercase tracking-wider">Verification Sources</span>
                                <div className="flex flex-wrap gap-x-3 gap-y-1 text-slate-400 font-semibold">
                                  {pillcheckerResult.coverage_summary?.ddinter > 0 && <span>DDInter: {pillcheckerResult.coverage_summary.ddinter} matches</span>}
                                  {pillcheckerResult.coverage_summary?.openfda > 0 && <span>openFDA: {pillcheckerResult.coverage_summary.openfda} matches</span>}
                                  {pillcheckerResult.coverage_summary?.edliz > 0 && <span>EDLIZ DB: {pillcheckerResult.coverage_summary.edliz} matches</span>}
                                  {pillcheckerResult.coverage_summary?.pubchem > 0 && <span>PubChem: {pillcheckerResult.coverage_summary.pubchem} items</span>}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Standard Medical Disclaimer */}
                      <div className="mt-6 p-4 bg-slate-950/60 border border-white/5 rounded-2xl text-[10px] text-slate-500 leading-relaxed space-y-1">
                        <div className="flex items-center gap-1 text-slate-400 font-bold uppercase tracking-wider text-[9px]">
                          <HelpCircle size={10} className="text-uz-gold shrink-0" />
                          <span>Medical Information Disclaimer</span>
                        </div>
                        <p>
                          {lang === 'EN'
                            ? 'All interaction audits are processed through secondary medical indices and simulated verification engines. This clinical triage audit tool is for educational purposes only, does not detect multi-drug cascades, and should NOT substitute professional diagnosis or medical guidance. Consult a qualified clinician or pharmacist before altering any drug regimen.'
                            : 'Zvese zvinobuda pachirongwa ichi ndezvekubatsira kudzidza chete. Haufanirwe kushandura kurapwa kwako usina kubvunza chiremba kana mukoti ane hunyanzvi hwekurapa. Taura nanachiremba kuti uwane mazano ane chokwadi.'}
                        </p>
                      </div>

                    </div>
                  </div>

                </div>
              </div>
            )}

          </div>
        )}

        {/* ======================================================== */}
        {/* =================== STAFF PORTAL VIEW =================== */}
        {/* ======================================================== */}
        {portal === 'staff' && (
          <div>
            {!staffToken ? (
              /* SECURE LOGIN PAGE */
              <div className="max-w-md mx-auto glass-card p-8 rounded-3xl border border-white/10 space-y-6">
                <div className="p-4 bg-uz-navy rounded-full w-fit mx-auto border border-uz-gold/20 text-uz-gold">
                  <UserCheck size={32} />
                </div>
                <div className="text-center">
                  <h3 className="text-xl font-bold text-white">DATIS Professional Secure Area</h3>
                  <p className="text-xs text-slate-400 mt-1">Authorized access only. Logging and session recording active.</p>
                </div>

                {loginError && (
                  <div className="p-3 bg-red-950/30 border border-red-500/30 text-red-400 rounded-xl text-xs text-center font-semibold">
                    {loginError}
                  </div>
                )}

                <form onSubmit={handleStaffLogin} className="space-y-4">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1.5">Staff Email Address</label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 text-slate-500" size={16} />
                      <input 
                        type="email" 
                        required
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="e.g. admin@datis.ac.zw" 
                        className="w-full bg-slate-950 border border-white/5 rounded-xl py-3 pl-10 pr-4 text-xs focus:outline-none focus:border-uz-gold/30"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 block mb-1.5">Security Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 text-slate-500" size={16} />
                      <input 
                        type="password" 
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••" 
                        className="w-full bg-slate-950 border border-white/5 rounded-xl py-3 pl-10 pr-4 text-xs focus:outline-none focus:border-uz-gold/30"
                      />
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    disabled={isLoggingIn}
                    className="w-full bg-uz-navy hover:bg-uz-blue text-uz-gold border border-uz-gold/25 font-bold py-3.5 rounded-xl text-xs transition-colors flex justify-center items-center gap-2"
                  >
                    {isLoggingIn ? <Loader2 size={14} className="animate-spin" /> : <span>Authorize Access</span>}
                  </button>
                </form>

                <div 
                  className="p-3.5 bg-uz-navy/35 border border-uz-gold/20 rounded-2xl text-center cursor-pointer hover:bg-uz-navy/55 hover:border-uz-gold/40 transition-all shadow-md group"
                  onClick={() => {
                    setLoginEmail('admin@datis.ac.zw');
                    setLoginPassword('DatisAdmin2026!');
                  }}
                  title="Click to auto-fill"
                >
                  <p className="text-[10px] text-uz-gold font-extrabold uppercase tracking-wider mb-1.5 flex items-center justify-center gap-1">
                    <span>💡 Demo Credentials (Click to Autofill)</span>
                  </p>
                  <div className="text-[11px] text-slate-355 font-mono flex flex-col sm:flex-row justify-center gap-2 sm:gap-4 leading-none">
                    <span>Email: <strong className="text-white group-hover:text-uz-gold transition-colors">admin@datis.ac.zw</strong></span>
                    <span className="hidden sm:inline text-slate-600">|</span>
                    <span>Pass: <strong className="text-white group-hover:text-uz-gold transition-colors">DatisAdmin2026!</strong></span>
                  </div>
                </div>
              </div>
            ) : (
              /* SECURE CONTROL PORTAL VIEWS */
              <div>
                
                {/* 1. DASHBOARD ANALYTICS */}
                {staffTab === 'dashboard' && (
                  <div className="space-y-8">
                    
                    {/* Summary row */}
                    {isAnalyticsLoading || !analytics ? (
                      <div className="text-center py-20 text-slate-400">
                        <Loader2 className="animate-spin mx-auto mb-2" size={24} />
                        <span>Aggregating national query statistics...</span>
                      </div>
                    ) : (
                      <>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                          <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-1">
                            <span className="text-[10px] uppercase font-bold text-slate-400">National Queries (Total)</span>
                            <h3 className="text-3xl font-black text-white">{analytics.summary.totalQueries}</h3>
                            <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                              <TrendingUp size={10} /> +8.5% this month
                            </span>
                          </div>

                          <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-1">
                            <span className="text-[10px] uppercase font-bold text-slate-400">Escalated Cases</span>
                            <h3 className="text-3xl font-black text-brand-500">{analytics.summary.escalatedCases}</h3>
                            <span className="text-[10px] text-slate-400">Requires pharmacist action</span>
                          </div>

                          <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-1">
                            <span className="text-[10px] uppercase font-bold text-slate-400">Avg. Response Time</span>
                            <h3 className="text-3xl font-black text-white">{analytics.summary.averageResponseMs}ms</h3>
                            <span className="text-[10px] text-emerald-400">Within SLAs (1.5s max)</span>
                          </div>

                          <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-1">
                            <span className="text-[10px] uppercase font-bold text-slate-400">Active Staff Sessions</span>
                            <h3 className="text-3xl font-black text-white">4</h3>
                            <span className="text-[10px] text-slate-400">Pre-reg trainee monitoring active</span>
                          </div>
                        </div>

                        {/* Chart row 1 */}
                        <div className="grid md:grid-cols-3 gap-6">
                          
                          {/* Query volume over time */}
                          <div className="md:col-span-2 glass-card p-6 rounded-2xl border border-white/5 space-y-4">
                            <h4 className="font-bold text-sm text-white">Daily Query Volume & Severity (Last 30 Days)</h4>
                            <div className="h-[260px] text-xs">
                              <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={analytics.dailyVolumes}>
                                  <defs>
                                    <linearGradient id="colorVol" x1="0" y1="0" x2="0" y2="1">
                                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2}/>
                                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                                    </linearGradient>
                                  </defs>
                                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={9} />
                                  <YAxis stroke="#94a3b8" fontSize={9} />
                                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.08)', color: '#fff' }} />
                                  <Area type="monotone" dataKey="volume" stroke="#3b82f6" fillOpacity={1} fill="url(#colorVol)" name="Total Queries" />
                                  <Area type="monotone" dataKey="emergency" stroke="#ef4444" fillOpacity={1} fill="url(#colorVol)" name="Emergency Cases" />
                                </AreaChart>
                              </ResponsiveContainer>
                            </div>
                          </div>

                          {/* Geographic Heatmap Chart */}
                          <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-4">
                            <h4 className="font-bold text-sm text-white">Provincial Report Density</h4>
                            <div className="h-[260px] text-xs">
                              <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={analytics.provinces} layout="vertical">
                                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                  <XAxis type="number" stroke="#94a3b8" fontSize={9} />
                                  <YAxis type="category" dataKey="name" stroke="#94a3b8" fontSize={9} width={90} />
                                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.08)' }} />
                                  <Bar dataKey="count" fill="#C59B27" radius={[0, 4, 4, 0]} name="Inquiries" />
                                </BarChart>
                              </ResponsiveContainer>
                            </div>
                          </div>

                        </div>

                        {/* Chart row 2 */}
                        <div className="grid md:grid-cols-3 gap-6">
                          
                          {/* Query categories */}
                          <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-4">
                            <h4 className="font-bold text-sm text-white">Toxin Category Mix</h4>
                            <div className="h-[200px] flex items-center justify-center text-xs">
                              <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                  <Pie
                                    data={analytics.categories}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={50}
                                    outerRadius={75}
                                    fill="#8884d8"
                                    paddingAngle={5}
                                    dataKey="count"
                                    nameKey="name"
                                  >
                                    {analytics.categories.map((entry: any, index: number) => (
                                      <Cell key={`cell-${index}`} fill={['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#64748b'][index % 6]} />
                                    ))}
                                  </Pie>
                                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.08)' }} />
                                </PieChart>
                              </ResponsiveContainer>
                            </div>
                            <div className="flex flex-wrap gap-x-4 gap-y-1 justify-center text-[10px] text-slate-400">
                              {analytics.categories.map((c: any, idx: number) => (
                                <span key={idx} className="flex items-center gap-1">
                                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#64748b'][idx % 6] }} />
                                  <span>{c.name} ({c.count})</span>
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Language distribution */}
                          <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-4">
                            <h4 className="font-bold text-sm text-white">Inquirer Language Splits</h4>
                            <div className="h-[200px] flex items-center justify-center text-xs">
                              <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                  <Pie
                                    data={analytics.languages}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={50}
                                    outerRadius={75}
                                    fill="#8884d8"
                                    paddingAngle={5}
                                    dataKey="count"
                                    nameKey="name"
                                  >
                                    {analytics.languages.map((entry: any, index: number) => (
                                      <Cell key={`cell-${index}`} fill={['#3b82f6', '#C59B27'][index % 2]} />
                                    ))}
                                  </Pie>
                                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.08)' }} />
                                </PieChart>
                              </ResponsiveContainer>
                            </div>
                            <div className="flex justify-center gap-6 text-[10px] text-slate-400">
                              {analytics.languages.map((l: any, idx: number) => (
                                <span key={idx} className="flex items-center gap-1">
                                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: ['#3b82f6', '#C59B27'][idx % 2] }} />
                                  <span>{l.name} ({l.count})</span>
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* User types */}
                          <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-4">
                            <h4 className="font-bold text-sm text-white">Inquirer Professional Status</h4>
                            <div className="h-[200px] flex items-center justify-center text-xs">
                              <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                  <Pie
                                    data={analytics.userTypes}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={50}
                                    outerRadius={75}
                                    fill="#8884d8"
                                    paddingAngle={5}
                                    dataKey="count"
                                    nameKey="name"
                                  >
                                    {analytics.userTypes.map((entry: any, index: number) => (
                                      <Cell key={`cell-${index}`} fill={['#10b981', '#3b82f6'][index % 2]} />
                                    ))}
                                  </Pie>
                                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.08)' }} />
                                </PieChart>
                              </ResponsiveContainer>
                            </div>
                            <div className="flex justify-center gap-6 text-[10px] text-slate-400">
                              {analytics.userTypes.map((u: any, idx: number) => (
                                <span key={idx} className="flex items-center gap-1">
                                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: ['#10b981', '#3b82f6'][idx % 2] }} />
                                  <span>{u.name === 'HEALTH_PROF' ? 'Health Pro' : 'Public'} ({u.count})</span>
                                </span>
                              ))}
                            </div>
                          </div>

                        </div>

                        {/* District Analytics Row */}
                        <div className="grid md:grid-cols-3 gap-6">
                          {/* District Distribution Bar Chart */}
                          <div className="md:col-span-2 glass-card p-6 rounded-2xl border border-white/5 space-y-4">
                            <h4 className="font-bold text-sm text-white">Top Active Districts</h4>
                            <div className="h-[240px] text-xs">
                              {analytics.districts && analytics.districts.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                  <BarChart data={analytics.districts.slice(0, 10)}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} />
                                    <YAxis stroke="#94a3b8" fontSize={9} />
                                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.08)' }} />
                                    <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Inquiries" />
                                  </BarChart>
                                </ResponsiveContainer>
                              ) : (
                                <div className="text-slate-555 text-center py-20">No district-level reports recorded yet.</div>
                              )}
                            </div>
                          </div>

                          {/* District Summary Table */}
                          <div className="glass-card p-6 rounded-2xl border border-white/5 flex flex-col h-[300px]">
                            <h4 className="font-bold text-sm text-white mb-2">District Inquiries Breakdown</h4>
                            <div className="flex-1 overflow-y-auto scrollbar-thin">
                              <table className="w-full text-left text-[11px] text-slate-300">
                                <thead>
                                  <tr className="border-b border-white/5 text-slate-500 font-bold uppercase tracking-wider text-[9px]">
                                    <th className="pb-2">District Name</th>
                                    <th className="pb-2 text-right">Inquiries</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                  {analytics.districts && analytics.districts.length > 0 ? (
                                    analytics.districts.map((d: any, idx: number) => (
                                      <tr key={idx} className="hover:bg-white/5 transition-colors">
                                        <td className="py-2 text-white font-medium">{d.name}</td>
                                        <td className="py-2 text-right text-uz-gold font-bold">{d.count}</td>
                                      </tr>
                                    ))
                                  ) : (
                                    <tr>
                                      <td colSpan={2} className="py-8 text-center text-slate-500">No data.</td>
                                    </tr>
                                  )}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </div>
                      </>
                    )}

                  </div>
                )}

                {/* 2. SECURE CLINICAL REVIEW QUEUE */}
                {staffTab === 'queries' && (
                  <div className="grid md:grid-cols-3 gap-6">
                    
                    {/* Active/Escalated Threads Queue */}
                    <div className="md:col-span-1 glass-card rounded-2xl border border-white/5 overflow-hidden flex flex-col h-[600px]">
                      <div className="p-4 bg-slate-900/60 border-b border-white/5 text-xs font-bold text-slate-400 flex justify-between items-center">
                        <span>Escalations Queue ({adminEscalations.filter(e => e.status === 'PENDING').length})</span>
                        <button onClick={() => { fetchAdminQueries(); fetchAdminEscalations(); }} className="p-1 hover:bg-white/5 rounded transition-colors text-slate-400 hover:text-white">
                          <RefreshCw size={12} />
                        </button>
                      </div>
                      
                      <div className="flex-1 overflow-y-auto divide-y divide-white/5 text-xs">
                        {adminEscalations.length === 0 ? (
                          <div className="p-8 text-center text-slate-500">No active escalations.</div>
                        ) : (
                          adminEscalations.map((esc) => (
                            <button
                              key={esc.id}
                              onClick={async () => {
                                // Load detailed thread for this case
                                const res = await fetch(`${API_BASE}/admin/queries/${esc.messageId}`, {
                                  headers: { Authorization: `Bearer ${staffToken}` }
                                });
                                const detailed = await res.json();
                                setSelectedQueryThread(detailed);
                              }}
                              className={`w-full p-4 text-left transition-colors flex flex-col gap-2 ${
                                selectedQueryThread?.escalation?.id === esc.id ? 'bg-uz-navy/40 text-white' : 'hover:bg-white/5 text-slate-300'
                              }`}
                            >
                              <div className="flex justify-between items-center">
                                <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                                  esc.riskLevel === 'EMERGENCY' ? 'bg-red-600 text-white' : 'bg-orange-600 text-white'
                                }`}>
                                  {esc.riskLevel}
                                </span>
                                <span className="text-[10px] text-slate-500 font-mono">{esc.createdAt.split('T')[0]}</span>
                              </div>
                              <p className="font-bold text-slate-200 truncate">{esc.reason}</p>
                              <p className="text-[10px] text-slate-400 italic truncate">Query: "{esc.messageText}"</p>
                              <div className="flex justify-between items-center text-[10px] text-slate-500 pt-1">
                                <span className="flex items-center gap-1"><MapPin size={10} /> {esc.province}</span>
                                <span className="font-semibold text-uz-gold uppercase">{esc.status}</span>
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Detailed Review Workspace */}
                    <div className="md:col-span-2">
                      {selectedQueryThread ? (
                        <div className="glass-card rounded-2xl p-6 border border-white/10 space-y-6 h-[600px] flex flex-col justify-between">
                          
                          {/* Top Info bar */}
                          <div className="border-b border-white/5 pb-4 flex justify-between items-start gap-4 flex-wrap">
                            <div>
                              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <ShieldAlert className="text-red-500" size={18} />
                                <span>Clinical Case Inquest: Session {selectedQueryThread.query.sessionId.substring(0, 8)}</span>
                              </h3>
                              <p className="text-xs text-slate-400 mt-1">
                                Escalation trigger: <span className="text-white font-medium">{selectedQueryThread.escalation?.reason}</span>
                              </p>
                            </div>
                            <div className="flex gap-2">
                              {selectedQueryThread.escalation?.status !== 'RESOLVED' && (
                                <button
                                  onClick={() => handleResolveEscalation(selectedQueryThread.escalation.id)}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 px-3 rounded text-xs transition-colors"
                                >
                                  Mark Resolved
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Chat Thread Log */}
                          <div className="flex-1 overflow-y-auto my-4 pr-2 space-y-4 border-b border-white/5 pb-4">
                            {selectedQueryThread.history.map((msg: any, idx: number) => (
                              <div key={idx} className={`p-3 rounded-xl border text-xs leading-relaxed ${
                                msg.role === 'USER' 
                                  ? 'bg-slate-900 border-white/5 text-slate-300' 
                                  : 'bg-uz-navy/30 border-uz-gold/10 text-slate-200'
                              }`}>
                                <span className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400 block mb-1">
                                  {msg.role === 'USER' ? 'Patient' : 'AI Advice Agent'}
                                </span>
                                <div className="whitespace-pre-line">{renderContentWithLinks(msg.content)}</div>
                              </div>
                            ))}
                          </div>

                          {/* Pre-reg trainee countersigning board */}
                          <div className="bg-slate-900/60 p-4 rounded-xl border border-white/5">
                            <h4 className="font-bold text-xs text-white mb-3 flex items-center gap-1.5">
                              <UserCheck size={14} className="text-uz-gold" />
                              <span>Clinical Countersign Workspace (Supervisor Review)</span>
                            </h4>
                            
                            <form onSubmit={handleCountersign} className="space-y-3">
                              <div className="flex gap-4 items-center">
                                <label className="text-xs text-slate-400">Status Action:</label>
                                <div className="flex gap-2">
                                  {['APPROVED', 'NEEDS_CORRECTION'].map((status) => (
                                    <label key={status} className="flex items-center gap-1 text-xs cursor-pointer">
                                      <input 
                                        type="radio" 
                                        name="countersign_status" 
                                        value={status} 
                                        checked={countersignStatus === status}
                                        onChange={() => setCountersignStatus(status)}
                                        className="accent-uz-gold"
                                      />
                                      <span className={status === 'APPROVED' ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>{status}</span>
                                    </label>
                                  ))}
                                </div>
                              </div>

                              <div>
                                <textarea
                                  required
                                  value={countersignNote}
                                  onChange={(e) => setCountersignNote(e.target.value)}
                                  placeholder="Provide clinical supervision notes, review comments, or antidote confirmation guidelines..."
                                  className="w-full bg-slate-950 border border-white/5 rounded-lg p-2.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none h-16 resize-none"
                                />
                              </div>

                              <button
                                type="submit"
                                disabled={isCountersigning}
                                className="w-full bg-uz-navy hover:bg-uz-blue text-uz-gold border border-uz-gold/25 py-2 rounded-lg text-xs font-bold transition-colors flex justify-center items-center gap-1.5"
                              >
                                {isCountersigning ? <Loader2 size={12} className="animate-spin" /> : <span>Authorize Review Countersign</span>}
                              </button>
                            </form>
                          </div>

                        </div>
                      ) : (
                        <div className="glass-card rounded-2xl p-24 border border-white/5 text-center text-slate-500 text-xs">
                          Select an escalated clinical case query from the left queue to review its history and countersign status.
                        </div>
                      )}
                    </div>

                  </div>
                )}

                {/* 2.5 PATIENT ENQUIRIES QUEUE */}
                {staffTab === 'enquiries' && (
                  (() => {
                    const activeEnquiries = enquiriesList.filter(e => e.status !== 'RESPONDED');
                    const resolvedEnquiries = enquiriesList.filter(e => e.status === 'RESPONDED');
                    return (
                      <div className="grid md:grid-cols-3 gap-6">
                        {/* Left Column: Enquiries List */}
                        <div className="md:col-span-1 glass-card rounded-2xl border border-white/5 overflow-hidden flex flex-col h-[600px]">
                          <div className="p-4 bg-slate-900/60 border-b border-white/5 text-xs font-bold text-slate-400 flex justify-between items-center">
                            <span>Enquiries Queue (Active: {activeEnquiries.length} | Resolved: {resolvedEnquiries.length})</span>
                            <button 
                              onClick={fetchEnquiries}
                              className="p-1 hover:bg-white/5 rounded transition-colors text-slate-400 hover:text-white"
                            >
                              <RefreshCw size={12} className={isLoadingEnquiries ? 'animate-spin' : ''} />
                            </button>
                          </div>

                          <div className="flex-1 overflow-y-auto divide-y divide-white/5 text-xs scrollbar-thin">
                            {isLoadingEnquiries ? (
                              <div className="flex justify-center items-center py-16">
                                <Loader2 className="animate-spin text-uz-gold" size={24} />
                              </div>
                            ) : enquiriesList.length === 0 ? (
                              <div className="p-8 text-center text-slate-500">No patient enquiries found.</div>
                            ) : (
                              <div className="space-y-4 p-3">
                                {/* ACTIVE CASES ACCORDION */}
                                <div className="space-y-2">
                                  <button
                                    onClick={() => setActiveExpanded(!activeExpanded)}
                                    className="w-full flex items-center justify-between p-2.5 bg-slate-900/80 hover:bg-slate-800/80 rounded-xl text-slate-200 font-extrabold transition-all duration-200 border border-white/5 shadow-sm cursor-pointer"
                                  >
                                    <div className="flex items-center gap-2">
                                      <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                                      <span>Active Enquiries ({activeEnquiries.length})</span>
                                    </div>
                                    {activeExpanded ? <ChevronUp size={14} className="text-slate-400" /> : <ChevronDown size={14} className="text-slate-400" />}
                                  </button>

                                  {activeExpanded && (
                                    <div className="space-y-3 mt-2">
                                      {activeEnquiries.length === 0 ? (
                                        <p className="p-6 text-center text-slate-500 text-[11px] italic glass rounded-xl border border-white/5">No active enquiries.</p>
                                      ) : (
                                        activeEnquiries.map((enq) => {
                                          const isSelected = selectedEnquiry?.id === enq.id;
                                          return (
                                            <button
                                              key={enq.id}
                                              onClick={() => setSelectedEnquiry(enq)}
                                              className={`w-full text-left p-4 rounded-xl flex flex-col gap-2 transition-all duration-300 animate-flash-red cursor-pointer ${
                                                isSelected ? 'border-2 border-uz-gold ring-1 ring-uz-gold/20' : 'border border-red-500/20'
                                              }`}
                                            >
                                              <div className="flex justify-between items-center">
                                                <span className="font-mono font-bold text-uz-gold">{enq.id}</span>
                                                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-red-950/40 text-red-400 border border-red-500/30">
                                                  {enq.status}
                                                </span>
                                              </div>
                                              <div className="text-[10px] text-slate-400 flex justify-between">
                                                <span>{enq.province} / {enq.district}</span>
                                                <span>{new Date(enq.createdAt).toLocaleDateString()}</span>
                                              </div>
                                              <div className="text-slate-200 font-semibold line-clamp-2">
                                                {enq.description}
                                              </div>
                                              <div className="text-[10px] text-slate-500 flex items-center justify-between">
                                                <span>Age: {enq.age}</span>
                                                {enq.photoPath && <span className="text-uz-gold font-bold text-[9px] flex items-center gap-0.5">📸 Photo</span>}
                                              </div>
                                            </button>
                                          );
                                        })
                                      )}
                                    </div>
                                  )}
                                </div>

                                {/* RESOLVED CASES ACCORDION */}
                                <div className="space-y-2 pt-2">
                                  <button
                                    onClick={() => setResolvedExpanded(!resolvedExpanded)}
                                    className="w-full flex items-center justify-between p-2.5 bg-slate-900/80 hover:bg-slate-800/80 rounded-xl text-slate-200 font-extrabold transition-all duration-200 border border-white/5 shadow-sm cursor-pointer"
                                  >
                                    <div className="flex items-center gap-2">
                                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                                      <span>Resolved Cases ({resolvedEnquiries.length})</span>
                                    </div>
                                    {resolvedExpanded ? <ChevronUp size={14} className="text-slate-400" /> : <ChevronDown size={14} className="text-slate-400" />}
                                  </button>

                                  {resolvedExpanded && (
                                    <div className="space-y-3 mt-2">
                                      {resolvedEnquiries.length === 0 ? (
                                        <p className="p-6 text-center text-slate-500 text-[11px] italic glass rounded-xl border border-white/5">No resolved cases.</p>
                                      ) : (
                                        resolvedEnquiries.map((enq) => {
                                          const isSelected = selectedEnquiry?.id === enq.id;
                                          return (
                                            <button
                                              key={enq.id}
                                              onClick={() => setSelectedEnquiry(enq)}
                                              className={`w-full text-left p-4 rounded-xl flex flex-col gap-2 transition-all duration-200 cursor-pointer border ${
                                                isSelected ? 'bg-uz-navy/40 border-l-2 border-uz-gold border-white/5 text-slate-200' : 'bg-slate-900/20 text-slate-300 hover:bg-white/5 border-white/5'
                                              }`}
                                            >
                                              <div className="flex justify-between items-center">
                                                <span className="font-mono font-bold text-uz-gold">{enq.id}</span>
                                                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-950/30 text-emerald-400 border border-emerald-500/20">
                                                  {enq.status}
                                                </span>
                                              </div>
                                              <div className="text-[10px] text-slate-400 flex justify-between">
                                                <span>{enq.province} / {enq.district}</span>
                                                <span>{new Date(enq.createdAt).toLocaleDateString()}</span>
                                              </div>
                                              <div className="text-slate-400 line-clamp-2">
                                                {enq.description}
                                              </div>
                                              <div className="text-[10px] text-slate-500 flex items-center justify-between">
                                                <span>Age: {enq.age}</span>
                                                {enq.photoPath && <span className="text-uz-gold font-bold text-[9px] flex items-center gap-0.5">📸 Photo</span>}
                                              </div>
                                            </button>
                                          );
                                        })
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Right Column: Enquiry Details & Respond Form */}
                        <div className="md:col-span-2 flex flex-col h-[600px]">
                          {selectedEnquiry ? (
                            <div className="flex-1 glass-card rounded-2xl border border-white/5 overflow-hidden flex flex-col">
                              {/* Details Header */}
                              <div className="p-4 bg-slate-900/60 border-b border-white/5 flex justify-between items-center">
                                <div>
                                  <h4 className="font-extrabold text-sm text-white">Enquiry details</h4>
                                  <p className="text-[10px] text-slate-400 font-mono">ID: {selectedEnquiry.id} • Submitted on {new Date(selectedEnquiry.createdAt).toLocaleString()}</p>
                                </div>
                                <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${
                                  selectedEnquiry.status === 'RESPONDED' 
                                    ? 'bg-emerald-950/30 text-emerald-400 border border-emerald-500/20' 
                                    : 'bg-amber-950/30 text-amber-400 border border-amber-500/20'
                                }`}>
                                  {selectedEnquiry.status}
                                </span>
                              </div>

                              {/* Details Body */}
                              <div className="flex-1 p-6 overflow-y-auto space-y-6 scrollbar-thin text-slate-300 text-xs">
                                <div className="grid sm:grid-cols-3 gap-4">
                                  <div className="p-3 bg-slate-950 rounded-xl border border-white/5">
                                    <span className="text-[10px] text-slate-500 block uppercase font-bold">Patient Age</span>
                                    <span className="text-sm font-semibold text-white">{selectedEnquiry.age}</span>
                                  </div>
                                  <div className="p-3 bg-slate-950 rounded-xl border border-white/5">
                                    <span className="text-[10px] text-slate-500 block uppercase font-bold">Province</span>
                                    <span className="text-sm font-semibold text-white">{selectedEnquiry.province}</span>
                                  </div>
                                  <div className="p-3 bg-slate-950 rounded-xl border border-white/5">
                                    <span className="text-[10px] text-slate-500 block uppercase font-bold">District</span>
                                    <span className="text-sm font-semibold text-white">{selectedEnquiry.district}</span>
                                  </div>
                                </div>

                                {selectedEnquiry.symptoms && (
                                  <div className="space-y-1.5">
                                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Reported Symptoms</span>
                                    <div className="flex flex-wrap gap-1.5">
                                      {selectedEnquiry.symptoms.split(',').map((symptom: string) => (
                                        <span key={symptom} className="px-2.5 py-1 bg-uz-navy/60 border border-uz-gold/20 text-uz-gold rounded-lg font-medium text-[10px]">
                                          {symptom.trim()}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                <div className="space-y-1.5">
                                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Detailed Case Description</span>
                                  <div className="p-4 bg-slate-950 rounded-2xl border border-white/5 leading-relaxed text-slate-200 whitespace-pre-wrap">
                                    {selectedEnquiry.description}
                                  </div>
                                </div>

                                {selectedEnquiry.photoPath && (
                                  <div className="space-y-2">
                                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Photo Attachment</span>
                                    <a 
                                      href={`${API_BASE}${selectedEnquiry.photoPath}`} 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="block w-fit group"
                                    >
                                      <img 
                                        src={`${API_BASE}${selectedEnquiry.photoPath}`} 
                                        alt="Attachment" 
                                        className="max-w-full max-h-60 rounded-xl border border-white/10 shadow-lg object-contain bg-slate-950 group-hover:border-uz-gold/50 transition-all" 
                                      />
                                      <span className="text-[10px] text-uz-gold hover:underline mt-1.5 inline-block">🔍 Open photo in new tab</span>
                                    </a>
                                  </div>
                                )}

                                {selectedEnquiry.sessionId && (
                                  <div className="space-y-2.5 pt-4 border-t border-white/5">
                                    <span className="text-[10px] text-slate-400 uppercase font-extrabold block tracking-wider">
                                      💬 Live Chat Transcript ({selectedEnquiry.source})
                                    </span>
                                    {isLoadingEnquiryHistory ? (
                                      <div className="flex items-center justify-center p-6 text-slate-500">
                                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-uz-gold mr-2.5"></div>
                                        <span>Loading live transcript...</span>
                                      </div>
                                    ) : enquiryHistory.length === 0 ? (
                                      <div className="p-4 bg-slate-950 rounded-2xl border border-white/5 text-slate-500 text-center italic">
                                        No chat history recorded for this session.
                                      </div>
                                    ) : (
                                      <div className="space-y-3 max-h-80 overflow-y-auto p-4 bg-slate-950 rounded-2xl border border-white/5 scrollbar-thin">
                                        {enquiryHistory.map((msg: any, idx: number) => {
                                          const isUser = msg.role === 'USER';
                                          return (
                                            <div
                                              key={msg.id || idx}
                                              className={`flex flex-col max-w-[85%] ${
                                                isUser ? 'mr-auto items-start' : 'ml-auto items-end'
                                              }`}
                                            >
                                              <span className="text-[9px] text-slate-500 mb-1 font-semibold uppercase">
                                                {isUser ? 'Patient' : 'AskTox AI / Staff'}
                                              </span>
                                              <div
                                                className={`p-3 rounded-2xl leading-relaxed text-xs break-words whitespace-pre-wrap ${
                                                  isUser
                                                    ? 'bg-slate-900 border border-white/5 text-slate-200'
                                                    : 'bg-uz-navy/60 border border-uz-gold/20 text-slate-200'
                                                }`}
                                              >
                                                {msg.content}
                                              </div>
                                              <span className="text-[8px] text-slate-600 mt-1">
                                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                              </span>
                                            </div>
                                          );
                                        })}
                                      </div>
                                    )}
                                  </div>
                                )}

                                {/* Response Section */}
                                <div className="pt-4 border-t border-white/5 space-y-4">
                                  {selectedEnquiry.status === 'RESPONDED' ? (
                                    <div className="p-4 bg-emerald-950/20 border border-emerald-500/20 text-emerald-300 rounded-2xl space-y-2">
                                      <div className="flex justify-between items-center text-[10px] text-emerald-400 font-bold uppercase tracking-wider">
                                        <span>Clinician Response</span>
                                        <span>Responded on {new Date(selectedEnquiry.respondedAt).toLocaleString()}</span>
                                      </div>
                                      <p className="leading-relaxed whitespace-pre-wrap">{selectedEnquiry.response}</p>
                                    </div>
                                  ) : (
                                    <form onSubmit={respondToEnquiry} className="space-y-3">
                                      <label className="text-xs text-slate-400 block font-bold">Write response to patient</label>
                                      <textarea
                                        rows={4}
                                        required
                                        value={staffResponseText}
                                        onChange={(e) => setStaffResponseText(e.target.value)}
                                        placeholder="Write clinical advice and recommendations here..."
                                        className="w-full bg-slate-950 border border-white/5 rounded-xl p-3 text-xs focus:outline-none focus:border-uz-gold/30 text-white placeholder-slate-600"
                                      />
                                      <button
                                        type="submit"
                                        disabled={isSubmittingResponse}
                                        className="w-full bg-uz-gold hover:bg-uz-gold/90 text-uz-navy font-extrabold py-2.5 rounded-xl text-xs transition-all hover:scale-[1.01] active:scale-95 duration-200 cursor-pointer flex justify-center items-center gap-2 shadow"
                                      >
                                        {isSubmittingResponse ? <Loader2 size={12} className="animate-spin" /> : <span>Send Official Response</span>}
                                      </button>
                                    </form>
                                  )}
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="flex-1 glass-card rounded-2xl p-24 border border-white/5 text-center text-slate-500 text-xs my-auto flex items-center justify-center">
                              Select a patient enquiry from the left queue to view details and provide clinical responses.
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })()
                )}

                {/* 3. MANAGE KNOWLEDGE BASE (CRUD) */}
                {staffTab === 'kb' && (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center">
                      <h3 className="font-bold text-sm text-white">Toxicology Protocols Manager</h3>
                      <button 
                        onClick={() => {
                          setKbForm({
                            id: '', name: '', aliases: [], category: 'DRUG',
                            toxicityProfile: '', symptoms: '', management: '',
                            antidote: '', doNotDo: '', localAvailability: '', sources: []
                          });
                          setIsKbModalOpen(true);
                        }} 
                        className="bg-uz-gold text-uz-navy font-bold text-xs py-2 px-4 rounded-lg flex items-center gap-1 hover:bg-uz-gold/90 transition-all hover:scale-[1.02] active:scale-95 duration-200 cursor-pointer shadow"
                      >
                        <Plus size={14} /> Add Protocol
                      </button>
                    </div>

                    {/* Quick search */}
                    <div className="flex gap-4">
                      <input 
                        type="text" 
                        value={kbQuery}
                        onChange={(e) => setKbQuery(e.target.value)}
                        placeholder="Search protocols..."
                        className="flex-1 bg-slate-900 border border-white/5 text-xs rounded-xl p-3 text-slate-200 focus:outline-none"
                      />
                      <button onClick={fetchKbEntries} className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-5 rounded-xl text-xs border border-white/5">
                        Filter
                      </button>
                    </div>

                    {/* Table list */}
                    <div className="glass-card rounded-2xl overflow-hidden border border-white/5">
                      <table className="w-full text-left text-xs divide-y divide-white/5">
                        <thead className="bg-slate-900/60 text-slate-400">
                          <tr>
                            <th className="p-4 font-bold">Substance Name</th>
                            <th className="p-4 font-bold">Category</th>
                            <th className="p-4 font-bold">Antidote</th>
                            <th className="p-4 font-bold">Availability</th>
                            <th className="p-4 font-bold">Last Reviewed</th>
                            <th className="p-4 font-bold text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-slate-300">
                          {kbEntries.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="p-8 text-center text-slate-500">No protocol monographs found.</td>
                            </tr>
                          ) : (
                            kbEntries.map((entry) => (
                              <tr key={entry.id} className="hover:bg-white/5">
                                <td className="p-4 font-semibold text-white">{entry.name}</td>
                                <td className="p-4">{entry.category}</td>
                                <td className="p-4 text-emerald-400 font-medium">{entry.antidote || 'None'}</td>
                                <td className="p-4">{entry.localAvailability || 'EDLIZ standard'}</td>
                                <td className="p-4 text-slate-400">{entry.lastReviewed.split('T')[0]}</td>
                                <td className="p-4 text-right flex justify-end gap-2">
                                  <button 
                                    onClick={() => {
                                      setKbForm({
                                        id: entry.id,
                                        name: entry.name,
                                        aliases: JSON.parse(entry.aliases),
                                        category: entry.category,
                                        toxicityProfile: entry.toxicityProfile,
                                        symptoms: entry.symptoms,
                                        management: entry.management,
                                        antidote: entry.antidote || '',
                                        doNotDo: entry.doNotDo || '',
                                        localAvailability: entry.localAvailability || '',
                                        sources: JSON.parse(entry.sources)
                                      });
                                      setIsKbModalOpen(true);
                                    }}
                                    className="p-1.5 hover:bg-slate-800 rounded transition-colors text-slate-400 hover:text-white"
                                  >
                                    <Edit2 size={13} />
                                  </button>
                                  <button 
                                    onClick={() => handleKbDelete(entry.id)}
                                    className="p-1.5 hover:bg-slate-800 rounded transition-colors text-slate-400 hover:text-red-400"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 4. FORMULARY MEDICINES MANAGER (CRUD) */}
                {staffTab === 'medicines' && (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center">
                      <h3 className="font-bold text-sm text-white">EDLIZ Formulary Medicines Manager</h3>
                      <button 
                        onClick={() => {
                          setMedForm({
                            id: '', genericName: '', brandNames: [], drugClass: '',
                            uses: '', sideEffects: '', seriousADRs: '', overdoseProfile: '',
                            antidote: '', interactions: '', contraindications: '', pregnancyCategory: 'A',
                            onEDLIZ: false, sources: []
                          });
                          setIsMedModalOpen(true);
                        }} 
                        className="bg-uz-gold text-uz-navy font-bold text-xs py-2 px-4 rounded-lg flex items-center gap-1 hover:bg-uz-gold/90 transition-all hover:scale-[1.02] active:scale-95 duration-200 cursor-pointer shadow"
                      >
                        <Plus size={14} /> Add Medicine
                      </button>
                    </div>

                    {/* Quick search */}
                    <div className="flex gap-4">
                      <input 
                        type="text" 
                        value={medQuery}
                        onChange={(e) => setMedQuery(e.target.value)}
                        placeholder="Search medicines..."
                        className="flex-1 bg-slate-900 border border-white/5 text-xs rounded-xl p-3 text-slate-200 focus:outline-none"
                      />
                      <button onClick={fetchMedicines} className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-5 rounded-xl text-xs border border-white/5">
                        Filter
                      </button>
                    </div>

                    {/* Table list */}
                    <div className="glass-card rounded-2xl overflow-hidden border border-white/5">
                      <table className="w-full text-left text-xs divide-y divide-white/5">
                        <thead className="bg-slate-900/60 text-slate-400">
                          <tr>
                            <th className="p-4 font-bold">Generic Name</th>
                            <th className="p-4 font-bold">Drug Class</th>
                            <th className="p-4 font-bold">Pregnancy Category</th>
                            <th className="p-4 font-bold">EDLIZ status</th>
                            <th className="p-4 font-bold text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-slate-300">
                          {medicines.length === 0 ? (
                            <tr>
                              <td colSpan={5} className="p-8 text-center text-slate-500">No medicines monographs found.</td>
                            </tr>
                          ) : (
                            medicines.map((med) => (
                              <tr key={med.id} className="hover:bg-white/5">
                                <td className="p-4 font-semibold text-white">{med.genericName}</td>
                                <td className="p-4">{med.drugClass}</td>
                                <td className="p-4 text-center font-bold">{med.pregnancyCategory}</td>
                                <td className="p-4">
                                  {med.onEDLIZ ? (
                                    <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-bold">EDLIZ Approved</span>
                                  ) : (
                                    <span className="text-[10px] bg-slate-850 text-slate-500 px-2 py-0.5 rounded">Standard drug</span>
                                  )}
                                </td>
                                <td className="p-4 text-right flex justify-end gap-2">
                                  <button 
                                    onClick={() => {
                                      setMedForm({
                                        id: med.id,
                                        genericName: med.genericName,
                                        brandNames: JSON.parse(med.brandNames),
                                        drugClass: med.drugClass,
                                        uses: med.uses,
                                        sideEffects: med.sideEffects || '',
                                        seriousADRs: med.seriousADRs || '',
                                        overdoseProfile: med.overdoseProfile,
                                        antidote: med.antidote || '',
                                        interactions: med.interactions || '',
                                        contraindications: med.contraindications,
                                        pregnancyCategory: med.pregnancyCategory,
                                        onEDLIZ: med.onEDLIZ,
                                        sources: JSON.parse(med.sources)
                                      });
                                      setIsMedModalOpen(true);
                                    }}
                                    className="p-1.5 hover:bg-slate-800 rounded transition-colors text-slate-400 hover:text-white"
                                  >
                                    <Edit2 size={13} />
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 5. CREATE STAFF USER MONITORS (SUPER ADMIN ONLY) */}
                {staffTab === 'users' && staffRole === 'SUPER_ADMIN' && (
                  <div className="grid md:grid-cols-3 gap-6">
                    {/* Add Staff form */}
                    <div className="md:col-span-1 glass-card p-6 rounded-2xl border border-white/5 space-y-4">
                      <h4 className="font-bold text-xs uppercase text-slate-400 tracking-wider">Register New DATIS Staff</h4>
                      
                      <form onSubmit={handleCreateStaffUser} className="space-y-4">
                        <div>
                          <label className="text-xs text-slate-400 block mb-1.5">Staff Email</label>
                          <input 
                            type="email" 
                            required
                            value={newStaffEmail}
                            onChange={(e) => setNewStaffEmail(e.target.value)}
                            placeholder="e.g. trainee@datis.org.zw" 
                            className="w-full bg-slate-950 border border-white/5 text-xs rounded-xl p-3 text-slate-200 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="text-xs text-slate-400 block mb-1.5">Initial Password</label>
                          <input 
                            type="password" 
                            required
                            value={newStaffPassword}
                            onChange={(e) => setNewStaffPassword(e.target.value)}
                            placeholder="••••••••" 
                            className="w-full bg-slate-950 border border-white/5 text-xs rounded-xl p-3 text-slate-200 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="text-xs text-slate-400 block mb-1.5">Assigned Role</label>
                          <select 
                            value={newStaffRole} 
                            onChange={(e) => setNewStaffRole(e.target.value)}
                            className="w-full bg-slate-950 border border-white/5 text-xs rounded-xl p-3 text-slate-200 focus:outline-none"
                          >
                            <option value="TRAINEE">Trainee / Pre-Reg Pharmacist</option>
                            <option value="PHARMACIST">Pharmacist / Poison Specialist</option>
                            <option value="SUPER_ADMIN">Super Administrator</option>
                          </select>
                        </div>

                        <button 
                          type="submit" 
                          disabled={isCreatingUser}
                          className="w-full bg-uz-navy hover:bg-uz-blue text-uz-gold border border-uz-gold/25 font-bold py-2.5 rounded-xl text-xs transition-colors flex justify-center items-center gap-1.5"
                        >
                          {isCreatingUser ? <Loader2 size={12} className="animate-spin" /> : <span>Create Account</span>}
                        </button>
                      </form>
                    </div>

                    {/* Users list */}
                    <div className="md:col-span-2 glass-card rounded-2xl overflow-hidden border border-white/5">
                      <table className="w-full text-left text-xs divide-y divide-white/5">
                        <thead className="bg-slate-900/60 text-slate-400">
                          <tr>
                            <th className="p-4 font-bold">Email</th>
                            <th className="p-4 font-bold">Role</th>
                            <th className="p-4 font-bold">Active</th>
                            <th className="p-4 font-bold">Created At</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-slate-300">
                          {staffUsers.map((u) => (
                            <tr key={u.id} className="hover:bg-white/5">
                              <td className="p-4 font-semibold text-white">{u.email}</td>
                              <td className="p-4">{u.role}</td>
                              <td className="p-4">
                                <span className={`w-2.5 h-2.5 rounded-full inline-block ${u.isActive ? 'bg-emerald-500' : 'bg-slate-600'}`} />
                              </td>
                              <td className="p-4 text-slate-400">{u.createdAt.split('T')[0]}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

              </div>
            )}

          </div>
        )}

      </main>

      {/* --- FOOTER --- */}
      <footer className="border-t border-white/5 py-6 px-6 mt-12 bg-slate-950 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto space-y-2">
          <p>© 2026 Zimbabwe Drug and Toxicology Information Service (DATIS). All Rights Reserved.</p>
          <p>College of Health Sciences, University of Zimbabwe, Mazowe Street, Harare.</p>
          <p className="text-[10px] text-slate-650">Grounded in Zinyama (2026) Digital Health Research & Clinical Inquest Guidelines.</p>
        </div>
      </footer>

      {/* --- MODAL: CREATE SESSION --- */}
      {showSessionModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-card max-w-md w-full p-8 rounded-3xl border border-white/10 space-y-6 relative">
            <button 
              onClick={() => setShowSessionModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              ✕
            </button>
            <div className="text-center">
              <h3 className="text-xl font-bold text-white">{TRANSLATIONS[lang].createSessionTitle}</h3>
              <p className="text-xs text-slate-400 mt-1">{TRANSLATIONS[lang].sessionPasswordHint}</p>
            </div>

            <form onSubmit={handleCreateSession} className="space-y-4">
              <div>
                <label className="text-xs text-slate-400 block mb-1.5">{TRANSLATIONS[lang].userTypeLabel}</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSessionUserType('PUBLIC')}
                    className={`py-2 px-3 border rounded-xl text-center text-xs font-bold transition-all ${
                      sessionUserType === 'PUBLIC' 
                        ? 'bg-uz-navy border-uz-gold text-white' 
                        : 'bg-slate-950 border-white/5 text-slate-400 hover:border-slate-800'
                    }`}
                  >
                    {TRANSLATIONS[lang].generalPublic}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSessionUserType('HEALTH_PROF')}
                    className={`py-2 px-3 border rounded-xl text-center text-xs font-bold transition-all ${
                      sessionUserType === 'HEALTH_PROF' 
                        ? 'bg-uz-navy border-uz-gold text-white' 
                        : 'bg-slate-950 border-white/5 text-slate-400 hover:border-slate-800'
                    }`}
                  >
                    {TRANSLATIONS[lang].healthProfessional}
                  </button>
                </div>
              </div>

              {sessionUserType === 'HEALTH_PROF' && (
                <div>
                  <label className="text-xs text-slate-400 block mb-1.5">{TRANSLATIONS[lang].professionLabel}</label>
                  <input
                    type="text"
                    required
                    value={sessionProfession}
                    onChange={(e) => setSessionProfession(e.target.value)}
                    placeholder="e.g. Registered Pharmacist, ER Doctor"
                    className="w-full bg-slate-950 border border-white/5 rounded-xl p-3 text-xs focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="text-xs text-slate-400 block mb-1.5">{TRANSLATIONS[lang].provinceLabel}</label>
                <select
                  value={sessionProvince}
                  onChange={(e) => {
                    const newProv = e.target.value;
                    setSessionProvince(newProv);
                    const districts = PROVINCE_DISTRICT_MAP[newProv] || [];
                    setSessionDistrict(districts[0] || '');
                  }}
                  className="w-full bg-slate-950 border border-white/5 text-slate-300 rounded-xl p-3 text-xs focus:outline-none focus:border-uz-gold/30"
                >
                  {Object.keys(PROVINCE_DISTRICT_MAP).map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1.5">District / Dunhu</label>
                <select
                  value={sessionDistrict}
                  onChange={(e) => setSessionDistrict(e.target.value)}
                  className="w-full bg-slate-950 border border-white/5 text-slate-300 rounded-xl p-3 text-xs focus:outline-none focus:border-uz-gold/30"
                >
                  {(PROVINCE_DISTRICT_MAP[sessionProvince] || []).map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1.5">Temporary Password</label>
                <input
                  type="password"
                  required
                  value={sessionPassword}
                  onChange={(e) => setSessionPassword(e.target.value)}
                  placeholder="e.g. userpass1"
                  className="w-full bg-slate-950 border border-white/5 rounded-xl p-3 text-xs focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isInitializingSession}
                className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 rounded-xl text-xs transition-colors flex justify-center items-center gap-1.5"
              >
                {isInitializingSession ? <Loader2 size={14} className="animate-spin" /> : <span>{TRANSLATIONS[lang].startBtn}</span>}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL: RESUME SESSION --- */}
      {showResumeModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-card max-w-md w-full p-8 rounded-3xl border border-white/10 space-y-6 relative">
            <button 
              onClick={() => setShowResumeModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              ✕
            </button>
            <div className="text-center">
              <h3 className="text-xl font-bold text-white">{TRANSLATIONS[lang].resumeSessionTitle}</h3>
              <p className="text-xs text-slate-400 mt-1">Provide your Session ID and password to reload history.</p>
            </div>

            <form onSubmit={handleResumeSession} className="space-y-4">
              <div>
                <label className="text-xs text-slate-400 block mb-1.5">{TRANSLATIONS[lang].sessionCodeLabel}</label>
                <input
                  type="text"
                  required
                  value={resumeSessionId}
                  onChange={(e) => setResumeSessionId(e.target.value)}
                  placeholder="e.g. 550e8400-e29b-41d4-a716-446655440000"
                  className="w-full bg-slate-950 border border-white/5 rounded-xl p-3 text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1.5">Session Password</label>
                <input
                  type="password"
                  required
                  value={resumePassword}
                  onChange={(e) => setResumePassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-950 border border-white/5 rounded-xl p-3 text-xs focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isInitializingSession}
                className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 rounded-xl text-xs transition-colors flex justify-center items-center gap-1.5"
              >
                {isInitializingSession ? <Loader2 size={14} className="animate-spin" /> : <span>{TRANSLATIONS[lang].resumeBtn}</span>}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL: ESCALATION DRAFT REASON --- */}
      {activeEscalateMsgId && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-card max-w-md w-full p-8 rounded-3xl border border-white/10 space-y-6 relative">
            <button 
              onClick={() => setActiveEscalateMsgId(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              ✕
            </button>
            <div className="text-center">
              <h3 className="text-xl font-bold text-white">Escalate Case to DATIS Pharmacists</h3>
              <p className="text-xs text-slate-400 mt-1">
                Provide clinical reason or context for this escalation request. Real-time logging will alert the duty officer.
              </p>
            </div>

            <form onSubmit={handleEscalate} className="space-y-4">
              <div>
                <label className="text-xs text-slate-400 block mb-1.5">Reason for Escalation</label>
                <textarea
                  required
                  value={escalationReason}
                  onChange={(e) => setEscalationReason(e.target.value)}
                  placeholder="Describe patient's severe symptoms or why automated AI support requires specialist review..."
                  className="w-full bg-slate-950 border border-white/5 rounded-xl p-3 text-xs focus:outline-none h-24 resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-amber-500 hover:bg-amber-600 text-uz-navy font-black py-3 rounded-xl text-xs uppercase tracking-wider transition-all hover:scale-[1.01] active:scale-95 duration-200 cursor-pointer shadow-md"
              >
                Trigger Incident Escalation
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- ESCALATION ALERT NOTIFICATION FLOATER --- */}
      {escalationNotification && (
        <div className="fixed bottom-6 right-6 bg-amber-500 text-uz-navy font-extrabold p-4 rounded-xl shadow-2xl border border-amber-400 z-50 animate-bounce text-xs max-w-sm">
          <div className="flex gap-2 items-center">
            <ShieldAlert size={18} />
            <span>{escalationNotification}</span>
          </div>
        </div>
      )}

      {/* --- MODAL: KB ENTRY FORM (CRUD) --- */}
      {isKbModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="glass-card max-w-2xl w-full p-8 rounded-3xl border border-white/10 space-y-6 relative my-8">
            <button 
              onClick={() => setIsKbModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              ✕
            </button>
            <div className="text-center">
              <h3 className="text-xl font-bold text-white">{kbForm.id ? 'Edit' : 'Create'} Toxicology Protocol</h3>
            </div>

            <form onSubmit={handleKbFormSubmit} className="space-y-4 text-xs">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-400 block mb-1">Substance Name *</label>
                  <input 
                    type="text" required
                    value={kbForm.name}
                    onChange={(e) => setKbForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full bg-slate-950 border border-white/5 rounded-lg p-2.5 text-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Aliases (JSON string array)</label>
                  <input 
                    type="text"
                    value={typeof kbForm.aliases === 'string' ? kbForm.aliases : JSON.stringify(kbForm.aliases)}
                    onChange={(e) => {
                      try {
                        setKbForm(prev => ({ ...prev, aliases: JSON.parse(e.target.value) }));
                      } catch (err) {
                        setKbForm(prev => ({ ...prev, aliases: e.target.value as any }));
                      }
                    }}
                    className="w-full bg-slate-950 border border-white/5 rounded-lg p-2.5 text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-400 block mb-1">Category *</label>
                  <select 
                    value={kbForm.category}
                    onChange={(e) => setKbForm(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full bg-slate-950 border border-white/5 rounded-lg p-2.5 text-slate-200 focus:outline-none"
                  >
                    <option value="DRUG">DRUG</option>
                    <option value="HOUSEHOLD">HOUSEHOLD</option>
                    <option value="PESTICIDE">PESTICIDE</option>
                    <option value="PLANT">PLANT</option>
                    <option value="ANIMAL">ANIMAL</option>
                    <option value="UNKNOWN">UNKNOWN</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Generic Antidote</label>
                  <input 
                    type="text"
                    value={kbForm.antidote}
                    onChange={(e) => setKbForm(prev => ({ ...prev, antidote: e.target.value }))}
                    className="w-full bg-slate-950 border border-white/5 rounded-lg p-2.5 text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Toxicity Profile *</label>
                <textarea 
                  required
                  value={kbForm.toxicityProfile}
                  onChange={(e) => setKbForm(prev => ({ ...prev, toxicityProfile: e.target.value }))}
                  className="w-full bg-slate-950 border border-white/5 rounded-lg p-2.5 text-slate-200 focus:outline-none h-16 resize-none"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Symptoms *</label>
                <textarea 
                  required
                  value={kbForm.symptoms}
                  onChange={(e) => setKbForm(prev => ({ ...prev, symptoms: e.target.value }))}
                  className="w-full bg-slate-950 border border-white/5 rounded-lg p-2.5 text-slate-200 focus:outline-none h-16 resize-none"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Management Protocol *</label>
                <textarea 
                  required
                  value={kbForm.management}
                  onChange={(e) => setKbForm(prev => ({ ...prev, management: e.target.value }))}
                  className="w-full bg-slate-950 border border-white/5 rounded-lg p-2.5 text-slate-200 focus:outline-none h-20 resize-none"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-400 block mb-1">DO NOT DO Warnings</label>
                  <input 
                    type="text"
                    value={kbForm.doNotDo}
                    onChange={(e) => setKbForm(prev => ({ ...prev, doNotDo: e.target.value }))}
                    className="w-full bg-slate-950 border border-white/5 rounded-lg p-2.5 text-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Local Antidote Availability</label>
                  <input 
                    type="text"
                    value={kbForm.localAvailability}
                    onChange={(e) => setKbForm(prev => ({ ...prev, localAvailability: e.target.value }))}
                    className="w-full bg-slate-950 border border-white/5 rounded-lg p-2.5 text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">References/Sources (JSON string array)</label>
                <input 
                  type="text"
                  value={typeof kbForm.sources === 'string' ? kbForm.sources : JSON.stringify(kbForm.sources)}
                  onChange={(e) => {
                    try {
                      setKbForm(prev => ({ ...prev, sources: JSON.parse(e.target.value) }));
                    } catch (err) {
                      setKbForm(prev => ({ ...prev, sources: e.target.value as any }));
                    }
                  }}
                  className="w-full bg-slate-950 border border-white/5 rounded-lg p-2.5 text-slate-200 focus:outline-none"
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-uz-navy hover:bg-uz-blue text-uz-gold border border-uz-gold/25 py-3 rounded-xl font-bold transition-colors"
              >
                Save Protocol Monograph
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL: MEDICINE FORM (CRUD) --- */}
      {isMedModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="glass-card max-w-2xl w-full p-8 rounded-3xl border border-white/10 space-y-6 relative my-8">
            <button 
              onClick={() => setIsMedModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              ✕
            </button>
            <div className="text-center">
              <h3 className="text-xl font-bold text-white">{medForm.id ? 'Edit' : 'Add'} Medicine Monograph</h3>
            </div>

            <form onSubmit={handleMedFormSubmit} className="space-y-4 text-xs">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-400 block mb-1">Generic Name *</label>
                  <input 
                    type="text" required
                    value={medForm.genericName}
                    onChange={(e) => setMedForm(prev => ({ ...prev, genericName: e.target.value }))}
                    className="w-full bg-slate-950 border border-white/5 rounded-lg p-2.5 text-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Brand Names (JSON array)</label>
                  <input 
                    type="text"
                    value={typeof medForm.brandNames === 'string' ? medForm.brandNames : JSON.stringify(medForm.brandNames)}
                    onChange={(e) => {
                      try {
                        setMedForm(prev => ({ ...prev, brandNames: JSON.parse(e.target.value) }));
                      } catch (err) {
                        setMedForm(prev => ({ ...prev, brandNames: e.target.value as any }));
                      }
                    }}
                    className="w-full bg-slate-950 border border-white/5 rounded-lg p-2.5 text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-slate-400 block mb-1">Drug Class *</label>
                  <input 
                    type="text" required
                    value={medForm.drugClass}
                    onChange={(e) => setMedForm(prev => ({ ...prev, drugClass: e.target.value }))}
                    className="w-full bg-slate-950 border border-white/5 rounded-lg p-2.5 text-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Pregnancy Risk Category *</label>
                  <select 
                    value={medForm.pregnancyCategory}
                    onChange={(e) => setMedForm(prev => ({ ...prev, pregnancyCategory: e.target.value }))}
                    className="w-full bg-slate-950 border border-white/5 rounded-lg p-2.5 text-slate-200 focus:outline-none"
                  >
                    <option value="A">A - Safe</option>
                    <option value="B">B - No evidence of risk</option>
                    <option value="C">C - Risk cannot be ruled out</option>
                    <option value="D">D - Positive evidence of risk</option>
                    <option value="X">X - Contraindicated</option>
                  </select>
                </div>
                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2 cursor-pointer font-bold">
                    <input 
                      type="checkbox"
                      checked={medForm.onEDLIZ}
                      onChange={(e) => setMedForm(prev => ({ ...prev, onEDLIZ: e.target.checked }))}
                      className="accent-uz-gold"
                    />
                    <span>Approved EDLIZ Item</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Indicated Uses *</label>
                <textarea 
                  required
                  value={medForm.uses}
                  onChange={(e) => setMedForm(prev => ({ ...prev, uses: e.target.value }))}
                  className="w-full bg-slate-950 border border-white/5 rounded-lg p-2.5 text-slate-200 focus:outline-none h-16 resize-none"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Serious Overdose Profile *</label>
                <textarea 
                  required
                  value={medForm.overdoseProfile}
                  onChange={(e) => setMedForm(prev => ({ ...prev, overdoseProfile: e.target.value }))}
                  className="w-full bg-slate-950 border border-white/5 rounded-lg p-2.5 text-slate-200 focus:outline-none h-16 resize-none"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-400 block mb-1">Specific Antidote</label>
                  <input 
                    type="text"
                    value={medForm.antidote}
                    onChange={(e) => setMedForm(prev => ({ ...prev, antidote: e.target.value }))}
                    className="w-full bg-slate-950 border border-white/5 rounded-lg p-2.5 text-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Contraindications</label>
                  <input 
                    type="text" required
                    value={medForm.contraindications}
                    onChange={(e) => setMedForm(prev => ({ ...prev, contraindications: e.target.value }))}
                    className="w-full bg-slate-950 border border-white/5 rounded-lg p-2.5 text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-400 block mb-1">Side Effects & Adverse Events</label>
                  <input 
                    type="text"
                    value={medForm.sideEffects}
                    onChange={(e) => setMedForm(prev => ({ ...prev, sideEffects: e.target.value }))}
                    className="w-full bg-slate-950 border border-white/5 rounded-lg p-2.5 text-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Drug Interactions</label>
                  <input 
                    type="text"
                    value={medForm.interactions}
                    onChange={(e) => setMedForm(prev => ({ ...prev, interactions: e.target.value }))}
                    className="w-full bg-slate-950 border border-white/5 rounded-lg p-2.5 text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">References/Sources (JSON string array)</label>
                <input 
                  type="text"
                  value={typeof medForm.sources === 'string' ? medForm.sources : JSON.stringify(medForm.sources)}
                  onChange={(e) => {
                    try {
                      setMedForm(prev => ({ ...prev, sources: JSON.parse(e.target.value) }));
                    } catch (err) {
                      setMedForm(prev => ({ ...prev, sources: e.target.value as any }));
                    }
                  }}
                  className="w-full bg-slate-950 border border-white/5 rounded-lg p-2.5 text-slate-200 focus:outline-none"
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-uz-navy hover:bg-uz-blue text-uz-gold border border-uz-gold/25 py-3 rounded-xl font-bold transition-colors"
              >
                Save Medicine Monograph
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Floating Green WhatsApp Button */}
      <a 
        href="https://wa.me/263787348881" 
        target="_blank" 
        rel="noopener noreferrer" 
        className="fixed bottom-6 right-6 z-50 bg-[#25d366] hover:bg-[#20ba5a] text-white p-3.5 rounded-full shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95 animate-wiggle-wa flex items-center justify-center border border-white/20 group"
        title="Chat on WhatsApp"
      >
        <MessageCircle size={24} className="fill-white text-[#25d366]" />
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 ease-out text-xs font-bold whitespace-nowrap pl-0 group-hover:pl-2">
          Chat on WhatsApp
        </span>
      </a>

        </div> {/* Close RIGHT MAIN PANEL */}
      </div> {/* Close Main Layout Container */}
    </div>
  );
}
