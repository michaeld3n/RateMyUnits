-- ============================================================================
-- UNIVERSITY OF WESTERN AUSTRALIA (UWA) - SUPABASE INSERT SCRIPT
-- ============================================================================
--
-- Instructions:
-- 1. Go to Supabase Dashboard → SQL Editor
-- 2. Copy this ENTIRE file
-- 3. Paste and Run
--
-- What this does:
-- ✅ Inserts UWA into the universities table
-- ✅ Inserts all UWA units into the units table
-- ✅ Uses ON CONFLICT DO NOTHING so it is safe to re-run
-- ============================================================================

-- ============================================================================
-- STEP 1: INSERT UWA UNIVERSITY
-- ============================================================================
INSERT INTO universities (slug, name, location, country, description)
VALUES (
  'uwa',
  'University of Western Australia',
  'Perth, WA',
  'Australia',
  'Est. 1911 • 25,000 students'
)
ON CONFLICT (slug) DO NOTHING;

-- ============================================================================
-- STEP 2: INSERT ALL UWA UNITS (153 units)
-- university_id is looked up from the universities table by slug
-- id is auto-generated (UUID), so we do NOT include it
-- ON CONFLICT uses (university_id, code) — the unique constraint
-- ============================================================================

-- BUSINESS (28 units) --------------------------------------------------------
INSERT INTO units (university_id, code, name, faculty) VALUES
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'BUSN1103', 'Foundations of Global Business', 'Business'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'BUSN1104', 'Business Communication for Change, Influence and Impact', 'Business'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'BUSN1200', 'Data Analytics for Business', 'Business'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'BUSN2001', 'Data Storytelling for Business', 'Business'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'BUSN2102', 'Changing the World: Social Innovation, Finance and Enterprise', 'Business'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'BUSN3001', 'Business Development Project', 'Business'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'MGMT1135', 'Organisational Behaviour', 'Business'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'MGMT1136', 'Management and Organisations', 'Business'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'ECON1000', 'Economics for Business', 'Business'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'FINA1221', 'Introduction to Finance', 'Business'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'MKTG1203', 'Introduction to Marketing', 'Business'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'ECON1111', 'Quantitative Methods for Business and Economics', 'Business'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'ACCT1100', 'Business Reporting and Analysis', 'Business'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'ACCT1101', 'Financial Accounting', 'Business'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'ACCT2112', 'Management Accounting', 'Business'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'ACCT3322', 'Auditing', 'Business'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'FINA2204', 'Derivative Products and Markets', 'Business'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'FINA2207', 'Business Analysis and Valuation', 'Business'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'FINA2222', 'Corporate Financial Policy', 'Business'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'ECON1101', 'Microeconomics: Prices and Markets', 'Business'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'ECON1102', 'Macroeconomics: Money and Finance', 'Business'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'MKTG1204', 'Consumer Behaviour', 'Business'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'MKTG2238', 'Marketing Communications', 'Business'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'MGMT2302', 'Leadership', 'Business'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'MGMT3347', 'Strategic Management', 'Business'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'HRMT2237', 'Human Resource Management', 'Business'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'EMPL1101', 'Employment Relations, Work and Society', 'Business'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'INMT2232', 'Project Management', 'Business')
ON CONFLICT (university_id, code) DO NOTHING;

-- LAW (12 units) -------------------------------------------------------------
INSERT INTO units (university_id, code, name, faculty) VALUES
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'LAWS1104', 'Introduction to Law', 'Law'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'LAWS1111', 'Law in Context', 'Law'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'LAWS2201', 'Legal Framework of Business', 'Law'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'LAWS2220', 'Birth, Life and Death: Health and Medical Law', 'Law'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'LAWS2225', 'Indigenous Peoples and the Law', 'Law'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'LAWS2207', 'Commercial Law', 'Law'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'LAWS3308', 'Business Law in Practice', 'Law'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'LAWS3328', 'International Commercial Law', 'Law'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'LAWS1110', 'Crime and Society', 'Law'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'LAWS2223', 'Criminal Justice Systems', 'Law'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'LAWS2224', 'Human Rights: Law and Context', 'Law'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'LAWS3374', 'Crime, Justice and Public Policy', 'Law')
ON CONFLICT (university_id, code) DO NOTHING;

