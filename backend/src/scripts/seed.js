const mongoose = require('mongoose');
const { GovernmentScheme, ComplianceItem, Resource, Opportunity, Notification, Benchmark } = require('../models/Schemas');

const sampleSchemes = [
  {
    name: 'Startup India Seed Fund Scheme (SISFS)',
    description: 'Provides financial assistance to startups for proof of concept, prototype development, product trials, market-entry, and commercialization.',
    eligibility: 'DPIIT recognized startup, incorporated not more than 2 years ago, must have a viable commercialization plan and not received more than ₹10 Lakhs in other grants.',
    category: 'Seed Funding',
    fundingAmount: '₹20,00,000 to ₹50,00,000',
    applicationLink: 'https://seedfund.startupindia.gov.in/',
    state: 'National'
  },
  {
    name: 'SIDBI Fund of Funds for Startups (FFS)',
    description: 'Provides capital to SEBI-registered Alternative Investment Funds (AIFs) who invest in early-stage high-growth startups.',
    eligibility: 'DPIIT recognized startups with scalable business models, high employment potential, and innovative products.',
    category: 'Seed Funding',
    fundingAmount: '₹1,00,00,000 to ₹5,00,00,000',
    applicationLink: 'https://www.startupindia.gov.in/content/sih/en/funds-of-funds-for-startups.html',
    state: 'National'
  },
  {
    name: 'MeitY SAMRIDH Scheme',
    description: 'Supports startup accelerators to select and scale tech startups by providing cohort mentoring and matching seed investment.',
    eligibility: 'Software product startups with a working MVP, initial customer traction, and registered under DPIIT.',
    category: 'Incubation',
    fundingAmount: '₹40,00,000',
    applicationLink: 'https://www.meitystartuphub.in/schemes/samridh',
    state: 'National'
  },
  {
    name: 'PRISM (Promoting Innovations in Individuals, Startups & MSMEs)',
    description: 'Supports individual innovators, student entrepreneurs, and early startups to translate creative ideas into working prototypes.',
    eligibility: 'Any Indian citizen, student, or newly incorporated startup with an innovative project proposal and proof of concept.',
    category: 'Grants',
    fundingAmount: '₹2,00,000 to ₹20,00,000',
    applicationLink: 'https://www.dsir.gov.in/#files/prism/prism.html',
    state: 'National'
  },
  {
    name: 'Support for International Patent Protection in E&IT (SIP-EIT)',
    description: 'Reimburses costs incurred during international patent filing processes in electronics and information technology sectors.',
    eligibility: 'Technology startups and MSMEs registered in India operating in the electronics or IT fields.',
    category: 'Patent Support',
    fundingAmount: '₹15,00,000 per patent',
    applicationLink: 'https://www.meity.gov.in/content/sip-eit',
    state: 'National'
  },
  {
    name: 'Stand-Up India Scheme',
    description: 'Facilitates bank loans to women founders and SC/ST communities for setting up greenfield enterprises.',
    eligibility: 'At least 51% shareholding and controlling stake held by either an SC/ST or woman entrepreneur. Startup must be in manufacturing, services, or trading.',
    category: 'Women Entrepreneurs',
    fundingAmount: '₹10,00,000 to ₹1,00,00,000',
    applicationLink: 'https://www.standupmitra.in/',
    state: 'National'
  },
  {
    name: 'Ambedkar Social Innovation and Incubation Mission (ASIIM)',
    description: 'Supports student innovators and youth from marginalized backgrounds to incubate high-tech concepts.',
    eligibility: 'Student entrepreneurs or youth affiliated with technology business incubators (TBIs) with SC/ST focus.',
    category: 'Student Entrepreneurs',
    fundingAmount: '₹30,00,000',
    applicationLink: 'http://www.asiim.in/',
    state: 'National'
  },
  {
    name: 'Karnataka Elevate 100',
    description: 'State-sponsored grant-in-aid to boost promising early-stage tech startups with high societal impacts.',
    eligibility: 'Startup registered in Karnataka, DPIIT recognized, less than 3 years active with a unique innovation.',
    category: 'Grants',
    fundingAmount: '₹50,00,000',
    applicationLink: 'https://elevate.karnataka.gov.in/',
    state: 'Karnataka'
  },
  {
    name: 'Maharashtra Startup Week Grant',
    description: 'Assists startups with government proof-of-concept (PoC) pilot orders and cash grants to solve state public challenges.',
    eligibility: 'Startups registered in Maharashtra with ready-to-deploy products or solutions across sectors like smart infra, health, agriculture.',
    category: 'Grants',
    fundingAmount: '₹15,00,000',
    applicationLink: 'https://www.msins.in/',
    state: 'Maharashtra'
  },
  {
    name: 'Delhi Startup Policy Incentives',
    description: 'Offers state interest subsidies, lease rebates, and seed capital support for tech ventures in NCR.',
    eligibility: 'DPIIT recognized startups with primary office in Delhi showing potential for jobs and economic growth.',
    category: 'Incubation',
    fundingAmount: '₹10,00,000',
    applicationLink: 'https://startup.delhi.gov.in/',
    state: 'Delhi'
  }
];

