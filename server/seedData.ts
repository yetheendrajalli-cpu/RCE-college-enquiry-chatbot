import type { CollegeCategory, VerificationStatus } from '../src/types/college.ts';

export interface SeedInfoItem {
  category: CollegeCategory;
  title: string;
  titleTe: string;
  content: string;
  contentTe: string;
  verificationStatus: VerificationStatus;
  sourceNote: string;
}

export interface SeedFaqItem {
  category: CollegeCategory;
  question: string;
  questionTe: string;
  answer: string;
  answerTe: string;
  displayOrder: number;
}

export const SEED_COLLEGE_INFO: SeedInfoItem[] = [
  {
    category: 'Overview',
    title: 'About Ramachandra College of Engineering',
    titleTe: 'రామచంద్ర కాలేజ్ ఆఫ్ ఇంజనీరింగ్ పరిచయం',
    content:
      'Ramachandra College of Engineering (RCE), located in Eluru, Andhra Pradesh, was established in 2008. It is an Autonomous institution affiliated to Jawaharlal Nehru Technological University, Kakinada (JNTUK), approved by AICTE, New Delhi, and accredited by NAAC with an A+ grade and NBA for eligible programs. The college offers undergraduate and postgraduate programs across engineering and management.',
    contentTe:
      'రామచంద్ర కాలేజ్ ఆఫ్ ఇంజనీరింగ్ (RCE) ఆంధ్రప్రదేశ్‌లోని ఏలూరులో 2008లో స్థాపించబడింది. ఇది జవహర్‌లాల్ నెహ్రూ టెక్నలాజికల్ యూనివర్సిటీ కాకినాడ (JNTUK)కు అనుబంధంగా ఉన్న స్వయం ప్రతిపత్తి (Autonomous) సంస్థ. ఇది AICTE, న్యూఢిల్లీ ఆమోదం పొందింది మరియు NAAC A+ గ్రేడ్, అర్హత గల కోర్సులకు NBA గుర్తింపు కలిగి ఉంది.',
    verificationStatus: 'verified',
    sourceNote: 'Public institutional profile (rcee.ac.in)',
  },
  {
    category: 'Admissions',
    title: 'Admission Process & Entry Pathways',
    titleTe: 'ప్రవేశ విధానం మరియు అర్హతలు',
    content:
      'Admissions to B.Tech programs in Andhra Pradesh engineering colleges typically follow state counselling (AP EAPCET for Category-A convenor quota seats) and management/spot admission guidelines (Category-B) as regulated by APSCHE and the college administration. Lateral entry admissions for Diploma holders generally occur through AP ECET. PG admissions (M.Tech, MBA) generally consider AP PGECET / GATE and AP ICET respectively. Because annual schedules, intake seats, and eligibility circulars change each academic year, please verify current admission dates, required certificates, and seat availability directly with the RCE admissions office.',
    contentTe:
      'B.Tech ప్రవేశాలు సాధారణంగా రాష్ట్ర కౌన్సెలింగ్ (కేటగిరీ-A కన్వీనర్ కోటా సీట్లకు AP EAPCET) మరియు APSCHE నిబంధనల ప్రకారం మేనేజ్‌మెంట్/స్పాట్ ప్రవేశాల (కేటగిరీ-B) ద్వారా జరుగుతాయి. డిప్లొమా విద్యార్థుల లేటరల్ ఎంట్రీ ప్రవేశాలకు AP ECET, M.Tech కు AP PGECET / GATE, MBA కు AP ICET పరిగణించబడతాయి. వార్షిక షెడ్యూల్ మరియు సీట్ల వివరాలను దయచేసి కళాశాల ప్రవేశాల కార్యాలయంలో నిర్ధారించుకోండి.',
    verificationStatus: 'sample',
    sourceNote: 'General AP admission framework — confirm annual dates & cutoffs with RCE Admissions Office',
  },
  {
    category: 'Courses',
    title: 'Undergraduate & Postgraduate Programs',
    titleTe: 'అండర్‌గ్రాడ్యుయేట్ మరియు పోస్ట్‌గ్రాడ్యుయేట్ కోర్సులు',
    content:
      'Undergraduate (UG) programs publicly listed include Bachelor of Technology (B.Tech) across specializations such as Computer Science & Engineering (CSE), CSE (Artificial Intelligence & Machine Learning), Artificial Intelligence & Data Science (AI & DS), CSE (Internet of Things), CSE (Cyber Security), Electronics & Communication Engineering (ECE), Electrical & Electronics Engineering (EEE), Mechanical Engineering, and Civil Engineering, as well as BBA. Postgraduate (PG) offerings include M.Tech and MBA programs. Confirm current intake capacities and active specializations with the college office.',
    contentTe:
      'అండర్‌గ్రాడ్యుయేట్ (UG) కోర్సులలో B.Tech (CSE, AI & ML, AI & DS, IoT, సైబర్ సెక్యూరిటీ, ECE, EEE, మెకానికల్, సివిల్) మరియు BBA ఉన్నాయి. పోస్ట్‌గ్రాడ్యుయేట్ (PG) కోర్సులలో M.Tech మరియు MBA అందుబాటులో ఉన్నాయి. ప్రస్తుత సీట్ల సామర్థ్యం మరియు కోర్సు వివరాలను కళాశాల కార్యాలయంలో ధృవీకరించండి.',
    verificationStatus: 'verified',
    sourceNote: 'Public academic program listing (rcee.ac.in / official announcements)',
  },
  {
    category: 'Departments',
    title: 'Academic Departments at RCE',
    titleTe: 'కళాశాలలోని విభాగాలు (Departments)',
    content:
      'Ramachandra College of Engineering operates dedicated academic departments including: Computer Science and Engineering (CSE), CSE - AI & ML, Artificial Intelligence & Data Science (AI & DS), CSE - IoT, CSE - Cyber Security, Electronics and Communication Engineering (ECE), Electrical and Electronics Engineering (EEE), Mechanical Engineering, Civil Engineering, Freshman Engineering Department (FED), and Management Studies (MBA & BBA).',
    contentTe:
      'కళాశాలలోని ప్రధాన విభాగాలు: CSE, CSE - AI & ML, AI & DS, CSE - IoT, CSE - సైబర్ సెక్యూరిటీ, ECE, EEE, మెకానికల్ ఇంజనీరింగ్, సివిల్ ఇంజనీరింగ్, ఫ్రెష్‌మన్ ఇంజనీరింగ్ విభాగం (FED), మరియు మేనేజ్‌మెంట్ స్టడీస్ (MBA & BBA).',
    verificationStatus: 'verified',
    sourceNote: 'Public department listing (rcee.ac.in)',
  },
  {
    category: 'Fees',
    title: 'Fee Structure Overview (Verification Required)',
    titleTe: 'ఫీజు వివరాల అవలోకనం (ధృవీకరణ అవసరం)',
    content:
      'Sample / Placeholder Notice: Official tuition, laboratory, autonomous examination, hostel, and transport fees are NOT stored in this system to avoid publishing outdated or inaccurate amounts. Tuition fees for Category-A convenor seats are regulated by the Government of Andhra Pradesh / APSCHE fee fixation committee, while Category-B, hostel, and bus fees are set by the college management each academic year. Please contact the RCE accounts/admissions office at +91-9492935222 or +91-9492936222 (or email helpdesk@rcee.ac.in) for the official fee schedule.',
    contentTe:
      'నమూనా / గమనిక: తప్పు లేదా పాత సమాచారాన్ని నివారించడానికి అధికారిక ట్యూషన్, ల్యాబ్, పరీక్ష, హాస్టల్ మరియు బస్సు ఫీజు మొత్తాలను ఇక్కడ నమోదు చేయలేదు. కేటగిరీ-A ఫీజులను ఆంధ్రప్రదేశ్ ప్రభుత్వం / APSCHE నిర్ణయిస్తుంది. ఖచ్చితమైన అధికారిక ఫీజు వివరాల కోసం +91-9492935222 / +91-9492936222 నంబర్లలో లేదా helpdesk@rcee.ac.in ద్వారా కళాశాల కార్యాలయాన్ని సంప్రదించండి.',
    verificationStatus: 'sample',
    sourceNote: 'Placeholder guidance — no unverified rupee amounts listed; verify with Accounts Office',
  },
  {
    category: 'Faculty',
    title: 'Faculty Information',
    titleTe: 'అధ్యాపక బృందం సమాచారం',
    content:
      'Sample / Placeholder Notice: RCE academic departments are supported by professors, associate professors, assistant professors, and technical lab instructors across engineering, sciences, and management. Individual faculty rosters, qualifications, research publications, and head-of-department updates change periodically, so this chatbot does not list invented faculty names. Please visit the department pages on https://rcee.ac.in or contact the college office for current faculty details.',
    contentTe:
      'నమూనా / గమనిక: ఇంజనీరింగ్, సైన్స్ మరియు మేనేజ్‌మెంట్ విభాగాలలో ప్రొఫెసర్లు, అసోసియేట్ ప్రొఫెసర్లు, అసిస్టెంట్ ప్రొఫెసర్లు మరియు ల్యాబ్ సిబ్బంది సేవలందిస్తున్నారు. అధ్యాపకుల పేర్లు మరియు వివరాల కోసం దయచేసి https://rcee.ac.in వెబ్‌సైట్‌ను చూడండి లేదా కళాశాల కార్యాలయాన్ని సంప్రదించండి.',
    verificationStatus: 'sample',
    sourceNote: 'Placeholder — verify current faculty list on rcee.ac.in',
  },
  {
    category: 'Placements',
    title: 'Training & Placement Assistance',
    titleTe: 'శిక్షణ మరియు ప్లేస్‌మెంట్ సహాయం',
    content:
      'Sample / Placeholder Notice: Ramachandra College of Engineering maintains a Training & Placement Cell focused on employability readiness, aptitude practice, communication skills, technical interview preparation, and coordinating campus recruitment drives. Because placement statistics, salary packages, and visiting recruiter lists change every graduating batch, no specific figures are hardcoded here. Please verify the latest official placement reports directly with the RCE Training & Placement Cell or https://rcee.ac.in.',
    contentTe:
      'నమూనా / గమనిక: కళాశాలలో ట్రైనింగ్ & ప్లేస్‌మెంట్ సెల్ ఉంది. ఇది ఆప్టిట్యూడ్, కమ్యూనికేషన్ స్కిల్స్, టెక్నికల్ ఇంటర్వ్యూ శిక్షణ మరియు క్యాంపస్ ప్లేస్‌మెంట్ డ్రైవ్‌లను నిర్వహిస్తుంది. తాజా ప్లేస్‌మెంట్ గణాంకాలు మరియు కంపెనీ వివరాల కోసం దయచేసి ప్లేస్‌మెంట్ సెల్ లేదా https://rcee.ac.in ను సంప్రదించండి.',
    verificationStatus: 'sample',
    sourceNote: 'General description — no unverified packages/percentages claimed; check Placement Cell',
  },
  {
    category: 'Examinations',
    title: 'Autonomous Examination System',
    titleTe: 'స్వయం ప్రతిపత్తి (Autonomous) పరీక్షల విధానం',
    content:
      'Because RCE holds Autonomous status affiliated to JNTUK, continuous internal evaluations, semester-end examinations, academic calendars, results publishing, and revaluation schedules are managed through the college Controller of Examinations under university and AICTE regulations. Check official notice boards or https://rcee.ac.in for active exam timetables, hall tickets, and supplementary schedules.',
    contentTe:
      'RCE స్వయం ప్రతిపత్తి (Autonomous) సంస్థ కాబట్టి ఇంటర్నల్ పరీక్షలు, సెమిస్టర్ పరీక్షలు, అకడమిక్ క్యాలెండర్, ఫలితాలు మరియు రీవాల్యుయేషన్ ప్రక్రియలను కళాశాల కంట్రోలర్ ఆఫ్ ఎగ్జామినేషన్స్ నిర్వహిస్తారు. తాజా పరీక్షల తేదీలు మరియు నోటిఫికేషన్ల కోసం https://rcee.ac.in చూడండి.',
    verificationStatus: 'sample',
    sourceNote: 'General autonomous exam overview — verify current timetables with Exam Cell',
  },
  {
    category: 'Scholarships',
    title: 'Scholarships & Fee Reimbursement Guidance',
    titleTe: 'స్కాలర్‌షిప్‌లు మరియు ఫీజు రీయింబర్స్‌మెంట్',
    content:
      'Sample / Placeholder Notice: Eligible students admitted through state convenor quota may apply for Government of Andhra Pradesh scholarship / fee reimbursement schemes according to prevailing state eligibility norms, income criteria, and attendance requirements. Institute-level merit concessions, if offered in a given year, are announced solely by the college administration. Verify current scholarship eligibility, deadlines, and required documents with the RCE scholarship section.',
    contentTe:
      'నమూనా / గమనిక: కన్వీనర్ కోటాలో ప్రవేశం పొందిన అర్హులైన విద్యార్థులు ప్రభుత్వ నిబంధనల ప్రకారం ఆంధ్రప్రదేశ్ ప్రభుత్వ స్కాలర్‌షిప్ / ఫీజు రీయింబర్స్‌మెంట్ పథకాలకు దరఖాస్తు చేసుకోవచ్చు. ప్రస్తుత అర్హతలు, గడువు తేదీలు మరియు అవసరమైన పత్రాల కోసం కళాశాల స్కాలర్‌షిప్ విభాగాన్ని సంప్రదించండి.',
    verificationStatus: 'sample',
    sourceNote: 'General AP scheme guidance — verify active schemes with Scholarship Office',
  },
  {
    category: 'Library',
    title: 'Central Library & Digital Resources',
    titleTe: 'సెంట్రల్ లైబ్రరీ మరియు డిజిటల్ వనరులు',
    content:
      'Sample / Placeholder Notice: The college provides library services supporting B.Tech, M.Tech, MBA, and BBA students with textbooks, reference volumes, journals, periodicals, and reading room access. Specific book counts, working hours, digital library subscriptions (such as e-journals), and borrowing rules should be verified directly with the RCE Central Library desk.',
    contentTe:
      'నమూనా / గమనిక: B.Tech, M.Tech, MBA మరియు BBA విద్యార్థుల కోసం పాఠ్యపుస్తకాలు, రిఫరెన్స్ పుస్తకాలు, జర్నల్స్ మరియు రీడింగ్ రూమ్ సౌకర్యాలు ఉన్న లైబ్రరీ అందుబాటులో ఉంది. పుస్తకాల సంఖ్య, పని వేళలు మరియు డిజిటల్ వనరుల వివరాలను లైబ్రరీ విభాగంలో నిర్ధారించుకోండి.',
    verificationStatus: 'sample',
    sourceNote: 'Placeholder — confirm exact hours & holdings with Library Office',
  },
  {
    category: 'Laboratories',
    title: 'Department Laboratories & Computing Facilities',
    titleTe: 'విభాగాల ప్రయోగశాలలు మరియు కంప్యూటర్ ల్యాబ్‌లు',
    content:
      'Sample / Placeholder Notice: Each engineering department maintains curriculum-aligned laboratories for practical experiments, programming, electronics, power systems, mechanical workshops, and civil testing, alongside computer centers and internet connectivity for academic coursework and final-year projects. Exact equipment lists and lab schedules are managed by the respective departments.',
    contentTe:
      'నమూనా / గమనిక: ప్రతి ఇంజనీరింగ్ విభాగంలో ప్రోగ్రామింగ్, ఎలక్ట్రానిక్స్, పవర్ సిస్టమ్స్, మెకానికల్ వర్క్‌షాప్స్ మరియు సివిల్ టెస్టింగ్ కోసం సిలబస్ ఆధారిత ల్యాబ్‌లు ఉన్నాయి. ఖచ్చితమైన పరికరాల వివరాలు మరియు షెడ్యూల్ కోసం సంబంధిత విభాగాన్ని సంప్రదించండి.',
    verificationStatus: 'sample',
    sourceNote: 'Placeholder — confirm specific lab setups with respective departments',
  },
  {
    category: 'Transportation',
    title: 'Campus Bus & Transportation Facility',
    titleTe: 'కళాశాల బస్సు మరియు రవాణా సౌకర్యం',
    content:
      'Sample / Placeholder Notice: The campus is situated on the NH-16 Bypass Road at Vatluru, Eluru, making it accessible by road. Colleges in this region commonly operate student bus routes connecting nearby towns and city pickup points. Exact bus routes, timings, seat availability, and annual transport fees must be confirmed directly with the RCE transport office.',
    contentTe:
      'నమూనా / గమనిక: కళాశాల ఏలూరులోని వట్లూరు NH-16 బైపాస్ రోడ్డుపై ఉంది. ఖచ్చితమైన బస్సు మార్గాలు, సమయాలు, సీట్ల లభ్యత మరియు వార్షిక రవాణా ఫీజుల వివరాలను దయచేసి కళాశాల ట్రాన్స్‌పోర్ట్ కార్యాలయంలో ధృవీకరించండి.',
    verificationStatus: 'sample',
    sourceNote: 'Location verified; bus routes & transport fees require Transport Office verification',
  },
  {
    category: 'Hostel',
    title: 'Hostel & Student Accommodation',
    titleTe: 'హాస్టల్ మరియు వసతి సౌకర్యాలు',
    content:
      'Sample / Placeholder Notice: Hostel accommodation availability, room types (AC/non-AC or sharing), mess menu, rules, timings, and annual hostel fees are managed by the college administration. Because accommodation capacity and charges change every academic year, please confirm current hostel availability and fees directly with the college office.',
    contentTe:
      'నమూనా / గమనిక: హాస్టల్ వసతి లభ్యత, గదుల రకాలు, మెస్ సదుపాయాలు, నిబంధనలు మరియు వార్షిక హాస్టల్ ఫీజుల వివరాల కోసం దయచేసి కళాశాల కార్యాలయాన్ని సంప్రదించి నిర్ధారించుకోండి.',
    verificationStatus: 'sample',
    sourceNote: 'Placeholder — verify hostel capacity & charges with College Office',
  },
  {
    category: 'Contact',
    title: 'Official Campus Address & Contact Details',
    titleTe: 'అధికారిక చిరునామా మరియు సంప్రదింపు వివరాలు',
    content:
      'Address: Ramachandra College of Engineering (RCE), NH-16 Bypass Road, Vatluru (V), Eluru, Eluru District, Andhra Pradesh – 534007, India.\nPhone: +91-9492935222, +91-9492936222 (Office hours generally 9:00 AM – 5:00 PM).\nEmail: helpdesk@rcee.ac.in\nOfficial Website: https://rcee.ac.in',
    contentTe:
      'చిరునామా: రామచంద్ర కాలేజ్ ఆఫ్ ఇంజనీరింగ్ (RCE), NH-16 బైపాస్ రోడ్, వట్లూరు (V), ఏలూరు, ఏలూరు జిల్లా, ఆంధ్రప్రదేశ్ – 534007.\nఫోన్: +91-9492935222, +91-9492936222 (సాధారణ పని వేళలు: ఉదయం 9:00 – సాయంత్రం 5:00).\nఇమెయిల్: helpdesk@rcee.ac.in\nవెబ్‌సైట్: https://rcee.ac.in',
    verificationStatus: 'verified',
    sourceNote: 'Official contact page (rcee.ac.in)',
  },
];