-- ARTS AND SOCIAL SCIENCES (22 units) ----------------------------------------
INSERT INTO units (university_id, code, name, faculty) VALUES
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'PHIL1002', 'Introduction to Critical Thinking', 'Arts and Social Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'ANTH1001', 'Being Human: Culture, Identity and Society', 'Arts and Social Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'ANTH1002', 'Global Change, Local Responses', 'Arts and Social Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'HUMR1001', 'Human Rights in Global Perspective', 'Arts and Social Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'HIST1001', 'Clash of Empires', 'Arts and Social Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'HIST1103', 'Europe to Hell and Back 1890-1945', 'Arts and Social Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'HIST2005', 'Hitler, the Holocaust and the Historians', 'Arts and Social Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'PHIL1001', 'Ethics for the Digital Age: An Introduction to Moral Philosophy', 'Arts and Social Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'PHIL2001', 'Bioethics', 'Arts and Social Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'PHIL2004', 'Philosophy of Mind', 'Arts and Social Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'PSYC1101', 'Psychology: Mind and Brain', 'Arts and Social Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'PSYC1102', 'Psychology: Behaviour in Context', 'Arts and Social Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'PSYC2212', 'Psychology and Social Behaviour', 'Arts and Social Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'PSYC2214', 'Adult Psychopathology', 'Arts and Social Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'PSYC3314', 'Psychopathology', 'Arts and Social Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'POLS1101', 'Understanding Politics and Policy', 'Arts and Social Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'POLS1102', 'Understanding Global Politics', 'Arts and Social Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'POLS2201', 'Foundations of Public Policy', 'Arts and Social Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'COMM1001', 'Power, Participation and Meaning', 'Arts and Social Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'COMM2001', 'Media Influence', 'Arts and Social Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'LING1001', 'Language for Humans and Non-Humans', 'Arts and Social Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'LING2000', 'Language and Artificial Intelligence', 'Arts and Social Sciences')
ON CONFLICT (university_id, code) DO NOTHING;

-- ENGINEERING (20 units) -----------------------------------------------------
INSERT INTO units (university_id, code, name, faculty) VALUES
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'GENG1000', 'Engineering Practice 1', 'Engineering'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'GENG1010', 'Introduction to Engineering', 'Engineering'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'ENSC1004', 'Engineering Materials', 'Engineering'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'ENSC2003', 'Engineering Electrical Fundamentals', 'Engineering'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'ENSC2004', 'Engineering Mechanics', 'Engineering'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'GENG2003', 'Fluid Mechanics', 'Engineering'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'CIVL2008', 'Structural Analysis', 'Engineering'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'CIVL3402', 'Hydraulics for Civil Engineers', 'Engineering'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'CIVL3403', 'Structural Concrete Design', 'Engineering'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'ELEC1303', 'Digital Systems', 'Engineering'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'ELEC3015', 'Signals and Systems', 'Engineering'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'ELEC3021', 'Circuits and Electronics', 'Engineering'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'MECH2004', 'Engineering Dynamics', 'Engineering'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'MECH3024', 'Engineering Thermodynamics', 'Engineering'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'AUTO3002', 'Mechatronics', 'Engineering'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'CHPR1005', 'Mass and Energy Balances', 'Engineering'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'CHPR2006', 'Chemical Engineering Thermodynamics', 'Engineering'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'CHPR3406', 'Reaction Engineering', 'Engineering'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'MINE2001', 'Fundamentals of Mining Engineering', 'Engineering'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'ENVE2606', 'Grand Challenges in Environmental Engineering', 'Engineering')
ON CONFLICT (university_id, code) DO NOTHING;

-- COMPUTER SCIENCE (16 units) ------------------------------------------------
INSERT INTO units (university_id, code, name, faculty) VALUES
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'CITS1003', 'Introduction to Cybersecurity', 'Computer Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'CITS1401', 'Computational Thinking with Python', 'Computer Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'CITS1402', 'Relational Database Management Systems', 'Computer Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'CITS2002', 'Systems Programming', 'Computer Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'CITS2005', 'Object Oriented Programming', 'Computer Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'CITS2200', 'Data Structures and Algorithms', 'Computer Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'CITS2211', 'Discrete Structures', 'Computer Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'CITS2401', 'Computer Analysis and Visualisation', 'Computer Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'CITS3001', 'Advanced Algorithms', 'Computer Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'CITS3403', 'Agile Web Development', 'Computer Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'CITS2006', 'Defensive Cybersecurity', 'Computer Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'CITS3006', 'Penetration Testing', 'Computer Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'CITS3007', 'Secure Coding', 'Computer Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'CITS2402', 'Introduction to Data Science', 'Computer Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'CITS3401', 'Data Warehousing', 'Computer Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'CITS3301', 'Software Requirements and Design', 'Computer Science')
ON CONFLICT (university_id, code) DO NOTHING;

