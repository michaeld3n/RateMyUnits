// ============================================================================
// UNIVERSITY OF AUCKLAND (UOA) - COMPLETE DATA
// ============================================================================
// This file contains ALL data for the University of Auckland:
// - Degrees (faculties/schools)
// - Majors per degree
// - Units
//
// When you add a unit here, it automatically updates everything!
// ============================================================================

import { Unit } from '../units-data';

// ============================================================================
// UOA DEGREES (Faculties/Schools)
// ============================================================================
export const uoaDegrees: Record<string, string> = {
  'arts-education': 'Arts & Education',
  'business': 'Business',
  'creative-arts-industries': 'Creative Arts & Industries',
  'engineering': 'Engineering',
  'law': 'Law',
  'medical-health-sciences': 'Medical & Health Sciences',
  'science': 'Science',
};

// ============================================================================
// UOA MAJORS BY DEGREE
// ============================================================================
export const uoaMajorsByDegree: Record<string, string[]> = {
  'arts-education': [
    'Arts & Education Core',
    'Anthropology',
    'Art History',
    'Classical Studies & Ancient History',
    'Communication',
    'Criminology',
    'Economics',
    'English',
    'French',
    'German',
    'Global Studies',
    'History',
    'Linguistics',
    'Māori Studies',
    'Media & Screen Studies',
    'Pacific Studies',
    'Philosophy',
    'Politics & International Relations',
    'Psychology',
    'Sociology',
    'Spanish',
    'Chinese',
    'Japanese',
    'Early Childhood Studies',
    'TESOL',
    'Primary Teaching',
    'Social Work',
    'Sport, Health & Physical Education'
  ],

  'business': [
    'Business Core',
    'Accounting',
    'Business Analytics',
    'Commercial Law',
    'Economics',
    'Finance',
    'Information Systems',
    'Innovation & Entrepreneurship',
    'International Business',
    'Management',
    'Marketing',
    'Operations & Supply Chain Management',
    'Property',
    'Taxation'
  ],

  'creative-arts-industries': [
    'Creative Arts & Industries Core',
    'Architecture',
    'Design',
    'Urban Planning',
    'Fine Arts',
    'Composition',
    'Performance (Classical)',
    'Performance (Jazz)',
    'Popular Music',
    'Music Studies'
  ],

  'engineering': [
    'Engineering Core',
    'Biomedical Engineering',
    'Chemical & Materials Engineering',
    'Civil Engineering',
    'Computer Systems Engineering',
    'Electrical & Electronic Engineering',
    'Engineering Science',
    'Mechanical Engineering',
    'Mechatronics Engineering',
    'Software Engineering',
    'Structural Engineering'
  ],

  'law': [
    'Law Core',
    'Contract Law',
    'Criminal Law',
    'Public Law',
    'Torts',
    'Property Law',
    'Equity & Trusts',
    'Evidence',
    'Commercial Law',
    'International Law',
    'Human Rights Law',
    'Taxation Law',
    'Environmental & Resource Management Law',
    'Intellectual Property Law',
    'Māori and Indigenous Legal Issues'
  ],

  'medical-health-sciences': [
    'Medical & Health Sciences Core',
    'Health Sciences',
    'Nursing',
    'Pharmacy',
    'Optometry & Vision Science',
    'Medical Imaging',
    'Dentistry',
    'Medicine'
  ],

  'science': [
    'Science Core',
    'Anthropological Science',
    'Biological Sciences',
    'Biomedical Science',
    'Chemistry',
    'Computer Science',
    'Data Science',
    'Earth Sciences',
    'Ecology',
    'Environmental Science',
    'Food Science',
    'Geographic Information Science',
    'Geography',
    'Marine Science',
    'Mathematics',
    'Medicinal Chemistry',
    'Pharmacology',
    'Physics',
    'Physiology',
    'Psychology',
    'Statistics',
    'Logic & Computation'
  ]
};

