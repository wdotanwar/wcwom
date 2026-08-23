import {
  AssessmentData,
  Pathway,
  PathwayScore,
  Employer,
  CVTip,
  ActionPlanStep,
  EducationLevel,
  HoursAvailable,
  MaxTravelDistance,
} from './types';

// ==========================================
// 1. SKILL & DEMOGRAPHIC OPTIONS
// ==========================================
export const SKILL_OPTIONS = [
  { id: 'admin', label: 'Office & Admin Support' },
  { id: 'customer_service', label: 'Customer Service & Reception' },
  { id: 'childcare', label: 'Childcare & Early Years' },
  { id: 'care_support', label: 'Elderly & Adult Care Support' },
  { id: 'cleaning', label: 'Housekeeping & Domestic Care' },
  { id: 'retail', label: 'Retail & Store Assistant' },
  { id: 'catering', label: 'Kitchen & Catering Support' },
  { id: 'teaching_assistant', label: 'School & Classroom Support' },
  { id: 'other', label: 'Other Practical Skills' },
];

export const EDUCATION_OPTIONS: { id: EducationLevel; label: string }[] = [
  { id: 'school', label: 'Secondary School / O-Levels / GCSE' },
  { id: 'college', label: 'College Diploma / A-Levels / Vocational' },
  { id: 'overseas_degree', label: 'Overseas Bachelor Degree (Non-UK)' },
  { id: 'uk_degree', label: 'UK University Bachelor Degree' },
  { id: 'postgraduate', label: 'Postgraduate / Master Degree (UK or Overseas)' },
];

export const ENGLISH_OPTIONS = [
  { id: 'comfortable', label: 'Confident (Fluent in spoken & written UK English)' },
  { id: 'okay', label: 'Conversational (Good basic spoken English, working on written)' },
  { id: 'prefer_own_language', label: 'Basic / Learning UK English' },
];

export const HOURS_OPTIONS: { id: HoursAvailable; label: string }[] = [
  { id: 'school_hours', label: 'School Hours Only (9:30 AM – 2:30 PM)' },
  { id: 'part_time', label: 'Flexible Part-Time (15 – 25 hrs/week)' },
  { id: 'full_time', label: 'Full-Time (35 – 40 hrs/week)' },
  { id: 'weekends_only', label: 'Weekends & Evenings Only' },
];

export const TRAVEL_OPTIONS: { id: MaxTravelDistance; label: string }[] = [
  { id: 'walking', label: 'Walking Distance Only (Within 1 mile)' },
  { id: '3_miles', label: 'Short Bus Commute (Up to 3 miles)' },
  { id: '5_miles', label: 'Moderate Commute (Up to 5 miles / Croydon region)' },
  { id: 'anywhere', label: 'Flexible / Anywhere in South London' },
];

// ==========================================
// 2. WORK PATHWAYS DATA (6 CORE PATHWAYS)
// ==========================================
export const WORK_PATHWAYS: Pathway[] = [
  {
    id: 'school_support',
    title: 'School & Nursery Support Assistant',
    category: 'Education & Early Years',
    description: 'Supporting primary school pupils or nursery children with learning activities, meal times, and classroom setup. High demand during term time with predictable school hours.',
    typicalRoles: ['Teaching Assistant (Level 1/2)', 'Nursery Practitioner', 'Lunchtime Supervisor', 'After-School Club Assistant'],
    salaryRange: '£12.20 – £14.80 / hr (£17,500 – £21,000 pro-rata)',
    employerCount: 14,
    iconName: 'GraduationCap',
  },
  {
    id: 'clinic_admin',
    title: 'Medical Clinic & Reception Admin',
    category: 'Healthcare & Local Services',
    description: 'Greeting patients at GP surgeries or private health centres, managing appointments, answering phone queries, and maintaining patient records.',
    typicalRoles: ['GP Surgery Receptionist', 'NHS Clinic Admin Assistant', 'Dental Practice Receptionist', 'Health Centre Co-ordinator'],
    salaryRange: '£12.50 – £15.20 / hr (£21,500 – £25,000 / yr)',
    employerCount: 11,
    iconName: 'Stethoscope',
  },
  {
    id: 'care_support',
    title: 'Community & Home Care Assistant',
    category: 'Social Care & Support',
    description: 'Providing compassionate companionship, daily meal support, and personal care to elderly or vulnerable adults in local South London homes or day centres.',
    typicalRoles: ['Domiciliary Care Worker', 'Elderly Support Companion', 'Day Care Centre Assistant', 'Reablement Care Worker'],
    salaryRange: '£13.00 – £16.00 / hr (+ Mileage/Travel allowance)',
    employerCount: 18,
    iconName: 'HeartHandshake',
  },
  {
    id: 'local_admin',
    title: 'Local Business & Charity Admin',
    category: 'Office & Business Operations',
    description: 'Filing documents, entering data into spreadsheets, booking rooms, managing emails, and supporting local office managers in charities or small firms.',
    typicalRoles: ['Office Administrator', 'Data Entry Clerk', 'Charity Programme Assistant', 'Finance & Office Co-ordinator'],
    salaryRange: '£12.80 – £15.50 / hr (£22,000 – £26,000 / yr)',
    employerCount: 9,
    iconName: 'Building2',
  },
  {
    id: 'retail_customer',
    title: 'Retail & Supermarket Customer Assistant',
    category: 'Retail & Hospitality',
    description: 'Assisting shoppers, operating cash checkouts, restocking shelves, and keeping store displays tidy in local high street shops and supermarkets.',
    typicalRoles: ['Customer Assistant', 'Checkout Operator', 'Store Stock Allocator', 'High Street Bakery Assistant'],
    salaryRange: '£12.00 – £13.80 / hr (£19,000 – £22,500 / yr)',
    employerCount: 15,
    iconName: 'ShoppingBag',
  },
  {
    id: 'community_roles',
    title: 'Community Centre & Cultural Outreach',
    category: 'Community & Non-Profit',
    description: 'Organising community events, welcoming visitors in local language groups, helping with food banks, and managing community hub activities.',
    typicalRoles: ['Community Hub Facilitator', 'Bilingual Family Support Worker', 'Foodbank Co-ordinator', 'Youth & Family Project Assistant'],
    salaryRange: '£12.50 – £15.00 / hr (£20,000 – £24,000 / yr)',
    employerCount: 8,
    iconName: 'Users',
  },
];