const sampleCompliances = [
  // Idea Stage
  {
    stage: 'Idea',
    title: 'Founders Agreement',
    description: 'Draft and execute founders agreement outlining equity split, vesting schedules, IP transfer details, and exit clauses.',
    authority: 'Internal/Legal Counsel',
    deadlineDays: 15
  },
  {
    stage: 'Idea',
    title: 'DPIIT Registration',
    description: 'Apply for official recognition under the Startup India initiative to unlock tax, procurement, and patent benefits.',
    authority: 'DPIIT, Ministry of Commerce & Industry',
    deadlineDays: 30
  },
  {
    stage: 'Idea',
    title: 'Business Entity Selection & Search',
    description: 'Conduct search on MCA directory and register a Private Limited company, LLP, or partnership.',
    authority: 'Ministry of Corporate Affairs (MCA)',
    deadlineDays: 20
  },
  // MVP Stage
  {
    stage: 'MVP',
    title: 'GST Registration',
    description: 'Acquire Goods and Services Tax Identification Number (GSTIN) to enable commercial trading and invoicing.',
    authority: 'GSTN, Department of Revenue',
    deadlineDays: 30
  },
  {
    stage: 'MVP',
    title: 'Trademark Filing (TM)',
    description: 'File for trademark protection on your brand name, logo, and core intellectual property assets to protect branding.',
    authority: 'Controller General of Patents, Designs and Trademarks',
    deadlineDays: 45
  },
  {
    stage: 'MVP',
    title: 'Commercial Bank Account Opening',
    description: 'Open a commercial current account under the company\'s registered name to separate personal and business expenses.',
    authority: 'Partner Bank',
    deadlineDays: 15
  },
  // Growth Stage
  {
    stage: 'Growth',
    title: 'MCA Annual Filings',
    description: 'Submit audited balance sheet, profit & loss statement, and annual returns (Form MGT-7 and AOC-4) to Registrar of Companies (ROC).',
    authority: 'Ministry of Corporate Affairs',
    deadlineDays: 180
  },
  {
    stage: 'Growth',
    title: 'Professional Tax Registration',
    description: 'Register the company for professional tax deduction (PT) for employee payroll compliance.',
    authority: 'State Commercial Tax Department',
    deadlineDays: 30
  },
  {
    stage: 'Growth',
    title: 'TDS & Corporate Income Tax Returns',
    description: 'Execute monthly Tax Deducted at Source (TDS) filings and file annual corporate tax returns (Form ITR-6).',
    authority: 'Income Tax Department',
    deadlineDays: 90
  }
];