// ============================================================================
// UOA UNITS
// ============================================================================
// Total UOA units: 147
export const uoaUnits: Omit<Unit, 'university' | 'universitySlug'>[] = [
  // Engineering
  { id: 'enggen131', code: 'ENGGEN131', name: 'Introduction to Engineering Computation and Software Development', faculty: 'Engineering', majors: ['Engineering Core'] },
  { id: 'engsci111', code: 'ENGSCI111', name: 'Mathematical Modelling 1', faculty: 'Engineering', majors: ['Engineering Core'] },
  { id: 'enggen121', code: 'ENGGEN121', name: 'Engineering Mechanics', faculty: 'Engineering', majors: ['Engineering Core'] },
  { id: 'enggen204', code: 'ENGGEN204', name: 'Professional Skills, Communication, and Collaboration', faculty: 'Engineering', majors: ['Engineering Core'] },
  { id: 'electeng101', code: 'ELECTENG101', name: 'Electrical and Digital Systems', faculty: 'Engineering', majors: ['Electrical & Electronic Engineering'] },
  { id: 'electeng209', code: 'ELECTENG209', name: 'Analogue and Digital Design', faculty: 'Engineering', majors: ['Electrical & Electronic Engineering'] },
  { id: 'electeng310', code: 'ELECTENG310', name: 'Electrical Engineering Design 1', faculty: 'Engineering', majors: ['Electrical & Electronic Engineering'] },
  { id: 'electeng311', code: 'ELECTENG311', name: 'Electrical Engineering Design 2', faculty: 'Engineering', majors: ['Electrical & Electronic Engineering'] },
  { id: 'chemmat121', code: 'CHEMMAT121', name: 'Materials Science', faculty: 'Engineering', majors: ['Chemical & Materials Engineering'] },
  { id: 'civil211', code: 'CIVIL211', name: 'Structures and Design 1', faculty: 'Engineering', majors: ['Civil Engineering'] },
  { id: 'strcteng200', code: 'STRCTENG200', name: 'Introductory Structural Mechanics', faculty: 'Engineering', majors: ['Structural Engineering'] },
  { id: 'strcteng302', code: 'STRCTENG302', name: 'Steel Structures Design', faculty: 'Engineering', majors: ['Structural Engineering'] },
  { id: 'strcteng304', code: 'STRCTENG304', name: 'Structural Design for Civil Engineers', faculty: 'Engineering', majors: ['Structural Engineering'] },
  { id: 'mecheng236', code: 'MECHENG236', name: 'Design and Manufacture 2', faculty: 'Engineering', majors: ['Mechanical Engineering'] },
  { id: 'mecheng242', code: 'MECHENG242', name: 'Mechanics of Materials 1', faculty: 'Engineering', majors: ['Mechanical Engineering'] },
  { id: 'mecheng340', code: 'MECHENG340', name: 'Mechanics of Materials 2', faculty: 'Engineering', majors: ['Mechanical Engineering'] },
  { id: 'compsys301', code: 'COMPSYS301', name: 'Design: Hardware Software Systems', faculty: 'Engineering', majors: ['Computer Systems Engineering'] },
  { id: 'softeng283', code: 'SOFTENG283', name: 'Software Quality Assurance', faculty: 'Engineering', majors: ['Software Engineering'] },
  { id: 'softeng306', code: 'SOFTENG306', name: 'Software Engineering Design 2', faculty: 'Engineering', majors: ['Software Engineering'] },
  { id: 'mecheng201', code: 'MECHENG201', name: 'Introduction to Mechatronics', faculty: 'Engineering', majors: ['Mechatronics Engineering'] },
  { id: 'mecheng235', code: 'MECHENG235', name: 'Design and Manufacture 1', faculty: 'Engineering', majors: ['Mechanical Engineering'] },
  { id: 'mecheng334', code: 'MECHENG334', name: 'Design and Manufacture 3', faculty: 'Engineering', majors: ['Mechanical Engineering'] },
  { id: 'mecheng306', code: 'MECHENG306', name: 'Design of Sensing and Actuating Systems', faculty: 'Engineering', majors: ['Mechatronics Engineering'] },
  { id: 'mecheng371', code: 'MECHENG371', name: 'Digital Circuit Design', faculty: 'Engineering', majors: ['Mechatronics Engineering'] },
  { id: 'civil200', code: 'CIVIL200', name: 'Introduction to Geotechnical Engineering', faculty: 'Engineering', majors: ['Civil Engineering'] },
  { id: 'civil203', code: 'CIVIL203', name: 'Transport Design and Geomatics', faculty: 'Engineering', majors: ['Civil Engineering'] },
  { id: 'enveng200', code: 'ENVENG200', name: 'Fundamentals of Environmental Engineering', faculty: 'Engineering', majors: ['Environmental Engineering'] },
  { id: 'electeng202', code: 'ELECTENG202', name: 'Circuits and Systems', faculty: 'Engineering', majors: ['Electrical & Electronic Engineering'] },
  { id: 'electeng331', code: 'ELECTENG331', name: 'Signals and Systems', faculty: 'Engineering', majors: ['Electrical & Electronic Engineering'] },
  { id: 'compsys201', code: 'COMPSYS201', name: 'Fundamentals of Computer Engineering', faculty: 'Engineering', majors: ['Computer Systems Engineering'] },
  { id: 'compsys202', code: 'COMPSYS202', name: 'Object Oriented Design and Programming', faculty: 'Engineering', majors: ['Computer Systems Engineering'] },
  { id: 'compsys209', code: 'COMPSYS209', name: 'Computer Systems Design', faculty: 'Engineering', majors: ['Computer Systems Engineering'] },
  { id: 'compsys302', code: 'COMPSYS302', name: 'Design: Software Practice', faculty: 'Engineering', majors: ['Computer Systems Engineering'] },
  { id: 'engsci255', code: 'ENGSCI255', name: 'Modelling and Analytics in Operations Research', faculty: 'Engineering', majors: ['Engineering Science'] },
  { id: 'engsci355', code: 'ENGSCI355', name: 'Simulation Modelling for Process Design', faculty: 'Engineering', majors: ['Engineering Science'] },
  { id: 'mecheng211', code: 'MECHENG211', name: 'Thermofluids', faculty: 'Engineering', majors: ['Mechanical Engineering'] },
  { id: 'engsci211', code: 'ENGSCI211', name: 'Mathematical Modelling 2', faculty: 'Engineering', majors: ['Engineering Core'] },
  { id: 'enggen303', code: 'ENGGEN303', name: 'Innovation and Business Cases', faculty: 'Engineering', majors: ['Engineering Core'] },
  { id: 'enggen403', code: 'ENGGEN403', name: 'Systems Thinking', faculty: 'Engineering', majors: ['Engineering Core'] },
  { id: 'electeng204', code: 'ELECTENG204', name: 'Engineering Electromagnetics', faculty: 'Engineering', majors: ['Electrical & Electronic Engineering'] },
  { id: 'electeng307', code: 'ELECTENG307', name: 'Fields and Waves', faculty: 'Engineering', majors: ['Electrical & Electronic Engineering'] },
  { id: 'electeng309', code: 'ELECTENG309', name: 'Power Apparatus and Systems', faculty: 'Engineering', majors: ['Electrical & Electronic Engineering'] },
  { id: 'mecheng313', code: 'MECHENG313', name: 'Design of Real-Time Software', faculty: 'Engineering', majors: ['Mechatronics Engineering'] },

  // Business
  { id: 'business111', code: 'BUSINESS111', name: 'Understanding Business', faculty: 'Business', majors: ['Business Core'] },
  { id: 'business112', code: 'BUSINESS112', name: 'Managing Sustainable Growth 1', faculty: 'Business', majors: ['Business Core'] },
  { id: 'business114', code: 'BUSINESS114', name: 'Accounting for Decision Making', faculty: 'Business', majors: ['Business Core'] },
  { id: 'business115', code: 'BUSINESS115', name: 'Economics, Markets and Law', faculty: 'Business', majors: ['Business Core'] },
  { id: 'acctg101', code: 'ACCTG101', name: 'Accounting Information', faculty: 'Business', majors: ['Accounting'] },
  { id: 'comlaw101', code: 'COMLAW101', name: 'Law in a Business Environment', faculty: 'Business', majors: ['Commercial Law'] },
  { id: 'econ151', code: 'ECON151', name: 'Understanding the Global Economy', faculty: 'Business', majors: ['Economics'] },
  { id: 'econ152', code: 'ECON152', name: 'Principles of Economics', faculty: 'Business', majors: ['Economics'] },
  { id: 'econ201', code: 'ECON201', name: 'Microeconomics', faculty: 'Business', majors: ['Economics'] },
  { id: 'mktg201', code: 'MKTG201', name: 'Contemporary Marketing', faculty: 'Business', majors: ['Marketing'] },
  { id: 'mktg202', code: 'MKTG202', name: 'Marketing Research', faculty: 'Business', majors: ['Marketing'] },
  { id: 'mktg309', code: 'MKTG309', name: 'Social and Sustainable Marketing', faculty: 'Business', majors: ['Marketing'] },
  { id: 'infosys110', code: 'INFOSYS110', name: 'Digital Systems', faculty: 'Business', majors: ['Information Systems'] },
  { id: 'infosys222', code: 'INFOSYS222', name: 'Database Systems', faculty: 'Business', majors: ['Information Systems'] },
  { id: 'infosys305', code: 'INFOSYS305', name: 'Digital Strategy and Transformation', faculty: 'Business', majors: ['Information Systems'] },
  { id: 'opsmgt255', code: 'OPSMGT255', name: 'Introduction to Operations and Supply Chain Management', faculty: 'Business', majors: ['Operations & Supply Chain Management'] },
  { id: 'busan302', code: 'BUSAN302', name: 'Big Data and Machine Learning', faculty: 'Business', majors: ['Business Analytics'] },
  { id: 'busan305', code: 'BUSAN305', name: 'Simulation Modelling', faculty: 'Business', majors: ['Business Analytics'] },
  { id: 'busan307', code: 'BUSAN307', name: 'Professional Business Analytics', faculty: 'Business', majors: ['Business Analytics'] },
  { id: 'business101', code: 'BUSINESS101', name: 'Business and Enterprise 1', faculty: 'Business', majors: ['Business Core'] },
  { id: 'acctg102', code: 'ACCTG102', name: 'Accounting Concepts', faculty: 'Business', majors: ['Accounting'] },
  { id: 'mktg304', code: 'MKTG304', name: 'Digital Marketing', faculty: 'Business', majors: ['Marketing'] },
  { id: 'infosys303', code: 'INFOSYS303', name: 'Information Systems: Solutions Architecture', faculty: 'Business', majors: ['Information Systems'] },
  { id: 'finance251', code: 'FINANCE251', name: 'Financial Management', faculty: 'Business', majors: ['Finance'] },
  { id: 'econ221', code: 'ECON221', name: 'Introduction to Econometrics', faculty: 'Business', majors: ['Economics'] },
  { id: 'mktg203', code: 'MKTG203', name: 'Strategic Marketing', faculty: 'Business', majors: ['Marketing'] },
  { id: 'acctg222', code: 'ACCTG222', name: 'Accounting Information Systems', faculty: 'Business', majors: ['Accounting'] },
  { id: 'finance261', code: 'FINANCE261', name: 'Introduction to Investments', faculty: 'Business', majors: ['Finance'] },
  { id: 'mgmt211', code: 'MGMT211', name: 'Understanding Organisations', faculty: 'Business', majors: ['Management'] },

  // Science
  { id: 'compsci101', code: 'COMPSCI101', name: 'Principles of Programming', faculty: 'Science', majors: ['Computer Science'] },
  { id: 'compsci110', code: 'COMPSCI110', name: 'Introduction to Computer Systems', faculty: 'Science', majors: ['Computer Science'] },
  { id: 'compsci130', code: 'COMPSCI130', name: 'Introduction to Software Fundamentals', faculty: 'Science', majors: ['Computer Science'] },
  { id: 'compsci215', code: 'COMPSCI215', name: 'Data Communications and Security', faculty: 'Science', majors: ['Computer Science'] },
  { id: 'compsci220', code: 'COMPSCI220', name: 'Algorithms and Data Structures', faculty: 'Science', majors: ['Computer Science'] },
  { id: 'compsci230', code: 'COMPSCI230', name: 'Discrete Structures in Computer Science', faculty: 'Science', majors: ['Computer Science'] },
  { id: 'compsci320', code: 'COMPSCI320', name: 'Applied Algorithmics', faculty: 'Science', majors: ['Computer Science'] },
  { id: 'stats101', code: 'STATS101', name: 'Introduction to Statistics', faculty: 'Science', majors: ['Statistics'] },
  { id: 'stats108', code: 'STATS108', name: 'Statistics for Commerce', faculty: 'Science', majors: ['Statistics'] },
  { id: 'stats201', code: 'STATS201', name: 'Data Analysis', faculty: 'Science', majors: ['Statistics'] },
  { id: 'maths108', code: 'MATHS108', name: 'General Mathematics 1', faculty: 'Science', majors: ['Mathematics'] },
  { id: 'maths130', code: 'MATHS130', name: 'Calculus', faculty: 'Science', majors: ['Mathematics'] },
  { id: 'biosci107', code: 'BIOSCI107', name: 'Biology for Biomedical Science: Cellular Processes', faculty: 'Science', majors: ['Biological Sciences'] },
  { id: 'chem110', code: 'CHEM110', name: 'Chemistry of the Living World', faculty: 'Science', majors: ['Chemistry'] },
  { id: 'chem120', code: 'CHEM120', name: 'Chemistry of the Material World', faculty: 'Science', majors: ['Chemistry'] },
  { id: 'physics120', code: 'PHYSICS120', name: 'Advancing Physics 1', faculty: 'Science', majors: ['Physics'] },
  { id: 'physics121', code: 'PHYSICS121', name: 'Advancing Physics 2', faculty: 'Science', majors: ['Physics'] },
  { id: 'physics160', code: 'PHYSICS160', name: 'Physics for the Life Sciences', faculty: 'Science', majors: ['Physics'] },
  { id: 'compsci225', code: 'COMPSCI225', name: 'Discrete Structures in Mathematics and Computer Science', faculty: 'Science', majors: ['Computer Science'] },
  { id: 'compsci351', code: 'COMPSCI351', name: 'Fundamentals of Database Systems', faculty: 'Science', majors: ['Computer Science'] },
  { id: 'stats208', code: 'STATS208', name: 'Data Analysis for Commerce', faculty: 'Science', majors: ['Statistics'] },
  { id: 'stats255', code: 'STATS255', name: 'Optimisation and Data-driven Decision Making', faculty: 'Science', majors: ['Statistics'] },
  { id: 'stats331', code: 'STATS331', name: 'Introduction to Bayesian Statistics', faculty: 'Science', majors: ['Statistics'] },
  { id: 'maths162', code: 'MATHS162', name: 'Computational Mathematics', faculty: 'Science', majors: ['Mathematics'] },
  { id: 'maths250', code: 'MATHS250', name: 'Algebra and Calculus 2', faculty: 'Science', majors: ['Mathematics'] },
  { id: 'maths270', code: 'MATHS270', name: 'Numerical Computation', faculty: 'Science', majors: ['Mathematics'] },

  // Arts & Education
  { id: 'media101', code: 'MEDIA101', name: 'Film Studies', faculty: 'Arts & Education', majors: ['Media and Communication'] },
  { id: 'media102', code: 'MEDIA102', name: 'Media and Culture', faculty: 'Arts & Education', majors: ['Media and Communication'] },
  { id: 'politics106', code: 'POLITICS106', name: 'Global Politics', faculty: 'Arts & Education', majors: ['Politics & International Relations'] },
  { id: 'sociol100', code: 'SOCIOL100', name: 'Issues and Themes in Sociology', faculty: 'Arts & Education', majors: ['Sociology'] },
  { id: 'linguist100', code: 'LINGUIST100', name: 'Introduction to Linguistics', faculty: 'Arts & Education', majors: ['Linguistics'] },
  { id: 'english102', code: 'ENGLISH102', name: 'Great Books: Seduction and Betrayal', faculty: 'Arts & Education', majors: ['English'] },
  { id: 'english121', code: 'ENGLISH121', name: 'Reading/Writing/Text', faculty: 'Arts & Education', majors: ['English'] },
  { id: 'history103', code: 'HISTORY103', name: 'Global History', faculty: 'Arts & Education', majors: ['History'] },
  { id: 'phil101', code: 'PHIL101', name: 'Introduction to Logic', faculty: 'Arts & Education', majors: ['Philosophy'] },
  { id: 'comms100', code: 'COMMS100', name: 'Communication, Technology and Culture', faculty: 'Arts & Education', majors: ['Communication'] },
  { id: 'comms102', code: 'COMMS102', name: 'Communication and Social Change', faculty: 'Arts & Education', majors: ['Communication'] },
  { id: 'acadeng100', code: 'ACADENG100', name: 'Academic English Writing', faculty: 'Arts & Education', majors: ['Arts & Education Core'] },

  // Law
  { id: 'law201a', code: 'LAW201A', name: 'Criminal Law', faculty: 'Law', majors: ['Law Core'] },
  { id: 'law211a', code: 'LAW211A', name: 'Public Law', faculty: 'Law', majors: ['Law Core'] },
  { id: 'law231a', code: 'LAW231A', name: 'Law of Torts', faculty: 'Law', majors: ['Law Core'] },
  { id: 'law241a', code: 'LAW241A', name: 'Law of Contract', faculty: 'Law', majors: ['Law Core'] },
  { id: 'law301a', code: 'LAW301A', name: 'Land Law', faculty: 'Law', majors: ['Property Law'] },
  { id: 'law306a', code: 'LAW306A', name: 'Equity', faculty: 'Law', majors: ['Equity & Trusts'] },
  { id: 'lawgenrl401', code: 'LAWGENRL401', name: 'Evidence', faculty: 'Law', majors: ['Evidence'] },
  { id: 'lawcomm403', code: 'LAWCOMM403', name: 'Tax Law', faculty: 'Law', majors: ['Taxation Law'] },
  { id: 'lawpubl411', code: 'LAWPUBL411', name: 'Local Government Law', faculty: 'Law', majors: ['Public Law'] },
  { id: 'law316', code: 'LAW316', name: 'Jurisprudence', faculty: 'Law', majors: ['Law Core'] },
];
