// ============================================================================
// UNIVERSITY OF WESTERN AUSTRALIA (UWA) - COMPLETE DATA
// ============================================================================
// All unit codes and names verified against the official UWA handbook:
//   https://www.handbooks.uwa.edu.au/units
//
// Only Level 1000–4000 units are included (no 5000+ postgrad-only units).
//
// When you add a unit here, it automatically:
// 1. Creates the unit page at /university/uwa/unit/{id}
// 2. Updates all counts (front page, university page, degree page)
// 3. Shows in unit listings and search
// 4. Updates major filter counts
// 5. Shows in unit cards
//
// NO OTHER CODE CHANGES NEEDED!
// ============================================================================

import { Unit } from '../units-data';

// ============================================================================
// UWA DEGREES (Faculties/Schools)
// ============================================================================
export const uwaDegrees: Record<string, string> = {
  'business': 'Business',
  'law': 'Law',
  'arts-and-social-sciences': 'Arts and Social Sciences',
  'engineering': 'Engineering',
  'computer-science': 'Computer Science',
  'science': 'Science',
  'health-and-medical-sciences': 'Health and Medical Sciences',
  'mathematics-and-statistics': 'Mathematics and Statistics'
};

// ============================================================================
// UWA MAJORS BY DEGREE
// ============================================================================
export const uwaMajorsByDegree: Record<string, string[]> = {
  'business': [
    'Accounting',
    'Business Core',
    'Economics',
    'Employment Relations',
    'Finance',
    'Human Resource Management',
    'Information Systems',
    'Management',
    'Marketing'
  ],
  'law': [
    'Business Law',
    'Criminology',
    'Law Core'
  ],
  'arts-and-social-sciences': [
    'Anthropology and Sociology',
    'Arts Core',
    'History',
    'Linguistics',
    'Media and Communications',
    'Philosophy',
    'Politics and International Relations',
    'Psychology'
  ],
  'engineering': [
    'Chemical Engineering',
    'Civil Engineering',
    'Electrical Engineering',
    'Engineering Core',
    'Environmental Engineering',
    'Mechanical Engineering',
    'Mining Engineering'
  ],
  'computer-science': [
    'Computer Science Core',
    'Cybersecurity',
    'Data Science',
    'Software Engineering'
  ],
  'science': [
    'Biology',
    'Chemistry',
    'Earth Sciences',
    'Environmental Science',
    'Physics',
    'Science Core'
  ],
  'health-and-medical-sciences': [
    'Exercise and Sport Science',
    'Health Sciences Core',
    'Human Biology',
    'Nursing',
    'Public Health'
  ],
  'mathematics-and-statistics': [
    'Applied Mathematics',
    'Mathematics Core',
    'Pure Mathematics',
    'Statistics'
  ]
};

