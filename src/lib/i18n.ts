import type { CollegeCategory, SupportedLanguage } from '../types/college';

export const OFFICIAL_LOGO_SRC = '/assets/aistudio/logo_4d03d1c6.jpeg';

export const SUGGESTED_QUESTIONS: Record<SupportedLanguage, string[]> = {
  en: [
    'What courses are available?',
    'How can I apply for admission?',
    'What is the fee structure?',
    'What departments are available?',
    'Does the college provide placement assistance?',
    'What facilities are available?',
    'Where is the college located?',
    'How can I contact the college?',
  ],
  te: [
    'కళాశాలలో ఏ కోర్సులు అందుబాటులో ఉన్నాయి?',
    'ప్రవేశానికి నేను ఎలా దరఖాస్తు చేయాలి?',
    'ఫీజు వివరాలు ఏమిటి?',
    'కళాశాలలో ఏ విభాగాలు ఉన్నాయి?',
    'కళాశాల ప్లేస్‌మెంట్ సహాయం అందిస్తుందా?',
    'కళాశాలలో ఎలాంటి సౌకర్యాలు ఉన్నాయి?',
    'కళాశాల ఎక్కడ ఉంది?',
    'కళాశాలను నేను ఎలా సంప్రదించగలను?',
  ],
};

export const CATEGORY_LABELS_TE: Record<CollegeCategory | 'All', string> = {
  All: 'అన్నీ',
  Overview: 'పరిచయం',
  Admissions: 'ప్రవేశాలు',
  Courses: 'కోర్సులు',
  Departments: 'విభాగాలు',
  Fees: 'ఫీజు వివరాలు',
  Faculty: 'అధ్యాపకులు',
  Placements: 'ప్లేస్‌మెంట్స్',
  Examinations: 'పరీక్షలు',
  Scholarships: 'స్కాలర్‌షిప్‌లు',
  Library: 'లైబ్రరీ',
  Laboratories: 'ప్రయోగశాలలు',
  Transportation: 'రవాణా',
  Hostel: 'హాస్టల్',
  Contact: 'సంప్రదించండి',
};