// ==========================================
// 3. SAMPLE LOCAL EMPLOYERS (CROYDON & SOUTH LONDON)
// ==========================================
export const SAMPLE_EMPLOYERS: Employer[] = [
  // --- School & Nursery Support Employers ---
  {
    id: 'emp_1',
    pathwayId: 'school_support',
    name: 'Thornton Heath Primary Learning Federation',
    area: 'Thornton Heath, Croydon',
    distanceMiles: 1.2,
    roleType: 'Classroom & Lunchtime Support Worker',
    hours: 'School Hours (9:15 AM – 2:30 PM, Mon–Fri)',
    indicativePay: '£13.20 / hr (Term-Time Paid)',
    trustScore: 94,
    trustBand: 'green',
    verifiedDate: 'Verified July 2026',
    address: 'High Street, Thornton Heath, CR7 8RY',
    about: 'A vibrant community primary school with 450+ pupils and a strong culture of supporting women returning to work.',
    signals: [
      { id: 's1', name: 'Registered UK Organisation', status: 'tick', description: 'DfE Registered Academy Trust (#102934)', notes: 'Public school registry verified' },
      { id: 's2', name: 'Public Reputation & Ofsted', status: 'tick', description: 'Good Ofsted rating with safe recruitment praise', notes: '4.8 stars in local staff feedback' },
      { id: 's3', name: 'Clear Written Role Spec', status: 'tick', description: 'Exact duties listed: supervising play, reading support', notes: 'No unexpected extra hours' },
      { id: 's4', name: 'Realistic Commute Route', status: 'tick', description: '5 min walk from Thornton Heath bus garage', notes: 'Direct buses 198, 250, 450' },
      { id: 's5', name: 'Welcoming & Inclusive Workplace', status: 'tick', description: 'Dedicated quiet room & prayer space, multi-ethnic staff', notes: 'Flexible shift swaps for religious holidays' },
      { id: 's6', name: 'Transparent Interview Process', status: 'tick', description: '1-stage informal chat & school tour, no unpaid trials', notes: 'Questions provided 15 mins in advance' },
      { id: 's7', name: 'Disclosed Living Wage', status: 'tick', description: '£13.20/hr above London Living Wage baseline', notes: 'Monthly payroll with full payslips' },
      { id: 's8', name: 'Zero Safety Red Flags', status: 'tick', description: 'Enhanced DBS check fee fully paid by employer', notes: 'Confirmed zero employment tribunal complaints' },
    ],
  },
  {
    id: 'emp_2',
    pathwayId: 'school_support',
    name: 'Little Stars Early Years Nursery Hub',
    area: 'West Croydon',
    distanceMiles: 1.8,
    roleType: 'Early Years Assistant',
    hours: 'Part-Time (Morning Shift 8:30 AM – 1:00 PM)',
    indicativePay: '£12.80 / hr',
    trustScore: 88,
    trustBand: 'green',
    verifiedDate: 'Verified June 2026',
    address: 'London Road, West Croydon, CR0 2RF',
    about: 'Friendly neighbourhood day nursery specializing in bilingual child development and nurturing early play.',
    signals: [
      { id: 's1', name: 'Registered UK Organisation', status: 'tick', description: 'Ofsted Registered Nursery (#EY48201)', notes: 'Companies House #08924102' },
      { id: 's2', name: 'Public Reputation & Ofsted', status: 'tick', description: 'Rated Outstanding for child welfare', notes: 'Parent & staff council active' },
      { id: 's3', name: 'Clear Written Role Spec', status: 'tick', description: 'Early play setup, snack time support, reading stories', notes: 'Job description printed in plain English' },
      { id: 's4', name: 'Realistic Commute Route', status: 'tick', description: '2 mins walk from West Croydon Station', notes: 'Train, Overground & Tramlink options' },
      { id: 's5', name: 'Welcoming & Inclusive Workplace', status: 'tick', description: 'Women-led team with multilingual staff (Urdu/Bengali/English)', notes: 'Modest uniform options available' },
      { id: 's6', name: 'Transparent Interview Process', status: 'tick', description: '30 min structured interview with lead practitioner', notes: 'Option to bring notes to interview' },
      { id: 's7', name: 'Disclosed Living Wage', status: 'tick', description: '£12.80/hr with statutory paid holiday allowance', notes: 'PAYE compliant taxation' },
      { id: 's8', name: 'Zero Safety Red Flags', status: 'tick', description: 'Full safeguard policies and free First Aid training provided', notes: 'Clean safety audit 2026' },
    ],
  },
  {
    id: 'emp_3',
    pathwayId: 'school_support',
    name: 'Selhurst Community Primary & Preschool',
    area: 'Selhurst, Croydon',
    distanceMiles: 2.4,
    roleType: 'Special Needs (SEN) Classroom Support',
    hours: 'Part-Time (9:00 AM – 3:00 PM, 3 days/week)',
    indicativePay: '£13.50 / hr',
    trustScore: 72,
    trustBand: 'amber',
    verifiedDate: 'Verified May 2026',
    address: 'Dagnall Park, Selhurst, CR2 6TH',
    about: 'Community school serving Selhurst and South Norwood with dedicated learning support hubs.',
    signals: [
      { id: 's1', name: 'Registered UK Organisation', status: 'tick', description: 'Local Authority Maintained School', notes: 'Fully accredited school ID' },
      { id: 's2', name: 'Public Reputation & Ofsted', status: 'tick', description: 'Requires Improvement (2025) but new leadership praised', notes: 'Staff feedback improving' },
      { id: 's3', name: 'Clear Written Role Spec', status: 'tick', description: '1-to-1 pupil support during maths and reading', notes: 'Task guidelines clear' },
      { id: 's4', name: 'Realistic Commute Route', status: 'tick', description: 'Selhurst Station 8 min walk', notes: 'Bus 75 / 157 nearby' },
      { id: 's5', name: 'Welcoming & Inclusive Workplace', status: 'partial', description: 'Staff room small; no formal prayer room on site currently', notes: 'Can use quiet library space during breaks' },
      { id: 's6', name: 'Transparent Interview Process', status: 'tick', description: 'Standard UK school panel chat with head teacher', notes: 'Feedback offered post-interview' },
      { id: 's7', name: 'Disclosed Living Wage', status: 'tick', description: '£13.50/hr pay scale Grade 3', notes: 'Transparent salary breakdown' },
      { id: 's8', name: 'Zero Safety Red Flags', status: 'partial', description: 'DBS check cost (£44) reimbursed after 3 months service', notes: 'Partial reimbursement policy' },
    ],
  },

  // --- Medical Clinic & Reception Admin Employers ---
  {
    id: 'emp_4',
    pathwayId: 'clinic_admin',
    name: 'Croydon Health Services NHS Trust (East Health Hub)',
    area: 'East Croydon',
    distanceMiles: 2.1,
    roleType: 'Outpatient Clinic Receptionist',
    hours: 'Full-Time / Shift options (8:00 AM – 4:00 PM)',
    indicativePay: '£13.80 / hr (£24,200 Band 3 NHS)',
    trustScore: 96,
    trustBand: 'green',
    verifiedDate: 'Verified July 2026',
    address: 'Sydenham Road, East Croydon, CR0 2EU',
    about: 'Major NHS Outpatient Care Centre providing accessible healthcare services with generous public sector benefits.',
    signals: [
      { id: 's1', name: 'Registered UK Organisation', status: 'tick', description: 'NHS Foundation Trust', notes: 'UK Public Health Service' },
      { id: 's2', name: 'Public Reputation & CQC', status: 'tick', description: 'CQC Good Rating with High Staff Satisfaction', notes: 'NHS Pension included' },
      { id: 's3', name: 'Clear Written Role Spec', status: 'tick', description: 'Patient check-in, EMIS system updates, phone reception', notes: 'Full software training paid' },
      { id: 's4', name: 'Realistic Commute Route', status: 'tick', description: '3 mins walk from East Croydon Rail Station', notes: 'Hub for all Croydon bus routes' },
      { id: 's5', name: 'Welcoming & Inclusive Workplace', status: 'tick', description: 'NHS Multi-faith Quiet Room & Staff Wellbeing Network', notes: 'BAME & Muslim Women staff network active' },
      { id: 's6', name: 'Transparent Interview Process', status: 'tick', description: 'Standard NHS Value-Based Interview with written scenario', notes: 'Practice scenario sheet sent before' },
      { id: 's7', name: 'Disclosed Living Wage', status: 'tick', description: 'NHS AfC Band 3 salary scale (£13.80/hr entry)', notes: 'Paid annual leave & sick pay' },
      { id: 's8', name: 'Zero Safety Red Flags', status: 'tick', description: 'Comprehensive NHS Occupational Health & safety screening', notes: 'Free DBS & health check' },
    ],
  },
  {
    id: 'emp_5',
    pathwayId: 'clinic_admin',
    name: 'Edridge Medical Practice & Family Clinic',
    area: 'Central Croydon',
    distanceMiles: 1.5,
    roleType: 'GP Surgery Admin Assistant',
    hours: 'Part-Time School Hours (9:00 AM – 2:30 PM)',
    indicativePay: '£13.00 / hr',
    trustScore: 91,
    trustBand: 'green',
    verifiedDate: 'Verified June 2026',
    address: 'Edridge Road, Croydon, CR0 1FE',
    about: 'Long-standing NHS GP Practice serving 12,000 local patients with a friendly admin team.',
    signals: [
      { id: 's1', name: 'Registered UK Organisation', status: 'tick', description: 'NHS General Practice Contract Holder', notes: 'CQC Registered Provider' },
      { id: 's2', name: 'Public Reputation & CQC', status: 'tick', description: 'CQC Good across all care metrics', notes: 'Local community trust' },
      { id: 's3', name: 'Clear Written Role Spec', status: 'tick', description: 'Answering prescription queries and booking appointments', notes: 'No lone working required' },
      { id: 's4', name: 'Realistic Commute Route', status: 'tick', description: 'Direct bus 468, 119 stop outside surgery', notes: 'Easy walk from Croydon clocktower' },
      { id: 's5', name: 'Welcoming & Inclusive Workplace', status: 'tick', description: 'Staff room prayer corner & hijab-friendly uniform policy', notes: 'Team includes South Asian female doctors' },
      { id: 's6', name: 'Transparent Interview Process', status: 'tick', description: 'Short 20-min chat with Practice Manager', notes: 'Friendly and supportive' },
      { id: 's7', name: 'Disclosed Living Wage', status: 'tick', description: '£13.00/hr + annual pay review', notes: 'Monthly bank transfers' },
      { id: 's8', name: 'Zero Safety Red Flags', status: 'tick', description: 'Fully secure clinic building with CCTV and receptionist screen', notes: 'Safe working environment' },
    ],
  },

  // --- Care Support Employers ---
  {
    id: 'emp_6',
    pathwayId: 'care_support',
    name: 'South London Homecare Alliance',
    area: 'South Norwood & Croydon',
    distanceMiles: 2.8,
    roleType: 'Domiciliary Care Companion',
    hours: 'Flexible Morning / Afternoon Blocks (Flexible)',
    indicativePay: '£13.80 / hr (+ £0.45/mile travel pay)',
    trustScore: 90,
    trustBand: 'green',
    verifiedDate: 'Verified July 2026',
    address: 'Portland Road, South Norwood, SE25 4PT',
    about: 'Ethical local care provider focused on providing consistent home care with guaranteed travel pay.',
    signals: [
      { id: 's1', name: 'Registered UK Organisation', status: 'tick', description: 'CQC Registered Care Agency (#1-94827)', notes: 'Companies House active' },
      { id: 's2', name: 'Public Reputation & CQC', status: 'tick', description: 'Good rating from Care Quality Commission', notes: '9.4 rating on homecare.co.uk' },
      { id: 's3', name: 'Clear Written Role Spec', status: 'tick', description: 'Assisting elderly clients in their homes with meals & meds', notes: 'Care plan detailed in app' },
      { id: 's4', name: 'Realistic Commute Route', status: 'tick', description: 'Local client visits clustered within 2 mile radius', notes: 'Bus pass travel allowance reimbursed' },
      { id: 's5', name: 'Welcoming & Inclusive Workplace', status: 'tick', description: 'Female care matches for female clients preferred', notes: 'Culturally matched placements' },
      { id: 's6', name: 'Transparent Interview Process', status: 'tick', description: 'Interview at office followed by paid shadow shifts', notes: 'Free Care Certificate training' },
      { id: 's7', name: 'Disclosed Living Wage', status: 'tick', description: '£13.80/hr contact time + travel time paid', notes: 'Weekly or monthly pay choice' },
      { id: 's8', name: 'Zero Safety Red Flags', status: 'tick', description: '24/7 supervisor phone line and panic alert app', notes: 'DBS upfront cost paid by firm' },
    ],
  },
  {
    id: 'emp_7',
    pathwayId: 'care_support',
    name: 'Addiscombe Day Care & Wellbeing Centre',
    area: 'Addiscombe, Croydon',
    distanceMiles: 1.9,
    roleType: 'Day Hub Care & Activity Worker',
    hours: 'Part-Time (10:00 AM – 3:00 PM, Mon-Thu)',
    indicativePay: '£13.00 / hr',
    trustScore: 89,
    trustBand: 'green',
    verifiedDate: 'Verified May 2026',
    address: 'Lower Addiscombe Road, CR0 6RE',
    about: 'Community day facility supporting older adults with arts, tea sessions, and gentle exercise.',
    signals: [
      { id: 's1', name: 'Registered UK Organisation', status: 'tick', description: 'Registered Charity #1048291', notes: 'Charity Commission verified' },
      { id: 's2', name: 'Public Reputation', status: 'tick', description: 'Loved by Croydon families for 15+ years', notes: 'Community supported' },
      { id: 's3', name: 'Clear Written Role Spec', status: 'tick', description: 'Serving tea, facilitating craft activities, walking support', notes: 'Static center — no home travel required' },
      { id: 's4', name: 'Realistic Commute Route', status: 'tick', description: 'Addiscombe Tramstop 3 mins away', notes: 'Direct tram link from East Croydon' },
      { id: 's5', name: 'Welcoming & Inclusive Workplace', status: 'tick', description: 'Warm family atmosphere with Asian lunch clubs on Tuesdays', notes: 'Halal lunch options available' },
      { id: 's6', name: 'Transparent Interview Process', status: 'tick', description: 'Informal visit and 15 minute conversation with hub manager', notes: 'No difficult tests' },
      { id: 's7', name: 'Disclosed Living Wage', status: 'tick', description: '£13.00/hr pay guaranteed', notes: 'Bank transfer payslip' },
      { id: 's8', name: 'Zero Safety Red Flags', status: 'tick', description: 'Static hub with 4+ team members on duty at all times', notes: 'Zero lone working' },
    ],
  },

  // --- Local Business & Charity Admin Employers ---
  {
    id: 'emp_8',
    pathwayId: 'local_admin',
    name: 'Croydon Asian Women’s Resource Centre (CAWRC)',
    area: 'West Croydon',
    distanceMiles: 1.1,
    roleType: 'Project & Office Administrator',
    hours: 'Part-Time / School Hours (16 - 22 hrs/week)',
    indicativePay: '£14.20 / hr',
    trustScore: 97,
    trustBand: 'green',
    verifiedDate: 'Verified July 2026',
    address: 'Wellesley Road, Croydon, CR0 2AG',
    about: 'Dedicated specialist charity empowering South Asian and migrant women across Croydon through advice and skills.',
    signals: [
      { id: 's1', name: 'Registered UK Organisation', status: 'tick', description: 'Registered Charity #1084291 & Co Ltd', notes: 'Charity Commission verified' },
      { id: 's2', name: 'Public Reputation', status: 'tick', description: 'Award-winning local charity working since 1999', notes: 'Highly trusted by local councils' },
      { id: 's3', name: 'Clear Written Role Spec', status: 'tick', description: 'Managing visitor appointments, answering emails, event booking', notes: 'Clear job description' },
      { id: 's4', name: 'Realistic Commute Route', status: 'tick', description: 'Central West Croydon location near bus station', notes: '5 min walk from station' },
      { id: 's5', name: 'Welcoming & Inclusive Workplace', status: 'tick', description: '100% women-led environment with multi-language staff (Urdu/Punjabi/Gujarati)', notes: 'Prayer facilities on site' },
      { id: 's6', name: 'Transparent Interview Process', status: 'tick', description: 'Supportive interview with project leader', notes: 'Questions sent 2 days ahead' },
      { id: 's7', name: 'Disclosed Living Wage', status: 'tick', description: '£14.20/hr London Living Wage employer', notes: 'Pension and paid holidays' },
      { id: 's8', name: 'Zero Safety Red Flags', status: 'tick', description: 'Secure women-only office building', notes: 'Safeguarded facility' },
    ],
  },
  {
    id: 'emp_9',
    pathwayId: 'local_admin',
    name: 'South London Accountancy & Tax Services',
    area: 'South Croydon',
    distanceMiles: 2.3,
    roleType: 'Junior Admin & Data Entry Assistant',
    hours: 'Part-Time (3 days a week, 9:30 AM – 3:00 PM)',
    indicativePay: '£13.00 / hr',
    trustScore: 85,
    trustBand: 'green',
    verifiedDate: 'Verified June 2026',
    address: 'Brighton Road, South Croydon, CR2 6EA',
    about: 'Established professional accountancy practice assisting local small businesses and sole traders.',
    signals: [
      { id: 's1', name: 'Registered UK Organisation', status: 'tick', description: 'Companies House #07491029', notes: 'ACCA Certified practice' },
      { id: 's2', name: 'Public Reputation', status: 'tick', description: '4.7 Google Rating from local client accounts', notes: 'Professional reputation' },
      { id: 's3', name: 'Clear Written Role Spec', status: 'tick', description: 'Scanning invoices, filing tax documents, phone reception', notes: 'Standard office routines' },
      { id: 's4', name: 'Realistic Commute Route', status: 'tick', description: 'South Croydon Rail Station 4 mins walk', notes: 'Bus 60, 166, 407 stop outside' },
      { id: 's5', name: 'Welcoming & Inclusive Workplace', status: 'tick', description: 'Small respectful office team with quiet atmosphere', notes: 'Flexible break arrangements' },
      { id: 's6', name: 'Transparent Interview Process', status: 'tick', description: '15-min interview + basic typing/Excel check', notes: 'Practical simple test' },
      { id: 's7', name: 'Disclosed Living Wage', status: 'tick', description: '£13.00/hr starting rate', notes: 'Weekly bank payment' },
      { id: 's8', name: 'Zero Safety Red Flags', status: 'tick', description: 'Commercial office building with reception gate access', notes: 'No red flags recorded' },
    ],
  },

  // --- Retail & Customer Service Employers ---
  {
    id: 'emp_10',
    pathwayId: 'retail_customer',
    name: 'Whitgift Centre Customer Services & Retail Hub',
    area: 'Central Croydon',
    distanceMiles: 1.0,
    roleType: 'Information Desk & Mall Assistant',
    hours: 'Flexible Shift (15 - 30 hrs/week)',
    indicativePay: '£12.80 / hr',
    trustScore: 92,
    trustBand: 'green',
    verifiedDate: 'Verified July 2026',
    address: 'North End, Croydon, CR9 1AT',
    about: 'Central shopping destination in Croydon managing shopper assistance, lost property, and store guidance.',
    signals: [
      { id: 's1', name: 'Registered UK Organisation', status: 'tick', description: 'Croydon Town Centre BID & Property Trust', notes: 'Official commercial entity' },
      { id: 's2', name: 'Public Reputation', status: 'tick', description: 'High street landmark with public security infrastructure', notes: 'Safe public space' },
      { id: 's3', name: 'Clear Written Role Spec', status: 'tick', description: 'Greeting shoppers, answering directions, gift card sales', notes: 'Desk based role' },
      { id: 's4', name: 'Realistic Commute Route', status: 'tick', description: 'Directly in Croydon town center, East/West station access', notes: 'All bus routes stop outside' },
      { id: 's5', name: 'Welcoming & Inclusive Workplace', status: 'tick', description: 'Staff room with microwave, hot drinks, quiet rest break area', notes: 'Diverse retail team' },
      { id: 's6', name: 'Transparent Interview Process', status: 'tick', description: 'Friendly conversation with Customer Experience lead', notes: 'No surprise role-play test' },
      { id: 's7', name: 'Disclosed Living Wage', status: 'tick', description: '£12.80/hr baseline plus staff retail discounts', notes: 'Standard contract' },
      { id: 's8', name: 'Zero Safety Red Flags', status: 'tick', description: '24/7 Mall Security team on site at all times', notes: 'Fully secure mall environment' },
    ],
  },

  // --- Community Roles Employers ---
  {
    id: 'emp_11',
    pathwayId: 'community_roles',
    name: 'Croydon Voluntary Action (CVA Resource Centre)',
    area: 'West Croydon',
    distanceMiles: 1.3,
    roleType: 'Community Hub & Volunteer Facilitator',
    hours: 'Part-Time (18 hrs/week, flexible days)',
    indicativePay: '£14.50 / hr',
    trustScore: 98,
    trustBand: 'green',
    verifiedDate: 'Verified July 2026',
    address: 'London Road, West Croydon, CR0 2QB',
    about: 'The umbrella infrastructure charity for voluntary and community groups across Croydon.',
    signals: [
      { id: 's1', name: 'Registered UK Organisation', status: 'tick', description: 'Registered Charity #1081942', notes: 'Charity Commission verified' },
      { id: 's2', name: 'Public Reputation', status: 'tick', description: 'Leading infrastructure body in South London', notes: 'Supported by National Lottery Community Fund' },
      { id: 's3', name: 'Clear Written Role Spec', status: 'tick', description: 'Welcoming community visitors, coordinating room bookings, newsletter updates', notes: 'Written contract provided' },
      { id: 's4', name: 'Realistic Commute Route', status: 'tick', description: '5 mins walk from West Croydon station', notes: 'Buses 60, 64, 109, 198, 250 stop outside' },
      { id: 's5', name: 'Welcoming & Inclusive Workplace', status: 'tick', description: 'Dedicated multi-faith space, wheelchair accessible, supportive management', notes: 'Pioneer of community inclusion' },
      { id: 's6', name: 'Transparent Interview Process', status: 'tick', description: 'Friendly panel of 2 community leaders', notes: 'Questions shared in advance' },
      { id: 's7', name: 'Disclosed Living Wage', status: 'tick', description: 'Accredited Living Wage Employer (£14.50/hr)', notes: 'Generous annual holiday entitlement' },
      { id: 's8', name: 'Zero Safety Red Flags', status: 'tick', description: 'Strict safeguarding policies and welcoming atmosphere', notes: 'Top safety record' },
    ],
  },
];