const sampleResources = [
  {
    title: 'Indian Startup Incorporation Checklist',
    description: 'A step-by-step document explaining the fees, filings, and paperwork required to register a Private Limited company in India.',
    category: 'Legal',
    link: 'https://www.mca.gov.in/content/mca/global/en/home.html'
  },
  {
    title: 'Drafting a Seed Stage Pitch Deck',
    description: 'Comprehensive guide and slide-by-slide structure template for raising seed capital in the Indian ecosystem.',
    category: 'Fundraising',
    link: 'https://www.startupindia.gov.in/content/sih/en/reources.html'
  },
  {
    title: 'How to Build a Concierge MVP',
    description: 'Product guide explaining how to validate consumer interest and gather product requirements with manual operations.',
    category: 'Product Development',
    link: 'https://www.ycombinator.com/library'
  },
  {
    title: 'Zero-Budget Growth Marketing for Tech',
    description: 'Actionable steps for SEO optimization, cold emailing, and organic channel scaling for B2B/B2C Indian startups.',
    category: 'Marketing',
    link: 'https://www.indiehackers.com/'
  },
  {
    title: 'Integrating Indian Payment Gateways',
    description: 'A developer guide outlining Razorpay and Cashfree integration workflows, sandbox verification, and API setup.',
    category: 'Sales',
    link: 'https://razorpay.com/docs/payments/payment-gateway/'
  }
];