export const UI_COPY = {
  en: {
    brandShort: 'Ramachandra College',
    collegeFullName: 'Ramachandra College of Engineering',
    locationLine: 'Eluru, Andhra Pradesh · Autonomous · Affiliated to JNTUK',
    nav: {
      home: 'Home',
      chat: 'Chatbot',
      directory: 'Directory',
      faq: 'FAQ',
      admin: 'Admin',
      startChatting: 'Start Chatting',
    },
    hero: {
      heading: 'Welcome to Ramachandra College of Engineering',
      subtitle: 'Your Smart College Enquiry Assistant',
      intro:
        'Ask questions in English or Telugu about admissions, engineering and management courses, departments, placements, campus facilities, scholarships, and official contact details—answered using our structured college knowledge base.',
      primaryCta: 'Start Chatting',
      secondaryCta: 'Browse Information',
    },
    stats: [
      { value: '2008', label: 'Year Established' },
      { value: 'A+', label: 'NAAC Accredited Grade' },
      { value: '11', label: 'Academic Departments' },
      { value: 'NH-16', label: 'Vatluru Campus, Eluru' },
    ],
    infoSectionTitle: 'Essential College Information',
    infoSectionDesc:
      'Explore verified institutional details and guidance across every key student and parent enquiry area.',
    categoriesTitle: 'Popular Enquiry Categories',
    categoriesDesc:
      'Select any topic below to start an instant conversation with the enquiry assistant.',
    welcomeMessage:
      'Hello! I am the Ramachandra College of Engineering Enquiry Assistant. Ask me anything about admissions, courses, departments, placements, examinations, scholarships, library, laboratories, hostel, transportation, or contact information.\n\nNote: For official fees, annual placement statistics, and exact dates, I will always advise verifying with the college office.',
    chatPlaceholder: 'Ask a question about Ramachandra College of Engineering...',
    send: 'Send',
    clearChat: 'Clear Chat',
    suggestedHeading: 'Suggested Questions',
    typing: 'Preparing your response...',
    verifiedLabel: 'Verified Public Info',
    sampleLabel: 'Sample / Verify with Office',
    askAssistant: 'Ask Assistant',
    searchPlaceholder: 'Search college information...',
    faqSearchPlaceholder: 'Search frequently asked questions...',
  },
  te: {
    brandShort: 'రామచంద్ర కళాశాల',
    collegeFullName: 'రామచంద్ర కాలేజ్ ఆఫ్ ఇంజనీరింగ్',
    locationLine: 'ఏలూరు, ఆంధ్రప్రదేశ్ · స్వయం ప్రతిపత్తి (Autonomous) · JNTUK అనుబంధం',
    nav: {
      home: 'హోమ్',
      chat: 'చాట్‌బాట్',
      directory: 'సమాచారం',
      faq: 'ప్రశ్నలు',
      admin: 'అడ్మిన్',
      startChatting: 'చాట్ ప్రారంభించండి',
    },
    hero: {
      heading: 'Welcome to Ramachandra College of Engineering',
      subtitle: 'మీ స్మార్ట్ కళాశాల విచారణ సహాయకుడు',
      intro:
        'ప్రవేశాలు, కోర్సులు, విభాగాలు, ప్లేస్‌మెంట్స్, సౌకర్యాలు, స్కాలర్‌షిప్‌లు మరియు సంప్రదింపు వివరాల గురించి ఇంగ్లీష్ లేదా తెలుగులో అడగండి.',
      primaryCta: 'చాట్ ప్రారంభించండి',
      secondaryCta: 'సమాచారం చూడండి',
    },
    stats: [
      { value: '2008', label: 'స్థాపించిన సంవత్సరం' },
      { value: 'A+', label: 'NAAC గుర్తింపు గ్రేడ్' },
      { value: '11', label: 'విద్యా విభాగాలు' },
      { value: 'NH-16', label: 'వట్లూరు క్యాంపస్, ఏలూరు' },
    ],
    infoSectionTitle: 'ముఖ్యమైన కళాశాల సమాచారం',
    infoSectionDesc:
      'విద్యార్థులు మరియు తల్లిదండ్రుల కోసం ధృవీకరించబడిన కళాశాల వివరాలను ఇక్కడ పరిశీలించండి.',
    categoriesTitle: 'ప్రముఖ విచారణ విభాగాలు',
    categoriesDesc:
      'ఏదైనా అంశాన్ని ఎంచుకుని వెంటనే చాట్‌బాట్‌ను ప్రశ్న అడగండి.',
    welcomeMessage:
      'నమస్కారం! నేను రామచంద్ర కాలేజ్ ఆఫ్ ఇంజనీరింగ్ విచారణ సహాయకుడిని. ప్రవేశాలు, కోర్సులు, విభాగాలు, ప్లేస్‌మెంట్స్, పరీక్షలు, స్కాలర్‌షిప్‌లు, లైబ్రరీ, ల్యాబ్‌లు, హాస్టల్, రవాణా లేదా సంప్రదింపు వివరాల గురించి నన్ను అడగండి.\n\nగమనిక: అధికారిక ఫీజులు, ప్లేస్‌మెంట్ గణాంకాలు మరియు ఖచ్చితమైన తేదీల కోసం కళాశాల కార్యాలయంలో నిర్ధారించుకోమని నేను సూచిస్తాను.',
    chatPlaceholder: 'రామచంద్ర కాలేజ్ గురించి మీ ప్రశ్నను ఇక్కడ టైప్ చేయండి...',
    send: 'పంపండి',
    clearChat: 'చాట్ క్లియర్ చేయండి',
    suggestedHeading: 'సూచించిన ప్రశ్నలు',
    typing: 'సమాధానం సిద్ధమవుతోంది...',
    verifiedLabel: 'ధృవీకరించిన సమాచారం',
    sampleLabel: 'నమూనా / కార్యాలయంలో నిర్ధారించండి',
    askAssistant: 'సహాయకుడిని అడగండి',
    searchPlaceholder: 'కళాశాల సమాచారం శోధించండి...',
    faqSearchPlaceholder: 'తరచుగా అడిగే ప్రశ్నలు శోధించండి...',
  },
} as const;
