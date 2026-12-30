import React, { useState, useMemo, useEffect, useRef } from 'react';
import './MentorCampusLanding.css';

// ============================================================================
// DATA SETS: AUTHENTIC MENTOR CAMPUS DIRECTORY & BRAND CATEGORIES
// ============================================================================

const TRACK_CATEGORIES = [
  { id: 'all', label: 'All Mentors', count: '40+' },
  { id: 'ai', label: 'Artificial Intelligence', count: '100+' },
  { id: 'hr', label: 'Human Resources', count: '100+' },
  { id: 'entrepreneur', label: 'Founders & Startups', count: '100+' },
  { id: 'gov', label: 'Gov & Angel Investors', count: '100+' },
  { id: 'cyber', label: 'IoT & Cybersecurity', count: '100+' },
];

const MENTORS_DATA = [
  // --- Artificial Intelligence Track ---
  {
    id: 'm-ai-1',
    name: 'Senthilkumar Viswanathan',
    role: 'Chief Technical AI Architect',
    company: 'Ford Motor Company',
    track: 'ai',
    trackLabel: 'Artificial Intelligence',
    initials: 'SV',
    highlight: 'Enterprise AI & Architecture',
    bio: 'Pioneering large-scale enterprise AI infrastructure and autonomous vehicle machine learning systems at Ford.',
    topics: ['Production ML Deployment', 'Autonomous Systems Architecture', 'AI Engineering Roadmaps'],
    sessionsTaken: 14,
    color: 'bg-[#1961e6]',
    image: './images/mentors/senthilkumar-viswanathan.png',
  },
  {
    id: 'm-ai-2',
    name: 'Bharathi Ravindran',
    role: 'Director, AI Science',
    company: 'Verizon',
    track: 'ai',
    trackLabel: 'Artificial Intelligence',
    initials: 'BR',
    highlight: 'Applied AI & ML Science',
    bio: 'Directs applied data science and deep learning research teams scaling telecommunications intelligence.',
    topics: ['Applied AI in Telecom', 'From Research to Production', 'Data Science Career Ladders'],
    sessionsTaken: 9,
    color: 'bg-[#1961e6]',
    image: './images/mentors/bharathi-ravindran.png',
  },
  {
    id: 'm-ai-3',
    name: 'Senthilvel Kasirajan',
    role: 'Director, Gen AI & Data Science, GCP',
    company: 'Capgemini',
    track: 'ai',
    trackLabel: 'Artificial Intelligence',
    initials: 'SK',
    highlight: 'Generative AI & Cloud Data',
    bio: 'Oversees GCP AI Center of Excellence, helping enterprises architect generative AI and LLM solutions.',
    topics: ['Enterprise Generative AI', 'Cloud Foundation Models', 'Agentic Workflows'],
    sessionsTaken: 11,
    color: 'bg-[#1961e6]',
    image: './images/mentors/senthilvel-kasirajan.png',
  },
  {
    id: 'm-ai-4',
    name: 'Ramesh Babu',
    role: 'Director, Data & AI',
    company: 'Metayb',
    track: 'ai',
    trackLabel: 'Artificial Intelligence',
    initials: 'RB',
    highlight: 'Big Data Strategy & AI',
    bio: 'Architecting big data pipelines and distributed analytics systems for global clients.',
    topics: ['Big Data at Scale', 'Data Engineering vs Data Science', 'Real-time Streaming'],
    sessionsTaken: 7,
    color: 'bg-[#1961e6]',
    image: './images/mentors/ramesh-babu.png',
  },
  {
    id: 'm-ai-5',
    name: 'Raj Arun',
    role: 'Director, AI Engineering',
    company: 'Fractal',
    track: 'ai',
    trackLabel: 'Artificial Intelligence',
    initials: 'RA',
    highlight: 'AI Engineering & Production',
    bio: 'Driving engineering excellence and AI model monitoring for Fortune 500 analytics implementations.',
    topics: ['MLOps Best Practices', 'Scaling Model Observability', 'AI Consulting Dynamics'],
    sessionsTaken: 8,
    color: 'bg-[#1961e6]',
    image: './images/mentors/raj-arun.png',
  },
  {
    id: 'm-ai-6',
    name: 'Kishan S',
    role: 'Assistant Vice President, Data & AI',
    company: 'EXL',
    track: 'ai',
    trackLabel: 'Artificial Intelligence',
    initials: 'KS',
    highlight: 'Enterprise AI Operations',
    bio: 'Guiding global analytics transformation, financial data modeling, and enterprise risk intelligence.',
    topics: ['Fintech AI Applications', 'Executive Data Strategy', 'Consulting Readiness'],
    sessionsTaken: 12,
    color: 'bg-[#1961e6]',
    image: './images/mentors/kishan-s.png',
  },
  {
    id: 'm-ai-7',
    name: 'Karthick Nethaji Kaleeswaran',
    role: 'Director of AI Product Management',
    company: 'HCLTech',
    track: 'ai',
    trackLabel: 'Artificial Intelligence',
    initials: 'KK',
    highlight: 'AI Product Strategy & Roadmap',
    bio: 'Spearheading product vision for enterprise cognitive solutions and applied AI software suites.',
    topics: ['Product Management for AI', 'Validating AI Business Value', 'Product Roadmapping'],
    sessionsTaken: 6,
    color: 'bg-[#1961e6]',
    image: './images/mentors/karthick-nethaji-kaleeswaran.png',
  },
  {
    id: 'm-ai-8',
    name: 'Amudha Murugesan',
    role: 'Director, AI Managed Services',
    company: 'Vendasta',
    track: 'ai',
    trackLabel: 'Artificial Intelligence',
    initials: 'AM',
    highlight: 'AI Services & Scaling',
    bio: 'Leads AI service delivery and customer enablement for high-growth SaaS ecosystems.',
    topics: ['SaaS Scale-up with AI', 'Operational AI Excellence', 'Customer Experience Automation'],
    sessionsTaken: 5,
    color: 'bg-[#1961e6]',
    image: './images/mentors/amudha-murugesan.png',
  },
  {
    id: 'm-ai-9',
    name: 'Edward Satish C',
    role: 'Head of Digital Tech & Automation AI',
    company: 'WPP Production',
    track: 'ai',
    trackLabel: 'Artificial Intelligence',
    initials: 'EC',
    highlight: 'Automation AI & Media Tech',
    bio: 'Bridging creative agency automation with bleeding-edge generative media and digital technology.',
    topics: ['Generative Media Tech', 'Creative Automation', 'Next-Gen Content Engines'],
    sessionsTaken: 8,
    color: 'bg-[#1961e6]',
    image: './images/mentors/edward-satish-c.png',
  },

  // --- Human Resources Track ---
  {
    id: 'm-hr-1',
    name: 'Keerthana Arul',
    role: 'Senior HR Business Analyst',
    company: 'Deloitte',
    track: 'hr',
    trackLabel: 'Human Resources',
    initials: 'KA',
    highlight: 'HR Analytics & Talent Ops',
    bio: 'Specializes in talent supply-chain analytics and modern hiring intelligence frameworks.',
    topics: ['Cracking Campus Placements', 'What Recruiters Screen For', 'Resume Decoders'],
    sessionsTaken: 16,
    color: 'bg-[#1961e6]',
    image: './images/mentors/keerthana-arul.png',
  },
  {
    id: 'm-hr-2',
    name: 'Vignesh U',
    role: 'Senior Talent Acquisition Partner',
    company: 'ADP',
    track: 'hr',
    trackLabel: 'Human Resources',
    initials: 'VU',
    highlight: 'Talent Acquisition & Hiring',
    bio: 'Recruiter with over a decade hiring engineers, engineering managers, and cloud architects.',
    topics: ['Technical Interview Prep', 'Navigating Salary Negotiations', 'Engineering Culture'],
    sessionsTaken: 13,
    color: 'bg-[#1961e6]',
    image: './images/mentors/vignesh-u.png',
  },
  {
    id: 'm-hr-3',
    name: 'Vasanth M',
    role: 'Cluster HR Business Partner',
    company: 'Flipkart',
    track: 'hr',
    trackLabel: 'Human Resources',
    initials: 'VM',
    highlight: 'E-commerce HRBP & Operations',
    bio: 'Manages high-volume talent development and leadership scaling for India premier e-commerce ecosystem.',
    topics: ['High-Growth Culture', 'First 90 Days at Work', 'Leadership Transitions'],
    sessionsTaken: 10,
    color: 'bg-[#1961e6]',
    image: './images/mentors/vasanth-m.png',
  },
  {
    id: 'm-hr-4',
    name: 'Reshma Subash',
    role: 'Senior Talent Acquisition Specialist',
    company: 'IBM',
    track: 'hr',
    trackLabel: 'Human Resources',
    initials: 'RS',
    highlight: 'Tech Recruiting & Culture',
    bio: 'Sourcing and onboarding talent for IBM cloud, consulting, and cybersecurity divisions.',
    topics: ['Global Enterprise Sourcing', 'LinkedIn Profile Optimization', 'Behavioral Interviews'],
    sessionsTaken: 12,
    color: 'bg-[#1961e6]',
    image: './images/mentors/reshma-subash.png',
  },
  {
    id: 'm-hr-5',
    name: 'Ayush Ranjan',
    role: 'Human Resources Business Partner',
    company: 'NielsenIQ',
    track: 'hr',
    trackLabel: 'Human Resources',
    initials: 'AR',
    highlight: 'Corporate People Strategy',
    bio: 'Driving HR business partnerships, talent metrics, and executive performance coaching.',
    topics: ['People Operations Scaling', 'Competency Mapping', 'HR in Multinational Firms'],
    sessionsTaken: 8,
    color: 'bg-[#1961e6]',
    image: './images/mentors/ayush-ranjan-hr.png',
  },
  {
    id: 'm-hr-6',
    name: 'Pavithran Sivakumar',
    role: 'Senior Talent Acquisition Specialist',
    company: 'Accenture',
    track: 'hr',
    trackLabel: 'Human Resources',
    initials: 'PS',
    highlight: 'Campus to Corporate Transition',
    bio: 'Dedicated to helping campus students understand corporate communication and onboarding standards.',
    topics: ['Campus to Corporate Shift', 'Overcoming Imposter Syndrome', 'Interview Do’s & Don’ts'],
    sessionsTaken: 15,
    color: 'bg-[#1961e6]',
    image: './images/mentors/pavithran-sivakumar.png',
  },
  {
    id: 'm-hr-7',
    name: 'Shaffiullah S',
    role: 'HR Business Partner',
    company: 'TCS',
    track: 'hr',
    trackLabel: 'Human Resources',
    initials: 'SS',
    highlight: 'Workforce Planning & People Dev',
    bio: 'Guiding thousands of young engineers through structured capability building and mentorship.',
    topics: ['Career Pathing in Large IT', 'Continuous Upskilling', 'Performance Evaluations'],
    sessionsTaken: 9,
    color: 'bg-[#1961e6]',
    image: './images/mentors/shaffiullah-s.png',
  },
  {
    id: 'm-hr-8',
    name: 'Roshini Karunakaran',
    role: 'Senior Executive Talent Acquisition',
    company: 'Wipro',
    track: 'hr',
    trackLabel: 'Human Resources',
    initials: 'RK',
    highlight: 'Engineering Hiring & Sourcing',
    bio: 'Specialist in early-career engineering recruitment, skill-matrix assessments, and hiring operations.',
    topics: ['Acing Coding Interviews', 'Soft Skills for Engineers', 'Campus Selection Process'],
    sessionsTaken: 11,
    color: 'bg-[#1961e6]',
    image: './images/mentors/roshini-karunakaran.png',
  },
  {
    id: 'm-hr-9',
    name: 'Saravana Kumar',
    role: 'Talent Acquisition Lead',
    company: 'UST',
    track: 'hr',
    trackLabel: 'Human Resources',
    initials: 'SK',
    highlight: 'Global IT Talent Strategy',
    bio: 'Leads digital tech sourcing and lateral hiring strategies for cloud and enterprise software engineering.',
    topics: ['Lateral vs Freshers Hiring', 'Tech Stack Demands', 'Building Professional Networks'],
    sessionsTaken: 14,
    color: 'bg-[#1961e6]',
    image: './images/mentors/saravana-kumar.png',
  },

  // --- Entrepreneur Track ---
  {
    id: 'm-ent-1',
    name: 'Rakesh R',
    role: 'Co-Founder and CEO',
    company: 'Aptahire',
    track: 'entrepreneur',
    trackLabel: 'Founders & Startups',
    initials: 'RR',
    highlight: 'Early-stage Venture Building',
    bio: 'Bootstrapped and scaled hiring tech platforms serving rapid-growth startups across India.',
    topics: ['Finding Product-Market Fit', 'Bootstrapping vs VC Funding', 'First 10 Hires'],
    sessionsTaken: 18,
    color: 'bg-[#1961e6]',
    image: './images/mentors/rakesh-r-aptahire.png',
  },
  {
    id: 'm-ent-2',
    name: 'Nithya Rajasekar',
    role: 'Founder & CEO',
    company: 'Unitive Technologies',
    track: 'entrepreneur',
    trackLabel: 'Founders & Startups',
    initials: 'NR',
    highlight: 'Tech Product Entrepreneurship',
    bio: 'Serial entrepreneur building developer tooling and enterprise SaaS products.',
    topics: ['Validating SaaS Ideas', 'Building in Public', 'Sales for Introverted Engineers'],
    sessionsTaken: 11,
    color: 'bg-[#1961e6]',
    image: './images/mentors/nithya-rajasekar-unitive.png',
  },
  {
    id: 'm-ent-3',
    name: 'Balachander G',
    role: 'Founder & Director',
    company: 'BookWater',
    track: 'entrepreneur',
    trackLabel: 'Founders & Startups',
    initials: 'BG',
    highlight: 'CleanTech & IoT Systems',
    bio: 'Building IoT-enabled water delivery networks and sustainable urban utility hardware.',
    topics: ['Hardware & IoT Startups', 'Sustainability Ventures', 'Managing Supply Chains'],
    sessionsTaken: 7,
    color: 'bg-[#1961e6]',
    image: './images/mentors/balachander-g.png',
  },
  {
    id: 'm-ent-4',
    name: 'Pinku B',
    role: 'Founder & CEO',
    company: 'Taxina',
    track: 'entrepreneur',
    trackLabel: 'Founders & Startups',
    initials: 'PB',
    highlight: 'Fintech & Mobility Startups',
    bio: 'Building urban mobility solutions and decentralized fintech payment integration models.',
    topics: ['Mobility Tech Platforms', 'Fintech Unit Economics', 'Customer Acquisition Cost'],
    sessionsTaken: 8,
    color: 'bg-[#1961e6]',
    image: './images/mentors/pinku-b.png',
  },
  {
    id: 'm-ent-5',
    name: 'Ayush Ranjan',
    role: 'CEO & Mentor',
    company: 'Vibrant Education',
    track: 'entrepreneur',
    trackLabel: 'Founders & Startups',
    initials: 'AR',
    highlight: 'EdTech & Skill Building',
    bio: 'Educator and entrepreneur scaling student enablement programs and experiential learning.',
    topics: ['EdTech Business Models', 'Student Entrepreneurship', 'Scaling Offline-Online Hybrids'],
    sessionsTaken: 10,
    color: 'bg-[#1961e6]',
    image: './images/mentors/ayush-ranjan-vibrant.png',
  },
  {
    id: 'm-ent-6',
    name: 'Senthil K Chinnasamy',
    role: 'Investor, Partner — Strategy & Growth',
    company: 'Varam.app',
    track: 'entrepreneur',
    trackLabel: 'Founders & Startups',
    initials: 'SC',
    highlight: 'Venture Strategy & Scale',
    bio: 'Active early-stage angel investor and startup operator guiding scaling ventures.',
    topics: ['Growth Playbooks', 'Evaluating Startup Traction', 'Fundraising Realities'],
    sessionsTaken: 12,
    color: 'bg-[#1961e6]',
    image: './images/mentors/senthil-k-chinnasamy.png',
  },
  {
    id: 'm-ent-7',
    name: 'Siraj M.K',
    role: 'Managing Partner',
    company: 'Pathfinder',
    track: 'entrepreneur',
    trackLabel: 'Founders & Startups',
    initials: 'SM',
    highlight: 'Business Incubation & Advisory',
    bio: 'Consultant and enterprise mentor advising early-stage founders on corporate governance and market entry.',
    topics: ['Go-to-Market Strategy', 'Navigating Regulatory Frameworks', 'Founder Resilience'],
    sessionsTaken: 9,
    color: 'bg-[#1961e6]',
    image: './images/mentors/siraj-m-k.png',
  },
  {
    id: 'm-ent-8',
    name: 'Sudarsan Babu',
    role: 'Founder & CEO',
    company: 'Pauket',
    track: 'entrepreneur',
    trackLabel: 'Founders & Startups',
    initials: 'SB',
    highlight: 'Consumer Tech & SaaS',
    bio: 'Creating viral consumer mobile apps and social micro-commerce platforms.',
    topics: ['Consumer Growth Hacking', 'UI/UX That Converts', 'From College Hackathon to Startup'],
    sessionsTaken: 14,
    color: 'bg-[#1961e6]',
    image: './images/mentors/sudarsan-babu.png',
  },
  {
    id: 'm-ent-9',
    name: 'Selventhiran Kathiresan',
    role: 'Co Founder',
    company: 'Arthamandapam',
    track: 'entrepreneur',
    trackLabel: 'Founders & Startups',
    initials: 'SK',
    highlight: 'Cultural & Tech Ventures',
    bio: 'Co-founder blending digital platforms with cultural commerce and decentralized creator networks.',
    topics: ['Niche Market Penetration', 'Building Mission-Driven Brands', 'Community-Led Growth'],
    sessionsTaken: 7,
    color: 'bg-[#1961e6]',
    image: './images/mentors/selventhiran-kathiresan.png',
  },

  // --- Gov & Angel Track ---
  {
    id: 'm-gov-1',
    name: 'Rakesh R',
    role: 'VP, Promotions & Facilitation',
    company: 'ELCOT',
    track: 'gov',
    trackLabel: 'Gov & Policy',
    initials: 'RR',
    highlight: 'State IT Ecosystem & Infrastructure',
    bio: 'Fosters state-level technology policy, IT corridors, and academic incubation centers.',
    topics: ['State Incubation Grants', 'Public Policy in Tech', 'Tier-2/3 City Opportunities'],
    sessionsTaken: 8,
    color: 'bg-[#1961e6]',
    image: './images/mentors/rakesh-r-elcot.png',
  },
  {
    id: 'm-gov-2',
    name: 'Nithya Rajasekar',
    role: 'Vice President & Chief of Staff',
    company: 'StartupTN',
    track: 'gov',
    trackLabel: 'Gov & Policy',
    initials: 'NR',
    highlight: 'Startup Policy & Incubation',
    bio: 'Spearheading state government initiatives to fund and support student founders across 500+ colleges.',
    topics: ['Government Grants for Students', 'Incubator Access', 'State Innovation Ecosystem'],
    sessionsTaken: 19,
    color: 'bg-[#1961e6]',
    image: './images/mentors/nithya-rajasekar-startuptn.png',
  },
  {
    id: 'm-gov-3',
    name: 'Dharanidharan Sivasamy',
    role: 'Foreign Direct Investment Officer',
    company: 'hub.brussels',
    track: 'gov',
    trackLabel: 'Gov & Policy',
    initials: 'DS',
    highlight: 'Global Trade & FDI Policy',
    bio: 'Advising European and Indian trade delegations on international startup expansion.',
    topics: ['Global Mobility for Engineers', 'International Market Entry', 'Diplomacy in Tech'],
    sessionsTaken: 6,
    color: 'bg-[#1961e6]',
    image: './images/mentors/dharanidharan-sivasamy.png',
  },
  {
    id: 'm-gov-4',
    name: 'Rajan BL',
    role: 'Vice President — Tamil Nadu Startup & AI Ecosystem',
    company: 'StartupTN',
    track: 'gov',
    trackLabel: 'Gov & Policy',
    initials: 'RB',
    highlight: 'State AI & Startup Missions',
    bio: 'Directing statewide AI innovation corridors and public-private industry accelerator programs.',
    topics: ['State Startup Grants', 'Emerging Tech Public Policy', 'Incubator Networks'],
    sessionsTaken: 13,
    color: 'bg-[#1961e6]',
    image: './images/mentors/rajan-bl.png',
  },
  {
    id: 'm-gov-5',
    name: 'Nikunj Panchal',
    role: 'Assistant Vice President',
    company: 'StartupTN',
    track: 'gov',
    trackLabel: 'Gov & Policy',
    initials: 'NP',
    highlight: 'Incubation & Seed Grants',
    bio: 'Evaluating early-stage grant applications and student founder incubation readiness.',
    topics: ['Writing Winning Grant Proposals', 'Government Seed Funds', 'Campus Pitch Competitions'],
    sessionsTaken: 11,
    color: 'bg-[#1961e6]',
    image: './images/mentors/nikunj-panchal.png',
  },
  {
    id: 'm-gov-6',
    name: 'Rajsekar Sivasamy',
    role: 'Project Associate',
    company: 'StartupTN',
    track: 'gov',
    trackLabel: 'Gov & Policy',
    initials: 'RS',
    highlight: 'Campus Ecosystem Outreach',
    bio: 'Facilitating student entrepreneurship awareness drives across higher education institutions.',
    topics: ['Student Innovation Hubs', 'Accessing State Labs', 'College Startup Cells'],
    sessionsTaken: 9,
    color: 'bg-[#1961e6]',
    image: './images/mentors/rajsekar-sivasamy.png',
  },
  {
    id: 'm-gov-7',
    name: 'Raghavender R',
    role: 'Angel Investor',
    company: 'Angel Network',
    track: 'gov',
    trackLabel: 'Gov & Angel Investors',
    initials: 'RR',
    highlight: 'Early-stage Venture Backing',
    bio: 'Angel investor backing high-conviction founders solving enterprise SaaS and digital logistics problems.',
    topics: ['What Angels Look For in First Pitches', 'Cap Table Essentials', 'Market Validation'],
    sessionsTaken: 10,
    color: 'bg-[#1961e6]',
    image: './images/mentors/raghavender-r.png',
  },
  {
    id: 'm-gov-8',
    name: 'Dr Prabhu Venugopal',
    role: 'Angel Investor & Syndicate Lead',
    company: 'Angel Network',
    track: 'gov',
    trackLabel: 'Gov & Angel Investors',
    initials: 'PV',
    highlight: 'Pre-Seed / Seed Angel Backing',
    bio: 'Active angel investor with 25+ portfolio bets across healthcare, AI, and developer tools.',
    topics: ['How Angels Read Pitch Decks', 'Cap Table Hygiene', 'Valuation Realities'],
    sessionsTaken: 15,
    color: 'bg-[#1961e6]',
    image: './images/mentors/dr-prabhu-venugopal.png',
  },
  {
    id: 'm-gov-9',
    name: 'Tarun Billa',
    role: 'Angel Investor',
    company: 'Private Syndicate',
    track: 'gov',
    trackLabel: 'Gov & Angel Investors',
    initials: 'TB',
    highlight: 'Early Growth & Syndicate Investing',
    bio: 'Angel syndicate member supporting tech-enabled founders during pre-seed and angel rounds.',
    topics: ['Preparing for Due Diligence', 'Term Sheets 101', 'Founder-Investor Relationships'],
    sessionsTaken: 8,
    color: 'bg-[#1961e6]',
    image: './images/mentors/tarun-billa.png',
  },

  // --- IoT & Cybersecurity Track ---
  {
    id: 'm-cyb-1',
    name: 'Vinod Kumar',
    role: 'Senior Application Developer',
    company: 'UPS',
    track: 'cyber',
    trackLabel: 'IoT & Cybersecurity',
    initials: 'VK',
    highlight: 'Logistics Systems & IoT Architecture',
    bio: 'Building enterprise tracking networks and resilient supply-chain IoT edge infrastructure.',
    topics: ['Edge Computing & IoT', 'Supply Chain Telemetry', 'Embedded Systems Engineering'],
    sessionsTaken: 7,
    color: 'bg-[#1961e6]',
    image: './images/mentors/vinod-kumar.png',
  },
  {
    id: 'm-cyb-2',
    name: 'Arivukkarasan Raja',
    role: 'Director',
    company: 'AstraZeneca',
    track: 'cyber',
    trackLabel: 'IoT & Cybersecurity',
    initials: 'AR',
    highlight: 'Pharma Tech, IoT & Infrastructure',
    bio: 'Leading enterprise cloud compliance and medical device connectivity for life sciences.',
    topics: ['HealthTech Security', 'Regulatory Compliance & GxP', 'Enterprise Architecture'],
    sessionsTaken: 10,
    color: 'bg-[#1961e6]',
    image: './images/mentors/arivukkarasan-raja.png',
  },
  {
    id: 'm-cyb-3',
    name: 'Abishek R',
    role: 'Technical Lead',
    company: 'HCLTech',
    track: 'cyber',
    trackLabel: 'IoT & Cybersecurity',
    initials: 'AR',
    highlight: 'SecOps & Embedded Security',
    bio: 'Leading vulnerability assessments, secure firmware development, and IoT device hardening.',
    topics: ['Embedded System Security', 'Penetration Testing Essentials', 'Securing Connected Devices'],
    sessionsTaken: 8,
    color: 'bg-[#1961e6]',
    image: './images/mentors/abishek-r.png',
  },
  {
    id: 'm-cyb-4',
    name: 'Prasath Jayasundar',
    role: 'Senior Cybersecurity Engineer',
    company: 'PayPal',
    track: 'cyber',
    trackLabel: 'IoT & Cybersecurity',
    initials: 'PJ',
    highlight: 'Financial Cyber Defense & SOC',
    bio: 'Protects critical financial rails from sophisticated multi-vector attacks and breach threats.',
    topics: ['Fintech Security Standards', 'Ethical Hacking & Bug Bounties', 'SOC Analyst Careers'],
    sessionsTaken: 12,
    color: 'bg-[#1961e6]',
    image: './images/mentors/prasath-jayasundar.png',
  },
  {
    id: 'm-cyb-5',
    name: 'Aravindh Raj',
    role: 'Cyber Security Manager',
    company: 'Northern Lights',
    track: 'cyber',
    trackLabel: 'IoT & Cybersecurity',
    initials: 'AR',
    highlight: 'Enterprise Threat Intelligence',
    bio: 'Managing cybersecurity operations, incident response, and cloud perimeter defense for critical platforms.',
    topics: ['Incident Response In Action', 'Threat Hunting Techniques', 'Certifications (CEH, OSCP, CISSP)'],
    sessionsTaken: 9,
    color: 'bg-[#1961e6]',
    image: './images/mentors/aravindh-raj.png',
  },
  {
    id: 'm-cyb-6',
    name: 'Muhamadu Mansur R',
    role: 'Technology Lead',
    company: 'Infosys',
    track: 'cyber',
    trackLabel: 'IoT & Cybersecurity',
    initials: 'MM',
    highlight: 'Cloud Security & IoT Networks',
    bio: 'Hands-on architect designing cloud perimeter defense and identity systems for global banks.',
    topics: ['Cloud Security Posture (CSPM)', 'Zero-Trust Architecture', 'Security Certifications'],
    sessionsTaken: 11,
    color: 'bg-[#1961e6]',
    image: './images/mentors/muhamadu-mansur-r.png',
  },
];