// ==========================================
// 4. TRANSPARENT PATHWAY SCORING FUNCTION
// ==========================================
export function calculatePathwayScores(answers: AssessmentData): PathwayScore[] {
  return WORK_PATHWAYS.map((pathway) => {
    let skillsMatch = 0;
    let educationMatch = 10;
    let hoursMatch = 10;
    let travelMatch = 10;
    let confidenceBonus = 5;

    const userSkills = answers.skills || [];

    // --- 1. SKILL MATCHING (35 PTS MAX) ---
    if (pathway.id === 'school_support') {
      if (userSkills.includes('childcare')) skillsMatch += 18;
      if (userSkills.includes('teaching_assistant')) skillsMatch += 18;
      if (userSkills.includes('admin')) skillsMatch += 10;
      if (userSkills.includes('customer_service')) skillsMatch += 8;
    } else if (pathway.id === 'clinic_admin') {
      if (userSkills.includes('admin')) skillsMatch += 18;
      if (userSkills.includes('customer_service')) skillsMatch += 16;
      if (userSkills.includes('care_support')) skillsMatch += 10;
    } else if (pathway.id === 'care_support') {
      if (userSkills.includes('care_support')) skillsMatch += 20;
      if (userSkills.includes('cleaning')) skillsMatch += 12;
      if (userSkills.includes('catering')) skillsMatch += 10;
      if (userSkills.includes('childcare')) skillsMatch += 8;
    } else if (pathway.id === 'local_admin') {
      if (userSkills.includes('admin')) skillsMatch += 22;
      if (userSkills.includes('customer_service')) skillsMatch += 12;
      if (userSkills.includes('other')) skillsMatch += 8;
    } else if (pathway.id === 'retail_customer') {
      if (userSkills.includes('retail')) skillsMatch += 20;
      if (userSkills.includes('customer_service')) skillsMatch += 16;
      if (userSkills.includes('catering')) skillsMatch += 10;
      if (userSkills.includes('cleaning')) skillsMatch += 8;
    } else if (pathway.id === 'community_roles') {
      if (userSkills.includes('customer_service')) skillsMatch += 14;
      if (userSkills.includes('childcare')) skillsMatch += 12;
      if (userSkills.includes('care_support')) skillsMatch += 12;
      if (userSkills.includes('admin')) skillsMatch += 10;
    }
    skillsMatch = Math.min(35, Math.max(8, skillsMatch));

    // --- 2. EDUCATION FIT (20 PTS MAX) ---
    const edu = answers.education;
    if (pathway.id === 'school_support' || pathway.id === 'local_admin') {
      if (edu === 'overseas_degree' || edu === 'uk_degree' || edu === 'postgraduate') {
        educationMatch = 20;
      } else if (edu === 'college') {
        educationMatch = 17;
      } else {
        educationMatch = 14;
      }
    } else if (pathway.id === 'clinic_admin') {
      if (edu === 'overseas_degree' || edu === 'uk_degree' || edu === 'postgraduate' || edu === 'college') {
        educationMatch = 20;
      } else {
        educationMatch = 15;
      }
    } else {
      educationMatch = 18;
    }

    // --- 3. HOURS AVAILABILITY FIT (20 PTS MAX) ---
    const hours = answers.hoursAvailable;
    if (hours === 'school_hours') {
      if (pathway.id === 'school_support') hoursMatch = 20;
      else if (pathway.id === 'clinic_admin' || pathway.id === 'local_admin') hoursMatch = 18;
      else if (pathway.id === 'community_roles') hoursMatch = 16;
      else hoursMatch = 12;
    } else if (hours === 'part_time') {
      hoursMatch = 19;
    } else if (hours === 'full_time') {
      if (pathway.id === 'clinic_admin' || pathway.id === 'local_admin' || pathway.id === 'care_support') hoursMatch = 20;
      else hoursMatch = 16;
    } else if (hours === 'weekends_only') {
      if (pathway.id === 'retail_customer' || pathway.id === 'care_support') hoursMatch = 20;
      else hoursMatch = 10;
    }

    // --- 4. TRAVEL DISTANCE FIT (15 PTS MAX) ---
    const travel = answers.maxTravelDistance;
    if (travel === 'walking') {
      if (pathway.id === 'school_support' || pathway.id === 'care_support' || pathway.id === 'retail_customer') travelMatch = 15;
      else travelMatch = 11;
    } else if (travel === '3_miles' || travel === '5_miles' || travel === 'anywhere') {
      travelMatch = 15;
    }

    // --- 5. CONFIDENCE & UK EXPERIENCE (10 PTS MAX) ---
    if (answers.ukWorkExperience) {
      confidenceBonus += 3;
    } else {
      if (pathway.id === 'school_support' || pathway.id === 'care_support' || pathway.id === 'community_roles') {
        confidenceBonus += 4;
      }
    }
    if (answers.confidenceLevel === 'low') {
      if (pathway.id === 'school_support' || pathway.id === 'community_roles') confidenceBonus += 3;
    } else if (answers.confidenceLevel === 'high') {
      confidenceBonus += 2;
    }
    confidenceBonus = Math.min(10, confidenceBonus);

    // TOTAL SCORE CALCULATION (0 - 100)
    const totalScore = Math.min(98, Math.max(52, skillsMatch + educationMatch + hoursMatch + travelMatch + confidenceBonus));

    // Suitability Label Band
    let label: 'Highly suitable' | 'Suitable' | 'Exploratory' = 'Suitable';
    if (totalScore >= 80) {
      label = 'Highly suitable';
    } else if (totalScore >= 68) {
      label = 'Suitable';
    } else {
      label = 'Exploratory';
    }

    // Dynamic Plain-English Why Fits Generator
    let whyFits = `Matches your available hours (${hours === 'school_hours' ? 'school hours friendly' : 'flexible timing'}) and local commuting preference.`;

    if (pathway.id === 'school_support') {
      whyFits = `Your childcare skills and preference for school hours make primary school support ideal for your schedule.`;
    } else if (pathway.id === 'clinic_admin') {
      whyFits = `Your administrative skills and attention to detail fit local Croydon GP surgeries seeking reliable reception staff.`;
    } else if (pathway.id === 'care_support') {
      whyFits = `High local demand in South London with guaranteed female client matching and flexible shift patterns.`;
    } else if (pathway.id === 'local_admin') {
      whyFits = `Great match for your education background, offering steady office hours in respected local organisations.`;
    } else if (pathway.id === 'retail_customer') {
      whyFits = `Accessible entry-level customer service roles near high street transport hubs with flexible evening/weekend shifts.`;
    } else if (pathway.id === 'community_roles') {
      whyFits = `Bilingual skills and community empathy are highly valued by South London charities and women's centers.`;
    }

    return {
      pathwayId: pathway.id,
      score: totalScore,
      label,
      breakdown: {
        skillsMatch,
        educationMatch,
        hoursMatch,
        travelMatch,
        confidenceBonus,
      },
      whyFits,
    };
  }).sort((a, b) => b.score - a.score);
}