-- SCIENCE (21 units) ---------------------------------------------------------
INSERT INTO units (university_id, code, name, faculty) VALUES
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'SCIE1104', 'Science, Society and Data Analysis', 'Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'SCOM1101', 'Communicating Science', 'Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'BIOL1130', 'Frontiers in Biology', 'Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'BIOL1131', 'Plant and Animal Biology', 'Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'BIOC1001', 'Introductory Cellular Biochemistry', 'Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'BIOC2001', 'Biochemistry and Molecular Biology of the Cell', 'Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'GENE2250', 'Principles of Inheritance', 'Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'CHEM1001', 'Chemistry—Properties and Energetics', 'Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'CHEM1002', 'Chemistry—Structure and Reactivity', 'Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'CHEM2001', 'Core Chemical Concepts and Techniques', 'Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'CHEM2002', 'Physical and Analytical Chemistry', 'Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'PHYS1001', 'Physics for Scientists and Engineers', 'Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'PHYS1002', 'Modern Physics', 'Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'PHYS2001', 'Quantum Physics and Electromagnetism', 'Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'PHYS3001', 'Quantum Mechanics', 'Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'EART1104', 'Discovering Earth', 'Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'EART2231', 'Earth Materials', 'Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'ENVT1104', 'Environmental Science and Technology', 'Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'ENVT2220', 'The Climate System', 'Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'ENVT2221', 'Global Climate Change and Biodiversity', 'Science'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'BIOL2261', 'Conservation Biology', 'Science')
ON CONFLICT (university_id, code) DO NOTHING;

-- HEALTH AND MEDICAL SCIENCES (20 units) ------------------------------------
INSERT INTO units (university_id, code, name, faculty) VALUES
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'IMED1001', 'Form and Function', 'Health and Medical Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'IMED1002', 'The Facts of Life', 'Health and Medical Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'IMED1004', 'Health and Society', 'Health and Medical Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'NURS1001', 'Human Structure and Function', 'Health and Medical Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'NURS1002', 'Cultural Safety in Healthcare', 'Health and Medical Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'NURS1003', 'Nursing - Past, Present and Future', 'Health and Medical Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'NURS1004', 'Introduction to Professional Practice', 'Health and Medical Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'NURS1005', 'Safe and Quality Use of Medicines', 'Health and Medical Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'NURS2003', 'Contemporary Nursing Care 2', 'Health and Medical Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'PUBH1101', 'Health and Illness in Human Populations', 'Health and Medical Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'PUBH1102', 'Foundations of Global Health', 'Health and Medical Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'PUBH2203', 'Foundations of Epidemiology and Biostatistics', 'Health and Medical Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'PUBH2204', 'Disease Prevention and Control', 'Health and Medical Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'ANHB1101', 'Human Biology I: Becoming Human', 'Health and Medical Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'ANHB1102', 'Human Biology II: Being Human', 'Health and Medical Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'ANHB2214', 'Human Organs and Systems', 'Health and Medical Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'ANHB2217', 'Human Neurobiology', 'Health and Medical Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'SSEH1101', 'The Musculoskeletal System and Movement', 'Health and Medical Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'SSEH1103', 'Physical Fitness and Health', 'Health and Medical Sciences'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'SSEH2260', 'Exercise Physiology', 'Health and Medical Sciences')
ON CONFLICT (university_id, code) DO NOTHING;

-- MATHEMATICS AND STATISTICS (14 units) -------------------------------------
INSERT INTO units (university_id, code, name, faculty) VALUES
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'MATH1011', 'Multivariable Calculus', 'Mathematics and Statistics'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'MATH1012', 'Mathematical Theory and Methods', 'Mathematics and Statistics'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'MATH1013', 'Mathematical Analysis', 'Mathematics and Statistics'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'MATH1014', 'Algebra', 'Mathematics and Statistics'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'MATH2021', 'Differential Equations', 'Mathematics and Statistics'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'MATH2064', 'Numerical Methods', 'Mathematics and Statistics'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'MATH2030', 'Metric Spaces and Measure Theory', 'Mathematics and Statistics'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'MATH3031', 'Groups and Symmetry', 'Mathematics and Statistics'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'STAT1400', 'Statistics for Science', 'Mathematics and Statistics'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'STAT1520', 'Economic and Business Statistics', 'Mathematics and Statistics'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'STAT2401', 'Analysis of Experiments', 'Mathematics and Statistics'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'STAT2402', 'Analysis of Observations', 'Mathematics and Statistics'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'STAT2403', 'Regression Models for Data Science', 'Mathematics and Statistics'),
  ((SELECT id FROM universities WHERE slug = 'uwa'), 'STAT3064', 'Statistical Learning', 'Mathematics and Statistics')
ON CONFLICT (university_id, code) DO NOTHING;