// ============================================================================
// HERO MENTORS: 8 BALANCED & BILATERALLY SYMMETRICAL CARDS ACROSS THE X-AXIS
// ============================================================================
const HERO_MENTORS = [
  // 1. Center Front (Dominant Focal Anchor - Ford Chief Technical AI Architect)
  {
    cardId: 'hero-center-front',
    name: 'Senthilkumar Viswanathan',
    role: 'Chief Technical AI Architect',
    company: 'Ford Motor Company',
    trackLabel: 'Artificial Intelligence',
    image: './images/mentors/senthilkumar-viswanathan.png',
    pos: {
      left: '52%',
      top: '58%',
      sizeClass: 'w-28 h-38 sm:w-36 sm:h-48 md:w-44 md:h-58',
      zIndex: 30,
      floatClass: 'float-card-1',
    }
  },
  // 2. Center Back (Behind Anchor - Verizon Director AI Science)
  {
    cardId: 'hero-center-top',
    name: 'Bharathi Ravindran',
    role: 'Director, AI Science',
    company: 'Verizon',
    trackLabel: 'Artificial Intelligence',
    image: './images/mentors/bharathi-ravindran.png',
    pos: {
      left: '46%',
      top: '34%',
      sizeClass: 'w-24 h-32 sm:w-30 sm:h-40 md:w-36 md:h-46',
      zIndex: 10,
      floatClass: 'float-card-2',
    }
  },
  // 3. Left Inner (Ayush Ranjan - Vibrant / Hunch CEO) -> Sits below Creators badge
  {
    cardId: 'hero-left-inner',
    name: 'Ayush Ranjan',
    role: 'Founder & CEO',
    company: 'Vibrant / Hunch',
    trackLabel: 'Founders & Startups',
    image: './images/mentors/ayush-ranjan-vibrant.png',
    pos: {
      left: '31%',
      top: '47%',
      sizeClass: 'w-20 h-28 sm:w-26 sm:h-36 md:w-32 md:h-42',
      zIndex: 20,
      floatClass: 'float-card-3',
    }
  },
  // 4. Right Inner (Rajsekar Sivasamy - Amazon AWS Lead) -> Sits below Founders badge (Exact Mirror of Left Inner)
  {
    cardId: 'hero-right-inner',
    name: 'Rajsekar Sivasamy',
    role: 'Senior Engineering Lead',
    company: 'Amazon AWS',
    trackLabel: 'IoT & Cybersecurity',
    image: './images/mentors/rajsekar-sivasamy.png',
    pos: {
      left: '69%',
      top: '47%',
      sizeClass: 'w-20 h-28 sm:w-26 sm:h-36 md:w-32 md:h-42',
      zIndex: 20,
      floatClass: 'float-card-3',
    }
  },
  // 5. Left Lower (Nithya Rajasekar - StartupTN Evangelist) -> Nestled below Left Inner
  {
    cardId: 'hero-left-lower',
    name: 'Nithya Rajasekar',
    role: 'Lead Innovation Evangelist',
    company: 'StartupTN',
    trackLabel: 'Gov & Angel Investors',
    image: './images/mentors/nithya-rajasekar-startuptn.png',
    pos: {
      left: '39%',
      top: '68%',
      sizeClass: 'w-16 h-22 sm:w-20 sm:h-28 md:w-24 md:h-32',
      zIndex: 25,
      floatClass: 'float-card-1',
    }
  },
  // 6. Right Lower (Muhamadu Mansur R - Infosys Lead) -> Nestled below Right Inner
  {
    cardId: 'hero-right-lower',
    name: 'Muhamadu Mansur R',
    role: 'Technology Lead',
    company: 'Infosys',
    trackLabel: 'IoT & Cybersecurity',
    image: './images/mentors/muhamadu-mansur-r.png',
    pos: {
      left: '73%',
      top: '64%',
      sizeClass: 'w-16 h-22 sm:w-20 sm:h-28 md:w-24 md:h-32',
      zIndex: 25,
      floatClass: 'float-card-1',
    }
  },
  // 7. Far Left Wing (Dr. Prabhu Venugopal - Microsoft Principal Data Scientist) -> Outer High Tip
  {
    cardId: 'hero-left-wing',
    name: 'Dr. Prabhu Venugopal',
    role: 'Principal Data Scientist',
    company: 'Microsoft',
    trackLabel: 'Artificial Intelligence',
    image: './images/mentors/dr-prabhu-venugopal.png',
    pos: {
      left: '19%',
      top: '33%',
      sizeClass: 'w-15 h-20 sm:w-18 sm:h-24 md:w-22 md:h-30',
      zIndex: 15,
      floatClass: 'float-card-2',
    }
  },
  // 8. Far Right Wing (Tarun Billa - Angel Investor) -> Outer High Tip (Exact Mirror of Far Left Wing)
  {
    cardId: 'hero-right-wing',
    name: 'Tarun Billa',
    role: 'Angel Investor',
    company: 'Private Syndicate',
    trackLabel: 'Founders & Startups',
    image: './images/mentors/tarun-billa.png',
    pos: {
      left: '81%',
      top: '33%',
      sizeClass: 'w-15 h-20 sm:w-18 sm:h-24 md:w-22 md:h-30',
      zIndex: 15,
      floatClass: 'float-card-2',
    }
  }
];

// ============================================================================
// LOGO COMPONENT (Handshake Icon + Clean Brand Typography)
// ============================================================================
function MentorCampusLogo({ className = "h-8 sm:h-9" }) {
  return (
    <div className="inline-flex items-center gap-2.5">
      <img
        src="./Mentor Campus Handshake Logo.png"
        alt="MentorCampus"
        className={`${className} w-auto object-contain transition-transform duration-200 hover:scale-105 flex-shrink-0`}
        onError={(e) => {
          if (!e.target.dataset.triedFallback) {
            e.target.dataset.triedFallback = 'true';
            e.target.src = './images/Mentor Campus Handshake Logo.png';
          }
        }}
      />
      <span className="font-extrabold text-lg sm:text-xl tracking-tight text-[#0b192c] leading-none">
        Mentor<span className="text-[#1961e6]">Campus</span>
      </span>
    </div>
  );
}