// ==========================================
// 5. APPLICATION SUPPORT: UK CV TIPS
// ==========================================
export const UK_CV_TIPS: CVTip[] = [
  {
    id: 'tip_1',
    title: 'Presenting Overseas Qualifications (UK ENIC)',
    category: 'Education & Credentials',
    content: 'Do not worry if your degree is from another country! In the UK, list your original degree name (e.g., "Bachelor of Arts, University of Punjab") and add a line explaining its UK equivalent (e.g., "Evaluated as equivalent to UK Bachelor Degree standard"). You do not need an official ENIC certificate for initial applications unless explicitly asked.',
    actionableStep: 'Format your education section: "Degree Title — Institution Name (Equivalent to UK Bachelor Degree)".',
  },
  {
    id: 'tip_2',
    title: 'Explaining Family & Caring Career Gaps',
    category: 'Work History & Gaps',
    content: 'UK employers respect family care and career breaks. Instead of leaving a blank gap on your CV, write a simple 1-line entry: "2021 – 2025: Career Break for Family Management & Childcare". Highlight transferable skills developed during this time, such as budgeting, multi-tasking, community volunteering, and time management.',
    actionableStep: 'Add a bullet point under your gap: "Managed household budgeting, school schedules, and local community volunteer events."',
  },
  {
    id: 'tip_3',
    title: 'UK CV Formatting (2 Pages Max, Plain Layout)',
    category: 'Formatting & Layout',
    content: 'In the UK, never include a photo, age, marital status, or nationality on your CV — UK employers focus strictly on your skills and safety checks. Keep your CV cleanly formatted in standard black font on white background, 2 pages maximum, starting with a 3-sentence Personal Summary at the top.',
    actionableStep: 'Remove photo and age. Ensure your name, South London postcode area (e.g., CR7, Croydon), phone, and professional email are clearly at the top.',
  },
  {
    id: 'tip_4',
    title: 'Highlighting Community & Volunteer Experience',
    category: 'Local Experience',
    content: 'Helping with school events, foodbanks, charity functions, or helping neighbours counts as real UK experience! List these under a dedicated section titled "Community & Volunteer Experience". Employers value reliability, trustworthiness, and team working.',
    actionableStep: 'List your volunteer role with 2 key achievements (e.g. "Assisted 20+ families weekly at local community hub").',
  },
];