// ============================================================================
// UWA UNITS (~150 most popular units, verified from handbook)
// ============================================================================
export const uwaUnits: Omit<Unit, 'university' | 'universitySlug'>[] = [

  // --------------------------------------------------------------------------
  // BUSINESS (28 units)
  // --------------------------------------------------------------------------

  // Business Core
  { id: 'busn1103', code: 'BUSN1103', name: 'Foundations of Global Business', faculty: 'Business', majors: ['Business Core'] },
  { id: 'busn1104', code: 'BUSN1104', name: 'Business Communication for Change, Influence and Impact', faculty: 'Business', majors: ['Business Core'] },
  { id: 'busn1200', code: 'BUSN1200', name: 'Data Analytics for Business', faculty: 'Business', majors: ['Business Core'] },
  { id: 'busn2001', code: 'BUSN2001', name: 'Data Storytelling for Business', faculty: 'Business', majors: ['Business Core'] },
  { id: 'busn2102', code: 'BUSN2102', name: 'Changing the World: Social Innovation, Finance and Enterprise', faculty: 'Business', majors: ['Business Core'] },
  { id: 'busn3001', code: 'BUSN3001', name: 'Business Development Project', faculty: 'Business', majors: ['Business Core'] },
  { id: 'mgmt1135', code: 'MGMT1135', name: 'Organisational Behaviour', faculty: 'Business', majors: ['Business Core', 'Management'] },
  { id: 'mgmt1136', code: 'MGMT1136', name: 'Management and Organisations', faculty: 'Business', majors: ['Business Core', 'Management'] },
  { id: 'econ1000', code: 'ECON1000', name: 'Economics for Business', faculty: 'Business', majors: ['Business Core', 'Economics'] },
  { id: 'fina1221', code: 'FINA1221', name: 'Introduction to Finance', faculty: 'Business', majors: ['Business Core', 'Finance'] },
  { id: 'mktg1203', code: 'MKTG1203', name: 'Introduction to Marketing', faculty: 'Business', majors: ['Business Core', 'Marketing'] },
  { id: 'econ1111', code: 'ECON1111', name: 'Quantitative Methods for Business and Economics', faculty: 'Business', majors: ['Business Core', 'Economics'] },

  // Accounting
  { id: 'acct1100', code: 'ACCT1100', name: 'Business Reporting and Analysis', faculty: 'Business', majors: ['Accounting'] },
  { id: 'acct1101', code: 'ACCT1101', name: 'Financial Accounting', faculty: 'Business', majors: ['Accounting'] },
  { id: 'acct2112', code: 'ACCT2112', name: 'Management Accounting', faculty: 'Business', majors: ['Accounting'] },
  { id: 'acct3322', code: 'ACCT3322', name: 'Auditing', faculty: 'Business', majors: ['Accounting'] },

  // Finance
  { id: 'fina2204', code: 'FINA2204', name: 'Derivative Products and Markets', faculty: 'Business', majors: ['Finance'] },
  { id: 'fina2207', code: 'FINA2207', name: 'Business Analysis and Valuation', faculty: 'Business', majors: ['Finance', 'Accounting'] },
  { id: 'fina2222', code: 'FINA2222', name: 'Corporate Financial Policy', faculty: 'Business', majors: ['Finance'] },

  // Economics
  { id: 'econ1101', code: 'ECON1101-UWA', displayCode: 'ECON1101', name: 'Microeconomics: Prices and Markets', faculty: 'Business', majors: ['Economics'] },
  { id: 'econ1102', code: 'ECON1102-UWA', displayCode: 'ECON1102', name: 'Macroeconomics: Money and Finance', faculty: 'Business', majors: ['Economics'] },

  // Marketing
  { id: 'mktg1204', code: 'MKTG1204', name: 'Consumer Behaviour', faculty: 'Business', majors: ['Marketing'] },
  { id: 'mktg2238', code: 'MKTG2238', name: 'Marketing Communications', faculty: 'Business', majors: ['Marketing'] },

  // Management, HR & Employment Relations
  { id: 'mgmt2302', code: 'MGMT2302', name: 'Leadership', faculty: 'Business', majors: ['Management'] },
  { id: 'mgmt3347', code: 'MGMT3347', name: 'Strategic Management', faculty: 'Business', majors: ['Management'] },
  { id: 'hrmt2237', code: 'HRMT2237', name: 'Human Resource Management', faculty: 'Business', majors: ['Human Resource Management'] },
  { id: 'empl1101', code: 'EMPL1101', name: 'Employment Relations, Work and Society', faculty: 'Business', majors: ['Employment Relations'] },
  { id: 'inmt2232', code: 'INMT2232', name: 'Project Management', faculty: 'Business', majors: ['Management', 'Information Systems'] },

  // --------------------------------------------------------------------------
  // LAW (12 units)
  // --------------------------------------------------------------------------

  // Law Core
  { id: 'laws1104', code: 'LAWS1104', name: 'Introduction to Law', faculty: 'Law', majors: ['Law Core'] },
  { id: 'laws1111', code: 'LAWS1111', name: 'Law in Context', faculty: 'Law', majors: ['Law Core'] },
  { id: 'laws2201', code: 'LAWS2201', name: 'Legal Framework of Business', faculty: 'Law', majors: ['Law Core', 'Business Law'] },
  { id: 'laws2220', code: 'LAWS2220', name: 'Birth, Life and Death: Health and Medical Law', faculty: 'Law', majors: ['Law Core'] },
  { id: 'laws2225', code: 'LAWS2225', name: 'Indigenous Peoples and the Law', faculty: 'Law', majors: ['Law Core'] },

  // Business Law
  { id: 'laws2207', code: 'LAWS2207', name: 'Commercial Law', faculty: 'Law', majors: ['Business Law'] },
  { id: 'laws3308', code: 'LAWS3308', name: 'Business Law in Practice', faculty: 'Law', majors: ['Business Law'] },
  { id: 'laws3328', code: 'LAWS3328', name: 'International Commercial Law', faculty: 'Law', majors: ['Business Law'] },

  // Criminology
  { id: 'laws1110', code: 'LAWS1110', name: 'Crime and Society', faculty: 'Law', majors: ['Criminology'] },
  { id: 'laws2223', code: 'LAWS2223', name: 'Criminal Justice Systems', faculty: 'Law', majors: ['Criminology'] },
  { id: 'laws2224', code: 'LAWS2224', name: 'Human Rights: Law and Context', faculty: 'Law', majors: ['Criminology', 'Law Core'] },
  { id: 'laws3374', code: 'LAWS3374', name: 'Crime, Justice and Public Policy', faculty: 'Law', majors: ['Criminology'] },

  // --------------------------------------------------------------------------
  // ARTS AND SOCIAL SCIENCES (22 units)
  // --------------------------------------------------------------------------

  // Arts Core / Cross-listed
  { id: 'phil1002', code: 'PHIL1002', name: 'Introduction to Critical Thinking', faculty: 'Arts and Social Sciences', majors: ['Arts Core', 'Philosophy'] },
  { id: 'anth1001', code: 'ANTH1001', name: 'Being Human: Culture, Identity and Society', faculty: 'Arts and Social Sciences', majors: ['Arts Core', 'Anthropology and Sociology'] },
  { id: 'anth1002', code: 'ANTH1002', name: 'Global Change, Local Responses', faculty: 'Arts and Social Sciences', majors: ['Arts Core', 'Anthropology and Sociology'] },
  { id: 'humr1001', code: 'HUMR1001', name: 'Human Rights in Global Perspective', faculty: 'Arts and Social Sciences', majors: ['Arts Core', 'Politics and International Relations'] },

  // History
  { id: 'hist1001', code: 'HIST1001', name: 'Clash of Empires', faculty: 'Arts and Social Sciences', majors: ['History'] },
  { id: 'hist1103', code: 'HIST1103', name: 'Europe to Hell and Back 1890-1945', faculty: 'Arts and Social Sciences', majors: ['History'] },
  { id: 'hist2005', code: 'HIST2005', name: 'Hitler, the Holocaust and the Historians', faculty: 'Arts and Social Sciences', majors: ['History'] },

  // Philosophy
  { id: 'phil1001', code: 'PHIL1001', name: 'Ethics for the Digital Age: An Introduction to Moral Philosophy', faculty: 'Arts and Social Sciences', majors: ['Philosophy'] },
  { id: 'phil2001', code: 'PHIL2001', name: 'Bioethics', faculty: 'Arts and Social Sciences', majors: ['Philosophy'] },
  { id: 'phil2004', code: 'PHIL2004', name: 'Philosophy of Mind', faculty: 'Arts and Social Sciences', majors: ['Philosophy'] },

  // Psychology
  { id: 'psyc1101', code: 'PSYC1101', name: 'Psychology: Mind and Brain', faculty: 'Arts and Social Sciences', majors: ['Psychology'] },
  { id: 'psyc1102', code: 'PSYC1102', name: 'Psychology: Behaviour in Context', faculty: 'Arts and Social Sciences', majors: ['Psychology'] },
  { id: 'psyc2212', code: 'PSYC2212', name: 'Psychology and Social Behaviour', faculty: 'Arts and Social Sciences', majors: ['Psychology'] },
  { id: 'psyc2214', code: 'PSYC2214', name: 'Adult Psychopathology', faculty: 'Arts and Social Sciences', majors: ['Psychology'] },
  { id: 'psyc3314', code: 'PSYC3314', name: 'Psychopathology', faculty: 'Arts and Social Sciences', majors: ['Psychology'] },

  // Politics & International Relations
  { id: 'pols1101', code: 'POLS1101', name: 'Understanding Politics and Policy', faculty: 'Arts and Social Sciences', majors: ['Politics and International Relations'] },
  { id: 'pols1102', code: 'POLS1102', name: 'Understanding Global Politics', faculty: 'Arts and Social Sciences', majors: ['Politics and International Relations'] },
  { id: 'pols2201', code: 'POLS2201', name: 'Foundations of Public Policy', faculty: 'Arts and Social Sciences', majors: ['Politics and International Relations'] },

  // Media & Communications
  { id: 'comm1001', code: 'COMM1001', name: 'Power, Participation and Meaning', faculty: 'Arts and Social Sciences', majors: ['Media and Communications'] },
  { id: 'comm2001', code: 'COMM2001', name: 'Media Influence', faculty: 'Arts and Social Sciences', majors: ['Media and Communications'] },

  // Linguistics
  { id: 'ling1001', code: 'LING1001', name: 'Language for Humans and Non-Humans', faculty: 'Arts and Social Sciences', majors: ['Linguistics'] },
  { id: 'ling2000', code: 'LING2000', name: 'Language and Artificial Intelligence', faculty: 'Arts and Social Sciences', majors: ['Linguistics'] },

  // --------------------------------------------------------------------------
  // ENGINEERING (20 units)
  // --------------------------------------------------------------------------

  // Engineering Core
  { id: 'geng1000', code: 'GENG1000', name: 'Engineering Practice 1', faculty: 'Engineering', majors: ['Engineering Core'] },
  { id: 'geng1010', code: 'GENG1010', name: 'Introduction to Engineering', faculty: 'Engineering', majors: ['Engineering Core'] },
  { id: 'ensc1004', code: 'ENSC1004', name: 'Engineering Materials', faculty: 'Engineering', majors: ['Engineering Core'] },
  { id: 'ensc2003', code: 'ENSC2003', name: 'Engineering Electrical Fundamentals', faculty: 'Engineering', majors: ['Engineering Core', 'Electrical Engineering'] },
  { id: 'ensc2004', code: 'ENSC2004', name: 'Engineering Mechanics', faculty: 'Engineering', majors: ['Engineering Core', 'Mechanical Engineering', 'Civil Engineering'] },
  { id: 'geng2003', code: 'GENG2003', name: 'Fluid Mechanics', faculty: 'Engineering', majors: ['Engineering Core', 'Civil Engineering', 'Chemical Engineering'] },

  // Civil Engineering
  { id: 'civl2008', code: 'CIVL2008', name: 'Structural Analysis', faculty: 'Engineering', majors: ['Civil Engineering'] },
  { id: 'civl3402', code: 'CIVL3402', name: 'Hydraulics for Civil Engineers', faculty: 'Engineering', majors: ['Civil Engineering'] },
  { id: 'civl3403', code: 'CIVL3403', name: 'Structural Concrete Design', faculty: 'Engineering', majors: ['Civil Engineering'] },

  // Electrical Engineering
  { id: 'elec1303', code: 'ELEC1303', name: 'Digital Systems', faculty: 'Engineering', majors: ['Electrical Engineering'] },
  { id: 'elec3015', code: 'ELEC3015', name: 'Signals and Systems', faculty: 'Engineering', majors: ['Electrical Engineering'] },
  { id: 'elec3021', code: 'ELEC3021', name: 'Circuits and Electronics', faculty: 'Engineering', majors: ['Electrical Engineering'] },

  // Mechanical Engineering
  { id: 'mech2004', code: 'MECH2004', name: 'Engineering Dynamics', faculty: 'Engineering', majors: ['Mechanical Engineering'] },
  { id: 'mech3024', code: 'MECH3024', name: 'Engineering Thermodynamics', faculty: 'Engineering', majors: ['Mechanical Engineering', 'Chemical Engineering'] },
  { id: 'auto3002', code: 'AUTO3002', name: 'Mechatronics', faculty: 'Engineering', majors: ['Mechanical Engineering', 'Electrical Engineering'] },

  // Chemical Engineering
  { id: 'chpr1005', code: 'CHPR1005', name: 'Mass and Energy Balances', faculty: 'Engineering', majors: ['Chemical Engineering', 'Engineering Core'] },
  { id: 'chpr2006', code: 'CHPR2006', name: 'Chemical Engineering Thermodynamics', faculty: 'Engineering', majors: ['Chemical Engineering'] },
  { id: 'chpr3406', code: 'CHPR3406', name: 'Reaction Engineering', faculty: 'Engineering', majors: ['Chemical Engineering'] },

  // Mining Engineering
  { id: 'mine2001', code: 'MINE2001', name: 'Fundamentals of Mining Engineering', faculty: 'Engineering', majors: ['Mining Engineering'] },

  // Environmental Engineering
  { id: 'enve2606', code: 'ENVE2606', name: 'Grand Challenges in Environmental Engineering', faculty: 'Engineering', majors: ['Environmental Engineering'] },

  // --------------------------------------------------------------------------
  // COMPUTER SCIENCE (16 units)
  // --------------------------------------------------------------------------

  { id: 'cits1003', code: 'CITS1003', name: 'Introduction to Cybersecurity', faculty: 'Computer Science', majors: ['Computer Science Core', 'Cybersecurity'] },
  { id: 'cits1401', code: 'CITS1401', name: 'Computational Thinking with Python', faculty: 'Computer Science', majors: ['Computer Science Core'] },
  { id: 'cits1402', code: 'CITS1402', name: 'Relational Database Management Systems', faculty: 'Computer Science', majors: ['Computer Science Core', 'Data Science'] },
  { id: 'cits2002', code: 'CITS2002', name: 'Systems Programming', faculty: 'Computer Science', majors: ['Computer Science Core'] },
  { id: 'cits2005', code: 'CITS2005', name: 'Object Oriented Programming', faculty: 'Computer Science', majors: ['Computer Science Core'] },
  { id: 'cits2200', code: 'CITS2200', name: 'Data Structures and Algorithms', faculty: 'Computer Science', majors: ['Computer Science Core'] },
  { id: 'cits2211', code: 'CITS2211', name: 'Discrete Structures', faculty: 'Computer Science', majors: ['Computer Science Core'] },
  { id: 'cits2401', code: 'CITS2401', name: 'Computer Analysis and Visualisation', faculty: 'Computer Science', majors: ['Computer Science Core', 'Data Science'] },
  { id: 'cits3001', code: 'CITS3001', name: 'Advanced Algorithms', faculty: 'Computer Science', majors: ['Computer Science Core'] },
  { id: 'cits3403', code: 'CITS3403', name: 'Agile Web Development', faculty: 'Computer Science', majors: ['Computer Science Core', 'Software Engineering'] },
  { id: 'cits2006', code: 'CITS2006', name: 'Defensive Cybersecurity', faculty: 'Computer Science', majors: ['Cybersecurity'] },
  { id: 'cits3006', code: 'CITS3006', name: 'Penetration Testing', faculty: 'Computer Science', majors: ['Cybersecurity'] },
  { id: 'cits3007', code: 'CITS3007', name: 'Secure Coding', faculty: 'Computer Science', majors: ['Cybersecurity', 'Software Engineering'] },
  { id: 'cits2402', code: 'CITS2402', name: 'Introduction to Data Science', faculty: 'Computer Science', majors: ['Data Science'] },
  { id: 'cits3401', code: 'CITS3401', name: 'Data Warehousing', faculty: 'Computer Science', majors: ['Data Science'] },
  { id: 'cits3301', code: 'CITS3301', name: 'Software Requirements and Design', faculty: 'Computer Science', majors: ['Software Engineering'] },

  // --------------------------------------------------------------------------
  // SCIENCE (20 units)
  // --------------------------------------------------------------------------

  // Science Core
  { id: 'scie1104', code: 'SCIE1104', name: 'Science, Society and Data Analysis', faculty: 'Science', majors: ['Science Core'] },
  { id: 'scom1101', code: 'SCOM1101', name: 'Communicating Science', faculty: 'Science', majors: ['Science Core'] },

  // Biology
  { id: 'biol1130', code: 'BIOL1130', name: 'Frontiers in Biology', faculty: 'Science', majors: ['Biology'] },
  { id: 'biol1131', code: 'BIOL1131', name: 'Plant and Animal Biology', faculty: 'Science', majors: ['Biology'] },
  { id: 'bioc1001', code: 'BIOC1001', name: 'Introductory Cellular Biochemistry', faculty: 'Science', majors: ['Biology'] },
  { id: 'bioc2001', code: 'BIOC2001', name: 'Biochemistry and Molecular Biology of the Cell', faculty: 'Science', majors: ['Biology'] },
  { id: 'gene2250', code: 'GENE2250', name: 'Principles of Inheritance', faculty: 'Science', majors: ['Biology'] },

  // Chemistry
  { id: 'chem1001', code: 'CHEM1001-UWA', displayCode: 'CHEM1001', name: 'Chemistry—Properties and Energetics', faculty: 'Science', majors: ['Chemistry'] },
  { id: 'chem1002', code: 'CHEM1002', name: 'Chemistry—Structure and Reactivity', faculty: 'Science', majors: ['Chemistry'] },
  { id: 'chem2001', code: 'CHEM2001', name: 'Core Chemical Concepts and Techniques', faculty: 'Science', majors: ['Chemistry'] },
  { id: 'chem2002', code: 'CHEM2002', name: 'Physical and Analytical Chemistry', faculty: 'Science', majors: ['Chemistry'] },

  // Physics
  { id: 'phys1001', code: 'PHYS1001-UWA', displayCode: 'PHYS1001', name: 'Physics for Scientists and Engineers', faculty: 'Science', majors: ['Physics'] },
  { id: 'phys1002', code: 'PHYS1002', name: 'Modern Physics', faculty: 'Science', majors: ['Physics'] },
  { id: 'phys2001', code: 'PHYS2001', name: 'Quantum Physics and Electromagnetism', faculty: 'Science', majors: ['Physics'] },
  { id: 'phys3001', code: 'PHYS3001', name: 'Quantum Mechanics', faculty: 'Science', majors: ['Physics'] },

  // Earth Sciences
  { id: 'eart1104', code: 'EART1104', name: 'Discovering Earth', faculty: 'Science', majors: ['Earth Sciences'] },
  { id: 'eart2231', code: 'EART2231', name: 'Earth Materials', faculty: 'Science', majors: ['Earth Sciences'] },

  // Environmental Science
  { id: 'envt1104', code: 'ENVT1104', name: 'Environmental Science and Technology', faculty: 'Science', majors: ['Environmental Science'] },
  { id: 'envt2220', code: 'ENVT2220', name: 'The Climate System', faculty: 'Science', majors: ['Environmental Science'] },
  { id: 'envt2221', code: 'ENVT2221', name: 'Global Climate Change and Biodiversity', faculty: 'Science', majors: ['Environmental Science'] },
  { id: 'biol2261', code: 'BIOL2261', name: 'Conservation Biology', faculty: 'Science', majors: ['Biology', 'Environmental Science'] },

  // --------------------------------------------------------------------------
  // HEALTH AND MEDICAL SCIENCES (20 units)
  // --------------------------------------------------------------------------

  // Health Sciences Core
  { id: 'imed1001', code: 'IMED1001', name: 'Form and Function', faculty: 'Health and Medical Sciences', majors: ['Health Sciences Core', 'Human Biology'] },
  { id: 'imed1002', code: 'IMED1002', name: 'The Facts of Life', faculty: 'Health and Medical Sciences', majors: ['Health Sciences Core', 'Human Biology'] },
  { id: 'imed1004', code: 'IMED1004', name: 'Health and Society', faculty: 'Health and Medical Sciences', majors: ['Health Sciences Core', 'Public Health'] },

  // Nursing
  { id: 'nurs1001', code: 'NURS1001-UWA', displayCode: 'NURS1001', name: 'Human Structure and Function', faculty: 'Health and Medical Sciences', majors: ['Nursing'] },
  { id: 'nurs1002', code: 'NURS1002', name: 'Cultural Safety in Healthcare', faculty: 'Health and Medical Sciences', majors: ['Nursing'] },
  { id: 'nurs1003', code: 'NURS1003-UWA', displayCode: 'NURS1003', name: 'Nursing - Past, Present and Future', faculty: 'Health and Medical Sciences', majors: ['Nursing'] },
  { id: 'nurs1004', code: 'NURS1004', name: 'Introduction to Professional Practice', faculty: 'Health and Medical Sciences', majors: ['Nursing'] },
  { id: 'nurs1005', code: 'NURS1005-UWA', displayCode: 'NURS1005', name: 'Safe and Quality Use of Medicines', faculty: 'Health and Medical Sciences', majors: ['Nursing'] },
  { id: 'nurs2003', code: 'NURS2003', name: 'Contemporary Nursing Care 2', faculty: 'Health and Medical Sciences', majors: ['Nursing'] },

  // Public Health
  { id: 'pubh1101', code: 'PUBH1101', name: 'Health and Illness in Human Populations', faculty: 'Health and Medical Sciences', majors: ['Public Health'] },
  { id: 'pubh1102', code: 'PUBH1102', name: 'Foundations of Global Health', faculty: 'Health and Medical Sciences', majors: ['Public Health'] },
  { id: 'pubh2203', code: 'PUBH2203', name: 'Foundations of Epidemiology and Biostatistics', faculty: 'Health and Medical Sciences', majors: ['Public Health'] },
  { id: 'pubh2204', code: 'PUBH2204', name: 'Disease Prevention and Control', faculty: 'Health and Medical Sciences', majors: ['Public Health'] },

  // Human Biology
  { id: 'anhb1101', code: 'ANHB1101', name: 'Human Biology I: Becoming Human', faculty: 'Health and Medical Sciences', majors: ['Human Biology'] },
  { id: 'anhb1102', code: 'ANHB1102', name: 'Human Biology II: Being Human', faculty: 'Health and Medical Sciences', majors: ['Human Biology'] },
  { id: 'anhb2214', code: 'ANHB2214', name: 'Human Organs and Systems', faculty: 'Health and Medical Sciences', majors: ['Human Biology'] },
  { id: 'anhb2217', code: 'ANHB2217', name: 'Human Neurobiology', faculty: 'Health and Medical Sciences', majors: ['Human Biology'] },

  // Exercise and Sport Science
  { id: 'sseh1101', code: 'SSEH1101', name: 'The Musculoskeletal System and Movement', faculty: 'Health and Medical Sciences', majors: ['Exercise and Sport Science'] },
  { id: 'sseh1103', code: 'SSEH1103', name: 'Physical Fitness and Health', faculty: 'Health and Medical Sciences', majors: ['Exercise and Sport Science'] },
  { id: 'sseh2260', code: 'SSEH2260', name: 'Exercise Physiology', faculty: 'Health and Medical Sciences', majors: ['Exercise and Sport Science'] },

  // --------------------------------------------------------------------------
  // MATHEMATICS AND STATISTICS (14 units)
  // --------------------------------------------------------------------------

  // Mathematics Core
  { id: 'math1011', code: 'MATH1011', name: 'Multivariable Calculus', faculty: 'Mathematics and Statistics', majors: ['Mathematics Core'] },
  { id: 'math1012', code: 'MATH1012', name: 'Mathematical Theory and Methods', faculty: 'Mathematics and Statistics', majors: ['Mathematics Core'] },
  { id: 'math1013', code: 'MATH1013', name: 'Mathematical Analysis', faculty: 'Mathematics and Statistics', majors: ['Mathematics Core'] },
  { id: 'math1014', code: 'MATH1014-UWA', displayCode: 'MATH1014', name: 'Algebra', faculty: 'Mathematics and Statistics', majors: ['Mathematics Core'] },

  // Applied Mathematics
  { id: 'math2021', code: 'MATH2021-UWA', displayCode: 'MATH2021', name: 'Differential Equations', faculty: 'Mathematics and Statistics', majors: ['Applied Mathematics'] },
  { id: 'math2064', code: 'MATH2064', name: 'Numerical Methods', faculty: 'Mathematics and Statistics', majors: ['Applied Mathematics'] },

  // Pure Mathematics
  { id: 'math2030', code: 'MATH2030', name: 'Metric Spaces and Measure Theory', faculty: 'Mathematics and Statistics', majors: ['Pure Mathematics'] },
  { id: 'math3031', code: 'MATH3031', name: 'Groups and Symmetry', faculty: 'Mathematics and Statistics', majors: ['Pure Mathematics'] },

  // Statistics
  { id: 'stat1400', code: 'STAT1400', name: 'Statistics for Science', faculty: 'Mathematics and Statistics', majors: ['Statistics', 'Mathematics Core'] },
  { id: 'stat1520', code: 'STAT1520', name: 'Economic and Business Statistics', faculty: 'Mathematics and Statistics', majors: ['Statistics'] },
  { id: 'stat2401', code: 'STAT2401', name: 'Analysis of Experiments', faculty: 'Mathematics and Statistics', majors: ['Statistics'] },
  { id: 'stat2402', code: 'STAT2402', name: 'Analysis of Observations', faculty: 'Mathematics and Statistics', majors: ['Statistics'] },
  { id: 'stat2403', code: 'STAT2403', name: 'Regression Models for Data Science', faculty: 'Mathematics and Statistics', majors: ['Statistics', 'Data Science'] },
  { id: 'stat3064', code: 'STAT3064', name: 'Statistical Learning', faculty: 'Mathematics and Statistics', majors: ['Statistics'] },

];