export const SEED_FAQS: SeedFaqItem[] = [
  {
    category: 'Courses',
    question: 'What courses are available?',
    questionTe: 'కళాశాలలో ఏ కోర్సులు అందుబాటులో ఉన్నాయి?',
    answer:
      'RCE offers undergraduate programs including B.Tech (CSE, CSE - AI & ML, AI & DS, CSE - IoT, CSE - Cyber Security, ECE, EEE, Mechanical, and Civil) and BBA, along with postgraduate M.Tech and MBA programs. Please confirm current intake capacities with the admissions office.',
    answerTe:
      'RCE లో B.Tech (CSE, AI & ML, AI & DS, IoT, సైబర్ సెక్యూరిటీ, ECE, EEE, మెకానికల్, సివిల్) మరియు BBA అండర్‌గ్రాడ్యుయేట్ కోర్సులు, అలాగే M.Tech మరియు MBA పోస్ట్‌గ్రాడ్యుయేట్ కోర్సులు అందుబాటులో ఉన్నాయి.',
    displayOrder: 1,
  },
  {
    category: 'Admissions',
    question: 'How can I apply for admission?',
    questionTe: 'ప్రవేశానికి నేను ఎలా దరఖాస్తు చేయాలి?',
    answer:
      'B.Tech admissions generally occur through AP EAPCET state counselling (Category-A convenor quota) or Category-B management/spot guidelines. Diploma lateral entry typically uses AP ECET, while M.Tech and MBA use AP PGECET/GATE and AP ICET respectively. Contact the RCE admissions office for the latest schedule and required documents.',
    answerTe:
      'B.Tech ప్రవేశాలు సాధారణంగా AP EAPCET కౌన్సెలింగ్ (కేటగిరీ-A) లేదా మేనేజ్‌మెంట్/స్పాట్ (కేటగిరీ-B) విధానం ద్వారా జరుగుతాయి. లేటరల్ ఎంట్రీకి AP ECET, PG కోర్సులకు AP PGECET / AP ICET వర్తిస్తాయి. తాజా తేదీల కోసం ప్రవేశాల కార్యాలయాన్ని సంప్రదించండి.',
    displayOrder: 2,
  },
  {
    category: 'Fees',
    question: 'What is the fee structure?',
    questionTe: 'ఫీజు వివరాలు ఏమిటి?',
    answer:
      'Official tuition, hostel, exam, and bus fee amounts are not hardcoded in this assistant to avoid quoting outdated numbers. Category-A tuition follows Government of Andhra Pradesh / APSCHE guidelines. Please verify exact current fees with the college office at +91-9492935222, +91-9492936222, or helpdesk@rcee.ac.in.',
    answerTe:
      'పాత లేదా తప్పుడు మొత్తాలను నివారించడానికి అధికారిక ఫీజుల వివరాలు ఇక్కడ ఉంచబడలేదు. ఖచ్చితమైన ప్రస్తుత ఫీజుల కోసం +91-9492935222, +91-9492936222 లేదా helpdesk@rcee.ac.in ద్వారా కళాశాల కార్యాలయాన్ని సంప్రదించండి.',
    displayOrder: 3,
  },
  {
    category: 'Departments',
    question: 'What departments are available?',
    questionTe: 'కళాశాలలో ఏ విభాగాలు ఉన్నాయి?',
    answer:
      'Departments include CSE, CSE - AI & ML, AI & DS, CSE - IoT, CSE - Cyber Security, ECE, EEE, Mechanical Engineering, Civil Engineering, Freshman Engineering (FED), and Management Studies (MBA & BBA).',
    answerTe:
      'CSE, CSE - AI & ML, AI & DS, CSE - IoT, CSE - సైబర్ సెక్యూరిటీ, ECE, EEE, మెకానికల్, సివిల్, ఫ్రెష్‌మన్ ఇంజనీరింగ్ (FED), మరియు మేనేజ్‌మెంట్ స్టడీస్ (MBA & BBA) విభాగాలు ఉన్నాయి.',
    displayOrder: 4,
  },
  {
    category: 'Placements',
    question: 'Does the college provide placement assistance?',
    questionTe: 'కళాశాల ప్లేస్‌మెంట్ సహాయం అందిస్తుందా?',
    answer:
      'Yes, RCE supports students through a Training & Placement Cell that organizes skill training and campus recruitment activities. For verified annual placement records and visiting recruiters, please check directly with the Placement Cell or https://rcee.ac.in.',
    answerTe:
      'అవును, కళాశాలలోని ట్రైనింగ్ & ప్లేస్‌మెంట్ సెల్ నైపుణ్య శిక్షణ మరియు క్యాంపస్ నియామకాలకు సహాయం అందిస్తుంది. తాజా ప్లేస్‌మెంట్ వివరాల కోసం ప్లేస్‌మెంట్ సెల్ లేదా https://rcee.ac.in ను సంప్రదించండి.',
    displayOrder: 5,
  },
  {
    category: 'Overview',
    question: 'What facilities are available?',
    questionTe: 'కళాశాలలో ఎలాంటి సౌకర్యాలు ఉన్నాయి?',
    answer:
      'General campus facilities include departmental laboratories, computing resources, library services, training & placement support, and guidance regarding hostel and bus transportation. Please confirm specific facility schedules and availability directly with the college office.',
    answerTe:
      'విభాగాల ప్రయోగశాలలు, కంప్యూటర్ సెంటర్లు, లైబ్రరీ, ట్రైనింగ్ & ప్లేస్‌మెంట్ సేవలు మరియు హాస్టల్/బస్సు రవాణా సదుపాయాలు అందుబాటులో ఉంటాయి. పూర్తి వివరాల కోసం కళాశాల కార్యాలయాన్ని సంప్రదించండి.',
    displayOrder: 6,
  },
  {
    category: 'Contact',
    question: 'Where is the college located?',
    questionTe: 'కళాశాల ఎక్కడ ఉంది?',
    answer:
      'Ramachandra College of Engineering is located at NH-16 Bypass Road, Vatluru (V), Eluru, Eluru District, Andhra Pradesh – 534007, India.',
    answerTe:
      'రామచంద్ర కాలేజ్ ఆఫ్ ఇంజనీరింగ్ NH-16 బైపాస్ రోడ్, వట్లూరు (V), ఏలూరు, ఏలూరు జిల్లా, ఆంధ్రప్రదేశ్ – 534007 లో ఉంది.',
    displayOrder: 7,
  },
  {
    category: 'Contact',
    question: 'How can I contact the college?',
    questionTe: 'కళాశాలను నేను ఎలా సంప్రదించగలను?',
    answer:
      'You can reach RCE by phone at +91-9492935222 or +91-9492936222 (typically 9:00 AM – 5:00 PM), email at helpdesk@rcee.ac.in, or visit the official website at https://rcee.ac.in.',
    answerTe:
      'మీరు +91-9492935222 లేదా +91-9492936222 నంబర్లలో (సాధారణంగా ఉదయం 9:00 – సాయంత్రం 5:00), helpdesk@rcee.ac.in ఇమెయిల్ ద్వారా లేదా https://rcee.ac.in వెబ్‌సైట్ ద్వారా సంప్రదించవచ్చు.',
    displayOrder: 8,
  },
];