function generateOpportunities() {
  const opportunities = [];

  const industries = ["SaaS", "AI", "FinTech", "HealthTech", "EdTech", "AgriTech", "DeepTech", "Cybersecurity", "Manufacturing", "D2C", "E-Commerce", "ClimateTech", "SpaceTech", "Robotics"];
  const stages = ["Idea", "Validation", "MVP", "Early Revenue", "Growth", "Scale"];
  const states = ["Maharashtra", "Karnataka", "Tamil Nadu", "Kerala", "Telangana", "Delhi", "Gujarat", "Rajasthan"];

  // 1. Government Schemes / Grants (Target: 52 items)
  const govOrgs = [
    { name: "DPIIT", web: "https://startupindia.gov.in" },
    { name: "MeitY", web: "https://meity.gov.in" },
    { name: "DST", web: "https://dst.gov.in" },
    { name: "BIRAC", web: "https://birac.nic.in" },
    { name: "KSUM", web: "https://startupmission.kerala.gov.in" },
    { name: "StartupTN", web: "https://startuptn.in" },
    { name: "MSINS", web: "https://msins.in" },
    { name: "Karnataka Innovation Society", web: "https://startup.karnataka.gov.in" },
    { name: "iHub Gujarat", web: "https://ihubgujarat.in" }
  ];
  
  for (let i = 1; i <= 52; i++) {
    const org = govOrgs[i % govOrgs.length];
    const ind = industries[i % industries.length];
    const state = i % 3 === 0 ? states[i % states.length] : "National";
    const amountVal = 500000 + (i * 150000); // realistic variation: ₹5 Lakhs to ₹80 Lakhs
    
    opportunities.push({
      name: `${org.name} ${ind} Innovation Grant Scheme (Phase ${Math.floor(i / 10) + 1})`,
      title: `${org.name} ${ind} Innovation Grant Scheme (Phase ${Math.floor(i / 10) + 1})`,
      organization: org.name,
      type: "Government Grant",
      opportunityType: "Government Grant",
      description: `Official government assistance scheme run by ${org.name} to accelerate early-stage development and commercial scaling in the ${ind} industry vertical.`,
      fundingAmount: `₹${(amountVal / 100000).toFixed(1)} Lakhs`,
      fundingAmountText: `₹${(amountVal / 100000).toFixed(1)} Lakhs`,
      fundingAmountNumeric: amountVal,
      equityRequirement: "0% (Non-Dilutive)",
      location: state === "National" ? "National" : state,
      state: state,
      industryFocus: [ind, "General"],
      startupStages: ["Idea", "Validation", "MVP"].slice(0, (i % 3) + 1),
      minimumTeamSize: (i % 2) + 1,
      minimumRevenue: 0,
      maximumStartupAge: (i % 5) + 3, // 3 to 7 years
      requiresDPIIT: i % 2 === 0,
      requiresIncubator: i % 4 === 0,
      deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * (15 + i * 2)),
      website: org.web,
      applicationLink: `${org.web}/apply-grant-scheme-${i}`,
      eligibilitySummary: `Must be a recognized Indian startup focusing on ${ind} tech development, with at least ${ (i % 2) + 1 } co-founders.`,
      benefits: [
        `Non-dilutive grant up to ₹${(amountVal / 100000).toFixed(1)} Lakhs`,
        "DPIIT fast-track support",
        "Ecosystem investor network introduction"
      ],
      lastUpdated: new Date()
    });
  }

  // 2. Accelerators (Target: 52 items)
  const accelOrgs = [
    { name: "Google for Startups India", web: "https://startup.google.com" },
    { name: "Microsoft for Startups", web: "https://startups.microsoft.com" },
    { name: "AWS Activate Cohort", web: "https://aws.amazon.com/startups" },
    { name: "NVIDIA Inception Accelerator", web: "https://nvidia.com/inception" },
    { name: "Y Combinator India Cohort", web: "https://ycombinator.com" },
    { name: "Techstars Bangalore", web: "https://techstars.com" },
    { name: "Peak XV Surge", web: "https://surgeahead.com" },
    { name: "Chiratae Sonic Launch pad", web: "https://chiratae.com" },
    { name: "Jio GenNext", web: "https://jiogennext.com" }
  ];

  for (let i = 1; i <= 52; i++) {
    const org = accelOrgs[i % accelOrgs.length];
    const ind = industries[(i + 3) % industries.length];
    const state = "National";
    const amountVal = 4000000 + (i * 2000000); // ₹40 Lakhs to ₹14 Crores
    const equity = i % 3 === 0 ? "7% Equity" : i % 3 === 1 ? "3% Equity" : "0% (Equity-Free)";
    
    opportunities.push({
      name: `${org.name} ${ind} Cohort Accelerator`,
      title: `${org.name} ${ind} Cohort Accelerator`,
      organization: org.name,
      type: "Accelerator",
      opportunityType: "Accelerator",
      description: `Exclusive global accelerator cohort hosted by ${org.name} to scale advanced products, optimize architectures, and support raising institutional seed capital.`,
      fundingAmount: amountVal > 10000000 ? `₹${(amountVal / 10000000).toFixed(1)} Crores` : `₹${(amountVal / 100000).toFixed(1)} Lakhs`,
      fundingAmountText: amountVal > 10000000 ? `₹${(amountVal / 10000000).toFixed(1)} Crores` : `₹${(amountVal / 100000).toFixed(1)} Lakhs`,
      fundingAmountNumeric: amountVal,
      equityRequirement: equity,
      location: "National",
      state: "National",
      industryFocus: [ind, "General"],
      startupStages: ["MVP", "Early Revenue", "Growth"].slice(i % 2, (i % 2) + 2),
      minimumTeamSize: 2,
      minimumRevenue: i % 2 === 0 ? 50000 : 0,
      maximumStartupAge: 5,
      requiresDPIIT: false,
      requiresIncubator: false,
      deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * (20 + i * 1.5)),
      website: org.web,
      applicationLink: `${org.web}/apply-cohort-${i}`,
      eligibilitySummary: `Designed for multi-founder teams operating in the ${ind} space with a functioning MVP and initial traction metrics.`,
      benefits: [
        `Up to ${amountVal > 10000000 ? `₹${(amountVal / 10000000).toFixed(1)} Cr` : `₹${(amountVal / 100000).toFixed(1)} L`} startup capital`,
        "Dedicated industry expert mentoring",
        "Cloud platform credits worth up to $100K",
        "Direct access to demo day venture capital funds"
      ],
      lastUpdated: new Date()
    });
  }

  // 3. Incubators (Target: 52 items)
  const incubatorOrgs = [
    { name: "NSRCEL IIM Bangalore", web: "https://nsrcel.org" },
    { name: "T-Hub Hyderabad", web: "https://t-hub.co" },
    { name: "C-CAMP Bangalore", web: "https://ccamp.res.in" },
    { name: "SINE IIT Bombay", web: "https://sineiitb.org" },
    { name: "CIIE.CO IIM Ahmedabad", web: "https://ciie.co" },
    { name: "FITT IIT Delhi", web: "https://fitt-iitd.in" },
    { name: "IIT Madras Incubation Cell", web: "https://www.incubation.iitm.ac.in" },
    { name: "BITS Pilani TBI", web: "https://www.bitspilani.ac.in" }
  ];

  for (let i = 1; i <= 52; i++) {
    const org = incubatorOrgs[i % incubatorOrgs.length];
    const ind = industries[(i + 7) % industries.length];
    const state = i % 3 === 0 ? states[i % states.length] : "National";
    const amountVal = i % 2 === 0 ? 1000000 + (i * 200000) : 0; // ₹10 Lakhs to ₹20 Lakhs, or zero-funding support

    opportunities.push({
      name: `${org.name} - ${ind} Incubation Program`,
      title: `${org.name} - ${ind} Incubation Program`,
      organization: org.name,
      type: "Incubator",
      opportunityType: "Incubator",
      description: `Physical and virtual incubation support program by ${org.name} providing workspace, testing labs, academic research alliances, and intellectual property counseling.`,
      fundingAmount: amountVal > 0 ? `₹${(amountVal / 100000).toFixed(1)} Lakhs + Co-working` : "Co-working & Lab Credits",
      fundingAmountText: amountVal > 0 ? `₹${(amountVal / 100000).toFixed(1)} Lakhs + Co-working` : "Co-working & Lab Credits",
      fundingAmountNumeric: amountVal,
      equityRequirement: amountVal > 0 ? "2% Equity" : "0% (Free Support)",
      location: state === "National" ? "National" : state,
      state: state,
      industryFocus: [ind, "General"],
      startupStages: ["Idea", "Validation", "MVP"],
      minimumTeamSize: 1,
      minimumRevenue: 0,
      maximumStartupAge: 3,
      requiresDPIIT: false,
      requiresIncubator: false,
      deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * (30 + i * 2.5)),
      website: org.web,
      applicationLink: `${org.web}/incubation-form-${i}`,
      eligibilitySummary: `Ideal for early founders or student entrepreneurs working on high-tech research, medical, or engineering projects in ${ind}.`,
      benefits: [
        "Modern physical workspace and server labs",
        "Mentorship from leading faculty and researchers",
        "IP support, legal advisory, and accounting audits",
        amountVal > 0 ? `₹${(amountVal / 100000).toFixed(1)} Lakhs seed-aid` : "Incubation network credentials"
      ],
      lastUpdated: new Date()
    });
  }

  // 4. Startup Competitions (Target: 26 items)
  const compOrgs = [
    { name: "National Startup Awards", web: "https://www.startupindia.gov.in" },
    { name: "Eureka! IIT Bombay", web: "https://www.ecell.in/eureka" },
    { name: "BITS Spark Angel List", web: "https://www.bitsspark.org" },
    { name: "Conquest BITS Pilani", web: "https://conquest.org.in" },
    { name: "Smart India Hackathon", web: "https://sih.gov.in" },
    { name: "Tata Social Enterprise Challenge", web: "https://tatasec.org" }
  ];

  for (let i = 1; i <= 26; i++) {
    const org = compOrgs[i % compOrgs.length];
    const ind = industries[(i + 1) % industries.length];
    const amountVal = 1000000 + (i * 1000000); // ₹10 Lakhs to ₹2.7 Crores

    opportunities.push({
      name: `${org.name} for ${ind} Ventures`,
      title: `${org.name} for ${ind} Ventures`,
      organization: org.name,
      type: "Startup Competition",
      opportunityType: "Startup Competition",
      description: `Ecosystem-wide pitch competition by ${org.name} designed to discover the top early innovations and recognize them with non-dilutive awards.`,
      fundingAmount: `₹${(amountVal / 100000).toFixed(1)} Lakhs Cash Prize`,
      fundingAmountText: `₹${(amountVal / 100000).toFixed(1)} Lakhs Cash Prize`,
      fundingAmountNumeric: amountVal,
      equityRequirement: "0% (Non-Dilutive Prize)",
      location: "National",
      state: "National",
      industryFocus: [ind, "General"],
      startupStages: ["Idea", "Validation", "MVP", "Early Revenue"],
      minimumTeamSize: 2,
      minimumRevenue: 0,
      maximumStartupAge: 4,
      requiresDPIIT: false,
      requiresIncubator: false,
      deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * (10 + i * 3)),
      website: org.web,
      applicationLink: `${org.web}/competition-entry-${i}`,
      eligibilitySummary: `Open to student teams and early startups in the ${ind} sector with a unique innovation proof of concept.`,
      benefits: [
        `Cash reward of ₹${(amountVal / 100000).toFixed(1)} Lakhs`,
        "National television / media exposure",
        "Direct angel investor connections",
        "Incubation and cloud provider credits package"
      ],
      lastUpdated: new Date()
    });
  }

  // 5. Corporate Startup Programs (Target: 26 items)
  const corpOrgs = [
    { name: "Cisco Launchpad", web: "https://www.cisco.com/c/m/en_in/launchpad" },
    { name: "HDFC Bank SmartUp", web: "https://www.hdfcbank.com/smartup" },
    { name: "Accenture Innovation Challenge", web: "https://accenture.com" },
    { name: "SAP Startup Studio", web: "https://sap.com" },
    { name: "Oracle for Startups", web: "https://oracle.com/startups" },
    { name: "Mahindra Rise Innovation", web: "https://mahindra.com" }
  ];

  for (let i = 1; i <= 26; i++) {
    const org = corpOrgs[i % corpOrgs.length];
    const ind = industries[(i + 5) % industries.length];
    const amountVal = i % 2 === 0 ? 2500000 : 0; // ₹25 Lakhs or Mentorship

    opportunities.push({
      name: `${org.name} ${ind} Integration Program`,
      title: `${org.name} ${ind} Integration Program`,
      organization: org.name,
      type: "Corporate Startup Program",
      opportunityType: "Corporate Startup Program",
      description: `Joint pilot venture development program with ${org.name}. Selected startups receive B2B system APIs integration support and commercial client access.`,
      fundingAmount: amountVal > 0 ? `₹${(amountVal / 100000).toFixed(1)} Lakhs + Integration` : "API Credits & Client Pilot",
      fundingAmountText: amountVal > 0 ? `₹${(amountVal / 100000).toFixed(1)} Lakhs + Integration` : "API Credits & Client Pilot",
      fundingAmountNumeric: amountVal,
      equityRequirement: "0% (Equity-free client integration)",
      location: "National",
      state: "National",
      industryFocus: [ind, "General"],
      startupStages: ["MVP", "Early Revenue", "Growth"],
      minimumTeamSize: 2,
      minimumRevenue: 100000,
      maximumStartupAge: 7,
      requiresDPIIT: false,
      requiresIncubator: false,
      deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * (25 + i * 2.5)),
      website: org.web,
      applicationLink: `${org.web}/corporate-program-${i}`,
      eligibilitySummary: `Requires an operational B2B SaaS or tech MVP in ${ind} with monthly revenue of ₹1 Lakh+ and enterprise integration readiness.`,
      benefits: [
        "Direct pilot integration into global enterprise clients",
        "Joint marketing campaigns and go-to-market alliances",
        amountVal > 0 ? `₹${(amountVal / 100000).toFixed(1)} Lakhs corporate grant` : "Access to executive mentors",
        "Cisco / SAP server and engineering sandbox credits"
      ],
      lastUpdated: new Date()
    });
  }

  return opportunities;
}