// ==========================================
// 6. DEFAULT 7-DAY ACTION PLAN
// ==========================================
export const DEFAULT_ACTION_PLAN: ActionPlanStep[] = [
  {
    id: 'day_1',
    dayNumber: 1,
    title: 'Review & Tailor Your UK CV',
    task: 'Use our 4 UK CV tips to format your qualifications, remove photo/age, and add your South London postcode.',
    timeEstimate: '45 mins',
    completed: false,
  },
  {
    id: 'day_2',
    dayNumber: 2,
    title: 'Draft Employer Outreach Message',
    task: 'Customize our outreach template with your top matched pathway details and save a copy on your phone.',
    timeEstimate: '20 mins',
    completed: false,
  },
  {
    id: 'day_3',
    dayNumber: 3,
    title: 'Check Commute & Bus Route',
    task: 'Use Google Maps or TfL Go app to test bus/walking route to your #1 trusted local employer during school hours.',
    timeEstimate: '15 mins',
    completed: false,
  },
  {
    id: 'day_4',
    dayNumber: 4,
    title: 'Submit Friendly Inquiry or Application',
    task: 'Email or call your chosen employer using your tailored outreach message or submit through their website.',
    timeEstimate: '30 mins',
    completed: false,
  },
  {
    id: 'day_5',
    dayNumber: 5,
    title: 'Prepare 3 Simple Scenario Stories',
    task: 'Think of 3 real stories: a time you helped someone, a time you solved a problem, and how you stay organized.',
    timeEstimate: '30 mins',
    completed: false,
  },
  {
    id: 'day_6',
    dayNumber: 6,
    title: 'Practice 15-Minute Mock Chat',
    task: 'Practice introducing yourself aloud in plain English with a friend, family member, or WorkCircle advisor.',
    timeEstimate: '20 mins',
    completed: false,
  },
  {
    id: 'day_7',
    dayNumber: 7,
    title: 'Graceful Follow-Up Check',
    task: 'Send a warm, brief follow-up note 5 days after applying to thank them for considering your interest.',
    timeEstimate: '10 mins',
    completed: false,
  },
];