// ============================================================================
// ANIMATED NAVIGATION PILLS (Exact Sub-Pixel Precision & Sliding Capsule)
// ============================================================================
function AnimatedNavPills({ activeNav, onNavClick }) {
  const navItems = [
    { label: 'Home', section: 'home' },
    { label: 'About', section: 'about' },
    { label: 'How it works', section: 'how-it-works' },
    { label: 'Benefits', section: 'benefits' },
    { label: 'What is MentorCampus', section: 'what-is-mentorcampus' },
    { label: 'How to join', section: 'how-to-join' },
  ];

  const containerRef = useRef(null);
  const btnRefs = useRef({});
  const [indicatorStyle, setIndicatorStyle] = useState({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    opacity: 0,
    isReady: false,
  });

  const updateIndicator = () => {
    const activeBtn = btnRefs.current[activeNav];
    if (activeBtn && containerRef.current) {
      const navRect = containerRef.current.getBoundingClientRect();
      const btnRect = activeBtn.getBoundingClientRect();
      setIndicatorStyle((prev) => ({
        left: btnRect.left - navRect.left,
        top: btnRect.top - navRect.top,
        width: btnRect.width,
        height: btnRect.height,
        opacity: 1,
        isReady: prev.opacity > 0,
      }));
    }
  };

  useEffect(() => {
    updateIndicator();
    const rafId = requestAnimationFrame(updateIndicator);
    const timer1 = setTimeout(updateIndicator, 50);
    const timer2 = setTimeout(updateIndicator, 150);

    window.addEventListener('resize', updateIndicator);
    if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
      document.fonts.ready.then(updateIndicator);
    }

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timer1);
      clearTimeout(timer2);
      window.removeEventListener('resize', updateIndicator);
    };
  }, [activeNav]);

  return (
    <nav
      ref={containerRef}
      aria-label="Main Navigation"
      className="relative hidden lg:flex items-center bg-[#eaecef] p-1 rounded-full text-xs font-semibold text-gray-600 shadow-inner px-1.5"
    >
      {/* Sliding Active Pill Indicator */}
      <span
        className="absolute top-0 left-0 rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.04)] pointer-events-none nav-pill-indicator"
        style={{
          transform: `translate3d(${indicatorStyle.left}px, ${indicatorStyle.top}px, 0)`,
          width: `${indicatorStyle.width}px`,
          height: `${indicatorStyle.height}px`,
          opacity: indicatorStyle.opacity,
          transition: indicatorStyle.isReady
            ? 'transform 320ms cubic-bezier(0.16, 1, 0.3, 1), width 320ms cubic-bezier(0.16, 1, 0.3, 1), height 320ms cubic-bezier(0.16, 1, 0.3, 1), opacity 180ms ease'
            : 'opacity 180ms ease',
        }}
        aria-hidden="true"
      />

      {navItems.map((item) => {
        const isActive = activeNav === item.label;
        return (
          <button
            key={item.label}
            ref={(el) => (btnRefs.current[item.label] = el)}
            onClick={() => onNavClick(item.label, item.section)}
            className={`relative z-10 px-2.5 xl:px-4 py-1.5 rounded-full transition-colors duration-200 cursor-pointer select-none text-[11px] xl:text-[12px] whitespace-nowrap ${
              isActive
                ? 'text-gray-950 font-bold'
                : 'text-gray-600 hover:text-gray-950 font-medium'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}

// ============================================================================
// MARQUEE MENTOR CARD (Strictly Brand Blue & Pure White, No Non-Brand Colors)
// ============================================================================
function MentorMarqueeCard({ mentor, onSelect }) {
  return (
    <div
      onClick={() => onSelect(mentor)}
      className="w-[min(86vw,356px)] sm:w-[356px] flex flex-col flex-shrink-0 bg-white rounded-2xl p-4 sm:p-5 border border-gray-200 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_16px_36px_rgba(25,97,230,0.12)] hover:border-[#1961e6]/60 transition-all duration-300 group cursor-pointer select-none card-sheen"
    >
      <div className="flex items-center gap-3.5 mb-3.5">
        {mentor.image ? (
          <img
            src={mentor.image}
            alt={mentor.name}
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover object-top border-2 border-[#1961e6]/25 shadow-sm flex-shrink-0 bg-gray-50"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = './images/mentors/mentor-campus-logo.png';
            }}
          />
        ) : (
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#eff5ff] border-2 border-[#1961e6]/25 flex items-center justify-center font-bold text-[#1961e6] text-base flex-shrink-0">
            {mentor.initials}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h4 className="font-bold text-gray-950 text-sm sm:text-[15px] leading-snug truncate group-hover:text-[#1961e6] transition-colors">
            {mentor.name}
          </h4>
          <p className="text-xs font-medium text-gray-600 truncate mt-0.5">{mentor.role}</p>
          <p className="text-[11px] font-semibold text-[#1961e6] mt-1">
            {mentor.sessionsTaken}+ sessions
          </p>
        </div>
      </div>

      <p className="text-xs text-gray-600 leading-relaxed line-clamp-2 min-h-[2.45rem] mb-4">
        {mentor.bio}
      </p>

      <div className="mt-auto flex items-center justify-between gap-3 pt-3.5 border-t border-gray-100">
        <span className="px-3 py-1 rounded-full bg-[#eff5ff] text-[#1961e6] font-semibold text-[11px] border border-[#1961e6]/20 whitespace-nowrap flex-shrink-0 leading-none">
          {mentor.trackLabel}
        </span>
        <span className="text-[#1961e6] font-bold text-[11px] inline-flex items-center gap-1 whitespace-nowrap flex-shrink-0 group-hover:translate-x-0.5 transition-transform">
          <span>View Profile</span>
          <span aria-hidden="true">→</span>
        </span>
      </div>
    </div>
  );
}

// ============================================================================
// ADMIN PANEL: STORAGE KEYS, INITIAL SEEDS & UTILITIES (Pure Brand Palette)
// ============================================================================
const ADMIN_STORAGE_KEYS = {
  mentors: 'mc_admin_mentors_v1',
  applications: 'mc_admin_applications_v1',
  sessions: 'mc_admin_sessions_v1',
  formats: 'mc_admin_formats_v1',
  testimonials: 'mc_admin_testimonials_v1',
  settings: 'mc_admin_settings_v1',
  admins: 'mc_admin_users_v1',
  currentAdmin: 'mc_current_admin_v1',
  auth: 'mc_admin_auth_v1',
};

const INITIAL_ADMINS = [
  {
    id: 'adm-owner',
    name: 'Primary Administrator',
    email: 'admin@mentorcampus.in',
    password: 'admin123',
    role: 'Owner',
    addedAt: '2026-12-01',
  },
];

const INITIAL_APPLICATIONS = [
  {
    id: 'app-101',
    name: 'Dr. K. Jayasundar',
    institution: 'PSG College of Technology',
    email: 'placements@psgtech.edu',
    phone: '+91 98422 41102',
    role: 'college',
    preferredTrack: 'Technology & AI',
    status: 'Approved',
    submittedAt: '2026-12-14',
    notes: 'Onboarding confirmed for 450 final-year students across CSE & AI.',
  },
  {
    id: 'app-102',
    name: 'Priyadarshini R.',
    institution: 'Coimbatore Institute of Technology',
    email: 'priyadarshini.r@cit.edu.in',
    phone: '+91 97890 33114',
    role: 'student',
    preferredTrack: 'Founders & Startups',
    status: 'Pending',
    submittedAt: '2026-12-19',
    notes: 'Wants to launch the E-Cell MentorCampus student chapter in January.',
  },
  {
    id: 'app-103',
    name: 'Arjun Subramanian',
    institution: 'Anna University, Guindy',
    email: 'arjun.s@au-ceg.edu',
    phone: '+91 94440 88219',
    role: 'student',
    preferredTrack: 'Cloud & Cyber',
    status: 'In Review',
    submittedAt: '2026-12-18',
    notes: 'Requested IoT & Cybersecurity roundtable with AWS engineers.',
  },
  {
    id: 'app-104',
    name: 'Meenakshi Sundaram',
    institution: 'SSN College of Engineering',
    email: 'dean.industry@ssn.edu.in',
    phone: '+91 98401 77620',
    role: 'college',
    preferredTrack: 'Human Resources',
    status: 'Pending',
    submittedAt: '2026-12-20',
    notes: 'Looking for HR mock interview sprints before campus placement week.',
  },
  {
    id: 'app-105',
    name: 'Karthikeyan N.',
    institution: 'Independent · Zoho Corp',
    email: 'karthikeyan.n@zoho.com',
    phone: '+91 99620 55418',
    role: 'mentor',
    preferredTrack: 'Technology & AI',
    status: 'Pending',
    submittedAt: '2026-12-21',
    notes: 'Principal engineer offering bi-weekly office hours on system design.',
  },
  {
    id: 'app-106',
    name: 'Dr. Rameshwaram P.',
    institution: 'Sri Krishna College of Engineering',
    email: 'rameshwaram@skcet.ac.in',
    phone: '+91 94433 10293',
    role: 'college',
    preferredTrack: 'Founders & Startups',
    status: 'Archived',
    submittedAt: '2026-11-28',
    notes: 'Deferred to Summer 2027 academic calendar.',
  },
];

const INITIAL_SESSIONS = [
  {
    id: 'ses-201',
    title: 'Production ML & Autonomous AI Architecture',
    mentorName: 'Senthilkumar Viswanathan',
    track: 'Artificial Intelligence',
    format: 'Expert Talk',
    institution: 'PSG College of Technology',
    date: '2026-12-28',
    time: '10:30 AM IST',
    status: 'Scheduled',
  },
  {
    id: 'ses-202',
    title: 'From Applied Research to Enterprise AI Careers',
    mentorName: 'Bharathi Ravindran',
    track: 'Artificial Intelligence',
    format: 'Roundtable',
    institution: 'Anna University, Guindy',
    date: '2027-01-04',
    time: '04:00 PM IST',
    status: 'Scheduled',
  },
  {
    id: 'ses-203',
    title: 'Zero-to-One Founder Playbook for Student Builders',
    mentorName: 'Ayush Ranjan',
    track: 'Founders & Startups',
    format: 'Office Hours',
    institution: 'Coimbatore Institute of Technology',
    date: '2027-01-08',
    time: '05:30 PM IST',
    status: 'Scheduled',
  },
  {
    id: 'ses-204',
    title: 'Cloud Security & Distributed Architecture Live Q&A',
    mentorName: 'Rajsekar Sivasamy',
    track: 'IoT & Cybersecurity',
    format: 'Expert Talk',
    institution: 'SSN College of Engineering',
    date: '2026-12-19',
    time: '11:00 AM IST',
    status: 'Completed',
  },
  {
    id: 'ses-205',
    title: 'Building Startup Ecosystems with State Support',
    mentorName: 'Nithya Rajasekar',
    track: 'Gov & Angel Investors',
    format: 'Campus Launch',
    institution: 'Kumaraguru College of Technology',
    date: '2027-01-12',
    time: '02:00 PM IST',
    status: 'Scheduled',
  },
];

const INITIAL_SESSION_FORMATS = [
  {
    id: 'expert-talks',
    label: '1:1 Mentorship',
    eyebrow: 'Interactive Experience',
    title: 'Personalized 1:1 Diagnostic Sessions',
    description:
      'Sit down 1-on-1 with industry practitioners who evaluate your portfolio, identify knowledge blindspots, and guide your immediate milestones.',
    duration: '45 - 90 Minutes',
    format: 'Interactive Q&A + Live Teardown',
    attendeeCap: 'Strictly Capped for Quality',
    outcome: 'Direct Takeaways & Action Plan',
    ctaLabel: 'Request this format for your college',
  },
  {
    id: 'masterclasses',
    label: 'Masterclasses',
    eyebrow: 'Interactive Experience',
    title: 'Deep-Dive Technical Masterclasses',
    description:
      'Hands-on architecture workshops exploring real-world tech stacks: production Kubernetes, LLM fine-tuning, and scalable cloud designs.',
    duration: '90 - 120 Minutes',
    format: 'Live Workshop + Code Walkthrough',
    attendeeCap: 'Strictly Capped for Quality',
    outcome: 'Production Blueprints & Repo',
    ctaLabel: 'Request this format for your college',
  },
  {
    id: 'hackathons',
    label: 'Hackathon Sprints',
    eyebrow: 'Interactive Experience',
    title: 'Mentor-Led Hackathons & Sprints',
    description:
      '48-hour build sprints judged by verified venture leads and startup founders with direct interview fast-tracks.',
    duration: '48 Hours',
    format: 'Team Sprint + Mentor Check-ins',
    attendeeCap: 'Strictly Capped for Quality',
    outcome: 'Shipped Prototype & Demo Day',
    ctaLabel: 'Request this format for your college',
  },
  {
    id: 'panels',
    label: 'Executive Panels',
    eyebrow: 'Interactive Experience',
    title: 'C-Suite & Founder Roundtable Panels',
    description:
      'Honest multi-perspective debates on macroeconomic tech shifts, hiring benchmarks, and emerging venture funding.',
    duration: '60 - 90 Minutes',
    format: 'Moderated Fireside + Open Q&A',
    attendeeCap: 'Strictly Capped for Quality',
    outcome: 'Direct Takeaways & Action Plan',
    ctaLabel: 'Request this format for your college',
  },
];

const INITIAL_TESTIMONIALS = [
  {
    id: 'test-1',
    quote:
      "The architecture review with Ford's Chief AI Architect changed how our college hackathon team approached distributed ML. It secured our team three tier-1 offers.",
    author: 'Vignesh S.',
    role: 'AI Track Ambassador · CEG Anna University',
    highlight: false,
  },
  {
    id: 'test-2',
    quote:
      'MentorCampus gave our department a direct bridge to senior leadership at Verizon, AWS, and StartupTN. Student engagement is at an all-time high.',
    author: 'Dr. K. Jayasundar',
    role: 'Dean of Placements · PSG Tech',
    highlight: false,
  },
  {
    id: 'test-3',
    quote:
      'Mentoring through MentorCampus is effortless and impactful. The students are prepared with real questions, making every 45-minute sprint exceptionally valuable.',
    author: 'Senthilkumar V.',
    role: 'Chief Technical AI Architect · Ford',
    highlight: true,
  },
];

const DEFAULT_SITE_SETTINGS = {
  eyebrow: 'WITH A VISION',
  heroCta: 'JOIN MENTORCAMPUS',
  bannerEnabled: false,
  bannerText: 'Spring 2027 Campus Chapter applications are now open — limited institutional seats available.',
  adminEmail: 'admin@mentorcampus.in',
};

const TRACK_LABELS_MAP = {
  ai: 'Artificial Intelligence',
  hr: 'Human Resources',
  entrepreneur: 'Founders & Startups',
  gov: 'Gov & Angel Investors',
  cyber: 'IoT & Cybersecurity',
};

function readStorage(key, fallback) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    // ignore storage quota errors gracefully
  }
}

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function toCSV(rows, columns) {
  const esc = (val) => {
    const str = String(val === undefined || val === null ? '' : val);
    if (/[",\n]/.test(str)) return '"' + str.replace(/"/g, '""') + '"';
    return str;
  };
  const header = columns.map((c) => esc(c.label)).join(',');
  const body = rows.map((row) => columns.map((c) => esc(row[c.key])).join(',')).join('\n');
  return header + '\n' + body;
}

function getBrandStatusClass(status) {
  switch (status) {
    case 'Approved':
    case 'Live':
      return 'bg-[#1961e6] text-white border border-[#1961e6]';
    case 'Scheduled':
    case 'In Review':
      return 'bg-[#eff5ff] text-[#1961e6] border border-[#1961e6]/30';
    case 'Completed':
      return 'bg-[#0b192c] text-white border border-[#0b192c]';
    case 'Pending':
      return 'bg-gray-100 text-gray-800 border border-gray-300';
    default:
      return 'bg-gray-50 text-gray-500 border border-gray-200';
  }
}

// ============================================================================
// ADMIN PANEL COMPONENT (Strictly Brand Blue, Navy, Dark, White & Soft Greys)
// ============================================================================
function MentorCampusAdminPanel({
  mentors,
  setMentors,
  applications,
  setApplications,
  sessions,
  setSessions,
  sessionFormats,
  setSessionFormats,
  testimonials,
  setTestimonials,
  siteSettings,
  setSiteSettings,
  admins,
  setAdmins,
  currentAdmin,
  onExitToSite,
  onLogout,
  onResetDefaults,
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Mentor states
  const [mentorSearch, setMentorSearch] = useState('');
  const [mentorTrackFilter, setMentorTrackFilter] = useState('all');
  const [editingMentor, setEditingMentor] = useState(null);
  const [showMentorForm, setShowMentorForm] = useState(false);
  const [mentorForm, setMentorForm] = useState({
    name: '',
    role: '',
    company: '',
    track: 'ai',
    initials: '',
    highlight: '',
    bio: '',
    topicsText: '',
    sessionsTaken: 1,
    image: '',
    phone: '',
    email: '',
    address: '',
  });
  const [confirmDeleteMentor, setConfirmDeleteMentor] = useState(null);

  // Application states
  const [appSearch, setAppSearch] = useState('');
  const [appStatusFilter, setAppStatusFilter] = useState('all');
  const [appRoleFilter, setAppRoleFilter] = useState('all');
  const [selectedApp, setSelectedApp] = useState(null);
  const [appNoteDraft, setAppNoteDraft] = useState('');

  // Session states
  const [sessionSearch, setSessionSearch] = useState('');
  const [sessionStatusFilter, setSessionStatusFilter] = useState('all');
  const [showSessionForm, setShowSessionForm] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [sessionForm, setSessionForm] = useState({
    title: '',
    mentorName: '',
    track: 'Artificial Intelligence',
    format: 'Expert Talk',
    institution: '',
    date: '',
    time: '10:30 AM IST',
    status: 'Scheduled',
  });

  // Settings draft
  const [settingsDraft, setSettingsDraft] = useState(siteSettings);
  const [confirmReset, setConfirmReset] = useState(false);

  // Admin Access CRUD states
  const [showAdminForm, setShowAdminForm] = useState(false);
  const [editingAdminUser, setEditingAdminUser] = useState(null);
  const [adminUserError, setAdminUserError] = useState('');
  const [adminUserForm, setAdminUserForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Co-Admin',
  });

  // Session Formats CRUD states
  const [showFormatForm, setShowFormatForm] = useState(false);
  const [editingFormat, setEditingFormat] = useState(null);
  const [formatForm, setFormatForm] = useState({
    label: '',
    eyebrow: 'Interactive Experience',
    title: '',
    description: '',
    duration: '45 - 90 Minutes',
    format: 'Interactive Q&A + Live Teardown',
    attendeeCap: 'Strictly Capped for Quality',
    outcome: 'Direct Takeaways & Action Plan',
    ctaLabel: 'Request this format for your college',
  });

  // Testimonials CRUD states
  const [showTestimonialForm, setShowTestimonialForm] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState(null);
  const [testimonialForm, setTestimonialForm] = useState({
    quote: '',
    author: '',
    role: '',
    highlight: false,
  });

  useEffect(() => {
    setSettingsDraft(siteSettings);
  }, [siteSettings]);

  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(window.__mcToastTimer);
    window.__mcToastTimer = window.setTimeout(() => setToast(null), 2800);
  };

  // KPI metrics
  const pendingAppsCount = useMemo(
    () => applications.filter((a) => a.status === 'Pending').length,
    [applications]
  );
  const approvedAppsCount = useMemo(
    () => applications.filter((a) => a.status === 'Approved').length,
    [applications]
  );
  const scheduledSessionsCount = useMemo(
    () => sessions.filter((s) => s.status === 'Scheduled' || s.status === 'Live').length,
    [sessions]
  );
  const totalVerifiedSessions = useMemo(
    () => mentors.reduce((sum, m) => sum + (Number(m.sessionsTaken) || 0), 0),
    [mentors]
  );

  // Track breakdown for Overview bar chart
  const trackDistribution = useMemo(() => {
    const counts = { ai: 0, hr: 0, entrepreneur: 0, gov: 0, cyber: 0 };
    mentors.forEach((m) => {
      if (counts[m.track] !== undefined) counts[m.track] += 1;
    });
    const maxVal = Math.max(1, ...Object.values(counts));
    return Object.keys(counts).map((key) => ({
      id: key,
      label: TRACK_LABELS_MAP[key],
      count: counts[key],
      pct: Math.round((counts[key] / maxVal) * 100),
    }));
  }, [mentors]);

  // Filtered lists
  const filteredMentorsList = useMemo(() => {
    const q = mentorSearch.trim().toLowerCase();
    return mentors.filter((m) => {
      const matchTrack = mentorTrackFilter === 'all' || m.track === mentorTrackFilter;
      const matchQuery =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.company.toLowerCase().includes(q) ||
        (m.email && m.email.toLowerCase().includes(q)) ||
        (m.phone && m.phone.toLowerCase().includes(q)) ||
        (m.address && m.address.toLowerCase().includes(q));
      return matchTrack && matchQuery;
    });
  }, [mentors, mentorSearch, mentorTrackFilter]);

  const filteredAppsList = useMemo(() => {
    const q = appSearch.trim().toLowerCase();
    return applications.filter((a) => {
      const matchStatus = appStatusFilter === 'all' || a.status === appStatusFilter;
      const matchRole = appRoleFilter === 'all' || a.role === appRoleFilter;
      const matchQuery =
        !q ||
        a.name.toLowerCase().includes(q) ||
        a.institution.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q);
      return matchStatus && matchRole && matchQuery;
    });
  }, [applications, appSearch, appStatusFilter, appRoleFilter]);

  const filteredSessionsList = useMemo(() => {
    const q = sessionSearch.trim().toLowerCase();
    return sessions.filter((s) => {
      const matchStatus = sessionStatusFilter === 'all' || s.status === sessionStatusFilter;
      const matchQuery =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.mentorName.toLowerCase().includes(q) ||
        s.institution.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [sessions, sessionSearch, sessionStatusFilter]);

  // Mentor CRUD handlers
  const openAddMentor = () => {
    setEditingMentor(null);
    setMentorForm({
      name: '',
      role: '',
      company: '',
      track: 'ai',
      initials: '',
      highlight: '',
      bio: '',
      topicsText: '',
      sessionsTaken: 1,
      image: '',
      phone: '',
      email: '',
      address: '',
    });
    setShowMentorForm(true);
  };

  const openEditMentor = (mentor) => {
    setEditingMentor(mentor);
    setMentorForm({
      name: mentor.name || '',
      role: mentor.role || '',
      company: mentor.company || '',
      track: mentor.track || 'ai',
      initials: mentor.initials || getInitials(mentor.name),
      highlight: mentor.highlight || '',
      bio: mentor.bio || '',
      topicsText: Array.isArray(mentor.topics) ? mentor.topics.join(', ') : '',
      sessionsTaken: mentor.sessionsTaken || 0,
      image: mentor.image || '',
      phone: mentor.phone || '',
      email: mentor.email || '',
      address: mentor.address || '',
    });
    setShowMentorForm(true);
  };

  const handleMentorImageUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setMentorForm((prev) => ({ ...prev, image: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveMentor = (e) => {
    e.preventDefault();
    const topics = mentorForm.topicsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const payload = {
      id: editingMentor ? editingMentor.id : `m-custom-${Date.now()}`,
      name: mentorForm.name.trim(),
      role: mentorForm.role.trim(),
      company: mentorForm.company.trim(),
      track: mentorForm.track,
      trackLabel: TRACK_LABELS_MAP[mentorForm.track] || 'Artificial Intelligence',
      initials: mentorForm.initials.trim() || getInitials(mentorForm.name),
      highlight: mentorForm.highlight.trim() || TRACK_LABELS_MAP[mentorForm.track],
      bio: mentorForm.bio.trim(),
      topics: topics.length > 0 ? topics : ['Industry Mentorship', 'Career Guidance'],
      sessionsTaken: Math.max(0, Number(mentorForm.sessionsTaken) || 0),
      color: 'bg-[#1961e6]',
      image: mentorForm.image.trim(),
      phone: mentorForm.phone.trim(),
      email: mentorForm.email.trim(),
      address: mentorForm.address.trim(),
    };

    if (editingMentor) {
      setMentors((prev) => prev.map((m) => (m.id === editingMentor.id ? payload : m)));
      showToast(`Updated ${payload.name}`);
    } else {
      setMentors((prev) => [payload, ...prev]);
      showToast(`Added ${payload.name} to directory`);
    }
    setShowMentorForm(false);
    setEditingMentor(null);
  };

  const handleDeleteMentor = (id) => {
    const target = mentors.find((m) => m.id === id);
    setMentors((prev) => prev.filter((m) => m.id !== id));
    setConfirmDeleteMentor(null);
    showToast(target ? `Removed ${target.name}` : 'Mentor removed');
  };

  // Application handlers
  const updateAppStatus = (id, status) => {
    setApplications((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    if (selectedApp && selectedApp.id === id) {
      setSelectedApp((prev) => ({ ...prev, status }));
    }
    showToast(`Application marked as ${status}`);
  };

  const handleDeleteApp = (id) => {
    setApplications((prev) => prev.filter((a) => a.id !== id));
    if (selectedApp && selectedApp.id === id) setSelectedApp(null);
    showToast('Application deleted');
  };

  const handleSaveAppNote = () => {
    if (!selectedApp) return;
    setApplications((prev) =>
      prev.map((a) => (a.id === selectedApp.id ? { ...a, notes: appNoteDraft } : a))
    );
    setSelectedApp((prev) => ({ ...prev, notes: appNoteDraft }));
    showToast('Internal notes saved');
  };

  // Session handlers
  const openAddSession = () => {
    setEditingSession(null);
    setSessionForm({
      title: '',
      mentorName: mentors[0] ? mentors[0].name : '',
      track: 'Artificial Intelligence',
      format: 'Expert Talk',
      institution: '',
      date: new Date().toISOString().slice(0, 10),
      time: '10:30 AM IST',
      status: 'Scheduled',
    });
    setShowSessionForm(true);
  };

  const openEditSession = (ses) => {
    setEditingSession(ses);
    setSessionForm({ ...ses });
    setShowSessionForm(true);
  };

  const handleSaveSession = (e) => {
    e.preventDefault();
    const payload = {
      ...sessionForm,
      id: editingSession ? editingSession.id : `ses-${Date.now()}`,
    };
    if (editingSession) {
      setSessions((prev) => prev.map((s) => (s.id === editingSession.id ? payload : s)));
      showToast('Session updated');
    } else {
      setSessions((prev) => [payload, ...prev]);
      showToast('New session scheduled');
    }
    setShowSessionForm(false);
    setEditingSession(null);
  };

  const handleDeleteSession = (id) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    showToast('Session removed');
  };

  // Export helpers
  const exportMentorsCSV = () => {
    const csv = toCSV(mentors, [
      { key: 'id', label: 'ID' },
      { key: 'name', label: 'Name' },
      { key: 'role', label: 'Role' },
      { key: 'company', label: 'Company' },
      { key: 'trackLabel', label: 'Track' },
      { key: 'sessionsTaken', label: 'Sessions Taken' },
      { key: 'highlight', label: 'Highlight' },
      { key: 'phone', label: 'Phone (Admin Only)' },
      { key: 'email', label: 'Email (Admin Only)' },
      { key: 'address', label: 'Address (Admin Only)' },
    ]);
    downloadFile(csv, 'mentorcampus-mentors.csv', 'text/csv;charset=utf-8;');
    showToast('Exported mentors CSV');
  };

  const exportAppsCSV = () => {
    const csv = toCSV(applications, [
      { key: 'id', label: 'ID' },
      { key: 'name', label: 'Applicant' },
      { key: 'institution', label: 'Institution' },
      { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Phone' },
      { key: 'role', label: 'Role' },
      { key: 'preferredTrack', label: 'Domain' },
      { key: 'status', label: 'Status' },
      { key: 'submittedAt', label: 'Date' },
      { key: 'notes', label: 'Notes' },
    ]);
    downloadFile(csv, 'mentorcampus-applications.csv', 'text/csv;charset=utf-8;');
    showToast('Exported applications CSV');
  };

  const exportAllJSON = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      mentors,
      applications,
      sessions,
      sessionFormats,
      testimonials,
      siteSettings,
      admins: admins.map(({ password, ...safe }) => safe),
    };
    downloadFile(
      JSON.stringify(payload, null, 2),
      'mentorcampus-backup.json',
      'application/json'
    );
    showToast('Downloaded JSON backup');
  };

  // Session Format CRUD handlers
  const openAddFormat = () => {
    setEditingFormat(null);
    setFormatForm({
      label: '',
      eyebrow: 'Interactive Experience',
      title: '',
      description: '',
      duration: '45 - 90 Minutes',
      format: 'Interactive Q&A + Live Teardown',
      attendeeCap: 'Strictly Capped for Quality',
      outcome: 'Direct Takeaways & Action Plan',
      ctaLabel: 'Request this format for your college',
    });
    setShowFormatForm(true);
  };

  const openEditFormat = (fmt) => {
    setEditingFormat(fmt);
    setFormatForm({ ...fmt });
    setShowFormatForm(true);
  };

  const handleSaveFormat = (e) => {
    e.preventDefault();
    const payload = {
      ...formatForm,
      id: editingFormat ? editingFormat.id : `fmt-${Date.now()}`,
      label: formatForm.label.trim(),
      title: formatForm.title.trim(),
      description: formatForm.description.trim(),
    };
    if (editingFormat) {
      setSessionFormats((prev) => prev.map((f) => (f.id === editingFormat.id ? payload : f)));
      showToast(`Updated "${payload.label}" format`);
    } else {
      setSessionFormats((prev) => [...prev, payload]);
      showToast(`Added "${payload.label}" format`);
    }
    setShowFormatForm(false);
    setEditingFormat(null);
  };

  const handleDeleteFormat = (id) => {
    if (sessionFormats.length <= 1) {
      showToast('Keep at least one session format');
      return;
    }
    setSessionFormats((prev) => prev.filter((f) => f.id !== id));
    showToast('Session format removed');
  };

  // Testimonial CRUD handlers
  const openAddTestimonial = () => {
    setEditingTestimonial(null);
    setTestimonialForm({
      quote: '',
      author: '',
      role: '',
      highlight: false,
    });
    setShowTestimonialForm(true);
  };

  const openEditTestimonial = (item) => {
    setEditingTestimonial(item);
    setTestimonialForm({ ...item });
    setShowTestimonialForm(true);
  };

  const handleSaveTestimonial = (e) => {
    e.preventDefault();
    const payload = {
      ...testimonialForm,
      id: editingTestimonial ? editingTestimonial.id : `test-${Date.now()}`,
      quote: testimonialForm.quote.trim(),
      author: testimonialForm.author.trim(),
      role: testimonialForm.role.trim(),
    };
    if (editingTestimonial) {
      setTestimonials((prev) => prev.map((t) => (t.id === editingTestimonial.id ? payload : t)));
      showToast(`Updated quote from ${payload.author}`);
    } else {
      setTestimonials((prev) => [...prev, payload]);
      showToast(`Added testimonial from ${payload.author}`);
    }
    setShowTestimonialForm(false);
    setEditingTestimonial(null);
  };

  const handleDeleteTestimonial = (id) => {
    setTestimonials((prev) => prev.filter((t) => t.id !== id));
    showToast('Testimonial removed');
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    setSiteSettings(settingsDraft);
    showToast('Live site settings saved');
  };

  // Admin Access CRUD handlers
  const openAddAdminUser = () => {
    setEditingAdminUser(null);
    setAdminUserError('');
    setAdminUserForm({
      name: '',
      email: '',
      password: '',
      role: 'Co-Admin',
    });
    setShowAdminForm(true);
  };

  const openEditAdminUser = (adm) => {
    setEditingAdminUser(adm);
    setAdminUserError('');
    setAdminUserForm({
      name: adm.name || '',
      email: adm.email || '',
      password: '',
      role: adm.role || 'Co-Admin',
    });
    setShowAdminForm(true);
  };

  const handleSaveAdminUser = (e) => {
    e.preventDefault();
    setAdminUserError('');
    const emailNorm = adminUserForm.email.trim().toLowerCase();
    const duplicate = admins.find(
      (a) => a.email.toLowerCase() === emailNorm && (!editingAdminUser || a.id !== editingAdminUser.id)
    );
    if (duplicate) {
      setAdminUserError('An admin account with this email already exists.');
      return;
    }
    if (!editingAdminUser && adminUserForm.password.trim().length < 6) {
      setAdminUserError('Password must be at least 6 characters.');
      return;
    }
    if (editingAdminUser && adminUserForm.password.trim().length > 0 && adminUserForm.password.trim().length < 6) {
      setAdminUserError('New password must be at least 6 characters.');
      return;
    }

    if (editingAdminUser) {
      const updated = {
        ...editingAdminUser,
        name: adminUserForm.name.trim(),
        email: emailNorm,
        role: editingAdminUser.id === 'adm-owner' ? 'Owner' : adminUserForm.role,
        password: adminUserForm.password.trim() ? adminUserForm.password.trim() : editingAdminUser.password,
      };
      setAdmins((prev) => prev.map((a) => (a.id === editingAdminUser.id ? updated : a)));
      showToast(`Updated access for ${updated.name}`);
    } else {
      const created = {
        id: `adm-${Date.now()}`,
        name: adminUserForm.name.trim(),
        email: emailNorm,
        password: adminUserForm.password.trim(),
        role: adminUserForm.role,
        addedAt: new Date().toISOString().slice(0, 10),
      };
      setAdmins((prev) => [...prev, created]);
      showToast(`Granted ${created.role} access to ${created.name}`);
    }
    setShowAdminForm(false);
    setEditingAdminUser(null);
  };

  const handleRemoveAdminUser = (adm) => {
    if (adm.id === 'adm-owner') {
      showToast('Primary Owner account cannot be removed');
      return;
    }
    if (currentAdmin && currentAdmin.email && currentAdmin.email.toLowerCase() === adm.email.toLowerCase()) {
      showToast('You cannot remove your own active session');
      return;
    }
    setAdmins((prev) => prev.filter((a) => a.id !== adm.id));
    showToast(`Revoked access for ${adm.name}`);
  };

  const navItems = [
    {
      id: 'overview',
      label: 'Overview',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
        </svg>
      ),
    },
    {
      id: 'mentors',
      label: 'Mentors',
      count: mentors.length,
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      ),
    },
    {
      id: 'applications',
      label: 'Applications',
      badge: pendingAppsCount > 0 ? pendingAppsCount : null,
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
      ),
    },
    {
      id: 'sessions',
      label: 'Sessions',
      count: sessions.length,
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      ),
    },
    {
      id: 'formats',
      label: 'Session Formats',
      count: sessionFormats.length,
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <line x1="3" y1="10" x2="21" y2="10" />
          <line x1="9" y1="15" x2="15" y2="15" />
        </svg>
      ),
    },
    {
      id: 'testimonials',
      label: 'Testimonials',
      count: testimonials.length,
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      ),
    },
    {
      id: 'settings',
      label: 'Settings & Data',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      ),
    },
  ];

  const tabMeta = {
    overview: { title: 'Dashboard Overview', subtitle: 'Real-time snapshot of MentorCampus mentors, chapters & sessions.' },
    mentors: { title: 'Mentor Directory', subtitle: 'Add, edit, or organize mentors — changes update the live site immediately.' },
    applications: { title: 'Chapter & Mentorship Applications', subtitle: 'Review incoming submissions from colleges, students, and mentors.' },
    sessions: { title: 'Sessions & Events', subtitle: 'Schedule and manage mentor talks, roundtables, and office hours.' },
    formats: { title: 'Curated Session Formats', subtitle: 'Edit the interactive format tabs and specification card on the live site.' },
    testimonials: { title: 'Testimonials', subtitle: 'Add, edit, or remove featured student, dean, and mentor quotes.' },
    settings: { title: 'Settings & Data Backup', subtitle: 'Configure live hero copy, announcement banner, and export data.' },
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-[#0b192c] text-white">
      {/* Brand header */}
      <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center p-1 shadow-sm flex-shrink-0">
            <img
              src="./Mentor Campus Handshake Logo.png"
              alt="MentorCampus"
              className="w-full h-full object-contain"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          </div>
          <div>
            <div className="font-extrabold text-sm tracking-tight text-white leading-none">
              Mentor<span className="text-[#1961e6]">Campus</span>
            </div>
            <div className="text-[10px] text-gray-400 font-semibold uppercase tracking-widest mt-1">
              Admin Console
            </div>
          </div>
        </div>
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 cursor-pointer"
          aria-label="Close sidebar"
        >
          ✕
        </button>
      </div>

      {/* Navigation items */}
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#1961e6] text-white shadow-lg shadow-[#1961e6]/25'
                  : 'text-gray-300 hover:bg-white/8 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                {item.icon}
                <span>{item.label}</span>
              </span>
              {item.badge ? (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isActive ? 'bg-white text-[#1961e6]' : 'bg-[#1961e6] text-white'}`}>
                  {item.badge}
                </span>
              ) : item.count !== undefined ? (
                <span className={`text-[10px] font-mono ${isActive ? 'text-white/80' : 'text-gray-400'}`}>
                  {item.count}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Bottom Profile & Actions */}
      <div className="p-4 border-t border-white/10 space-y-2.5">
        <div className="flex items-center gap-3 px-2 py-1.5">
          <div className="w-8 h-8 rounded-full bg-[#1961e6] flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
            {getInitials((currentAdmin && currentAdmin.name) || 'MC')}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white truncate">
              {(currentAdmin && currentAdmin.name) || 'Administrator'}
            </p>
            <p className="text-[10px] text-gray-400 truncate">
              {(currentAdmin && currentAdmin.email) || siteSettings.adminEmail}
            </p>
          </div>
        </div>
        <button
          onClick={onExitToSite}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors cursor-pointer"
        >
          <span>← View Live Site</span>
        </button>
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-xl border border-white/15 hover:border-white/30 text-xs font-semibold text-gray-300 hover:text-white transition-colors cursor-pointer"
        >
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] text-gray-900 flex font-sans">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 flex-shrink-0 fixed inset-y-0 left-0 z-30 shadow-xl">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          />
          <aside className="relative w-64 max-w-[82vw] h-full z-10 shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen w-full min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-xl border-b border-gray-200/80 px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 cursor-pointer flex-shrink-0"
              aria-label="Open menu"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-extrabold text-[#0b192c] tracking-tight truncate">
                {tabMeta[activeTab].title}
              </h1>
              <p className="text-[11px] sm:text-xs text-gray-500 truncate hidden sm:block">
                {tabMeta[activeTab].subtitle}
              </p>
            </div>
          </div>
        </header>

        {/* Tab Content */}
        <main className="flex-1 p-4 sm:p-8 max-w-[1400px] w-full mx-auto space-y-6">
          {/* ---------------- TAB 1: OVERVIEW ---------------- */}
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-fade-in">
              {/* KPI Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
                <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Total Mentors</span>
                    <span className="w-8 h-8 rounded-xl bg-[#eff5ff] text-[#1961e6] flex items-center justify-center font-bold text-xs">M</span>
                  </div>
                  <div className="text-3xl font-extrabold text-[#0b192c] font-mono">{mentors.length}</div>
                  <p className="text-[11px] text-gray-500 mt-1">Across 5 active industry tracks</p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Pending Reviews</span>
                    <span className="w-8 h-8 rounded-xl bg-[#eff5ff] text-[#1961e6] flex items-center justify-center font-bold text-xs">P</span>
                  </div>
                  <div className="text-3xl font-extrabold text-[#1961e6] font-mono">{pendingAppsCount}</div>
                  <p className="text-[11px] text-gray-500 mt-1">{approvedAppsCount} approved of {applications.length} total</p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Upcoming Sessions</span>
                    <span className="w-8 h-8 rounded-xl bg-[#0b192c] text-white flex items-center justify-center font-bold text-xs">S</span>
                  </div>
                  <div className="text-3xl font-extrabold text-[#0b192c] font-mono">{scheduledSessionsCount}</div>
                  <p className="text-[11px] text-gray-500 mt-1">{sessions.length} total events scheduled</p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Verified Sessions</span>
                    <span className="w-8 h-8 rounded-xl bg-[#eff5ff] text-[#1961e6] flex items-center justify-center font-bold text-xs">✓</span>
                  </div>
                  <div className="text-3xl font-extrabold text-[#0b192c] font-mono">{totalVerifiedSessions}+</div>
                  <p className="text-[11px] text-gray-500 mt-1">Cumulative student mentorship rounds</p>
                </div>
              </div>

              {/* Distribution + Quick Actions */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Track Distribution Bar Chart */}
                <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <h2 className="text-sm font-bold text-[#0b192c]">Mentor Distribution by Track</h2>
                      <p className="text-xs text-gray-500 mt-0.5">Live balance across MentorCampus domain tracks</p>
                    </div>
                    <button
                      onClick={() => setActiveTab('mentors')}
                      className="text-xs font-bold text-[#1961e6] hover:underline cursor-pointer"
                    >
                      Manage →
                    </button>
                  </div>
                  <div className="space-y-4">
                    {trackDistribution.map((item) => (
                      <div key={item.id}>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="font-semibold text-gray-800">{item.label}</span>
                          <span className="font-mono font-bold text-[#0b192c]">{item.count} mentors</span>
                        </div>
                        <div className="h-2.5 w-full bg-[#eaecef] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#1961e6] rounded-full transition-all duration-500"
                            style={{ width: `${Math.max(4, item.pct)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-[#0b192c] text-white rounded-2xl p-6 shadow-sm flex flex-col justify-between relative overflow-hidden">
                  <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-[#1961e6]/20 blur-2xl pointer-events-none" />
                  <div className="relative z-10">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#1961e6]">Quick Controls</span>
                    <h2 className="text-lg font-extrabold text-white mt-1 mb-4">Manage Platform</h2>
                    <div className="space-y-2.5">
                      <button
                        onClick={openAddMentor}
                        className="w-full py-2.5 px-4 rounded-xl bg-[#1961e6] hover:bg-[#1550c0] text-white text-xs font-bold text-left flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <span>+ Add New Mentor</span>
                        <span>→</span>
                      </button>
                      <button
                        onClick={openAddSession}
                        className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold text-left flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <span>Schedule a Session</span>
                        <span>→</span>
                      </button>
                      <button
                        onClick={() => setActiveTab('applications')}
                        className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold text-left flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <span>Review Pending ({pendingAppsCount})</span>
                        <span>→</span>
                      </button>
                      <button
                        onClick={exportAllJSON}
                        className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold text-left flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <span>Export JSON Backup</span>
                        <span>↓</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Applications Queue */}
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-bold text-[#0b192c]">Recent Applications</h2>
                    <p className="text-xs text-gray-500">Latest submissions from the live landing page forms</p>
                  </div>
                  <button
                    onClick={() => setActiveTab('applications')}
                    className="text-xs font-bold text-[#1961e6] hover:underline cursor-pointer"
                  >
                    View all →
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#f8fafc] border-b border-gray-100 text-[11px] uppercase tracking-wider text-gray-500">
                        <th className="py-3 px-6 font-bold">Applicant</th>
                        <th className="py-3 px-4 font-bold">Institution</th>
                        <th className="py-3 px-4 font-bold">Role</th>
                        <th className="py-3 px-4 font-bold">Status</th>
                        <th className="py-3 px-6 font-bold text-right">Quick Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {applications.slice(0, 5).map((app) => (
                        <tr key={app.id} className="hover:bg-[#f8fafc] transition-colors">
                          <td className="py-3.5 px-6">
                            <p className="font-bold text-gray-950">{app.name}</p>
                            <p className="text-[11px] text-gray-500">{app.email}</p>
                          </td>
                          <td className="py-3.5 px-4 text-gray-700 font-medium">{app.institution}</td>
                          <td className="py-3.5 px-4 capitalize text-gray-600">{app.role}</td>
                          <td className="py-3.5 px-4">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${getBrandStatusClass(app.status)}`}>
                              {app.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-6 text-right whitespace-nowrap space-x-2">
                            {app.status !== 'Approved' && (
                              <button
                                onClick={() => updateAppStatus(app.id, 'Approved')}
                                className="px-2.5 py-1 rounded-full bg-[#1961e6] text-white text-[10px] font-bold hover:bg-[#1550c0] cursor-pointer"
                              >
                                Approve
                              </button>
                            )}
                            <button
                              onClick={() => {
                                setSelectedApp(app);
                                setAppNoteDraft(app.notes || '');
                              }}
                              className="px-2.5 py-1 rounded-full border border-gray-200 text-gray-700 text-[10px] font-bold hover:border-[#1961e6] hover:text-[#1961e6] cursor-pointer"
                            >
                              Details
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- TAB 2: MENTORS CRUD ---------------- */}
          {activeTab === 'mentors' && (
            <div className="space-y-5 animate-fade-in">
              {/* Filter Bar */}
              <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm flex flex-col md:flex-row gap-3 md:items-center justify-between">
                <div className="flex flex-col sm:flex-row gap-3 flex-1">
                  <input
                    type="text"
                    placeholder="Search name, role, company, email, phone..."
                    value={mentorSearch}
                    onChange={(e) => setMentorSearch(e.target.value)}
                    className="flex-1 max-w-md px-4 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#1961e6] focus:ring-1 focus:ring-[#1961e6]"
                  />
                  <select
                    value={mentorTrackFilter}
                    onChange={(e) => setMentorTrackFilter(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 bg-white focus:outline-none focus:border-[#1961e6]"
                  >
                    <option value="all">All Tracks ({mentors.length})</option>
                    <option value="ai">Artificial Intelligence</option>
                    <option value="hr">Human Resources</option>
                    <option value="entrepreneur">Founders & Startups</option>
                    <option value="gov">Gov & Angel Investors</option>
                    <option value="cyber">IoT & Cybersecurity</option>
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={exportMentorsCSV}
                    className="px-3.5 py-2 rounded-xl border border-gray-200 hover:border-[#1961e6] hover:text-[#1961e6] text-xs font-bold text-gray-700 cursor-pointer bg-white"
                  >
                    Export CSV
                  </button>
                  <button
                    onClick={openAddMentor}
                    className="px-4 py-2 rounded-xl bg-[#1961e6] hover:bg-[#1550c0] text-white text-xs font-bold shadow-sm cursor-pointer"
                  >
                    + Add Mentor
                  </button>
                </div>
              </div>

              {/* Table */}
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#f8fafc] border-b border-gray-100 text-[11px] uppercase tracking-wider text-gray-500">
                        <th className="py-3 px-6 font-bold">Mentor</th>
                        <th className="py-3 px-4 font-bold">Role & Company</th>
                        <th className="py-3 px-4 font-bold">
                          <span className="inline-flex items-center gap-1">
                            <svg className="w-3 h-3 text-[#1961e6]" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                              <rect x="3" y="11" width="18" height="11" rx="2" />
                              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                            </svg>
                            <span>Contact (Admin)</span>
                          </span>
                        </th>
                        <th className="py-3 px-4 font-bold">Track</th>
                        <th className="py-3 px-4 font-bold">Sessions</th>
                        <th className="py-3 px-6 font-bold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredMentorsList.map((m) => (
                        <tr key={m.id} className="hover:bg-[#f8fafc] transition-colors">
                          <td className="py-3.5 px-6">
                            <div className="flex items-center gap-3">
                              {m.image ? (
                                <img
                                  src={m.image}
                                  alt={m.name}
                                  className="w-10 h-10 rounded-full object-cover object-top border border-[#1961e6]/25 bg-gray-50 flex-shrink-0"
                                  onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = './images/mentors/mentor-campus-logo.png';
                                  }}
                                />
                              ) : (
                                <div className="w-10 h-10 rounded-full bg-[#eff5ff] text-[#1961e6] font-bold text-xs flex items-center justify-center border border-[#1961e6]/25 flex-shrink-0">
                                  {m.initials || getInitials(m.name)}
                                </div>
                              )}
                              <div className="min-w-0">
                                <p className="font-bold text-gray-950 truncate">{m.name}</p>
                                <p className="text-[11px] text-gray-500 truncate max-w-[220px]">{m.highlight}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-gray-800">{m.role}</p>
                            <p className="text-[11px] text-[#1961e6] font-semibold">{m.company}</p>
                          </td>
                          <td className="py-3.5 px-4 max-w-[230px]">
                            {m.phone || m.email || m.address ? (
                              <div className="space-y-0.5 text-[11px]">
                                {m.phone && (
                                  <p className="font-mono font-semibold text-gray-800 truncate">{m.phone}</p>
                                )}
                                {m.email && (
                                  <p className="text-[#1961e6] truncate">{m.email}</p>
                                )}
                                {m.address && (
                                  <p className="text-gray-500 truncate" title={m.address}>{m.address}</p>
                                )}
                              </div>
                            ) : (
                              <button
                                onClick={() => openEditMentor(m)}
                                className="text-[11px] text-gray-400 hover:text-[#1961e6] font-medium cursor-pointer"
                              >
                                + Add contact
                              </button>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="px-2.5 py-1 rounded-full bg-[#eff5ff] text-[#1961e6] font-semibold text-[10px] border border-[#1961e6]/20 whitespace-nowrap">
                              {m.trackLabel}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-mono font-bold text-[#0b192c]">
                            {m.sessionsTaken}
                          </td>
                          <td className="py-3.5 px-6 text-right whitespace-nowrap space-x-2">
                            <button
                              onClick={() => openEditMentor(m)}
                              className="px-3 py-1 rounded-full border border-gray-200 hover:border-[#1961e6] hover:text-[#1961e6] text-[11px] font-bold text-gray-700 cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => setConfirmDeleteMentor(m)}
                              className="px-3 py-1 rounded-full border border-gray-200 hover:border-[#0b192c] hover:bg-[#0b192c] hover:text-white text-[11px] font-bold text-gray-600 cursor-pointer"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                      {filteredMentorsList.length === 0 && (
                        <tr>
                          <td colSpan="6" className="py-12 text-center text-gray-500 text-xs">
                            No mentors match your search criteria.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- TAB 3: APPLICATIONS ---------------- */}
          {activeTab === 'applications' && (
            <div className="space-y-5 animate-fade-in">
              <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm space-y-3">
                <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
                  <div className="flex flex-col sm:flex-row gap-3 flex-1">
                    <input
                      type="text"
                      placeholder="Search applicant, institution, or email..."
                      value={appSearch}
                      onChange={(e) => setAppSearch(e.target.value)}
                      className="flex-1 max-w-md px-4 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#1961e6] focus:ring-1 focus:ring-[#1961e6]"
                    />
                    <select
                      value={appRoleFilter}
                      onChange={(e) => setAppRoleFilter(e.target.value)}
                      className="px-3.5 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 bg-white focus:outline-none focus:border-[#1961e6]"
                    >
                      <option value="all">All Roles</option>
                      <option value="college">College / Faculty</option>
                      <option value="student">Student</option>
                      <option value="mentor">Mentor</option>
                    </select>
                  </div>
                  <button
                    onClick={exportAppsCSV}
                    className="px-3.5 py-2 rounded-xl border border-gray-200 hover:border-[#1961e6] hover:text-[#1961e6] text-xs font-bold text-gray-700 cursor-pointer bg-white self-start md:self-auto"
                  >
                    Export CSV
                  </button>
                </div>

                {/* Status pill filter */}
                <div className="flex flex-wrap gap-2">
                  {['all', 'Pending', 'In Review', 'Approved', 'Archived'].map((status) => {
                    const isActive = appStatusFilter === status;
                    const count = status === 'all' ? applications.length : applications.filter((a) => a.status === status).length;
                    return (
                      <button
                        key={status}
                        onClick={() => setAppStatusFilter(status)}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#0b192c] text-white'
                            : 'bg-[#eaecef] text-gray-600 hover:text-gray-950'
                        }`}
                      >
                        {status === 'all' ? 'All' : status} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#f8fafc] border-b border-gray-100 text-[11px] uppercase tracking-wider text-gray-500">
                        <th className="py-3 px-6 font-bold">Applicant</th>
                        <th className="py-3 px-4 font-bold">Institution</th>
                        <th className="py-3 px-4 font-bold">Role & Track</th>
                        <th className="py-3 px-4 font-bold">Submitted</th>
                        <th className="py-3 px-4 font-bold">Status</th>
                        <th className="py-3 px-6 font-bold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredAppsList.map((app) => (
                        <tr key={app.id} className="hover:bg-[#f8fafc] transition-colors">
                          <td className="py-3.5 px-6">
                            <p className="font-bold text-gray-950">{app.name}</p>
                            <p className="text-[11px] text-gray-500">{app.email}</p>
                          </td>
                          <td className="py-3.5 px-4 text-gray-800 font-medium">{app.institution}</td>
                          <td className="py-3.5 px-4">
                            <p className="capitalize font-semibold text-gray-700">{app.role}</p>
                            <p className="text-[11px] text-[#1961e6]">{app.preferredTrack}</p>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-[11px] text-gray-500">{app.submittedAt}</td>
                          <td className="py-3.5 px-4">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap ${getBrandStatusClass(app.status)}`}>
                              {app.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-6 text-right whitespace-nowrap space-x-1.5">
                            <button
                              onClick={() => {
                                setSelectedApp(app);
                                setAppNoteDraft(app.notes || '');
                              }}
                              className="px-2.5 py-1 rounded-full border border-gray-200 hover:border-[#1961e6] hover:text-[#1961e6] text-[10px] font-bold text-gray-700 cursor-pointer"
                            >
                              View
                            </button>
                            {app.status !== 'Approved' && (
                              <button
                                onClick={() => updateAppStatus(app.id, 'Approved')}
                                className="px-2.5 py-1 rounded-full bg-[#1961e6] text-white hover:bg-[#1550c0] text-[10px] font-bold cursor-pointer"
                              >
                                Approve
                              </button>
                            )}
                            {app.status !== 'Archived' && (
                              <button
                                onClick={() => updateAppStatus(app.id, 'Archived')}
                                className="px-2.5 py-1 rounded-full border border-gray-200 text-gray-500 hover:bg-gray-100 text-[10px] font-bold cursor-pointer"
                              >
                                Archive
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                      {filteredAppsList.length === 0 && (
                        <tr>
                          <td colSpan="6" className="py-12 text-center text-gray-500 text-xs">
                            No applications match your filters.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- TAB 4: SESSIONS ---------------- */}
          {activeTab === 'sessions' && (
            <div className="space-y-5 animate-fade-in">
              <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm flex flex-col md:flex-row gap-3 md:items-center justify-between">
                <div className="flex flex-col sm:flex-row gap-3 flex-1">
                  <input
                    type="text"
                    placeholder="Search session title, mentor, or college..."
                    value={sessionSearch}
                    onChange={(e) => setSessionSearch(e.target.value)}
                    className="flex-1 max-w-md px-4 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#1961e6] focus:ring-1 focus:ring-[#1961e6]"
                  />
                  <select
                    value={sessionStatusFilter}
                    onChange={(e) => setSessionStatusFilter(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 bg-white focus:outline-none focus:border-[#1961e6]"
                  >
                    <option value="all">All Statuses</option>
                    <option value="Scheduled">Scheduled</option>
                    <option value="Live">Live</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
                <button
                  onClick={openAddSession}
                  className="px-4 py-2 rounded-xl bg-[#1961e6] hover:bg-[#1550c0] text-white text-xs font-bold shadow-sm cursor-pointer self-start md:self-auto"
                >
                  + Schedule Session
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredSessionsList.map((ses) => (
                  <div key={ses.id} className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex flex-wrap gap-1.5">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#eff5ff] text-[#1961e6] font-bold text-[10px] border border-[#1961e6]/20">
                            {ses.format}
                          </span>
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${getBrandStatusClass(ses.status)}`}>
                            {ses.status}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] text-gray-500 whitespace-nowrap">{ses.date}</span>
                      </div>

                      <h3 className="text-sm sm:text-base font-extrabold text-[#0b192c] leading-snug">{ses.title}</h3>
                      <p className="text-xs text-[#1961e6] font-semibold mt-1">{ses.mentorName}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{ses.institution} · {ses.time}</p>
                    </div>

                    <div className="flex items-center justify-end gap-1.5 pt-3 border-t border-gray-100">
                      <button
                        onClick={() => openEditSession(ses)}
                        className="px-3 py-1 rounded-full border border-gray-200 text-gray-700 hover:border-[#1961e6] hover:text-[#1961e6] text-[11px] font-bold cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteSession(ses.id)}
                        className="px-3 py-1 rounded-full border border-gray-200 text-gray-500 hover:bg-gray-100 text-[11px] font-bold cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
                {filteredSessionsList.length === 0 && (
                  <div className="md:col-span-2 bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-500 text-xs">
                    No sessions found. Click &ldquo;+ Schedule Session&rdquo; to create one.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ---------------- TAB: CURATED SESSION FORMATS ---------------- */}
          {activeTab === 'formats' && (
            <div className="space-y-5 animate-fade-in">
              <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-[#0b192c]">Interactive Format Tabs ({sessionFormats.length})</h2>
                  <p className="text-xs text-gray-500">Updates immediately sync with the &ldquo;Curated Session Formats&rdquo; section on the landing page.</p>
                </div>
                <button
                  onClick={openAddFormat}
                  className="px-4 py-2 rounded-xl bg-[#1961e6] hover:bg-[#1550c0] text-white text-xs font-bold shadow-sm cursor-pointer self-start sm:self-auto whitespace-nowrap"
                >
                  + Add Format
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {sessionFormats.map((fmt) => (
                  <div key={fmt.id} className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <span className="px-3 py-1 rounded-full bg-[#1961e6] text-white text-[11px] font-bold">
                          {fmt.label}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          {fmt.eyebrow}
                        </span>
                      </div>

                      <h3 className="text-base font-extrabold text-[#0b192c] leading-snug mb-2">{fmt.title}</h3>
                      <p className="text-xs text-gray-600 leading-relaxed mb-4">{fmt.description}</p>

                      <div className="bg-[#f8fafc] rounded-xl p-3.5 border border-gray-100 space-y-2 text-[11px]">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-gray-500 font-semibold">Duration</span>
                          <span className="font-bold text-gray-900 text-right">{fmt.duration}</span>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-200/70">
                          <span className="text-gray-500 font-semibold">Format</span>
                          <span className="font-bold text-gray-900 text-right">{fmt.format}</span>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-200/70">
                          <span className="text-gray-500 font-semibold">Attendee Cap</span>
                          <span className="font-bold text-[#1961e6] text-right">{fmt.attendeeCap}</span>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-200/70">
                          <span className="text-gray-500 font-semibold">Outcome</span>
                          <span className="font-bold text-gray-900 text-right">{fmt.outcome}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-gray-100">
                      <span className="text-[11px] text-[#1961e6] font-semibold truncate">{fmt.ctaLabel} →</span>
                      <div className="flex gap-1.5 flex-shrink-0">
                        <button
                          onClick={() => openEditFormat(fmt)}
                          className="px-3 py-1 rounded-full border border-gray-200 hover:border-[#1961e6] hover:text-[#1961e6] text-[11px] font-bold text-gray-700 cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteFormat(fmt.id)}
                          className="px-3 py-1 rounded-full border border-gray-200 text-gray-500 hover:bg-[#0b192c] hover:text-white text-[11px] font-bold cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ---------------- TAB: TESTIMONIALS ---------------- */}
          {activeTab === 'testimonials' && (
            <div className="space-y-5 animate-fade-in">
              <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-[#0b192c]">Featured Testimonials ({testimonials.length})</h2>
                  <p className="text-xs text-gray-500">Quotes displayed in the Join MentorCampus section on the live site.</p>
                </div>
                <button
                  onClick={openAddTestimonial}
                  className="px-4 py-2 rounded-xl bg-[#1961e6] hover:bg-[#1550c0] text-white text-xs font-bold shadow-sm cursor-pointer self-start sm:self-auto whitespace-nowrap"
                >
                  + Add Testimonial
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {testimonials.map((item) => (
                  <div key={item.id} className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm flex flex-col">
                    <div className="text-[#1961e6] text-2xl font-serif leading-none mb-2">&ldquo;</div>
                    <p className="text-xs text-gray-700 leading-relaxed italic mb-5">{item.quote}</p>
                    <div className="mt-auto border-t border-gray-100 pt-3 flex items-end justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-bold text-xs text-gray-950 truncate">{item.author}</p>
                        <p className={`text-[11px] truncate ${item.highlight ? 'text-[#1961e6] font-semibold' : 'text-gray-500'}`}>
                          {item.role}
                        </p>
                      </div>
                      <div className="flex gap-1.5 flex-shrink-0">
                        <button
                          onClick={() => openEditTestimonial(item)}
                          className="px-2.5 py-1 rounded-full border border-gray-200 hover:border-[#1961e6] hover:text-[#1961e6] text-[10px] font-bold text-gray-700 cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteTestimonial(item.id)}
                          className="px-2.5 py-1 rounded-full border border-gray-200 text-gray-500 hover:bg-[#0b192c] hover:text-white text-[10px] font-bold cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                {testimonials.length === 0 && (
                  <div className="md:col-span-3 bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-500 text-xs">
                    No testimonials yet. Click &ldquo;+ Add Testimonial&rdquo; to create one.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ---------------- TAB 5: SETTINGS & DATA ---------------- */}
          {activeTab === 'settings' && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form onSubmit={handleSaveSettings} className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-200 shadow-sm space-y-5">
                  <div>
                    <h2 className="text-sm font-bold text-[#0b192c]">Live Landing Page Content</h2>
                    <p className="text-xs text-gray-500 mt-0.5">Changes save locally and immediately reflect on the public hero section.</p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Hero Eyebrow Label</label>
                    <input
                      type="text"
                      value={settingsDraft.eyebrow}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, eyebrow: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#1961e6]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Hero Primary Button Text</label>
                    <input
                      type="text"
                      value={settingsDraft.heroCta}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, heroCta: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#1961e6]"
                    />
                  </div>

                  <div className="p-4 rounded-2xl bg-[#f8fafc] border border-gray-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-[#0b192c]">Top Announcement Strip</p>
                        <p className="text-[11px] text-gray-500">Show a sleek brand-blue cohort banner beneath the navbar</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSettingsDraft({ ...settingsDraft, bannerEnabled: !settingsDraft.bannerEnabled })}
                        className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer flex items-center ${
                          settingsDraft.bannerEnabled ? 'bg-[#1961e6] justify-end' : 'bg-gray-300 justify-start'
                        }`}
                        aria-label="Toggle announcement banner"
                      >
                        <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={settingsDraft.bannerText}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, bannerText: e.target.value })}
                      placeholder="Announcement text..."
                      className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:border-[#1961e6]"
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => onExitToSite()}
                      className="px-5 py-2.5 rounded-full border border-gray-200 text-xs font-bold text-gray-700 hover:border-[#1961e6] cursor-pointer"
                    >
                      Preview Site
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-full bg-[#1961e6] hover:bg-[#1550c0] text-white text-xs font-bold shadow-sm cursor-pointer"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>

                <div className="space-y-5">
                  <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm space-y-3">
                    <h2 className="text-sm font-bold text-[#0b192c]">Export & Backup</h2>
                    <p className="text-xs text-gray-500">Download all live MentorCampus records as JSON or CSV files.</p>
                    <div className="space-y-2 pt-1">
                      <button onClick={exportAllJSON} className="w-full py-2.5 rounded-xl bg-[#eff5ff] text-[#1961e6] border border-[#1961e6]/25 text-xs font-bold hover:bg-[#1961e6] hover:text-white transition-colors cursor-pointer">
                        Export Full Backup (JSON)
                      </button>
                      <button onClick={exportMentorsCSV} className="w-full py-2.5 rounded-xl border border-gray-200 text-gray-700 text-xs font-bold hover:border-[#1961e6] cursor-pointer">
                        Export Mentors (CSV)
                      </button>
                      <button onClick={exportAppsCSV} className="w-full py-2.5 rounded-xl border border-gray-200 text-gray-700 text-xs font-bold hover:border-[#1961e6] cursor-pointer">
                        Export Applications (CSV)
                      </button>
                    </div>
                  </div>

                  <div className="bg-[#0b192c] text-white rounded-2xl p-6 shadow-sm space-y-3">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#1961e6]">Demo Mode Notice</span>
                    <p className="text-xs text-gray-300 leading-relaxed">
                      Changes and admin accounts are stored in your browser&apos;s <code className="text-white bg-white/10 px-1.5 py-0.5 rounded">localStorage</code> for standalone preview without a backend server.
                    </p>
                    <div className="text-[11px] bg-white/10 rounded-xl p-3 font-mono text-gray-200 space-y-0.5">
                      <div>Default: admin@mentorcampus.in</div>
                      <div>Pass: admin123</div>
                    </div>
                    <button
                      onClick={() => setConfirmReset(true)}
                      className="w-full py-2.5 rounded-xl border border-white/25 hover:bg-white/10 text-xs font-bold text-white transition-colors cursor-pointer mt-2"
                    >
                      Reset to Default Brochure Data
                    </button>
                  </div>
                </div>
              </div>

              {/* Admin Access List (Who Can Access the Admin Panel) */}
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-[#0b192c]">Admin Panel Access ({admins.length})</h2>
                    <p className="text-xs text-gray-500 mt-0.5">Manage who can sign in to the MentorCampus Admin Console.</p>
                  </div>
                  <button
                    onClick={openAddAdminUser}
                    className="px-4 py-2 rounded-xl bg-[#1961e6] hover:bg-[#1550c0] text-white text-xs font-bold shadow-sm cursor-pointer self-start sm:self-auto whitespace-nowrap"
                  >
                    + Add Admin
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#f8fafc] border-b border-gray-100 text-[11px] uppercase tracking-wider text-gray-500">
                        <th className="py-3 px-6 font-bold">Member</th>
                        <th className="py-3 px-4 font-bold">Email</th>
                        <th className="py-3 px-4 font-bold">Role</th>
                        <th className="py-3 px-4 font-bold">Added</th>
                        <th className="py-3 px-6 font-bold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {admins.map((adm) => {
                        const isSelf = currentAdmin && currentAdmin.email && currentAdmin.email.toLowerCase() === adm.email.toLowerCase();
                        const isOwner = adm.id === 'adm-owner' || adm.role === 'Owner';
                        return (
                          <tr key={adm.id} className="hover:bg-[#f8fafc] transition-colors">
                            <td className="py-3.5 px-6">
                              <div className="flex items-center gap-3">
                                <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-[11px] flex-shrink-0 ${isOwner ? 'bg-[#0b192c] text-white' : 'bg-[#eff5ff] text-[#1961e6] border border-[#1961e6]/20'}`}>
                                  {getInitials(adm.name)}
                                </div>
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="font-bold text-gray-950 truncate">{adm.name}</span>
                                  {isSelf && (
                                    <span className="px-2 py-0.5 rounded-full bg-[#eff5ff] text-[#1961e6] border border-[#1961e6]/20 text-[10px] font-bold">
                                      You
                                    </span>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 font-mono text-[11px] text-gray-700">{adm.email}</td>
                            <td className="py-3.5 px-4">
                              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap ${
                                adm.role === 'Owner'
                                  ? 'bg-[#0b192c] text-white'
                                  : adm.role === 'Co-Admin'
                                  ? 'bg-[#1961e6] text-white'
                                  : 'bg-[#eff5ff] text-[#1961e6] border border-[#1961e6]/25'
                              }`}>
                                {adm.role}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 font-mono text-[11px] text-gray-500">{adm.addedAt}</td>
                            <td className="py-3.5 px-6 text-right whitespace-nowrap space-x-2">
                              <button
                                onClick={() => openEditAdminUser(adm)}
                                className="px-3 py-1 rounded-full border border-gray-200 hover:border-[#1961e6] hover:text-[#1961e6] text-[11px] font-bold text-gray-700 cursor-pointer"
                              >
                                Edit
                              </button>
                              {adm.id !== 'adm-owner' && !isSelf && (
                                <button
                                  onClick={() => handleRemoveAdminUser(adm)}
                                  className="px-3 py-1 rounded-full border border-gray-200 text-gray-500 hover:bg-[#0b192c] hover:text-white text-[11px] font-bold cursor-pointer"
                                >
                                  Remove
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ---------------- MODAL: ADD / EDIT MENTOR ---------------- */}
      {showMentorForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-gray-100 relative max-h-[90vh] overflow-y-auto animate-slide-up">
            <button
              onClick={() => setShowMentorForm(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-gray-100 text-gray-500 hover:text-gray-950 flex items-center justify-center font-bold text-sm cursor-pointer"
            >
              ✕
            </button>
            <h3 className="text-lg font-extrabold text-[#0b192c] mb-1">
              {editingMentor ? 'Edit Mentor Profile' : 'Add New Mentor'}
            </h3>
            <p className="text-xs text-gray-500 mb-5">Saved mentors immediately appear on the landing page directory.</p>

            <form onSubmit={handleSaveMentor} className="space-y-4 text-xs">
              <div className="flex items-center gap-4 p-3 rounded-2xl bg-[#f8fafc] border border-gray-200">
                {mentorForm.image ? (
                  <img src={mentorForm.image} alt="Preview" className="w-14 h-14 rounded-full object-cover border-2 border-[#1961e6]/30 flex-shrink-0" />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-[#eff5ff] text-[#1961e6] font-extrabold text-base flex items-center justify-center border-2 border-[#1961e6]/30 flex-shrink-0">
                    {mentorForm.initials || getInitials(mentorForm.name)}
                  </div>
                )}
                <div className="flex-1 min-w-0 space-y-1.5">
                  <input
                    type="text"
                    placeholder="./images/mentors/photo.png or image URL"
                    value={mentorForm.image}
                    onChange={(e) => setMentorForm({ ...mentorForm, image: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-[11px] focus:outline-none focus:border-[#1961e6]"
                  />
                  <label className="inline-block text-[11px] font-bold text-[#1961e6] cursor-pointer hover:underline">
                    Upload photo from device
                    <input type="file" accept="image/*" onChange={handleMentorImageUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={mentorForm.name}
                    onChange={(e) => setMentorForm({ ...mentorForm, name: e.target.value })}
                    placeholder="e.g. Ananya Krishnan"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1961e6]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Company *</label>
                  <input
                    type="text"
                    required
                    value={mentorForm.company}
                    onChange={(e) => setMentorForm({ ...mentorForm, company: e.target.value })}
                    placeholder="e.g. Microsoft"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1961e6]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Role / Title *</label>
                  <input
                    type="text"
                    required
                    value={mentorForm.role}
                    onChange={(e) => setMentorForm({ ...mentorForm, role: e.target.value })}
                    placeholder="e.g. Principal AI Engineer"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1961e6]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Track *</label>
                  <select
                    value={mentorForm.track}
                    onChange={(e) => setMentorForm({ ...mentorForm, track: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 bg-white focus:outline-none focus:border-[#1961e6]"
                  >
                    <option value="ai">Artificial Intelligence</option>
                    <option value="hr">Human Resources</option>
                    <option value="entrepreneur">Founders & Startups</option>
                    <option value="gov">Gov & Angel Investors</option>
                    <option value="cyber">IoT & Cybersecurity</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Highlight Tagline</label>
                  <input
                    type="text"
                    value={mentorForm.highlight}
                    onChange={(e) => setMentorForm({ ...mentorForm, highlight: e.target.value })}
                    placeholder="e.g. Enterprise AI & ML Systems"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1961e6]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Sessions Taken</label>
                  <input
                    type="number"
                    min="0"
                    value={mentorForm.sessionsTaken}
                    onChange={(e) => setMentorForm({ ...mentorForm, sessionsTaken: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1961e6]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Executive Bio *</label>
                <textarea
                  rows="3"
                  required
                  value={mentorForm.bio}
                  onChange={(e) => setMentorForm({ ...mentorForm, bio: e.target.value })}
                  placeholder="Short executive summary shown on the mentor card and profile drawer..."
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1961e6]"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Topics (comma-separated)</label>
                <input
                  type="text"
                  value={mentorForm.topicsText}
                  onChange={(e) => setMentorForm({ ...mentorForm, topicsText: e.target.value })}
                  placeholder="System Design, LLM Deployment, Career Roadmaps"
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1961e6]"
                />
              </div>

              <div className="p-4 rounded-2xl bg-[#eff5ff]/70 border border-[#1961e6]/20 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0b192c]">
                    <svg className="w-3.5 h-3.5 text-[#1961e6]" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <rect x="3" y="11" width="18" height="11" rx="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                    <span>Contact Details</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-white text-[#1961e6] border border-[#1961e6]/20 text-[10px] font-bold">
                    Admin Only
                  </span>
                </div>
                <p className="text-[11px] text-gray-600">
                  Private record — never shown on the public landing page or mentor profile popup.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Phone</label>
                    <input
                      type="tel"
                      value={mentorForm.phone}
                      onChange={(e) => setMentorForm({ ...mentorForm, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full px-3.5 py-2 rounded-xl border border-gray-200 bg-white focus:outline-none focus:border-[#1961e6]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Email</label>
                    <input
                      type="email"
                      value={mentorForm.email}
                      onChange={(e) => setMentorForm({ ...mentorForm, email: e.target.value })}
                      placeholder="name@company.com"
                      className="w-full px-3.5 py-2 rounded-xl border border-gray-200 bg-white focus:outline-none focus:border-[#1961e6]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">Address</label>
                  <textarea
                    rows="2"
                    value={mentorForm.address}
                    onChange={(e) => setMentorForm({ ...mentorForm, address: e.target.value })}
                    placeholder="Street, City, State, PIN"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 bg-white focus:outline-none focus:border-[#1961e6]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowMentorForm(false)}
                  className="px-5 py-2.5 rounded-full border border-gray-200 font-bold text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#1961e6] hover:bg-[#1550c0] text-white font-bold shadow-sm cursor-pointer"
                >
                  {editingMentor ? 'Save Changes' : 'Add Mentor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------------- MODAL: CONFIRM DELETE MENTOR ---------------- */}
      {confirmDeleteMentor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-gray-100 animate-slide-up text-center">
            <h3 className="text-base font-extrabold text-[#0b192c]">Remove Mentor?</h3>
            <p className="text-xs text-gray-600 mt-2 mb-6">
              Are you sure you want to remove <strong>{confirmDeleteMentor.name}</strong> from the MentorCampus directory?
            </p>
            <div className="flex gap-2.5">
              <button
                onClick={() => setConfirmDeleteMentor(null)}
                className="flex-1 py-2.5 rounded-full border border-gray-200 text-xs font-bold text-gray-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteMentor(confirmDeleteMentor.id)}
                className="flex-1 py-2.5 rounded-full bg-[#0b192c] text-white text-xs font-bold cursor-pointer hover:opacity-90"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- MODAL: APPLICATION DETAILS ---------------- */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-gray-100 relative max-h-[90vh] overflow-y-auto animate-slide-up">
            <button
              onClick={() => setSelectedApp(null)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-gray-100 text-gray-500 hover:text-gray-950 flex items-center justify-center font-bold text-sm cursor-pointer"
            >
              ✕
            </button>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${getBrandStatusClass(selectedApp.status)}`}>
              {selectedApp.status}
            </span>
            <h3 className="text-lg font-extrabold text-[#0b192c] mt-2">{selectedApp.name}</h3>
            <p className="text-xs text-[#1961e6] font-semibold">{selectedApp.institution}</p>

            <div className="grid grid-cols-2 gap-3 my-5 text-xs bg-[#f8fafc] p-4 rounded-2xl border border-gray-200">
              <div>
                <p className="text-[10px] uppercase font-bold text-gray-400">Email</p>
                <p className="font-semibold text-gray-800 break-all">{selectedApp.email}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-gray-400">Phone</p>
                <p className="font-semibold text-gray-800">{selectedApp.phone || 'Not provided'}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-gray-400">Role</p>
                <p className="font-semibold text-gray-800 capitalize">{selectedApp.role}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-gray-400">Preferred Track</p>
                <p className="font-semibold text-gray-800">{selectedApp.preferredTrack}</p>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-xs font-bold text-gray-700 mb-1.5">Internal Review Notes</label>
              <textarea
                rows="3"
                value={appNoteDraft}
                onChange={(e) => setAppNoteDraft(e.target.value)}
                placeholder="Add onboarding notes or follow-up details..."
                className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#1961e6]"
              />
              <button
                onClick={handleSaveAppNote}
                className="mt-2 px-4 py-1.5 rounded-full bg-[#eff5ff] text-[#1961e6] border border-[#1961e6]/25 text-[11px] font-bold hover:bg-[#1961e6] hover:text-white transition-colors cursor-pointer"
              >
                Save Notes
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-gray-100">
              <div className="flex flex-wrap gap-1.5">
                {['Pending', 'In Review', 'Approved', 'Archived'].map((st) => (
                  <button
                    key={st}
                    onClick={() => updateAppStatus(selectedApp.id, st)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold cursor-pointer ${
                      selectedApp.status === st
                        ? 'bg-[#1961e6] text-white'
                        : 'bg-[#eaecef] text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <button
                onClick={() => handleDeleteApp(selectedApp.id)}
                className="px-3 py-1.5 rounded-full border border-gray-200 text-[11px] font-bold text-gray-500 hover:bg-[#0b192c] hover:text-white cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- MODAL: ADD / EDIT SESSION ---------------- */}
      {showSessionForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-gray-100 relative max-h-[90vh] overflow-y-auto animate-slide-up">
            <button
              onClick={() => setShowSessionForm(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-gray-100 text-gray-500 hover:text-gray-950 flex items-center justify-center font-bold text-sm cursor-pointer"
            >
              ✕
            </button>
            <h3 className="text-lg font-extrabold text-[#0b192c] mb-1">
              {editingSession ? 'Edit Session' : 'Schedule New Session'}
            </h3>
            <p className="text-xs text-gray-500 mb-5">Plan mentor talks, roundtables, and office hours.</p>

            <form onSubmit={handleSaveSession} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Session Title *</label>
                <input
                  type="text"
                  required
                  value={sessionForm.title}
                  onChange={(e) => setSessionForm({ ...sessionForm, title: e.target.value })}
                  placeholder="e.g. System Design for High-Scale Apps"
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1961e6]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Mentor *</label>
                  <select
                    value={sessionForm.mentorName}
                    onChange={(e) => setSessionForm({ ...sessionForm, mentorName: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 bg-white focus:outline-none focus:border-[#1961e6]"
                  >
                    {mentors.map((m) => (
                      <option key={m.id} value={m.name}>{m.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Format</label>
                  <select
                    value={sessionForm.format}
                    onChange={(e) => setSessionForm({ ...sessionForm, format: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 bg-white focus:outline-none focus:border-[#1961e6]"
                  >
                    <option value="Expert Talk">Expert Talk</option>
                    <option value="Roundtable">Roundtable</option>
                    <option value="Office Hours">Office Hours</option>
                    <option value="Campus Launch">Campus Launch</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">College / Institution *</label>
                <input
                  type="text"
                  required
                  value={sessionForm.institution}
                  onChange={(e) => setSessionForm({ ...sessionForm, institution: e.target.value })}
                  placeholder="e.g. PSG College of Technology"
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1961e6]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={sessionForm.date}
                    onChange={(e) => setSessionForm({ ...sessionForm, date: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1961e6]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Time</label>
                  <input
                    type="text"
                    value={sessionForm.time}
                    onChange={(e) => setSessionForm({ ...sessionForm, time: e.target.value })}
                    placeholder="10:30 AM IST"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1961e6]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Status</label>
                <select
                  value={sessionForm.status}
                  onChange={(e) => setSessionForm({ ...sessionForm, status: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-200 bg-white focus:outline-none focus:border-[#1961e6]"
                >
                  <option value="Scheduled">Scheduled</option>
                  <option value="Live">Live</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSessionForm(false)}
                  className="px-5 py-2.5 rounded-full border border-gray-200 font-bold text-gray-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#1961e6] hover:bg-[#1550c0] text-white font-bold shadow-sm cursor-pointer"
                >
                  {editingSession ? 'Save Session' : 'Schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------------- MODAL: ADD / EDIT SESSION FORMAT ---------------- */}
      {showFormatForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-gray-100 relative max-h-[90vh] overflow-y-auto animate-slide-up">
            <button
              onClick={() => setShowFormatForm(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-gray-100 text-gray-500 hover:text-gray-950 flex items-center justify-center font-bold text-sm cursor-pointer"
            >
              ✕
            </button>
            <h3 className="text-lg font-extrabold text-[#0b192c] mb-1">
              {editingFormat ? 'Edit Session Format' : 'Add Session Format'}
            </h3>
            <p className="text-xs text-gray-500 mb-5">Update the tab label, description, and spec table displayed on the landing page.</p>

            <form onSubmit={handleSaveFormat} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Tab Label *</label>
                  <input
                    type="text"
                    required
                    value={formatForm.label}
                    onChange={(e) => setFormatForm({ ...formatForm, label: e.target.value })}
                    placeholder="e.g. 1:1 Mentorship"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1961e6]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Eyebrow Label</label>
                  <input
                    type="text"
                    value={formatForm.eyebrow}
                    onChange={(e) => setFormatForm({ ...formatForm, eyebrow: e.target.value })}
                    placeholder="Interactive Experience"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1961e6]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Heading Title *</label>
                <input
                  type="text"
                  required
                  value={formatForm.title}
                  onChange={(e) => setFormatForm({ ...formatForm, title: e.target.value })}
                  placeholder="e.g. Personalized 1:1 Diagnostic Sessions"
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1961e6]"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Description *</label>
                <textarea
                  rows="3"
                  required
                  value={formatForm.description}
                  onChange={(e) => setFormatForm({ ...formatForm, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1961e6]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Duration</label>
                  <input
                    type="text"
                    value={formatForm.duration}
                    onChange={(e) => setFormatForm({ ...formatForm, duration: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1961e6]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Format Detail</label>
                  <input
                    type="text"
                    value={formatForm.format}
                    onChange={(e) => setFormatForm({ ...formatForm, format: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1961e6]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Attendee Cap</label>
                  <input
                    type="text"
                    value={formatForm.attendeeCap}
                    onChange={(e) => setFormatForm({ ...formatForm, attendeeCap: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1961e6]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Outcome</label>
                  <input
                    type="text"
                    value={formatForm.outcome}
                    onChange={(e) => setFormatForm({ ...formatForm, outcome: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1961e6]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">CTA Link Text</label>
                <input
                  type="text"
                  value={formatForm.ctaLabel}
                  onChange={(e) => setFormatForm({ ...formatForm, ctaLabel: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1961e6]"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowFormatForm(false)}
                  className="px-5 py-2.5 rounded-full border border-gray-200 font-bold text-gray-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#1961e6] hover:bg-[#1550c0] text-white font-bold shadow-sm cursor-pointer"
                >
                  {editingFormat ? 'Save Format' : 'Add Format'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------------- MODAL: ADD / EDIT TESTIMONIAL ---------------- */}
      {showTestimonialForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-gray-100 relative max-h-[90vh] overflow-y-auto animate-slide-up">
            <button
              onClick={() => setShowTestimonialForm(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-gray-100 text-gray-500 hover:text-gray-950 flex items-center justify-center font-bold text-sm cursor-pointer"
            >
              ✕
            </button>
            <h3 className="text-lg font-extrabold text-[#0b192c] mb-1">
              {editingTestimonial ? 'Edit Testimonial' : 'Add Testimonial'}
            </h3>
            <p className="text-xs text-gray-500 mb-5">Shown in the testimonial highlights grid on the live site.</p>

            <form onSubmit={handleSaveTestimonial} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Quote *</label>
                <textarea
                  rows="4"
                  required
                  value={testimonialForm.quote}
                  onChange={(e) => setTestimonialForm({ ...testimonialForm, quote: e.target.value })}
                  placeholder="Enter student, faculty, or mentor quote..."
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1961e6]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Author Name *</label>
                  <input
                    type="text"
                    required
                    value={testimonialForm.author}
                    onChange={(e) => setTestimonialForm({ ...testimonialForm, author: e.target.value })}
                    placeholder="e.g. Vignesh S."
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1961e6]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Role & Organization *</label>
                  <input
                    type="text"
                    required
                    value={testimonialForm.role}
                    onChange={(e) => setTestimonialForm({ ...testimonialForm, role: e.target.value })}
                    placeholder="e.g. Dean · PSG Tech"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1961e6]"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#f8fafc] border border-gray-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!testimonialForm.highlight}
                  onChange={(e) => setTestimonialForm({ ...testimonialForm, highlight: e.target.checked })}
                  className="w-4 h-4 accent-[#1961e6]"
                />
                <span className="font-semibold text-gray-700">Highlight role text in Brand Blue</span>
              </label>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTestimonialForm(false)}
                  className="px-5 py-2.5 rounded-full border border-gray-200 font-bold text-gray-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#1961e6] hover:bg-[#1550c0] text-white font-bold shadow-sm cursor-pointer"
                >
                  {editingTestimonial ? 'Save Quote' : 'Add Quote'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------------- MODAL: ADD / EDIT ADMIN ACCESS ---------------- */}
      {showAdminForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-gray-100 relative max-h-[90vh] overflow-y-auto animate-slide-up">
            <button
              onClick={() => setShowAdminForm(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-gray-100 text-gray-500 hover:text-gray-950 flex items-center justify-center font-bold text-sm cursor-pointer"
            >
              ✕
            </button>
            <h3 className="text-lg font-extrabold text-[#0b192c] mb-1">
              {editingAdminUser ? 'Edit Admin Access' : 'Add Admin Member'}
            </h3>
            <p className="text-xs text-gray-500 mb-5">
              {editingAdminUser
                ? 'Update role or reset password. Leave password blank to keep current.'
                : 'Granted members can sign in via the Admin tab with their email and password.'}
            </p>

            <form onSubmit={handleSaveAdminUser} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={adminUserForm.name}
                  onChange={(e) => setAdminUserForm({ ...adminUserForm, name: e.target.value })}
                  placeholder="e.g. Karthik Sundar"
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1961e6]"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={adminUserForm.email}
                  onChange={(e) => setAdminUserForm({ ...adminUserForm, email: e.target.value })}
                  placeholder="member@mentorcampus.in"
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1961e6]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">
                    {editingAdminUser ? 'New Password (optional)' : 'Password *'}
                  </label>
                  <input
                    type="password"
                    required={!editingAdminUser}
                    value={adminUserForm.password}
                    onChange={(e) => setAdminUserForm({ ...adminUserForm, password: e.target.value })}
                    placeholder="Min 6 chars"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#1961e6]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Role</label>
                  <select
                    value={adminUserForm.role}
                    disabled={editingAdminUser && editingAdminUser.id === 'adm-owner'}
                    onChange={(e) => setAdminUserForm({ ...adminUserForm, role: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 bg-white focus:outline-none focus:border-[#1961e6] disabled:bg-gray-50 disabled:text-gray-500"
                  >
                    <option value="Co-Admin">Co-Admin</option>
                    <option value="Moderator">Moderator</option>
                    <option value="Owner">Owner</option>
                  </select>
                </div>
              </div>

              {adminUserError && (
                <p className="text-[11px] font-semibold text-[#0b192c] bg-gray-100 border border-gray-300 px-3 py-2 rounded-xl">
                  {adminUserError}
                </p>
              )}

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdminForm(false)}
                  className="px-5 py-2.5 rounded-full border border-gray-200 font-bold text-gray-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#1961e6] hover:bg-[#1550c0] text-white font-bold shadow-sm cursor-pointer"
                >
                  {editingAdminUser ? 'Save Changes' : 'Grant Access'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------------- MODAL: CONFIRM RESET ---------------- */}
      {confirmReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-gray-100 text-center animate-slide-up">
            <h3 className="text-base font-extrabold text-[#0b192c]">Reset All Data?</h3>
            <p className="text-xs text-gray-600 mt-2 mb-6">
              This will restore the default brochure mentors, sample applications, sessions, and hero settings.
            </p>
            <div className="flex gap-2.5">
              <button
                onClick={() => setConfirmReset(false)}
                className="flex-1 py-2.5 rounded-full border border-gray-200 text-xs font-bold text-gray-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onResetDefaults();
                  setConfirmReset(false);
                  showToast('Restored default brochure data');
                }}
                className="flex-1 py-2.5 rounded-full bg-[#0b192c] text-white text-xs font-bold cursor-pointer hover:opacity-90"
              >
                Reset Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[60] bg-[#0b192c] text-white px-4 py-3 rounded-2xl shadow-xl border border-white/10 flex items-center gap-2.5 text-xs font-semibold animate-slide-up">
          <span className="w-5 h-5 rounded-full bg-[#1961e6] text-white flex items-center justify-center text-[10px] font-bold">✓</span>
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// HERO 2D EDITORIAL ILLUSTRATION (Global Roundtable + Minimal 2D Animations)
// Pure Brand Palette: #1961e6 | #0b192c | #dbeafe | #eff5ff | #ffffff | slate
// ============================================================================
function HeroWorldIllustration() {
  return (
    <div className="relative w-full max-w-[1020px] mx-auto mb-3 sm:mb-5 select-none">
      <svg
        viewBox="0 0 1120 390"
        preserveAspectRatio="xMidYMid meet"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto max-h-[34svh] sm:max-h-[42svh] md:max-h-[46svh] mx-auto block"
        role="img"
        aria-label="Illustration of students and mentors collaborating at a global roundtable with world landmarks"
      >
        <defs>
          <linearGradient id="mcSoftCloud" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#dbeafe" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#eff5ff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="mcTableShade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#eff5ff" />
          </linearGradient>
          <linearGradient id="mcFloorFade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#eff5ff" stopOpacity="0" />
            <stop offset="50%" stopColor="#dbeafe" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#eff5ff" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* --- LAYER 1: SOFT EDITORIAL ORGANIC CLOUDS --- */}
        <g className="mc-sky-bg">
          <path
            d="M70 250 C70 175, 165 130, 225 182 C265 110, 390 120, 415 205 L415 268 L70 268 Z"
            fill="url(#mcSoftCloud)"
          />
          <path
            d="M715 265 C725 185, 815 155, 875 198 C915 135, 1020 155, 1045 232 L1045 270 L715 270 Z"
            fill="url(#mcSoftCloud)"
          />
        </g>

        {/* --- LAYER 2: DRIFTING MINIMAL INK CLOUDS --- */}
        <g className="mc-cloud-1" stroke="#cbd5e1" strokeWidth="1.4" strokeLinecap="round" fill="#ffffff">
          <path d="M98 112 H148 C154 112 156 105 150 102 C148 93 136 92 132 98 C127 90 112 92 111 102 C102 102 95 106 98 112 Z" />
          <path d="M892 94 H948 C954 94 956 87 950 84 C947 75 935 74 930 80 C925 73 911 75 910 84 C900 84 890 88 892 94 Z" />
        </g>
        <g className="mc-cloud-2" stroke="#cbd5e1" strokeWidth="1.3" strokeLinecap="round" fill="#ffffff">
          <path d="M398 76 H438 C443 76 444 70 439 68 C437 61 427 60 423 65 C419 59 408 61 408 68 C401 68 395 71 398 76 Z" />
          <path d="M688 68 H730 C735 68 737 62 732 60 C729 53 719 52 715 57 C710 51 699 53 699 60 C692 60 685 63 688 68 Z" />
        </g>

        {/* --- LAYER 3: GLIDING PAPER PLANE & FLIGHT TRAIL --- */}
        <path
          d="M210 108 Q325 60 455 92"
          stroke="#bfdbfe"
          strokeWidth="1.2"
          strokeDasharray="4 6"
          strokeLinecap="round"
        />
        <g className="mc-plane" transform="translate(215 96)">
          <path
            d="M0 9 L26 2 L10 16 L10 10 Z"
            fill="#1961e6"
            stroke="#0b192c"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <path d="M26 2 L10 10 L17 15 Z" fill="#ffffff" stroke="#0b192c" strokeWidth="1" strokeLinejoin="round" />
        </g>

        {/* --- LAYER 4: WORLD SKYLINE LINE ART (Crisp Subtle Ink) --- */}
        <g stroke="#94a3b8" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" fill="none">
          {/* 1. Big Ben (Left) */}
          <g transform="translate(158 145)">
            <rect x="8" y="34" width="28" height="84" fill="#ffffff" />
            <polygon points="8,34 22,2 36,34" fill="#ffffff" />
            <line x1="22" y1="0" x2="22" y2="-8" />
            <circle cx="22" cy="54" r="9" fill="#eff5ff" stroke="#1961e6" strokeWidth="1.3" />
            <path d="M22 49 V54 L26 56" stroke="#1961e6" strokeWidth="1.3" />
            <line x1="12" y1="70" x2="32" y2="70" />
            <line x1="12" y1="84" x2="32" y2="84" />
            <line x1="12" y1="98" x2="32" y2="98" />
            <line x1="17" y1="70" x2="17" y2="114" />
            <line x1="22" y1="70" x2="22" y2="114" />
            <line x1="27" y1="70" x2="27" y2="114" />
          </g>

          {/* 2. Eiffel Tower (Left-Center) */}
          <g transform="translate(268 48)">
            <line x1="48" y1="0" x2="48" y2="14" />
            <path d="M44 14 H52 L55 76 H41 Z" fill="#ffffff" />
            <path d="M41 76 Q34 118 18 168" />
            <path d="M55 76 Q62 118 78 168" />
            <path d="M36 168 Q48 134 60 168" />
            <line x1="34" y1="80" x2="62" y2="80" strokeWidth="1.8" />
            <line x1="27" y1="124" x2="69" y2="124" strokeWidth="1.8" />
            <line x1="44" y1="36" x2="52" y2="48" />
            <line x1="52" y1="36" x2="44" y2="48" />
            <line x1="42" y1="54" x2="54" y2="66" />
            <line x1="54" y1="54" x2="42" y2="66" />
            <line x1="37" y1="94" x2="59" y2="112" />
            <line x1="59" y1="94" x2="37" y2="112" />
            <line x1="28" y1="138" x2="41" y2="152" />
            <line x1="68" y1="138" x2="55" y2="152" />
          </g>

          {/* 3. Empire State Building (Center) */}
          <g transform="translate(495 26)">
            <line x1="34" y1="0" x2="34" y2="28" stroke="#1961e6" strokeWidth="1.5" />
            <path d="M29 28 L34 18 L39 28 Z" fill="#eff5ff" stroke="#1961e6" />
            <rect x="26" y="28" width="16" height="24" fill="#ffffff" />
            <rect x="20" y="52" width="28" height="28" fill="#ffffff" />
            <rect x="12" y="80" width="44" height="145" fill="#ffffff" />
            <line x1="20" y1="88" x2="20" y2="215" strokeDasharray="3 4" />
            <line x1="28" y1="88" x2="28" y2="215" strokeDasharray="3 4" />
            <line x1="36" y1="88" x2="36" y2="215" strokeDasharray="3 4" />
            <line x1="44" y1="88" x2="44" y2="215" strokeDasharray="3 4" />
          </g>

          {/* 4. Berlin TV Tower (Right-Center) */}
          <g transform="translate(658 40)">
            <line x1="32" y1="0" x2="32" y2="48" />
            <path d="M24 98 L29 195 H35 L40 98 Z" fill="#ffffff" />
            <circle cx="32" cy="76" r="24" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.4" />
            <path d="M12 72 Q32 82 52 72" stroke="#1961e6" strokeWidth="1.2" />
            <path d="M10 80 Q32 90 54 80" stroke="#cbd5e1" strokeWidth="1.1" />
            <line x1="28" y1="120" x2="36" y2="120" />
            <line x1="28" y1="142" x2="36" y2="142" />
          </g>

          {/* 5. Sleek Needle Tower (Right-Center) */}
          <g transform="translate(760 76)">
            <line x1="16" y1="0" x2="16" y2="30" />
            <path d="M10 155 L14 30 H18 L22 155" fill="#ffffff" />
            <rect x="6" y="48" width="20" height="7" rx="2" fill="#eff5ff" stroke="#1961e6" strokeWidth="1.2" />
            <line x1="8" y1="92" x2="24" y2="92" />
          </g>

          {/* 6. Sydney Opera House Shells (Far Right) */}
          <g transform="translate(835 162)">
            <path d="M0 78 C20 34, 52 14, 70 18 C54 44, 48 64, 50 78 Z" fill="#ffffff" />
            <path d="M40 78 C58 26, 94 2, 118 6 C98 34, 90 60, 92 78 Z" fill="#ffffff" />
            <path d="M84 78 C100 36, 128 22, 148 26 C132 48, 128 66, 130 78 Z" fill="#eff5ff" />
            <path d="M10 78 Q38 42 54 34" stroke="#cbd5e1" strokeWidth="1" />
            <path d="M52 78 Q82 32 104 20" stroke="#cbd5e1" strokeWidth="1" />
            <line x1="-10" y1="78" x2="156" y2="78" strokeWidth="1.6" />
          </g>
        </g>

        {/* --- LAYER 5: SOFT FLOOR SHADOW --- */}
        <ellipse cx="560" cy="340" rx="430" ry="30" fill="url(#mcFloorFade)" />

        {/* --- LAYER 6: FLOATING MINIMAL ACCENT SPARKLES --- */}
        <g className="mc-sparkle-1" stroke="#1961e6" strokeWidth="2" strokeLinecap="round">
          <line x1="120" y1="158" x2="120" y2="168" />
          <line x1="115" y1="163" x2="125" y2="163" />
          <line x1="995" y1="138" x2="995" y2="148" />
          <line x1="990" y1="143" x2="1000" y2="143" />
        </g>
        <g className="mc-sparkle-2" stroke="#1961e6" strokeWidth="1.8" strokeLinecap="round">
          <line x1="426" y1="144" x2="426" y2="152" />
          <line x1="422" y1="148" x2="430" y2="148" />
          <line x1="742" y1="138" x2="742" y2="146" />
          <line x1="738" y1="142" x2="746" y2="142" />
        </g>

        {/* --- LAYER 7: FLOATING LIVE CHAT & IDEA BUBBLES --- */}
        {/* Left Typing Chat Bubble */}
        <g className="mc-bubble-1" transform="translate(390 156)">
          <rect x="0" y="0" width="52" height="28" rx="14" fill="#ffffff" stroke="#1961e6" strokeWidth="1.8" />
          <path d="M12 27 L9 34 L19 28" fill="#ffffff" stroke="#1961e6" strokeWidth="1.8" strokeLinejoin="round" />
          <circle className="mc-dot-1" cx="17" cy="14" r="3" fill="#1961e6" />
          <circle className="mc-dot-2" cx="26" cy="14" r="3" fill="#1961e6" />
          <circle className="mc-dot-3" cx="35" cy="14" r="3" fill="#1961e6" />
        </g>

        {/* Right Idea Spark Bubble */}
        <g className="mc-bubble-2" transform="translate(692 146)">
          <rect x="0" y="0" width="38" height="38" rx="19" fill="#1961e6" />
          <path d="M19 10 C14.5 10 11 13.5 11 18 C11 21 12.8 23.4 15 24.5 V27 H23 V24.5 C25.2 23.4 27 21 27 18 C27 13.5 23.5 10 19 10 Z" fill="#ffffff" />
          <line x1="16" y1="30" x2="22" y2="30" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
        </g>

        {/* --- LAYER 8: BACK-ROW CHAIRS & COLLABORATING PEOPLE --- */}
        {/* Person 1 (Far Left — Waving Mentor in Brand Blue Chair) */}
        <g transform="translate(172 192)">
          {/* Rolling caster legs */}
          <g stroke="#0b192c" strokeWidth="1.6" strokeLinecap="round">
            <line x1="36" y1="126" x2="36" y2="146" />
            <path d="M36 142 L14 152 M36 142 L58 152" />
            <circle cx="13" cy="154" r="3" fill="#0b192c" />
            <circle cx="59" cy="154" r="3" fill="#0b192c" />
          </g>
          {/* Chair back */}
          <path d="M6 34 C6 22, 18 18, 28 24 L42 108 H22 C12 108, 6 98, 6 88 Z" fill="#1961e6" stroke="#0b192c" strokeWidth="1.8" />
          {/* Body */}
          <path d="M22 66 C26 52, 54 52, 62 72 L66 112 H24 Z" fill="#ffffff" stroke="#0b192c" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M40 58 L46 78 L54 58" fill="none" stroke="#1961e6" strokeWidth="2" />
          {/* Head */}
          <circle cx="44" cy="40" r="15" fill="#eff5ff" stroke="#0b192c" strokeWidth="1.8" />
          <path d="M30 37 C30 22, 55 20, 58 34 C50 28, 38 30, 30 37 Z" fill="#0b192c" />
          <circle cx="49" cy="40" r="1.7" fill="#0b192c" />
          <path d="M44 46 Q48 49 52 46" stroke="#0b192c" strokeWidth="1.5" strokeLinecap="round" fill="none" />
          {/* Animated waving forearm */}
          <g className="mc-wave" style={{ transformOrigin: '60px 76px' }}>
            <path d="M58 74 L76 58" stroke="#0b192c" strokeWidth="7" strokeLinecap="round" />
            <path d="M58 74 L76 58" stroke="#ffffff" strokeWidth="3.8" strokeLinecap="round" />
            <circle cx="78" cy="55" r="5" fill="#eff5ff" stroke="#0b192c" strokeWidth="1.6" />
          </g>
        </g>

        {/* Person 2 (Left-Center — Engaged Student in Navy Chair) */}
        <g className="mc-bob-1" transform="translate(302 182)">
          <rect x="6" y="18" width="54" height="68" rx="14" fill="#0b192c" stroke="#0b192c" strokeWidth="1.8" />
          <path d="M12 72 C14 54, 52 54, 56 72 L58 92 H10 Z" fill="#dbeafe" stroke="#0b192c" strokeWidth="1.8" />
          <circle cx="34" cy="39" r="14" fill="#ffffff" stroke="#0b192c" strokeWidth="1.8" />
          <path d="M18 42 C18 20, 50 18, 50 42 C46 31, 24 31, 18 42 Z" fill="#1961e6" stroke="#0b192c" strokeWidth="1.5" />
          <circle cx="29" cy="40" r="1.5" fill="#0b192c" />
          <circle cx="39" cy="40" r="1.5" fill="#0b192c" />
          <path d="M30 46 Q34 49 38 46" stroke="#0b192c" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </g>

        {/* Person 3 (Center Focal Mentor — In Ice Blue Chair with Navy Trim) */}
        <g className="mc-bob-2" transform="translate(524 176)">
          <rect x="4" y="12" width="64" height="78" rx="16" fill="#1961e6" stroke="#0b192c" strokeWidth="1.8" />
          <rect x="11" y="19" width="50" height="60" rx="11" fill="#eff5ff" stroke="#0b192c" strokeWidth="1.2" opacity="0.9" />
          <path d="M12 76 C16 56, 56 56, 60 76 L62 96 H10 Z" fill="#0b192c" stroke="#0b192c" strokeWidth="1.8" />
          <path d="M30 62 L36 74 L42 62" fill="#ffffff" />
          <circle cx="36" cy="39" r="15" fill="#ffffff" stroke="#0b192c" strokeWidth="1.8" />
          <path d="M21 37 C21 20, 51 19, 51 37 C46 29, 26 29, 21 37 Z" fill="#0b192c" />
          <circle cx="31" cy="39" r="1.6" fill="#0b192c" />
          <circle cx="41" cy="39" r="1.6" fill="#0b192c" />
          <path d="M31 46 Q36 50 41 46" stroke="#0b192c" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </g>

        {/* Person 4 (Right-Center — Smiling Mentor in Navy Chair) */}
        <g className="mc-bob-1" transform="translate(744 182)">
          <rect x="6" y="18" width="56" height="68" rx="14" fill="#dbeafe" stroke="#0b192c" strokeWidth="1.8" />
          <path d="M10 74 C14 55, 54 55, 58 74 L60 92 H8 Z" fill="#1961e6" stroke="#0b192c" strokeWidth="1.8" />
          <circle cx="34" cy="39" r="14" fill="#ffffff" stroke="#0b192c" strokeWidth="1.8" />
          <path d="M19 38 C19 20, 49 20, 49 38 C46 31, 22 31, 19 38 Z" fill="#0b192c" />
          <rect x="26" y="37" width="6" height="4" rx="1.5" stroke="#0b192c" strokeWidth="1.2" fill="none" />
          <rect x="36" y="37" width="6" height="4" rx="1.5" stroke="#0b192c" strokeWidth="1.2" fill="none" />
          <line x1="32" y1="39" x2="36" y2="39" stroke="#0b192c" strokeWidth="1.2" />
          <path d="M30 46 Q34 49 38 46" stroke="#0b192c" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </g>

        {/* Person 5 (Far Right — Mentor Leaning In in Brand Blue Chair) */}
        <g transform="translate(868 192)">
          <g stroke="#0b192c" strokeWidth="1.6" strokeLinecap="round">
            <line x1="42" y1="126" x2="42" y2="146" />
            <path d="M42 142 L20 152 M42 142 L64 152" />
            <circle cx="19" cy="154" r="3" fill="#0b192c" />
            <circle cx="65" cy="154" r="3" fill="#0b192c" />
          </g>
          <path d="M72 34 C72 22, 60 18, 50 24 L36 108 H56 C66 108, 72 98, 72 88 Z" fill="#0b192c" stroke="#0b192c" strokeWidth="1.8" />
          <path d="M56 66 C52 52, 24 52, 16 72 L12 112 H54 Z" fill="#ffffff" stroke="#0b192c" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M38 58 L32 78 L24 58" fill="none" stroke="#1961e6" strokeWidth="2" />
          <circle cx="34" cy="40" r="15" fill="#eff5ff" stroke="#0b192c" strokeWidth="1.8" />
          <path d="M19 36 C21 20, 46 21, 49 36 C41 28, 28 29, 19 36 Z" fill="#1961e6" stroke="#0b192c" strokeWidth="1.4" />
          <circle cx="29" cy="40" r="1.7" fill="#0b192c" />
          <path d="M26 46 Q30 49 34 46" stroke="#0b192c" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </g>

        {/* --- LAYER 9: CURVED GLOBAL MENTORSHIP ROUNDTABLE --- */}
        {/* Pedestal Base */}
        <path d="M475 330 L455 344 H665 L645 330 Z" fill="#eff5ff" stroke="#0b192c" strokeWidth="1.6" strokeLinejoin="round" />
        <rect x="495" y="308" width="130" height="24" fill="#dbeafe" stroke="#0b192c" strokeWidth="1.6" />
        {/* Table rim depth */}
        <ellipse cx="560" cy="282" rx="355" ry="50" fill="#dbeafe" stroke="#0b192c" strokeWidth="2" />
        {/* Crisp white tabletop surface */}
        <ellipse cx="560" cy="274" rx="355" ry="48" fill="url(#mcTableShade)" stroke="#0b192c" strokeWidth="2" />

        {/* Subtle tabletop props */}
        {/* Left Monitor / Laptop */}
        <g transform="translate(268 238)">
          <rect x="0" y="0" width="44" height="28" rx="4" fill="#ffffff" stroke="#0b192c" strokeWidth="1.6" />
          <rect x="5" y="5" width="34" height="18" rx="2" fill="#eff5ff" />
          <line x1="9" y1="10" x2="26" y2="10" stroke="#1961e6" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="9" y1="15" x2="32" y2="15" stroke="#94a3b8" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M18 28 L15 36 H29 L26 28" fill="#dbeafe" stroke="#0b192c" strokeWidth="1.4" />
        </g>

        {/* Open Notebook (Left-Center) */}
        <g transform="translate(396 254)">
          <path d="M0 10 L30 2 L54 10 L24 19 Z" fill="#ffffff" stroke="#0b192c" strokeWidth="1.5" strokeLinejoin="round" />
          <line x1="27" y1="3" x2="24" y2="19" stroke="#cbd5e1" strokeWidth="1.2" />
          <line x1="12" y1="9" x2="23" y2="6" stroke="#1961e6" strokeWidth="1.3" strokeLinecap="round" />
        </g>

        {/* Center Coffee Mug + Animated Steam Curls */}
        <g transform="translate(546 252)">
          <rect x="0" y="10" width="18" height="16" rx="3" fill="#ffffff" stroke="#0b192c" strokeWidth="1.6" />
          <path d="M18 13 C24 13, 24 22, 18 22" stroke="#0b192c" strokeWidth="1.5" fill="none" />
          <rect x="2" y="10" width="14" height="3" fill="#1961e6" opacity="0.25" />
          <path className="mc-steam-1" d="M6 6 Q3 2 6 -2" stroke="#1961e6" strokeWidth="1.4" strokeLinecap="round" fill="none" />
          <path className="mc-steam-2" d="M12 6 Q15 2 12 -2" stroke="#94a3b8" strokeWidth="1.4" strokeLinecap="round" fill="none" />
        </g>

        {/* Second Cup (Right-Center) */}
        <g transform="translate(622 260)">
          <rect x="0" y="8" width="14" height="13" rx="3" fill="#eff5ff" stroke="#0b192c" strokeWidth="1.5" />
          <path className="mc-steam-3" d="M7 5 Q4 1 7 -3" stroke="#1961e6" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        </g>

        {/* Right Open Laptop */}
        <g transform="translate(718 242)">
          <path d="M6 0 H48 L44 26 H2 Z" fill="#ffffff" stroke="#0b192c" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M10 4 H43 L40 22 H7 Z" fill="#eff5ff" />
          <line x1="13" y1="10" x2="34" y2="10" stroke="#1961e6" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="12" y1="16" x2="28" y2="16" stroke="#94a3b8" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M-2 26 H52 L44 33 H6 Z" fill="#dbeafe" stroke="#0b192c" strokeWidth="1.5" strokeLinejoin="round" />
        </g>

        {/* --- LAYER 10: FOREGROUND SEATED STUDENTS (3/4 Back View for Depth) --- */}
        {/* Foreground Left Student */}
        <g transform="translate(388 268)">
          {/* Rolling base */}
          <g stroke="#0b192c" strokeWidth="1.6" strokeLinecap="round">
            <line x1="36" y1="68" x2="36" y2="86" />
            <path d="M36 82 L12 94 M36 82 L60 94" />
            <circle cx="11" cy="96" r="3" fill="#0b192c" />
            <circle cx="61" cy="96" r="3" fill="#0b192c" />
          </g>
          {/* Chair Back */}
          <path d="M8 22 C8 12, 62 12, 62 22 L58 68 C58 76, 12 76, 12 68 Z" fill="#eff5ff" stroke="#0b192c" strokeWidth="1.8" />
          <path d="M16 28 C16 22, 54 22, 54 28 L51 62 H19 Z" fill="#1961e6" opacity="0.16" />
          {/* Head & shoulders peeking above chair */}
          <path d="M16 22 C20 6, 50 6, 54 22" fill="#0b192c" />
          <circle cx="35" cy="4" r="13" fill="#0b192c" stroke="#0b192c" strokeWidth="1.4" />
          {/* Tablet held on lap side */}
          <rect x="52" y="2" width="22" height="16" rx="2" fill="#ffffff" stroke="#1961e6" strokeWidth="1.6" transform="rotate(-10 52 2)" />
        </g>

        {/* Foreground Right Student */}
        <g transform="translate(658 268)">
          <g stroke="#0b192c" strokeWidth="1.6" strokeLinecap="round">
            <line x1="36" y1="68" x2="36" y2="86" />
            <path d="M36 82 L12 94 M36 82 L60 94" />
            <circle cx="11" cy="96" r="3" fill="#0b192c" />
            <circle cx="61" cy="96" r="3" fill="#0b192c" />
          </g>
          <path d="M8 22 C8 12, 62 12, 62 22 L58 68 C58 76, 12 76, 12 68 Z" fill="#1961e6" stroke="#0b192c" strokeWidth="1.8" />
          <path d="M16 22 C20 6, 50 6, 54 22" fill="#ffffff" stroke="#0b192c" strokeWidth="1.6" />
          <circle cx="35" cy="4" r="13" fill="#0b192c" stroke="#0b192c" strokeWidth="1.4" />
          <path d="M23 6 C20 20, 26 22, 32 16" fill="#0b192c" />
        </g>
      </svg>
    </div>
  );
}

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
function MentorCampusLanding() {
  const [activeNav, setActiveNav] = useState('Home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState('all');
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [showSignInModal, setShowSignInModal] = useState(false);
  const [signInTab, setSignInTab] = useState('student');
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [joinSubmitted, setJoinSubmitted] = useState(false);
  const [joinRole, setJoinRole] = useState('college');
  const [activeSessionTab, setActiveSessionTab] = useState('expert-talks');

  const [joinFormData, setJoinFormData] = useState({
    name: '',
    institution: '',
    email: '',
    phone: '',
    preferredTrack: 'Technology & AI',
  });

  // Admin & Live Persisted State (Synced across Landing Page & Admin Console)
  const [mentors, setMentors] = useState(() => readStorage(ADMIN_STORAGE_KEYS.mentors, MENTORS_DATA));
  const [applications, setApplications] = useState(() => readStorage(ADMIN_STORAGE_KEYS.applications, INITIAL_APPLICATIONS));
  const [sessions, setSessions] = useState(() => readStorage(ADMIN_STORAGE_KEYS.sessions, INITIAL_SESSIONS));
  const [sessionFormats, setSessionFormats] = useState(() => readStorage(ADMIN_STORAGE_KEYS.formats, INITIAL_SESSION_FORMATS));
  const [testimonials, setTestimonials] = useState(() => readStorage(ADMIN_STORAGE_KEYS.testimonials, INITIAL_TESTIMONIALS));
  const [siteSettings, setSiteSettings] = useState(() => readStorage(ADMIN_STORAGE_KEYS.settings, DEFAULT_SITE_SETTINGS));
  const [admins, setAdmins] = useState(() => readStorage(ADMIN_STORAGE_KEYS.admins, INITIAL_ADMINS));
  const [currentAdmin, setCurrentAdmin] = useState(() => readStorage(ADMIN_STORAGE_KEYS.currentAdmin, null));
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => readStorage(ADMIN_STORAGE_KEYS.auth, false));
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  const [signInError, setSignInError] = useState('');

  useEffect(() => { writeStorage(ADMIN_STORAGE_KEYS.mentors, mentors); }, [mentors]);
  useEffect(() => { writeStorage(ADMIN_STORAGE_KEYS.applications, applications); }, [applications]);
  useEffect(() => { writeStorage(ADMIN_STORAGE_KEYS.sessions, sessions); }, [sessions]);
  useEffect(() => { writeStorage(ADMIN_STORAGE_KEYS.formats, sessionFormats); }, [sessionFormats]);
  useEffect(() => { writeStorage(ADMIN_STORAGE_KEYS.testimonials, testimonials); }, [testimonials]);
  useEffect(() => { writeStorage(ADMIN_STORAGE_KEYS.settings, siteSettings); }, [siteSettings]);
  useEffect(() => { writeStorage(ADMIN_STORAGE_KEYS.admins, admins); }, [admins]);
  useEffect(() => { writeStorage(ADMIN_STORAGE_KEYS.currentAdmin, currentAdmin); }, [currentAdmin]);
  useEffect(() => { writeStorage(ADMIN_STORAGE_KEYS.auth, isAdminAuthenticated); }, [isAdminAuthenticated]);

  const handleResetDefaults = () => {
    setMentors(MENTORS_DATA);
    setApplications(INITIAL_APPLICATIONS);
    setSessions(INITIAL_SESSIONS);
    setSessionFormats(INITIAL_SESSION_FORMATS);
    setTestimonials(INITIAL_TESTIMONIALS);
    setSiteSettings(DEFAULT_SITE_SETTINGS);
    setAdmins(INITIAL_ADMINS);
  };

  const handleOpenAdmin = () => {
    setSignInError('');
    if (isAdminAuthenticated) {
      setShowAdminPanel(true);
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else {
      setSignInTab('admin');
      setSignInEmail('admin@mentorcampus.in');
      setSignInPassword('');
      setShowSignInModal(true);
    }
  };

  const handleAdminLogout = () => {
    setIsAdminAuthenticated(false);
    setCurrentAdmin(null);
    setShowAdminPanel(false);
  };

  const handleSignInSubmit = (e) => {
    e.preventDefault();
    setSignInError('');
    if (signInTab === 'admin') {
      const matched = admins.find(
        (a) =>
          a.email.trim().toLowerCase() === signInEmail.trim().toLowerCase() &&
          a.password === signInPassword
      );
      if (!matched) {
        setSignInError('Invalid admin credentials. Check Admin Access in Settings or use default demo login.');
        return;
      }
      setCurrentAdmin({ id: matched.id, name: matched.name, email: matched.email, role: matched.role });
      setIsAdminAuthenticated(true);
      setShowSignInModal(false);
      setShowAdminPanel(true);
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    setShowSignInModal(false);
  };

  const isClickScrollingRef = useRef(false);

  // Filtered mentors for Marquee (uses live admin-editable mentors list)
  const filteredMentors = useMemo(() => {
    if (selectedTrack === 'all') return mentors;
    return mentors.filter((m) => m.track === selectedTrack);
  }, [selectedTrack, mentors]);

  const row1Mentors = useMemo(() => {
    const list = filteredMentors.slice(0, Math.ceil(filteredMentors.length / 2));
    const eff = list.length > 0 ? list : filteredMentors;
    return [...eff, ...eff, ...eff, ...eff];
  }, [filteredMentors]);

  const row2Mentors = useMemo(() => {
    const list = filteredMentors.slice(Math.ceil(filteredMentors.length / 2));
    const eff = list.length > 0 ? list : filteredMentors;
    return [...eff, ...eff, ...eff, ...eff];
  }, [filteredMentors]);

  // Smooth scroll handler
  const handleNavClick = (navItem, sectionId) => {
    setActiveNav(navItem);
    setMobileMenuOpen(false);
    isClickScrollingRef.current = true;
    setTimeout(() => {
      isClickScrollingRef.current = false;
    }, 850);

    if (sectionId) {
      const el = document.getElementById(sectionId);
      if (el) {
        const offset = 80;
        const elementPosition = el.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({
          top: Math.max(0, elementPosition - offset),
          behavior: 'smooth',
        });
      }
    }
  };

  // Scroll Spy synchronized to the 6 sections
  useEffect(() => {
    const sections = [
      { id: 'home', label: 'Home' },
      { id: 'about', label: 'About' },
      { id: 'how-it-works', label: 'How it works' },
      { id: 'benefits', label: 'Benefits' },
      { id: 'what-is-mentorcampus', label: 'What is MentorCampus' },
      { id: 'how-to-join', label: 'How to join' },
    ];

    const handleScroll = () => {
      if (isClickScrollingRef.current) return;
      const scrollPos = window.scrollY + 200;

      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i].id);
        if (el && el.offsetTop <= scrollPos) {
          setActiveNav((curr) => (curr !== sections[i].label ? sections[i].label : curr));
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleJoinSubmit = (e) => {
    e.preventDefault();
    const newApp = {
      id: `app-${Date.now()}`,
      name: joinFormData.name.trim() || 'New Applicant',
      institution: joinFormData.institution.trim() || 'Partner Institution',
      email: joinFormData.email.trim(),
      phone: joinFormData.phone.trim() || 'Not provided',
      role: joinRole || 'college',
      preferredTrack: joinFormData.preferredTrack || 'Technology & AI',
      status: 'Pending',
      submittedAt: new Date().toISOString().slice(0, 10),
      notes: 'Submitted directly via the MentorCampus landing page form.',
    };
    setApplications((prev) => [newApp, ...prev]);
    setJoinSubmitted(true);
    setTimeout(() => {
      setJoinSubmitted(false);
      setShowJoinModal(false);
      setJoinFormData({
        name: '',
        institution: '',
        email: '',
        phone: '',
        preferredTrack: 'Technology & AI',
      });
    }, 1800);
  };

  if (showAdminPanel && isAdminAuthenticated) {
    return (
      <MentorCampusAdminPanel
        mentors={mentors}
        setMentors={setMentors}
        applications={applications}
        setApplications={setApplications}
        sessions={sessions}
        setSessions={setSessions}
        sessionFormats={sessionFormats}
        setSessionFormats={setSessionFormats}
        testimonials={testimonials}
        setTestimonials={setTestimonials}
        siteSettings={siteSettings}
        setSiteSettings={setSiteSettings}
        admins={admins}
        setAdmins={setAdmins}
        currentAdmin={currentAdmin}
        onExitToSite={() => {
          setShowAdminPanel(false);
          window.scrollTo({ top: 0, behavior: 'auto' });
        }}
        onLogout={handleAdminLogout}
        onResetDefaults={handleResetDefaults}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans antialiased selection:bg-[#eff5ff] selection:text-[#1961e6] relative">
      {/* 1. FIXED & STATIC HEADER NAVIGATION TOOLBAR */}
      <header className="fixed top-0 left-0 right-0 z-50 w-full bg-white/95 backdrop-blur-xl border-b border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)] transition-all">
        {siteSettings.bannerEnabled && siteSettings.bannerText && (
          <div className="bg-[#1961e6] text-white text-[11px] font-semibold text-center py-1.5 px-4 tracking-wide">
            {siteSettings.bannerText}
          </div>
        )}
        <div className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 md:px-10 lg:px-16 flex items-center justify-between gap-2 py-3 sm:py-3.5">
          {/* Left: Brand Handshake Logo + Text */}
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('Home', 'home');
            }}
            className="flex items-center gap-2 focus:outline-none group"
          >
            <MentorCampusLogo />
          </a>

          {/* Center Pill Nav Bar with Animated Sliding Indicator */}
          <AnimatedNavPills
            activeNav={activeNav}
            onNavClick={handleNavClick}
          />

          {/* Right Header: Admin shortcut (when authenticated) + Sign In Action */}
          <div className="flex items-center gap-2 sm:gap-3">
            {isAdminAuthenticated && (
              <button
                onClick={() => setShowAdminPanel(true)}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0b192c] text-white text-xs font-bold hover:bg-[#1961e6] transition-all shadow-sm cursor-pointer whitespace-nowrap"
              >
                <span>Admin Panel</span>
              </button>
            )}
            <button
              onClick={() => {
                setSignInError('');
                setShowSignInModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 sm:px-5 py-1.5 rounded-full border border-[#1961e6] text-xs font-bold text-gray-900 hover:bg-[#eff5ff] transition-all shadow-sm active:scale-95 cursor-pointer bg-white whitespace-nowrap"
            >
              <span className="text-[#1961e6] font-bold text-sm leading-none">+</span>
              <span>Sign In</span>
            </button>

            {/* Mobile menu toggle button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-gray-600 hover:text-gray-950 hover:bg-gray-100 focus:outline-none"
              aria-label="Toggle mobile menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-gray-100 px-6 py-4 space-y-2 shadow-lg">
            {[
              { label: 'Home', section: 'home' },
              { label: 'About', section: 'about' },
              { label: 'How it works', section: 'how-it-works' },
              { label: 'Benefits', section: 'benefits' },
              { label: 'What is MentorCampus', section: 'what-is-mentorcampus' },
              { label: 'How to join', section: 'how-to-join' },
            ].map((item) => (
              <button
                key={item.label}
                onClick={() => handleNavClick(item.label, item.section)}
                className={`block w-full text-left px-4 py-2 text-sm rounded-lg font-semibold transition-colors ${
                  activeNav === item.label
                    ? 'bg-[#eff5ff] text-[#1961e6]'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                {item.label}
              </button>
            ))}
            {isAdminAuthenticated && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowAdminPanel(true);
                }}
                className="block sm:hidden w-full text-center px-4 py-2.5 text-sm rounded-full bg-[#0b192c] text-white font-bold mt-2 cursor-pointer"
              >
                Open Admin Panel
              </button>
            )}
          </div>
        )}
      </header>

      {/* ==================================================================== */}
      {/* 2. HERO SECTION                                                      */}
      {/* ==================================================================== */}
      <main id="home" className={`relative min-h-[100svh] flex flex-col justify-center pb-10 sm:pb-14 md:pb-16 overflow-x-clip bg-white ${siteSettings.bannerEnabled ? 'pt-28 sm:pt-32 md:pt-36' : 'pt-20 sm:pt-24 md:pt-28'}`}>
        <div className="w-full max-w-[1300px] mx-auto px-4 sm:px-6 md:px-10 lg:px-12">

          {/* --- ANIMATED 2D EDITORIAL GLOBAL ROUNDTABLE ILLUSTRATION --- */}
          <HeroWorldIllustration />

          {/* --- EYEBROW + HEADLINE + SUBTITLE + CTA --- */}
          <div className="text-center max-w-3xl mx-auto px-2 sm:px-4 mt-1 sm:mt-3">
            
            {/* Eyebrow: WITH A VISION */}
            <p className="text-[10px] sm:text-xs font-bold text-[#1961e6] tracking-[0.25em] uppercase mb-2 sm:mb-3">
              {siteSettings.eyebrow || 'WITH A VISION'}
            </p>

            {/* Main Headline (Fluid clamp scaling across all devices) */}
            <h1 className="mc-hero-title font-extrabold text-gray-950 tracking-tight">
              The world is bigger than{' '}
              <span className="font-handwritten mc-hero-script text-[#1961e6] font-bold block sm:inline-block -mt-0.5 sm:-mt-1">
                your classroom.
              </span>
            </h1>

            {/* Subtitle Paragraph */}
            <p className="mt-3 sm:mt-5 text-gray-600 text-sm sm:text-base md:text-lg max-w-xl mx-auto leading-relaxed">
              Mentor Campus connects students with real people, real conversations and real-world exposure beyond the classroom.
            </p>

            {/* Primary Action Button */}
            <div className="mt-6 sm:mt-7 flex justify-center">
              <button
                onClick={() => setShowJoinModal(true)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 sm:px-9 py-3.5 sm:py-4 rounded-full bg-[#1961e6] hover:bg-[#1550c0] text-white font-bold text-xs sm:text-sm tracking-wider uppercase shadow-[0_8px_20px_rgba(25,97,230,0.32)] hover:shadow-[0_12px_28px_rgba(25,97,230,0.42)] transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
              >
                <span>{siteSettings.heroCta || 'JOIN MENTORCAMPUS'}</span>
                <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </button>
            </div>

          </div>

        </div>
      </main>

      {/* ==================================================================== */}
      {/* 3. SECTION: ABOUT MENTORCAMPUS                                       */}
      {/* ==================================================================== */}
      <section id="about" className="py-14 sm:py-20 md:py-24 bg-[#f9fafb] border-t border-b border-gray-100">
        <div className="w-full max-w-[1300px] mx-auto px-4 sm:px-8 md:px-12 lg:px-16">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#eff5ff] text-[#1961e6] font-bold text-xs tracking-wider uppercase mb-3 border border-[#1961e6]/20">
              ABOUT MENTORCAMPUS
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-950 tracking-tight leading-tight">
              Bridging the chasm between classrooms and industry reality.
            </h2>
            <p className="mt-4 text-base sm:text-lg text-gray-600 leading-relaxed">
              Higher education teaches theory. Industry demands instincts. MentorCampus embeds battle-tested practitioners directly into college life so students graduate with proven direction.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white rounded-3xl p-8 border border-gray-200/80 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_32px_rgba(25,97,230,0.08)] hover:border-[#1961e6]/40 transition-all duration-300">
              <div className="w-12 h-12 rounded-2xl bg-[#eff5ff] border border-[#1961e6]/20 flex items-center justify-center text-[#1961e6] font-bold text-lg mb-6">
                <svg className="w-6 h-6 stroke-[2]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-950 mb-3">Authentic Industry Access</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Connect directly with principal architects, enterprise vice presidents, and funded startup founders who share raw insider blueprints.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-gray-200/80 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_32px_rgba(25,97,230,0.08)] hover:border-[#1961e6]/40 transition-all duration-300">
              <div className="w-12 h-12 rounded-2xl bg-[#eff5ff] border border-[#1961e6]/20 flex items-center justify-center text-[#1961e6] font-bold text-lg mb-6">
                <svg className="w-6 h-6 stroke-[2]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
                  <path d="M2 17l10 5 10-5"></path>
                  <path d="M2 12l10 5 10-5"></path>
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-950 mb-3">Active Campus Chapters</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                We empower student-led Campus Chapters with semester roadmaps, masterclasses, and executive mentor roundtables built into college life.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-gray-200/80 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_32px_rgba(25,97,230,0.08)] hover:border-[#1961e6]/40 transition-all duration-300">
              <div className="w-12 h-12 rounded-2xl bg-[#eff5ff] border border-[#1961e6]/20 flex items-center justify-center text-[#1961e6] font-bold text-lg mb-6">
                <svg className="w-6 h-6 stroke-[2]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                  <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-950 mb-3">Verified Trajectories</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                No generic course certificates. Students earn portfolio reviews, direct referral endorsements, and industry project validation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 4. SECTION: HOW IT WORKS & FORMATS                                   */}
      {/* ==================================================================== */}
      <section id="how-it-works" className="py-14 sm:py-20 md:py-24 bg-white">
        <div className="w-full max-w-[1300px] mx-auto px-4 sm:px-8 md:px-12 lg:px-16">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#eff5ff] text-[#1961e6] font-bold text-xs tracking-wider uppercase mb-3 border border-[#1961e6]/20">
              THE 3-STAGE BLUEPRINT
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-950 tracking-tight leading-tight">
              How MentorCampus Works
            </h2>
            <p className="mt-4 text-base sm:text-lg text-gray-600">
              A systematic student journey engineered to build real competence and verified professional networks.
            </p>
          </div>

          {/* 3 Step Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
            <div className="bg-[#f9fafb] rounded-3xl p-8 border border-gray-200">
              <span className="text-4xl font-extrabold text-[#1961e6] font-mono">01</span>
              <h3 className="text-xl font-bold text-gray-950 mt-4 mb-2">Discover</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Attend unfiltered fireside chats that demystify actual career ladders across AI, Cloud, Product, and High-Growth Startups.
              </p>
            </div>

            <div className="bg-[#f9fafb] rounded-3xl p-8 border border-gray-200">
              <span className="text-4xl font-extrabold text-[#1961e6] font-mono">02</span>
              <h3 className="text-xl font-bold text-gray-950 mt-4 mb-2">Connect</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Engage in direct 1:1 sessions, architecture teardowns, and masterclasses where mentors critique your real code and design.
              </p>
            </div>

            <div className="bg-[#f9fafb] rounded-3xl p-8 border border-gray-200">
              <span className="text-4xl font-extrabold text-[#1961e6] font-mono">03</span>
              <h3 className="text-xl font-bold text-gray-950 mt-4 mb-2">Scale</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Participate in industry-backed hackathons, earn interview referrals, and transition smoothly into top-tier tech roles.
              </p>
            </div>
          </div>

          {/* Curated Session Formats */}
          {sessionFormats.length > 0 && (() => {
            const currentFormat = sessionFormats.find((f) => f.id === activeSessionTab) || sessionFormats[0];
            return (
              <div className="bg-[#f9fafb] rounded-3xl p-5 sm:p-8 md:p-12 border border-gray-200">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-950">Curated Session Formats</h3>
                    <p className="text-sm text-gray-600 mt-1">Designed for honest dialogue and measurable student growth.</p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {sessionFormats.map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setActiveSessionTab(tab.id)}
                        className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                          currentFormat.id === tab.id
                            ? 'bg-[#1961e6] text-white shadow-sm'
                            : 'bg-white text-gray-700 hover:text-gray-950 border border-gray-200'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                  <div className="space-y-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#1961e6]">{currentFormat.eyebrow}</span>
                    <h4 className="text-xl font-bold text-gray-950">{currentFormat.title}</h4>
                    <p className="text-sm text-gray-600 leading-relaxed">{currentFormat.description}</p>
                    <div className="pt-2">
                      <button
                        onClick={() => setShowJoinModal(true)}
                        className="inline-flex items-center gap-2 text-xs font-bold text-[#1961e6] hover:text-[#1550c0] transition-colors cursor-pointer"
                      >
                        <span>{currentFormat.ctaLabel || 'Request this format for your college'}</span>
                        <span>→</span>
                      </button>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm space-y-3">
                    <div className="flex items-center justify-between gap-4 pb-3 border-b border-gray-100">
                      <span className="text-xs font-semibold text-gray-500">Duration</span>
                      <span className="text-xs font-bold text-gray-900 text-right">{currentFormat.duration}</span>
                    </div>
                    <div className="flex items-center justify-between gap-4 pb-3 border-b border-gray-100">
                      <span className="text-xs font-semibold text-gray-500">Format</span>
                      <span className="text-xs font-bold text-gray-900 text-right">{currentFormat.format}</span>
                    </div>
                    <div className="flex items-center justify-between gap-4 pb-3 border-b border-gray-100">
                      <span className="text-xs font-semibold text-gray-500">Attendee Cap</span>
                      <span className="text-xs font-bold text-[#1961e6] text-right">{currentFormat.attendeeCap}</span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-xs font-semibold text-gray-500">Outcome</span>
                      <span className="text-xs font-bold text-gray-900 text-right">{currentFormat.outcome}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 5. SECTION: BENEFITS & KEY IMPACT METRICS                            */}
      {/* ==================================================================== */}
      <section id="benefits" className="py-14 sm:py-20 md:py-24 bg-[#f9fafb] border-t border-b border-gray-100">
        <div className="w-full max-w-[1300px] mx-auto px-4 sm:px-8 md:px-12 lg:px-16">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#eff5ff] text-[#1961e6] font-bold text-xs tracking-wider uppercase mb-3 border border-[#1961e6]/20">
              PROVEN VALUE
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-950 tracking-tight leading-tight">
              Why Colleges & Students Choose Us
            </h2>
            <p className="mt-4 text-base sm:text-lg text-gray-600">
              Measurable career outcomes backed by senior enterprise leadership.
            </p>
          </div>

          {/* 3 Metric Hero Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            <div className="bg-white rounded-3xl p-8 border border-gray-200 text-center shadow-sm">
              <span className="text-5xl sm:text-6xl font-extrabold text-[#1961e6] block font-mono">40+</span>
              <h4 className="text-lg font-bold text-gray-950 mt-3 mb-1">Enterprise Leaders</h4>
              <p className="text-xs text-gray-500">Ford, Verizon, Amazon, StartupTN, ELCOT, Microsoft</p>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-gray-200 text-center shadow-sm">
              <span className="text-5xl sm:text-6xl font-extrabold text-[#1961e6] block font-mono">10,000+</span>
              <h4 className="text-lg font-bold text-gray-950 mt-3 mb-1">Mentorship Minutes</h4>
              <p className="text-xs text-gray-500">Delivered across campus chapters and roundtables</p>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-gray-200 text-center shadow-sm">
              <span className="text-5xl sm:text-6xl font-extrabold text-[#1961e6] block font-mono">100%</span>
              <h4 className="text-lg font-bold text-gray-950 mt-3 mb-1">Direct Exposure</h4>
              <p className="text-xs text-gray-500">Zero theoretical fluff, pure industry reality</p>
            </div>
          </div>

          {/* Detailed Benefit Columns */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white rounded-2xl p-6 border border-gray-200">
              <h4 className="font-bold text-gray-950 text-base mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#1961e6]"></span>
                For Ambitious Students
              </h4>
              <ul className="space-y-2.5 text-xs text-gray-600">
                <li className="flex items-start gap-2">✓ <span>Direct portfolio reviews by actual hiring managers.</span></li>
                <li className="flex items-start gap-2">✓ <span>Fast-track referrals for internships and engineering roles.</span></li>
                <li className="flex items-start gap-2">✓ <span>Clarity on emerging tech stacks and high-paying niches.</span></li>
              </ul>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-gray-200">
              <h4 className="font-bold text-gray-950 text-base mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#1961e6]"></span>
                For Partner Institutions
              </h4>
              <ul className="space-y-2.5 text-xs text-gray-600">
                <li className="flex items-start gap-2">✓ <span>Accreditation-grade industry collaboration programs.</span></li>
                <li className="flex items-start gap-2">✓ <span>Elevated placement packages and higher tier hiring.</span></li>
                <li className="flex items-start gap-2">✓ <span>Active student-led technical chapters that run themselves.</span></li>
              </ul>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-gray-200">
              <h4 className="font-bold text-gray-950 text-base mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#1961e6]"></span>
                For Industry Mentors
              </h4>
              <ul className="space-y-2.5 text-xs text-gray-600">
                <li className="flex items-start gap-2">✓ <span>High-impact platform to give back to the next generation.</span></li>
                <li className="flex items-start gap-2">✓ <span>Early scout access to passionate top-percentile talent.</span></li>
                <li className="flex items-start gap-2">✓ <span>Recognition across academic ecosystems and state initiatives.</span></li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 6. SECTION: WHAT IS MENTORCAMPUS (Mentors & Enterprise Partners)     */}
      {/* ==================================================================== */}
      <section id="what-is-mentorcampus" className="py-14 sm:py-20 md:py-24 bg-white">
        <div className="w-full max-w-[1300px] mx-auto px-4 sm:px-8 md:px-12 lg:px-16 mb-8 sm:mb-12">
          <div className="text-center max-w-3xl mx-auto">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#eff5ff] text-[#1961e6] font-bold text-xs tracking-wider uppercase mb-3 border border-[#1961e6]/20">
              DISTINGUISHED MENTORS
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-950 tracking-tight leading-tight">
              Meet the leaders mentoring on campus
            </h2>
            <p className="mt-4 text-base sm:text-lg text-gray-600">
              From Ford's Chief AI Architect to directors at Verizon and startup founders backing StartupTN — learn directly from innovators shaping global industries.
            </p>
          </div>
        </div>

        {/* Dual Ultra-Slow Scrolling Marquee Container */}
        <div className="space-y-6 overflow-hidden py-4">
          {/* Row 1: Leftward Ultra-Slow Marquee */}
          <div className="animate-mc-marquee items-stretch space-x-6 px-4">
            {row1Mentors.map((mentor, idx) => (
              <MentorMarqueeCard key={`${mentor.id}-r1-${idx}`} mentor={mentor} onSelect={setSelectedMentor} />
            ))}
          </div>

          {/* Row 2: Rightward Ultra-Slow Marquee */}
          <div className="animate-mc-marquee-reverse items-stretch space-x-6 px-4">
            {row2Mentors.map((mentor, idx) => (
              <MentorMarqueeCard key={`${mentor.id}-r2-${idx}`} mentor={mentor} onSelect={setSelectedMentor} />
            ))}
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 7. SECTION: HOW TO JOIN & CHAPTER APPLICATION                        */}
      {/* ==================================================================== */}
      <section id="how-to-join" className="py-14 sm:py-20 md:py-24 bg-[#f9fafb] border-t border-gray-100">
        <div className="w-full max-w-[1300px] mx-auto px-4 sm:px-8 md:px-12 lg:px-16">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#eff5ff] text-[#1961e6] font-bold text-xs tracking-wider uppercase mb-3 border border-[#1961e6]/20">
              BECOME PART OF THE NETWORK
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-950 tracking-tight leading-tight">
              How to Join MentorCampus
            </h2>
            <p className="mt-4 text-base sm:text-lg text-gray-600">
              Whether you are an ambitious student, a college dean building a flagship chapter, or an industry leader giving back — get started in minutes.
            </p>
          </div>

          {/* Testimonial Highlights */}
          {testimonials.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
              {testimonials.map((item) => (
                <div key={item.id} className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm flex flex-col">
                  <div className="text-[#1961e6] text-xl font-serif mb-2">&ldquo;</div>
                  <p className="text-xs text-gray-700 leading-relaxed italic mb-4">
                    {item.quote}
                  </p>
                  <div className="mt-auto border-t border-gray-100 pt-3">
                    <p className="font-bold text-xs text-gray-950">{item.author}</p>
                    <p className={`text-[11px] ${item.highlight ? 'text-[#1961e6] font-semibold' : 'text-gray-500'}`}>
                      {item.role}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Chapter Application Card (High-Contrast Navy & Brand Blue) */}
          <div className="bg-[#0b192c] text-white rounded-3xl p-6 sm:p-10 md:p-16 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-[#1961e6]/15 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1961e6] mb-2 block">
                START A CHAPTER OR JOIN AS A MENTOR
              </span>
              <h3 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight mb-4">
                Bring Mentor Campus to your institution
              </h3>
              <p className="text-sm sm:text-base text-gray-300 leading-relaxed mb-8">
                Tell us about your college or background. We will schedule a personalized onboarding call and match you with relevant track leaders within 48 hours.
              </p>

              <form onSubmit={handleJoinSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1">Your Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Anand Kumar"
                      value={joinFormData.name}
                      onChange={(e) => setJoinFormData({ ...joinFormData, name: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 text-xs focus:outline-none focus:border-[#1961e6] focus:ring-1 focus:ring-[#1961e6]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1">Institution / College</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Anna University"
                      value={joinFormData.institution}
                      onChange={(e) => setJoinFormData({ ...joinFormData, institution: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 text-xs focus:outline-none focus:border-[#1961e6] focus:ring-1 focus:ring-[#1961e6]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1">Official Email</label>
                    <input
                      type="email"
                      required
                      placeholder="anand@college.edu"
                      value={joinFormData.email}
                      onChange={(e) => setJoinFormData({ ...joinFormData, email: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 text-xs focus:outline-none focus:border-[#1961e6] focus:ring-1 focus:ring-[#1961e6]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1">Role / Affiliation</label>
                    <select
                      value={joinRole}
                      onChange={(e) => setJoinRole(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-gray-900 border border-white/20 text-white text-xs focus:outline-none focus:border-[#1961e6]"
                    >
                      <option value="college">College Faculty / Placement Dean</option>
                      <option value="student">Student Chapter Lead</option>
                      <option value="mentor">Industry Practitioner / Mentor</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={joinSubmitted}
                  className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#1961e6] hover:bg-[#1550c0] text-white font-bold text-xs tracking-wider uppercase transition-all shadow-lg shadow-[#1961e6]/30 cursor-pointer mt-2"
                >
                  {joinSubmitted ? 'Application Submitted! ✓' : 'Submit Chapter Application →'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 8. FOOTER                                                            */}
      {/* ==================================================================== */}
      <footer className="bg-white border-t border-gray-100 py-10 sm:py-12">
        <div className="w-full max-w-[1300px] mx-auto px-4 sm:px-8 md:px-12 lg:px-16 flex flex-col md:flex-row items-center justify-between gap-5 sm:gap-6">
          <div className="flex items-center gap-2">
            <MentorCampusLogo className="h-7" />
          </div>
          <p className="text-xs text-gray-500 text-center">
            © {new Date().getFullYear()} MentorCampus. The world is bigger than your classroom. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs text-gray-500">
            <a href="#about" onClick={(e) => { e.preventDefault(); handleNavClick('About', 'about'); }} className="hover:text-[#1961e6]">About</a>
            <a href="#how-it-works" onClick={(e) => { e.preventDefault(); handleNavClick('How it works', 'how-it-works'); }} className="hover:text-[#1961e6]">Framework</a>
            <a href="#what-is-mentorcampus" onClick={(e) => { e.preventDefault(); handleNavClick('What is MentorCampus', 'what-is-mentorcampus'); }} className="hover:text-[#1961e6]">Mentors</a>
            <a href="#how-to-join" onClick={(e) => { e.preventDefault(); handleNavClick('How to join', 'how-to-join'); }} className="hover:text-[#1961e6]">Join Chapter</a>
            <button
              onClick={handleOpenAdmin}
              className="px-3 py-1 rounded-full border border-gray-200 hover:border-[#1961e6] hover:text-[#1961e6] font-semibold transition-colors cursor-pointer"
            >
              Admin
            </button>
          </div>
        </div>
      </footer>

      {/* ==================================================================== */}
      {/* MODAL 1: MENTOR PROFILE DRAWER                                       */}
      {/* ==================================================================== */}
      {selectedMentor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-8 shadow-2xl border border-gray-100 relative max-h-[90svh] overflow-y-auto">
            <button
              onClick={() => setSelectedMentor(null)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-gray-100 text-gray-500 hover:text-gray-950 flex items-center justify-center font-bold text-sm cursor-pointer"
            >
              ✕
            </button>

            <div className="flex items-center gap-4 mb-6">
              {selectedMentor.image ? (
                <img
                  src={selectedMentor.image}
                  alt={selectedMentor.name}
                  className="w-16 h-16 rounded-full object-cover border-2 border-[#1961e6]/30 bg-gray-50 flex-shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-[#eff5ff] border-2 border-[#1961e6]/30 flex items-center justify-center font-bold text-[#1961e6] text-xl flex-shrink-0">
                  {selectedMentor.initials}
                </div>
              )}
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#1961e6] bg-[#eff5ff] px-2.5 py-0.5 rounded-full border border-[#1961e6]/20">
                  {selectedMentor.trackLabel}
                </span>
                <h3 className="text-xl font-bold text-gray-950 mt-1">{selectedMentor.name}</h3>
                <p className="text-xs text-gray-600 font-semibold">{selectedMentor.role}</p>
              </div>
            </div>

            <div className="space-y-4 text-xs leading-relaxed text-gray-700">
              <div>
                <h4 className="font-bold text-gray-950 uppercase tracking-wider text-[11px] mb-1">Executive Summary</h4>
                <p className="text-gray-600">{selectedMentor.bio}</p>
              </div>

              {selectedMentor.topics && selectedMentor.topics.length > 0 && (
                <div>
                  <h4 className="font-bold text-gray-950 uppercase tracking-wider text-[11px] mb-2">Key Discussion Topics</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedMentor.topics.map((t, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded-full bg-[#eff5ff] text-[#1961e6] font-semibold text-[11px] border border-[#1961e6]/20">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-[#f9fafb] p-4 rounded-2xl border border-gray-100 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-gray-500 uppercase font-semibold">Track Record</p>
                  <p className="text-xs font-bold text-gray-900">{selectedMentor.sessionsTaken}+ verified student sessions</p>
                </div>
                <div className="w-2.5 h-2.5 rounded-full bg-[#1961e6]" />
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-gray-100 flex gap-3">
              <button
                onClick={() => {
                  setSelectedMentor(null);
                  setShowJoinModal(true);
                }}
                className="flex-1 py-3 rounded-full bg-[#1961e6] hover:bg-[#1550c0] text-white font-bold text-xs tracking-wider uppercase transition-all shadow-md shadow-[#1961e6]/20 cursor-pointer"
              >
                Request Mentorship Session
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 2: SIGN IN MODAL                                               */}
      {/* ==================================================================== */}
      {showSignInModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 sm:p-8 shadow-2xl border border-gray-100 relative max-h-[90svh] overflow-y-auto">
            <button
              onClick={() => setShowSignInModal(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-gray-100 text-gray-500 hover:text-gray-950 flex items-center justify-center font-bold text-sm cursor-pointer"
            >
              ✕
            </button>

            <div className="text-center mb-6 pt-1">
              <div className="flex justify-center mb-3">
                <MentorCampusLogo className="h-8" />
              </div>
              <h3 className="text-xl font-bold text-gray-950">Welcome to MentorCampus</h3>
              <p className="text-xs text-gray-500 mt-1">Sign in with your verified institutional identity</p>
            </div>

            <div className="flex bg-[#eaecef] p-1 rounded-full text-xs font-semibold mb-6">
              {[
                { id: 'student', label: 'Student' },
                { id: 'mentor', label: 'Mentor' },
                { id: 'college', label: 'Faculty' },
                { id: 'admin', label: 'Admin' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setSignInTab(tab.id);
                    setSignInError('');
                    if (tab.id === 'admin' && !signInEmail) {
                      setSignInEmail('admin@mentorcampus.in');
                    }
                  }}
                  className={`flex-1 py-1.5 rounded-full transition-all cursor-pointer ${
                    signInTab === tab.id ? 'bg-white text-gray-950 font-bold shadow-sm' : 'text-gray-600'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {signInTab === 'admin' && (
              <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-[#eff5ff] border border-[#1961e6]/25 text-[11px] text-[#0b192c]">
                <span className="font-bold text-[#1961e6]">Demo Admin:</span>{' '}
                <code className="font-mono">admin@mentorcampus.in</code> / <code className="font-mono">admin123</code>
              </div>
            )}

            <form onSubmit={handleSignInSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  {signInTab === 'admin' ? 'Admin Email' : 'Institutional Email'}
                </label>
                <input
                  type="email"
                  required
                  value={signInEmail}
                  onChange={(e) => setSignInEmail(e.target.value)}
                  placeholder={signInTab === 'admin' ? 'admin@mentorcampus.in' : 'name@college.edu or name@company.com'}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#1961e6] focus:ring-1 focus:ring-[#1961e6]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={signInPassword}
                  onChange={(e) => setSignInPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#1961e6] focus:ring-1 focus:ring-[#1961e6]"
                />
              </div>

              {signInError && (
                <p className="text-[11px] font-semibold text-[#0b192c] bg-gray-100 border border-gray-300 px-3 py-2 rounded-xl">
                  {signInError}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#1961e6] hover:bg-[#1550c0] text-white font-bold text-xs tracking-wider uppercase transition-all shadow-md shadow-[#1961e6]/25 cursor-pointer mt-2"
              >
                {signInTab === 'admin' ? 'Open Admin Console →' : 'Sign In →'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 3: CHAPTER REGISTRATION / JOIN MODAL                           */}
      {/* ==================================================================== */}
      {showJoinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-8 shadow-2xl border border-gray-100 relative max-h-[90svh] overflow-y-auto">
            <button
              onClick={() => setShowJoinModal(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-gray-100 text-gray-500 hover:text-gray-950 flex items-center justify-center font-bold text-sm cursor-pointer"
            >
              ✕
            </button>

            <div className="mb-6">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#1961e6] bg-[#eff5ff] px-2.5 py-0.5 rounded-full border border-[#1961e6]/20">
                JOIN MENTORCAMPUS
              </span>
              <h3 className="text-xl font-bold text-gray-950 mt-2">Get Connected With Industry Mentors</h3>
              <p className="text-xs text-gray-600 mt-1">Submit your details to launch a campus chapter or attend upcoming rounds.</p>
            </div>

            <form onSubmit={handleJoinSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Your Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Priyadarshini R."
                  value={joinFormData.name}
                  onChange={(e) => setJoinFormData({ ...joinFormData, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#1961e6] focus:ring-1 focus:ring-[#1961e6]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">College / University</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Coimbatore Institute of Technology"
                  value={joinFormData.institution}
                  onChange={(e) => setJoinFormData({ ...joinFormData, institution: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#1961e6] focus:ring-1 focus:ring-[#1961e6]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    placeholder="name@college.edu"
                    value={joinFormData.email}
                    onChange={(e) => setJoinFormData({ ...joinFormData, email: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#1961e6] focus:ring-1 focus:ring-[#1961e6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Phone</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={joinFormData.phone}
                    onChange={(e) => setJoinFormData({ ...joinFormData, phone: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#1961e6] focus:ring-1 focus:ring-[#1961e6]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Primary Domain of Interest</label>
                <select
                  value={joinFormData.preferredTrack}
                  onChange={(e) => setJoinFormData({ ...joinFormData, preferredTrack: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#1961e6]"
                >
                  <option value="Technology & AI">Artificial Intelligence & ML</option>
                  <option value="Cloud & Cyber">IoT, Cloud & Cybersecurity</option>
                  <option value="Founders & Startups">Founders & Venture Building</option>
                  <option value="Human Resources">Human Resources & Talent</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={joinSubmitted}
                className="w-full py-3.5 rounded-full bg-[#1961e6] hover:bg-[#1550c0] text-white font-bold text-xs tracking-wider uppercase transition-all shadow-md shadow-[#1961e6]/25 cursor-pointer mt-2"
              >
                {joinSubmitted ? 'Application Submitted! ✓' : 'Submit Registration →'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default MentorCampusLanding;