const sampleOpportunities = generateOpportunities();

const sampleBenchmarks = [
  { industry: "SaaS", stage: "Idea", avgTeamSize: 2, avgFunding: 100000, avgCustomerCount: 0, avgReadinessScore: 25 },
  { industry: "SaaS", stage: "Validation", avgTeamSize: 3, avgFunding: 250000, avgCustomerCount: 5, avgReadinessScore: 40 },
  { industry: "SaaS", stage: "MVP", avgTeamSize: 4, avgFunding: 1000000, avgCustomerCount: 20, avgReadinessScore: 55 },
  { industry: "SaaS", stage: "Early Revenue", avgTeamSize: 6, avgFunding: 5000000, avgCustomerCount: 75, avgReadinessScore: 70 },
  { industry: "SaaS", stage: "Growth", avgTeamSize: 15, avgFunding: 25000000, avgCustomerCount: 350, avgReadinessScore: 85 },

  { industry: "AI & Deeptech", stage: "Idea", avgTeamSize: 2, avgFunding: 200000, avgCustomerCount: 0, avgReadinessScore: 30 },
  { industry: "AI & Deeptech", stage: "Validation", avgTeamSize: 3, avgFunding: 750000, avgCustomerCount: 2, avgReadinessScore: 45 },
  { industry: "AI & Deeptech", stage: "MVP", avgTeamSize: 5, avgFunding: 2500000, avgCustomerCount: 10, avgReadinessScore: 60 },
  { industry: "AI & Deeptech", stage: "Early Revenue", avgTeamSize: 8, avgFunding: 12000000, avgCustomerCount: 30, avgReadinessScore: 75 },
  { industry: "AI & Deeptech", stage: "Growth", avgTeamSize: 20, avgFunding: 50000000, avgCustomerCount: 150, avgReadinessScore: 90 },

  { industry: "Fintech", stage: "Idea", avgTeamSize: 2, avgFunding: 150000, avgCustomerCount: 0, avgReadinessScore: 20 },
  { industry: "Fintech", stage: "Validation", avgTeamSize: 3, avgFunding: 500000, avgCustomerCount: 10, avgReadinessScore: 38 },
  { industry: "Fintech", stage: "MVP", avgTeamSize: 5, avgFunding: 2000000, avgCustomerCount: 50, avgReadinessScore: 52 },
  { industry: "Fintech", stage: "Early Revenue", avgTeamSize: 8, avgFunding: 8000000, avgCustomerCount: 500, avgReadinessScore: 68 },
  { industry: "Fintech", stage: "Growth", avgTeamSize: 18, avgFunding: 35000000, avgCustomerCount: 5000, avgReadinessScore: 82 }
];

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/startupos';
    await mongoose.connect(mongoUri);
    console.log('Seed: Connected to MongoDB.');

    // Clear existing
    await GovernmentScheme.deleteMany({});
    await ComplianceItem.deleteMany({});
    await Resource.deleteMany({});
    await Opportunity.deleteMany({});
    await Notification.deleteMany({});
    await Benchmark.deleteMany({});

    // Seed
    await GovernmentScheme.insertMany(sampleSchemes);
    await ComplianceItem.insertMany(sampleCompliances);
    await Resource.insertMany(sampleResources);
    await Opportunity.insertMany(sampleOpportunities);
    await Benchmark.insertMany(sampleBenchmarks);

    console.log('✅ Seeding completed successfully!');
    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// If run directly
if (require.main === module) {
  seedDatabase();
}

module.exports = {
  sampleSchemes,
  sampleCompliances,
  sampleResources,
  sampleOpportunities
};
