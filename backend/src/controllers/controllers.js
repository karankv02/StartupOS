const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const {
  User,
  GovernmentScheme,
  ComplianceItem,
  UserCompliance,
  Roadmap,
  Resource,
  ChatHistory,
  Contact,
  WeeklyReport,
  Benchmark,
  mockDbStore
} = require('../models/Schemas');

const ReadinessScoreService = require('../services/ReadinessScoreService');
const OpportunityService = require('../services/OpportunityService');
const RecommendationService = require('../services/RecommendationService');
const NotificationService = require('../services/NotificationService');
const IntelligenceService = require('../services/IntelligenceService');
const BenchmarkService = require('../services/BenchmarkService');
const ReviewService = require('../services/ReviewService');
const ContextService = require('../services/ContextService');

// Helper to generate JWT
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'startupos_secret_jwt_key_2026_indian_startups',
    { expiresIn: '30d' }
  );
};

// Calculate profile completion percentage based on fields filled
const calculateCompletion = (user) => {
  let fields = ['name', 'email', 'startupName', 'industry', 'state', 'startupStage', 'businessModel', 'website'];
  let filled = 0;
  fields.forEach(f => {
    if (user[f] && String(user[f]).trim() !== '') filled++;
  });
  if (user.teamSize && user.teamSize > 0) filled++;
  if (user.customerCount && user.customerCount > 0) filled++;
  
  const totalFields = fields.length + 2;
  return Math.round((filled / totalFields) * 100);
};

// Get User Readiness Score (internal helper)
const getUserReadinessScore = async (user) => {
  let complianceItems = [];
  let userComplianceItems = [];
  let roadmap = null;

  if (global.isMockDB) {
    complianceItems = mockDbStore.complianceItems;
    userComplianceItems = mockDbStore.userCompliance.filter(c => c.userId.toString() === user._id.toString());
    roadmap = mockDbStore.roadmaps.find(
      r => r.userId.toString() === user._id.toString() && r.stage === user.startupStage && r.industry === user.industry
    );
  } else {
    complianceItems = await ComplianceItem.find({});
    userComplianceItems = await UserCompliance.find({ userId: user._id });
    roadmap = await Roadmap.findOne({ userId: user._id, stage: user.startupStage, industry: user.industry });
  }

  const mappedUserComps = complianceItems.map(item => {
    const match = userComplianceItems.find(uc => uc.complianceItemId.toString() === item._id.toString());
    return {
      complianceItemId: item._id,
      completed: match ? match.completed : false
    };
  });

  return ReadinessScoreService.calculate(user, complianceItems, mappedUserComps, roadmap);
};

// ==========================================
// 1. AUTHENTICATION CONTROLLERS
// ==========================================

exports.register = async (req, res) => {
  try {
    const { name, email, password, startupName, industry, state, startupStage } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    let newUser;

    if (global.isMockDB) {
      // Check if user exists in mock
      const existing = mockDbStore.users.find(u => u.email === email);
      if (existing) {
        return res.status(400).json({ message: 'User already exists' });
      }

      newUser = {
        _id: new mongoose.Types.ObjectId().toString(),
        name,
        email,
        password: hashedPassword,
        startupName: startupName || '',
        industry: industry || '',
        state: state || '',
        startupStage: startupStage || 'Idea',
        role: email.startsWith('admin') ? 'admin' : 'user',
        createdAt: new Date()
      };
      mockDbStore.users.push(newUser);
    } else {
      // Mongoose check
      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(400).json({ message: 'User already exists' });
      }

      newUser = new User({
        name,
        email,
        password: hashedPassword,
        startupName: startupName || '',
        industry: industry || '',
        state: state || '',
        startupStage: startupStage || 'Idea',
        role: email.startsWith('admin') ? 'admin' : 'user'
      });
      await newUser.save();
    }

    const token = generateToken(newUser);
    const completionPercentage = calculateCompletion(newUser);

    res.status(201).json({
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        startupName: newUser.startupName,
        industry: newUser.industry,
        state: newUser.state,
        startupStage: newUser.startupStage,
        role: newUser.role,
        profileCompletion: completionPercentage,
        teamSize: newUser.teamSize || 1,
        monthlyRevenue: newUser.monthlyRevenue || 0,
        fundingRaised: newUser.fundingRaised || 0,
        businessModel: newUser.businessModel || '',
        website: newUser.website || '',
        startupAge: newUser.startupAge || 0,
        customerCount: newUser.customerCount || 0,
        dpiitRecognized: newUser.dpiitRecognized || false,
        isIncubated: newUser.isIncubated || false,
        savedOpportunities: newUser.savedOpportunities || [],
        appliedOpportunities: newUser.appliedOpportunities || []
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error during registration', error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    let user;

    if (global.isMockDB) {
      user = mockDbStore.users.find(u => u.email === email);
    } else {
      user = await User.findOne({ email });
    }

    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user);
    const completionPercentage = calculateCompletion(user);

    res.status(200).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        startupName: user.startupName,
        industry: user.industry,
        state: user.state,
        startupStage: user.startupStage,
        role: user.role,
        profileCompletion: completionPercentage,
        teamSize: user.teamSize || 1,
        monthlyRevenue: user.monthlyRevenue || 0,
        fundingRaised: user.fundingRaised || 0,
        businessModel: user.businessModel || '',
        website: user.website || '',
        startupAge: user.startupAge || 0,
        customerCount: user.customerCount || 0,
        dpiitRecognized: user.dpiitRecognized || false,
        isIncubated: user.isIncubated || false,
        savedOpportunities: user.savedOpportunities || [],
        appliedOpportunities: user.appliedOpportunities || []
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error during login', error: err.message });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }
    // Simple simulated response
    res.status(200).json({
      message: 'Demo mode: Reset link instructions sent to registered email address.'
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getProfile = async (req, res) => {
  try {
    let user;
    if (global.isMockDB) {
      user = mockDbStore.users.find(u => u._id.toString() === req.user.id.toString());
    } else {
      user = await User.findById(req.user.id);
    }

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const completionPercentage = calculateCompletion(user);

    res.status(200).json({
      id: user._id,
      name: user.name,
      email: user.email,
      startupName: user.startupName,
      industry: user.industry,
      state: user.state,
      startupStage: user.startupStage,
      role: user.role,
      profileCompletion: completionPercentage,
      teamSize: user.teamSize || 1,
      monthlyRevenue: user.monthlyRevenue || 0,
      fundingRaised: user.fundingRaised || 0,
      businessModel: user.businessModel || '',
      website: user.website || '',
      startupAge: user.startupAge || 0,
      customerCount: user.customerCount || 0,
      dpiitRecognized: user.dpiitRecognized || false,
      isIncubated: user.isIncubated || false,
      savedOpportunities: user.savedOpportunities || [],
      appliedOpportunities: user.appliedOpportunities || []
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error fetching profile', error: err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { 
      name, startupName, industry, state, startupStage,
      teamSize, monthlyRevenue, fundingRaised, businessModel,
      website, startupAge, customerCount, shareProfile, crmRemindersEnabled,
      dpiitRecognized, isIncubated
    } = req.body;
    
    const userId = req.user.id;
    let user;

    if (global.isMockDB) {
      const idx = mockDbStore.users.findIndex(u => u._id.toString() === userId.toString());
      if (idx === -1) return res.status(404).json({ message: 'User not found' });
      
      user = mockDbStore.users[idx];
    } else {
      user = await User.findById(userId);
      if (!user) return res.status(404).json({ message: 'User not found' });
    }

    // Capture score before update
    const oldScoreObj = await getUserReadinessScore(user);
    const oldScore = oldScoreObj.overall;

    if (name) user.name = name;
    if (startupName !== undefined) user.startupName = startupName;
    if (industry !== undefined) user.industry = industry;
    if (state !== undefined) user.state = state;
    if (startupStage !== undefined) user.startupStage = startupStage;
    
    if (teamSize !== undefined) user.teamSize = Number(teamSize);
    if (monthlyRevenue !== undefined) user.monthlyRevenue = Number(monthlyRevenue);
    if (fundingRaised !== undefined) user.fundingRaised = Number(fundingRaised);
    if (businessModel !== undefined) user.businessModel = businessModel;
    if (website !== undefined) user.website = website;
    if (startupAge !== undefined) user.startupAge = Number(startupAge);
    if (customerCount !== undefined) user.customerCount = Number(customerCount);
    if (shareProfile !== undefined) user.shareProfile = Boolean(shareProfile);
    if (crmRemindersEnabled !== undefined) user.crmRemindersEnabled = Boolean(crmRemindersEnabled);
    if (dpiitRecognized !== undefined) user.dpiitRecognized = Boolean(dpiitRecognized);
    if (isIncubated !== undefined) user.isIncubated = Boolean(isIncubated);

    if (!global.isMockDB) {
      await user.save();
    }

    // Capture score after update and trigger notification if improved
    const newScoreObj = await getUserReadinessScore(user);
    const newScore = newScoreObj.overall;
    if (newScore > oldScore) {
      await NotificationService.triggerReadinessImprovement(userId, oldScore, newScore);
    }

    const completionPercentage = calculateCompletion(user);

    res.status(200).json({
      id: user._id,
      name: user.name,
      email: user.email,
      startupName: user.startupName,
      industry: user.industry,
      state: user.state,
      startupStage: user.startupStage,
      role: user.role,
      profileCompletion: completionPercentage,
      teamSize: user.teamSize || 1,
      monthlyRevenue: user.monthlyRevenue || 0,
      fundingRaised: user.fundingRaised || 0,
      businessModel: user.businessModel || '',
      website: user.website || '',
      startupAge: user.startupAge || 0,
      customerCount: user.customerCount || 0,
      dpiitRecognized: user.dpiitRecognized || false,
      isIncubated: user.isIncubated || false,
      savedOpportunities: user.savedOpportunities || [],
      appliedOpportunities: user.appliedOpportunities || []
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error updating profile', error: err.message });
  }
};

// ==========================================
// 2. GOVERNMENT SCHEMES & AI ELIGIBILITY
// ==========================================

exports.getSchemes = async (req, res) => {
  try {
    const { category, state, search } = req.query;
    let schemes = [];

    if (global.isMockDB) {
      schemes = [...mockDbStore.schemes];
    } else {
      schemes = await GovernmentScheme.find({});
    }

    // Search filter
    if (search) {
      const q = search.toLowerCase();
      schemes = schemes.filter(s =>
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.eligibility.toLowerCase().includes(q)
      );
    }

    // Category filter
    if (category && category !== 'All') {
      schemes = schemes.filter(s => s.category.toLowerCase() === category.toLowerCase());
    }

    // State filter
    if (state && state !== 'All') {
      schemes = schemes.filter(s =>
        s.state.toLowerCase() === 'national' ||
        s.state.toLowerCase() === state.toLowerCase()
      );
    }

    // Fetch user profile to match eligibility
    let user;
    if (global.isMockDB) {
      user = mockDbStore.users.find(u => u._id.toString() === req.user.id.toString());
    } else {
      user = await User.findById(req.user.id);
    }

    // Map eligibility for each scheme
    const enrichedSchemes = schemes.map(scheme => {
      let eligibilityStatus = 'Possibly Eligible'; // Default
      let reason = 'Detailed checks needed. Align with local incubators.';

      const userState = (user?.state || '').trim().toLowerCase();
      const userStage = (user?.startupStage || '').trim().toLowerCase();
      const userIndustry = (user?.industry || '').trim().toLowerCase();
      const schemeState = scheme.state.trim().toLowerCase();
      const schemeCategory = scheme.category.trim().toLowerCase();
      const schemeDesc = scheme.description.toLowerCase() + ' ' + scheme.eligibility.toLowerCase();

      // State check
      if (schemeState !== 'national' && userState !== '' && schemeState !== userState) {
        eligibilityStatus = 'Not Eligible';
        reason = `This scheme is restricted to startups registered in ${scheme.state}. Your profile indicates ${user?.state || 'another state'}.`;
      } 
      // Rule checks for match
      else {
        // Stage-based eligibility
        if (schemeCategory === 'grants') {
          if (['idea', 'validation', 'mvp'].includes(userStage)) {
            eligibilityStatus = 'Eligible';
            reason = 'Early-stage profiles match grants criteria for validation and initial prototyping.';
          } else {
            eligibilityStatus = 'Possibly Eligible';
            reason = 'Grants target early validation, but mid-revenue startups may qualify depending on sector focus.';
          }
        } 
        else if (schemeCategory === 'seed funding') {
          if (['mvp', 'early revenue'].includes(userStage)) {
            eligibilityStatus = 'Eligible';
            reason = 'Seed capital fits startups with a developed prototype or initial market validation.';
          } else if (userStage === 'idea') {
            eligibilityStatus = 'Possibly Eligible';
            reason = 'Requires a working MVP or strong prototype proof of concept. Prepare customer discovery logs.';
          } else {
            eligibilityStatus = 'Possibly Eligible';
            reason = 'Advanced validation fits seed criteria, verify current funding limit caps.';
          }
        }
        else if (schemeCategory === 'student entrepreneurs') {
          if (['idea', 'validation'].includes(userStage)) {
            eligibilityStatus = 'Eligible';
            reason = 'Ideal for student-run concepts at early idea generation and incubation phase.';
          } else {
            eligibilityStatus = 'Possibly Eligible';
            reason = 'Student verification requested. Startups at later stages might need to show continuous academic enrollment.';
          }
        }
        else if (schemeCategory === 'women entrepreneurs') {
          eligibilityStatus = 'Possibly Eligible';
          reason = 'Requires the startup to have >51% equity held by one or more women founders. Update profile details.';
        }
        else if (schemeCategory === 'patent support') {
          if (userStage !== 'idea') {
            eligibilityStatus = 'Eligible';
            reason = 'Your startup stage supports IP creation. Eligible for fast-track patent processing and up to 80% rebate.';
          } else {
            eligibilityStatus = 'Possibly Eligible';
            reason = 'Formulation of intellectual property is required. Best completed during or post prototype.';
          }
        }
        
        // Industry tags
        if (userIndustry && schemeDesc.includes(userIndustry)) {
          eligibilityStatus = 'Eligible';
          reason = `Perfect match! This scheme specifically lists focus areas that match your industry: ${user?.industry}.`;
        }
      }

      return {
        ...scheme.toObject ? scheme.toObject() : scheme,
        eligibilityMatch: {
          status: eligibilityStatus,
          reason
        }
      };
    });

    res.status(200).json(enrichedSchemes);
  } catch (err) {
    res.status(500).json({ message: 'Server error retrieving schemes', error: err.message });
  }
};

// ==========================================
// 3. COMPLIANCE TRACKER CONTROLLERS
// ==========================================

exports.getComplianceChecklist = async (req, res) => {
  try {
    let user;
    if (global.isMockDB) {
      user = mockDbStore.users.find(u => u._id.toString() === req.user.id.toString());
    } else {
      user = await User.findById(req.user.id);
    }

    if (!user) return res.status(404).json({ message: 'User not found' });

    let items = [];
    let userComps = [];

    if (global.isMockDB) {
      items = mockDbStore.complianceItems;
      userComps = mockDbStore.userCompliance.filter(c => c.userId.toString() === user._id.toString());
    } else {
      items = await ComplianceItem.find({});
      userComps = await UserCompliance.find({ userId: user._id });
    }

    // Map completed flags
    const enrichedItems = items.map(item => {
      const match = userComps.find(uc => uc.complianceItemId.toString() === item._id.toString());
      return {
        ...item.toObject ? item.toObject() : item,
        completed: match ? match.completed : false,
        completedAt: match ? match.completedAt : null
      };
    });

    res.status(200).json(enrichedItems);
  } catch (err) {
    res.status(500).json({ message: 'Server error fetching compliance checklist', error: err.message });
  }
};

exports.toggleComplianceItem = async (req, res) => {
  try {
    const { itemId } = req.body;
    const userId = req.user.id;

    if (!itemId) {
      return res.status(400).json({ message: 'Item ID is required' });
    }

    let user;
    if (global.isMockDB) {
      user = mockDbStore.users.find(u => u._id.toString() === userId.toString());
    } else {
      user = await User.findById(userId);
    }
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Capture score before toggle
    const oldScoreObj = await getUserReadinessScore(user);
    const oldScore = oldScoreObj.overall;

    let completed = false;

    if (global.isMockDB) {
      const itemExists = mockDbStore.complianceItems.find(i => i._id.toString() === itemId.toString());
      if (!itemExists) return res.status(404).json({ message: 'Compliance item not found' });

      let userComp = mockDbStore.userCompliance.find(
        uc => uc.userId.toString() === userId.toString() && uc.complianceItemId.toString() === itemId.toString()
      );

      if (userComp) {
        userComp.completed = !userComp.completed;
        userComp.completedAt = userComp.completed ? new Date() : null;
        completed = userComp.completed;
      } else {
        userComp = {
          _id: new mongoose.Types.ObjectId().toString(),
          userId,
          complianceItemId: itemId,
          completed: true,
          completedAt: new Date()
        };
        mockDbStore.userCompliance.push(userComp);
        completed = true;
      }
    } else {
      const itemExists = await ComplianceItem.findById(itemId);
      if (!itemExists) return res.status(404).json({ message: 'Compliance item not found' });

      let userComp = await UserCompliance.findOne({ userId, complianceItemId: itemId });
      if (userComp) {
        userComp.completed = !userComp.completed;
        userComp.completedAt = userComp.completed ? new Date() : null;
        await userComp.save();
        completed = userComp.completed;
      } else {
        userComp = new UserCompliance({
          userId,
          complianceItemId: itemId,
          completed: true,
          completedAt: new Date()
        });
        await userComp.save();
        completed = true;
      }
    }

    // Capture score after toggle and notify if improved
    const newScoreObj = await getUserReadinessScore(user);
    const newScore = newScoreObj.overall;
    if (newScore > oldScore) {
      await NotificationService.triggerReadinessImprovement(userId, oldScore, newScore);
    }

    res.status(200).json({ message: 'Compliance item updated', itemId, completed });
  } catch (err) {
    res.status(500).json({ message: 'Server error toggling compliance', error: err.message });
  }
};

// ==========================================
// 4. ROADMAP GENERATOR CONTROLLERS
// ==========================================

exports.getRoadmap = async (req, res) => {
  try {
    let user;
    if (global.isMockDB) {
      user = mockDbStore.users.find(u => u._id.toString() === req.user.id.toString());
    } else {
      user = await User.findById(req.user.id);
    }

    if (!user) return res.status(404).json({ message: 'User not found' });

    const stage = user.startupStage || 'Idea';
    const industry = user.industry || 'Tech';

    let roadmap;

    if (global.isMockDB) {
      roadmap = mockDbStore.roadmaps.find(
        r => r.userId.toString() === user._id.toString() && r.stage === stage && r.industry === industry
      );
    } else {
      roadmap = await Roadmap.findOne({ userId: user._id, stage, industry });
    }

    if (roadmap) {
      return res.status(200).json(roadmap);
    }

    // Generate new custom roadmap if not found
    const steps = generateCustomRoadmapSteps(stage, industry);

    let newRoadmap;
    if (global.isMockDB) {
      newRoadmap = {
        _id: new mongoose.Types.ObjectId().toString(),
        userId: user._id,
        stage,
        industry,
        steps,
        createdAt: new Date()
      };
      mockDbStore.roadmaps.push(newRoadmap);
    } else {
      newRoadmap = new Roadmap({
        userId: user._id,
        stage,
        industry,
        steps
      });
      await newRoadmap.save();
    }

    res.status(201).json(newRoadmap);
  } catch (err) {
    res.status(500).json({ message: 'Server error generating roadmap', error: err.message });
  }
};

// Helper roadmap generator
function generateCustomRoadmapSteps(stage, industry) {
  const ind = industry ? industry.trim() : 'Tech';
  const stageKey = stage.trim();

  // Industry-specific tasks
  let industryTasks = [];
  if (ind.toLowerCase().includes('fintech')) {
    industryTasks = [
      'Research RBI Sandbox guidelines',
      'Integrate payment gateways and compliance checks',
      'Establish security encryption and KYC flow policies'
    ];
  } else if (ind.toLowerCase().includes('ecommerce') || ind.toLowerCase().includes('e-commerce') || ind.toLowerCase().includes('retail')) {
    industryTasks = [
      'Source shipping partners (e.g. Delhivery, Shiprocket)',
      'Setup inventory logs and payment APIs',
      'Configure shipping tax and return policy conditions'
    ];
  } else if (ind.toLowerCase().includes('saas') || ind.toLowerCase().includes('software')) {
    industryTasks = [
      'Build self-service subscription flows and billing integration (e.g. Stripe, Razorpay)',
      'Create multi-tenant data structures and user controls',
      'Publish API developer docs and SLA policies'
    ];
  } else if (ind.toLowerCase().includes('healthcare') || ind.toLowerCase().includes('health')) {
    industryTasks = [
      'Perform data confidentiality compliance checks (HIPAA/DISHA rules)',
      'Partner with licensed clinics or medical advisors',
      'Audit telehealth insurance policy processes'
    ];
  } else {
    industryTasks = [
      'Define software infrastructure stack parameters',
      'Setup analytics telemetry checks (e.g. Mixpanel, GA)',
      'Publish cloud database safety protocol benchmarks'
    ];
  }

  // Generate steps based on Stage
  switch (stageKey) {
    case 'Idea':
      return [
        {
          week: 1,
          title: 'Problem Framing & Research',
          tasks: [
            'Document problem statement details',
            `Analyze 5 direct and indirect competitors in the ${ind} market`,
            'Draft basic target audience customer personas'
          ]
        },
        {
          week: 2,
          title: 'Founder Feedback Loops',
          tasks: [
            'Conduct 10 qualitative user discovery calls',
            'Transcribe feedback highlights and capture main friction nodes',
            'Iterate value proposition pitch based on target user requests'
          ]
        },
        {
          week: 3,
          title: 'Landing Page & Engagement Test',
          tasks: [
            'Build a clean landing page stating your product value proposition',
            'Setup waitlist sign-up forms and email trackers',
            'Publish 3 articles or social posts detailing the startup vision'
          ]
        },
        {
          week: 4,
          title: 'MVP Definition & Validation Review',
          tasks: [
            'Determine core features for the pilot launch',
            ...industryTasks.slice(0, 1),
            'Pitch concept to local incubator advisors for stage feedback'
          ]
        }
      ];

    case 'Validation':
      return [
        {
          week: 1,
          title: 'High-Fidelity Wireframes',
          tasks: [
            'Map entire application user interface wireframe pathways',
            'Conduct usability checks on interactive Figma boards',
            'Complete feedback surveys from 5 test design partners'
          ]
        },
        {
          week: 2,
          title: 'Technical Feasibility Audit',
          tasks: [
            'Architect server databases and core API connections',
            ...industryTasks.slice(0, 2),
            'Verify server hosting fee estimates and storage capacity budgets'
          ]
        },
        {
          week: 3,
          title: 'Early Signups & Community Setup',
          tasks: [
            'Send feedback updates to waitlist contacts',
            'Launch Discord or Slack channels for early testers',
            'Prepare feedback metrics benchmarks for the MVP launch'
          ]
        },
        {
          week: 4,
          title: 'Compliance Assessment',
          tasks: [
            'Initiate business entity search on Startup India database',
            'Assess GST state guidelines and register company name',
            'Consolidate validation learnings report to pitch to partners'
          ]
        }
      ];

    case 'MVP':
      return [
        {
          week: 1,
          title: 'System Infrastructure Setup',
          tasks: [
            'Setup production servers and CI/CD pipelines',
            'Establish backend environment secrets encryption',
            ...industryTasks.slice(0, 2)
          ]
        },
        {
          week: 2,
          title: 'Core Feature Sprint',
          tasks: [
            'Complete authentication and basic user dashboard views',
            'Build main features requested in early feedback sprints',
            'Integrate notification engine and user helper alerts'
          ]
        },
        {
          week: 3,
          title: 'Internal Audit & Testing',
          tasks: [
            'Execute integration tests and patch styling flaws',
            'Invite 10 beta testers to perform standard platform workflows',
            'Document bugs and database stability parameters'
          ]
        },
        {
          week: 4,
          title: 'Launch MVP',
          tasks: [
            'Deploy the live app on primary domain',
            'Launch on Product Hunt and relevant startup channels',
            'Enable analytics trackers to check daily retention rates'
          ]
        }
      ];

    case 'Early Revenue':
      return [
        {
          week: 1,
          title: 'Pricing Tiers & Invoicing',
          tasks: [
            'Integrate payment processor webhook callbacks',
            'Set up commercial pricing tables',
            ...industryTasks
          ]
        },
        {
          week: 2,
          title: 'Sales Funnel Calibration',
          tasks: [
            'Deploy retargeting ads or schedule direct cold outreach campaigns',
            'Schedule 5 product demo walkthroughs weekly',
            'Optimize checkout conversion and reduce drop-off pages'
          ]
        },
        {
          week: 3,
          title: 'Customer Success & Reviews',
          tasks: [
            'Establish user support tickets tracker',
            'Collect 3 success quotes and reviews to display on main site',
            'Fix churn indicators noted by early unsubscribers'
          ]
        },
        {
          week: 4,
          title: 'Pitch Deck & Grants Review',
          tasks: [
            'Draft official pitch deck outlining revenue models and user stats',
            'Apply to 3 relevant government seed grant schemes',
            'Begin search for angel investor advisor networks'
          ]
        }
      ];

    case 'Growth':
      return [
        {
          week: 1,
          title: 'Marketing Automation',
          tasks: [
            'Setup automated user onboarding and retention email runs',
            'Establish search engine keyword strategy to double inbound leads',
            'Launch referral rewards systems'
          ]
        },
        {
          week: 2,
          title: 'Infrastructure Scale & Safety',
          tasks: [
            'Add database replication and load balancing layers',
            'Perform server stress tests at 10x target visitor volumes',
            ...industryTasks
          ]
        },
        {
          week: 3,
          title: 'Operational Scaling',
          tasks: [
            'Hire key engineers or growth specialists',
            'Establish standard SOP documents for client success team',
            'Formulate legal templates and employee options structures'
          ]
        },
        {
          week: 4,
          title: 'Series A / VC Fundraising',
          tasks: [
            'Prepare data room files (financial sheet, caps sheet, cap table)',
            'Pitch proposal decks to VC funds targeting seed rounds',
            'Track key SaaS/Retail metrics ratios weekly (LTV, CAC, MRR)'
          ]
        }
      ];

    default:
      return [
        {
          week: 1,
          title: 'Setup Phase',
          tasks: ['Define requirements', 'Draft architecture blueprint', 'Build initial setup']
        }
      ];
  }
}

// ==========================================
// 5. RESOURCES HUB CONTROLLERS
// ==========================================

exports.getResources = async (req, res) => {
  try {
    const { category } = req.query;
    let resources = [];

    if (global.isMockDB) {
      resources = [...mockDbStore.resources];
    } else {
      resources = await Resource.find({});
    }

    if (category && category !== 'All') {
      resources = resources.filter(r => r.category.toLowerCase() === category.toLowerCase());
    }

    res.status(200).json(resources);
  } catch (err) {
    res.status(500).json({ message: 'Server error retrieving resources', error: err.message });
  }
};

// ==========================================
// 6. AI COPILOT CHATBOT CONTROLLERS
// ==========================================

exports.getConversations = async (req, res) => {
  try {
    const userId = req.user.id;
    let histories = [];

    if (global.isMockDB) {
      histories = mockDbStore.chatHistories.filter(c => c.userId.toString() === userId.toString());
    } else {
      histories = await ChatHistory.find({ userId }).sort({ updatedAt: -1 });
    }

    res.status(200).json(histories);
  } catch (err) {
    res.status(500).json({ message: 'Server error getting chat history', error: err.message });
  }
};

exports.getChatDetails = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user.id;
    let chat;

    if (global.isMockDB) {
      chat = mockDbStore.chatHistories.find(
        c => c.userId.toString() === userId.toString() && c.conversationId === conversationId
      );
    } else {
      chat = await ChatHistory.findOne({ userId, conversationId });
    }

    if (!chat) return res.status(404).json({ message: 'Conversation not found' });
    res.status(200).json(chat);
  } catch (err) {
    res.status(500).json({ message: 'Server error getting conversation details', error: err.message });
  }
};

exports.copilotChat = async (req, res) => {
  try {
    const { message, conversationId } = req.body;
    const userId = req.user.id;

    if (!message) return res.status(400).json({ message: 'Message is required' });

    let activeConvId = conversationId || 'conv_' + Date.now();
    let chat;

    if (global.isMockDB) {
      chat = mockDbStore.chatHistories.find(
        c => c.userId.toString() === userId.toString() && c.conversationId === activeConvId
      );
    } else {
      chat = await ChatHistory.findOne({ userId, conversationId: activeConvId });
    }

    // Load user context for smart replies
    let user;
    if (global.isMockDB) {
      user = mockDbStore.users.find(u => u._id.toString() === userId.toString());
    } else {
      user = await User.findById(userId);
    }

    if (!user) return res.status(404).json({ message: 'User not found' });

    // AI Founder Context Engine - calculate readiness score and format startup memory block
    const scoreObj = await getUserReadinessScore(user);
    const startupContext = await ContextService.getFormattedContext(user, scoreObj.overall);

    // Simulated AI response generation with context block injected
    const botReply = generateMockAICopilotReplyWithContext(message, startupContext, user, scoreObj.overall);

    const userMessage = { role: 'user', content: message, timestamp: new Date() };
    const botMessage = { role: 'assistant', content: botReply, timestamp: new Date() };

    if (!chat) {
      // Create new chat
      const firstTenWords = message.split(' ').slice(0, 5).join(' ') + '...';
      if (global.isMockDB) {
        chat = {
          _id: new mongoose.Types.ObjectId().toString(),
          userId,
          conversationId: activeConvId,
          title: firstTenWords,
          messages: [userMessage, botMessage],
          updatedAt: new Date()
        };
        mockDbStore.chatHistories.push(chat);
      } else {
        chat = new ChatHistory({
          userId,
          conversationId: activeConvId,
          title: firstTenWords,
          messages: [userMessage, botMessage]
        });
        await chat.save();
      }
    } else {
      // Append to existing
      chat.messages.push(userMessage);
      chat.messages.push(botMessage);
      chat.updatedAt = new Date();
      if (!global.isMockDB) {
        await chat.save();
      }
    }

    res.status(200).json({
      conversationId: activeConvId,
      title: chat.title,
      messages: chat.messages
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error during Copilot chat', error: err.message });
  }
};

function generateMockAICopilotReplyWithContext(prompt, contextString, user, readinessScore) {
  const p = prompt.toLowerCase();
  const name = user.startupName || 'your venture';
  const stage = user.startupStage || 'Idea';
  const industry = user.industry || 'Tech';
  const state = user.state || 'National';
  const revenue = user.monthlyRevenue || 0;
  const team = user.teamSize || 1;
  const customers = user.customerCount || 0;

  if (p.includes('revenue') || p.includes('monetiz') || p.includes('earn') || p.includes('sales')) {
    return `Looking at **${name}** in the **${industry}** sector, your current monthly revenue is **₹${revenue.toLocaleString()}**. At the **${stage}** stage, optimizing cash flows is critical. Let's discuss expanding monetization channels or setting up invoice systems!`;
  }
  
  if (p.includes('team') || p.includes('founder') || p.includes('employee') || p.includes('hire') || p.includes('co-founder')) {
    return `For **${name}**, your team size is currently logged as **${team}** member(s). Having a co-founder or a small execution core is highly favored by incubation committees. Would you like me to draft co-founder search templates?`;
  }

  if (p.includes('customer') || p.includes('user') || p.includes('traction') || p.includes('validation')) {
    return `Your startup profile indicates you have **${customers}** customer(s) right now. Improving user traction is key for B2B/B2C conversions. Should we brainstorm zero-budget growth campaigns for your **${industry}** market?`;
  }

  if (p.includes('grant') || p.includes('scheme') || p.includes('fund') || p.includes('money') || p.includes('invest')) {
    return `Based on your stage (**${stage}**), location (**${state}**), and revenue (₹${revenue.toLocaleString()}), I highly recommend looking at the **Startup India Seed Fund** (grants up to ₹20 Lakhs) and MeitY initiatives. I see you bookmarked opportunities: ${user.savedOpportunities?.length || 0} items. You can apply directly through the Opportunities Tab.`;
  }

  if (p.includes('compliance') || p.includes('legal') || p.includes('tax') || p.includes('agree')) {
    return `Your regulatory readiness score is **${readinessScore}/100**. Ensuring proper agreements (like a Founders Agreement or DPIIT registry status) is highly recommended. Please visit the **Compliance** tab to toggle items as done.`;
  }

  return `I am your **StartupOS AI Copilot**. I have access to your venture profile:
- **Startup Name**: ${name}
- **Sector**: ${industry}
- **Stage**: ${stage} Stage
- **Revenue**: ₹${revenue.toLocaleString()}/month
- **Team**: ${team} member(s)
- **Traction**: ${customers} customer(s)

I can help draft pitch decks, outline regulatory compliance checklists, or answer questions about state grants in **${state}**. What's on your roadmap today?`;
}

// ==========================================
// 7. ADMIN PANEL CONTROLLERS
// ==========================================

exports.addScheme = async (req, res) => {
  try {
    const { name, description, eligibility, category, fundingAmount, applicationLink, state } = req.body;
    if (!name || !description || !eligibility || !category || !fundingAmount || !state) {
      return res.status(400).json({ message: 'All scheme fields are required' });
    }

    let newScheme;
    if (global.isMockDB) {
      newScheme = {
        _id: new mongoose.Types.ObjectId().toString(),
        name,
        description,
        eligibility,
        category,
        fundingAmount,
        applicationLink: applicationLink || '',
        state
      };
      mockDbStore.schemes.push(newScheme);
    } else {
      newScheme = new GovernmentScheme({
        name,
        description,
        eligibility,
        category,
        fundingAmount,
        applicationLink: applicationLink || '',
        state
      });
      await newScheme.save();
    }

    res.status(201).json({ message: 'Scheme added successfully', scheme: newScheme });
  } catch (err) {
    res.status(500).json({ message: 'Server error adding scheme', error: err.message });
  }
};

exports.editScheme = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, eligibility, category, fundingAmount, applicationLink, state } = req.body;

    let scheme;
    if (global.isMockDB) {
      const idx = mockDbStore.schemes.findIndex(s => s._id.toString() === id.toString());
      if (idx === -1) return res.status(404).json({ message: 'Scheme not found' });
      scheme = mockDbStore.schemes[idx];
      if (name) scheme.name = name;
      if (description) scheme.description = description;
      if (eligibility) scheme.eligibility = eligibility;
      if (category) scheme.category = category;
      if (fundingAmount) scheme.fundingAmount = fundingAmount;
      if (applicationLink !== undefined) scheme.applicationLink = applicationLink;
      if (state) scheme.state = state;
    } else {
      scheme = await GovernmentScheme.findById(id);
      if (!scheme) return res.status(404).json({ message: 'Scheme not found' });

      if (name) scheme.name = name;
      if (description) scheme.description = description;
      if (eligibility) scheme.eligibility = eligibility;
      if (category) scheme.category = category;
      if (fundingAmount) scheme.fundingAmount = fundingAmount;
      if (applicationLink !== undefined) scheme.applicationLink = applicationLink;
      if (state) scheme.state = state;

      await scheme.save();
    }

    res.status(200).json({ message: 'Scheme updated successfully', scheme });
  } catch (err) {
    res.status(500).json({ message: 'Server error updating scheme', error: err.message });
  }
};

exports.deleteScheme = async (req, res) => {
  try {
    const { id } = req.params;

    if (global.isMockDB) {
      const idx = mockDbStore.schemes.findIndex(s => s._id.toString() === id.toString());
      if (idx === -1) return res.status(404).json({ message: 'Scheme not found' });
      mockDbStore.schemes.splice(idx, 1);
    } else {
      const scheme = await GovernmentScheme.findByIdAndDelete(id);
      if (!scheme) return res.status(404).json({ message: 'Scheme not found' });
    }

    res.status(200).json({ message: 'Scheme deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error deleting scheme', error: err.message });
  }
};

exports.addResource = async (req, res) => {
  try {
    const { title, description, category, link } = req.body;
    if (!title || !description || !category) {
      return res.status(400).json({ message: 'Title, description and category are required' });
    }

    let newRes;
    if (global.isMockDB) {
      newRes = {
        _id: new mongoose.Types.ObjectId().toString(),
        title,
        description,
        category,
        link: link || ''
      };
      mockDbStore.resources.push(newRes);
    } else {
      newRes = new Resource({ title, description, category, link: link || '' });
      await newRes.save();
    }

    res.status(201).json({ message: 'Resource added successfully', resource: newRes });
  } catch (err) {
    res.status(500).json({ message: 'Server error adding resource', error: err.message });
  }
};

exports.deleteResource = async (req, res) => {
  try {
    const { id } = req.params;

    if (global.isMockDB) {
      const idx = mockDbStore.resources.findIndex(r => r._id.toString() === id.toString());
      if (idx === -1) return res.status(404).json({ message: 'Resource not found' });
      mockDbStore.resources.splice(idx, 1);
    } else {
      const resource = await Resource.findByIdAndDelete(id);
      if (!resource) return res.status(404).json({ message: 'Resource not found' });
    }

    res.status(200).json({ message: 'Resource deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error deleting resource', error: err.message });
  }
};

// ==========================================
// 8. NEW PHASE 2 ENHANCEMENTS CONTROLLERS
// ==========================================

// Toggle Roadmap Task completion
exports.toggleRoadmapTask = async (req, res) => {
  try {
    const { weekIndex, taskIndex } = req.body;
    const userId = req.user.id;

    if (weekIndex === undefined || taskIndex === undefined) {
      return res.status(400).json({ message: 'weekIndex and taskIndex are required' });
    }

    let user;
    if (global.isMockDB) {
      user = mockDbStore.users.find(u => u._id.toString() === userId.toString());
    } else {
      user = await User.findById(userId);
    }
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Calculate score before change
    const oldScoreObj = await getUserReadinessScore(user);
    const oldScore = oldScoreObj.overall;

    const taskKey = `${weekIndex}_${taskIndex}`;
    let roadmap;

    if (global.isMockDB) {
      roadmap = mockDbStore.roadmaps.find(
        r => r.userId.toString() === userId.toString() && r.stage === user.startupStage && r.industry === user.industry
      );
      if (!roadmap) {
        const steps = generateCustomRoadmapSteps(user.startupStage, user.industry);
        roadmap = {
          _id: new mongoose.Types.ObjectId().toString(),
          userId,
          stage: user.startupStage,
          industry: user.industry,
          steps,
          completedTasks: [],
          createdAt: new Date()
        };
        mockDbStore.roadmaps.push(roadmap);
      }
      
      if (!roadmap.completedTasks) roadmap.completedTasks = [];
      const idx = roadmap.completedTasks.indexOf(taskKey);
      if (idx > -1) {
        roadmap.completedTasks.splice(idx, 1);
      } else {
        roadmap.completedTasks.push(taskKey);
      }
    } else {
      roadmap = await Roadmap.findOne({ userId, stage: user.startupStage, industry: user.industry });
      if (!roadmap) {
        const steps = generateCustomRoadmapSteps(user.startupStage, user.industry);
        roadmap = new Roadmap({
          userId,
          stage: user.startupStage,
          industry: user.industry,
          steps,
          completedTasks: []
        });
      }
      
      const idx = roadmap.completedTasks.indexOf(taskKey);
      if (idx > -1) {
        roadmap.completedTasks.splice(idx, 1);
      } else {
        roadmap.completedTasks.push(taskKey);
      }
      await roadmap.save();
    }

    // Calculate score after change
    const newScoreObj = await getUserReadinessScore(user);
    const newScore = newScoreObj.overall;

    // Trigger score improvement notification
    if (newScore > oldScore) {
      await NotificationService.triggerReadinessImprovement(userId, oldScore, newScore);
    }

    res.status(200).json({ 
      message: 'Roadmap task toggled successfully', 
      completedTasks: roadmap.completedTasks,
      readinessScore: newScore
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error toggling roadmap task', error: err.message });
  }
};

// Opportunities Center
exports.getOpportunities = async (req, res) => {
  try {
    const { category, search, sortBy = 'relevance' } = req.query;
    const userId = req.user.id;

    let user;
    if (global.isMockDB) {
      user = mockDbStore.users.find(u => u._id.toString() === userId.toString());
    } else {
      user = await User.findById(userId);
    }
    if (!user) return res.status(404).json({ message: 'User not found' });

    let opportunities = [];
    if (global.isMockDB) {
      opportunities = [...mockDbStore.opportunities];
    } else {
      const { Opportunity } = require('../models/Schemas');
      opportunities = await Opportunity.find({});
    }

    // Filter by type
    if (category && category !== 'All') {
      opportunities = opportunities.filter(o => o.opportunityType.toLowerCase() === category.toLowerCase());
    }

    // Search filter
    if (search) {
      const q = search.toLowerCase();
      opportunities = opportunities.filter(o =>
        o.title.toLowerCase().includes(q) ||
        o.organization.toLowerCase().includes(q) ||
        o.description.toLowerCase().includes(q)
      );
    }

    // Enrich opportunities
    let enriched = OpportunityService.getEnrichedOpportunities(user, opportunities);

    // Sort opportunities
    enriched = OpportunityService.sortOpportunities(enriched, sortBy);

    // Proactively trigger matching notifications for eligible unapplied opportunities
    const eligibleUnapplied = enriched.filter(e => e.eligibilityMatch?.status === 'Eligible' && !e.applied);
    if (eligibleUnapplied.length > 0) {
      const topOp = eligibleUnapplied[0];
      await NotificationService.triggerOpportunityMatch(userId, topOp.title);
    }

    res.status(200).json(enriched);
  } catch (err) {
    res.status(500).json({ message: 'Server error retrieving opportunities', error: err.message });
  }
};

// Toggle Save Opportunity
exports.toggleSaveOpportunity = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    let user;
    if (global.isMockDB) {
      user = mockDbStore.users.find(u => u._id.toString() === userId.toString());
      if (!user) return res.status(404).json({ message: 'User not found' });

      if (!user.savedOpportunities) user.savedOpportunities = [];
      const idx = user.savedOpportunities.indexOf(id);
      if (idx > -1) {
        user.savedOpportunities.splice(idx, 1);
      } else {
        user.savedOpportunities.push(id);
      }
    } else {
      user = await User.findById(userId);
      if (!user) return res.status(404).json({ message: 'User not found' });

      const idx = user.savedOpportunities.indexOf(id);
      if (idx > -1) {
        user.savedOpportunities.splice(idx, 1);
      } else {
        user.savedOpportunities.push(id);
      }
      await user.save();
    }

    res.status(200).json({ 
      message: 'Opportunity bookmark toggled successfully', 
      savedOpportunities: user.savedOpportunities 
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error toggling save state', error: err.message });
  }
};

// Mark Applied Opportunity
exports.markApplyOpportunity = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    let user;
    if (global.isMockDB) {
      user = mockDbStore.users.find(u => u._id.toString() === userId.toString());
      if (!user) return res.status(404).json({ message: 'User not found' });

      if (!user.appliedOpportunities) user.appliedOpportunities = [];
      const idx = user.appliedOpportunities.indexOf(id);
      if (idx > -1) {
        user.appliedOpportunities.splice(idx, 1);
      } else {
        user.appliedOpportunities.push(id);
      }
    } else {
      user = await User.findById(userId);
      if (!user) return res.status(404).json({ message: 'User not found' });

      const idx = user.appliedOpportunities.indexOf(id);
      if (idx > -1) {
        user.appliedOpportunities.splice(idx, 1);
      } else {
        user.appliedOpportunities.push(id);
      }
      await user.save();
    }

    res.status(200).json({ 
      message: 'Opportunity application status updated', 
      appliedOpportunities: user.appliedOpportunities 
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error updating applied state', error: err.message });
  }
};

// Get Notifications
exports.getNotifications = async (req, res) => {
  try {
    const notifs = await NotificationService.getNotifications(req.user.id);
    res.status(200).json(notifs);
  } catch (err) {
    res.status(500).json({ message: 'Server error fetching notifications', error: err.message });
  }
};

// Mark Notifications Read
exports.markNotificationsRead = async (req, res) => {
  try {
    const { notificationId = 'all' } = req.body;
    const result = await NotificationService.markAsRead(req.user.id, notificationId);
    if (result.success) {
      res.status(200).json({ message: 'Notifications marked read successfully' });
    } else {
      res.status(400).json({ message: result.message || 'Failed to update notifications' });
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error updating notifications', error: err.message });
  }
};

// Clear All Notifications
exports.clearAllNotifications = async (req, res) => {
  try {
    await NotificationService.clearAll(req.user.id);
    res.status(200).json({ message: 'All notifications cleared successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error clearing notifications', error: err.message });
  }
};

// Dashboard / Analytics
exports.getDashboardAnalytics = async (req, res) => {
  try {
    const userId = req.user.id;
    let user;
    if (global.isMockDB) {
      user = mockDbStore.users.find(u => u._id.toString() === userId.toString());
    } else {
      user = await User.findById(userId);
    }
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Calculate score
    const scoreDetails = await getUserReadinessScore(user);

    // Calculate compliance completion %
    let complianceItems = [];
    let userComps = [];
    if (global.isMockDB) {
      complianceItems = mockDbStore.complianceItems;
      userComps = mockDbStore.userCompliance.filter(c => c.userId.toString() === userId.toString());
    } else {
      complianceItems = await ComplianceItem.find({});
      userComps = await UserCompliance.find({ userId });
    }
    const totalComp = complianceItems.length;
    const completedComp = userComps.filter(c => c.completed).length;
    const compProgress = totalComp > 0 ? Math.round((completedComp / totalComp) * 100) : 0;

    // Trigger upcoming compliance deadline notification if not complied and deadline is close
    const daysActive = 12; // Base days active simulated
    complianceItems.forEach(item => {
      const match = userComps.find(uc => uc.complianceItemId.toString() === item._id.toString() && uc.completed);
      if (!match) {
        const daysLeft = item.deadlineDays - daysActive;
        if (daysLeft <= 10) {
          NotificationService.triggerComplianceDeadline(userId, item.title, daysLeft).catch(console.error);
        }
      }
    });

    // Calculate roadmap progress %
    let roadmap = null;
    if (global.isMockDB) {
      roadmap = mockDbStore.roadmaps.find(
        r => r.userId.toString() === userId.toString() && r.stage === user.startupStage && r.industry === user.industry
      );
    } else {
      roadmap = await Roadmap.findOne({ userId, stage: user.startupStage, industry: user.industry });
    }

    let roadmapProgress = 0;
    if (roadmap && roadmap.steps && roadmap.steps.length > 0) {
      let totalTasks = 0;
      let completedTasksCount = 0;
      const completedSet = new Set(roadmap.completedTasks || []);
      roadmap.steps.forEach((step, weekIdx) => {
        step.tasks.forEach((_, taskIdx) => {
          totalTasks++;
          if (completedSet.has(`${weekIdx}_${taskIdx}`)) {
            completedTasksCount++;
          }
        });
      });
      roadmapProgress = totalTasks > 0 ? Math.round((completedTasksCount / totalTasks) * 100) : 0;
    }

    const savedCount = (user.savedOpportunities || []).length;
    const appliedCount = (user.appliedOpportunities || []).length;

    // Generate score trend (4 weeks simulation based on current score)
    const base = Math.max(15, scoreDetails.overall - 25);
    const scoreTrend = [
      { week: 'Week 1', score: base },
      { week: 'Week 2', score: Math.round(base + (scoreDetails.overall - base) * 0.4) },
      { week: 'Week 3', score: Math.round(base + (scoreDetails.overall - base) * 0.75) },
      { week: 'Week 4', score: scoreDetails.overall }
    ];

    res.status(200).json({
      readinessScore: scoreDetails.overall,
      categoryBreakdown: scoreDetails.categories,
      complianceCompletion: compProgress,
      roadmapProgress,
      opportunitiesSaved: savedCount,
      opportunitiesApplied: appliedCount,
      scoreTrend,
      recommendations: scoreDetails.recommendations
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error retrieving analytics data', error: err.message });
  }
};

// Action recommendations
exports.getActionRecommendations = async (req, res) => {
  try {
    const userId = req.user.id;
    let user;
    if (global.isMockDB) {
      user = mockDbStore.users.find(u => u._id.toString() === userId.toString());
    } else {
      user = await User.findById(userId);
    }
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Fetch dependencies
    let complianceItems = [];
    let userComps = [];
    let roadmap = null;
    let opportunities = [];

    if (global.isMockDB) {
      complianceItems = mockDbStore.complianceItems;
      userComps = mockDbStore.userCompliance.filter(c => c.userId.toString() === userId.toString());
      roadmap = mockDbStore.roadmaps.find(
        r => r.userId.toString() === userId.toString() && r.stage === user.startupStage && r.industry === user.industry
      );
      opportunities = [...mockDbStore.opportunities];
    } else {
      complianceItems = await ComplianceItem.find({});
      userComps = await UserCompliance.find({ userId });
      roadmap = await Roadmap.findOne({ userId, stage: user.startupStage, industry: user.industry });
      const { Opportunity } = require('../models/Schemas');
      opportunities = await Opportunity.find({});
    }

    const mappedUserComps = complianceItems.map(item => {
      const match = userComps.find(uc => uc.complianceItemId.toString() === item._id.toString());
      return {
        complianceItemId: item._id,
        completed: match ? match.completed : false
      };
    });

    const enrichedOpportunities = OpportunityService.getEnrichedOpportunities(user, opportunities);

    const recs = RecommendationService.generate(user, complianceItems, mappedUserComps, roadmap, enrichedOpportunities);

    // Trigger action notifications for top recommendations if new
    if (recs.length > 0 && recs[0].id !== 'rec_all_clear') {
      await NotificationService.triggerActionRecommended(userId, recs[0].title);
    }

    res.status(200).json(recs);
  } catch (err) {
    res.status(500).json({ message: 'Server error generating recommendations', error: err.message });
  }
};

// ==========================================
// 9. PHASE 3 INTELLIGENCE LAYER CONTROLLERS
// ==========================================

// CRM Controllers
exports.getContacts = async (req, res) => {
  try {
    const userId = req.user.id;
    let contacts = [];
    if (global.isMockDB) {
      contacts = mockDbStore.contacts.filter(c => c.userId.toString() === userId.toString());
    } else {
      contacts = await Contact.find({ userId }).sort({ lastContactDate: -1 });
    }
    res.status(200).json(contacts);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving contacts', error: err.message });
  }
};

exports.createContact = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, organization, role, email, status, notes } = req.body;
    if (!name || !role || !status) {
      return res.status(400).json({ message: 'Name, Role, and Status are required' });
    }
    let newContact;
    if (global.isMockDB) {
      newContact = {
        _id: 'contact_' + Date.now(),
        userId,
        name,
        organization: organization || '',
        role,
        email: email || '',
        status,
        notes: notes || '',
        lastContactDate: new Date(),
        reminders: []
      };
      mockDbStore.contacts.push(newContact);
    } else {
      newContact = new Contact({
        userId,
        name,
        organization,
        role,
        email,
        status,
        notes,
        lastContactDate: new Date(),
        reminders: []
      });
      await newContact.save();
    }
    res.status(201).json(newContact);
  } catch (err) {
    res.status(500).json({ message: 'Error creating contact', error: err.message });
  }
};

exports.updateContact = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const updates = req.body;
    
    let contact;
    if (global.isMockDB) {
      const idx = mockDbStore.contacts.findIndex(c => c._id.toString() === id.toString() && c.userId.toString() === userId.toString());
      if (idx === -1) return res.status(404).json({ message: 'Contact not found' });
      mockDbStore.contacts[idx] = { ...mockDbStore.contacts[idx], ...updates, lastContactDate: new Date() };
      contact = mockDbStore.contacts[idx];
    } else {
      contact = await Contact.findOneAndUpdate(
        { _id: id, userId },
        { ...updates, lastContactDate: new Date() },
        { new: true }
      );
      if (!contact) return res.status(404).json({ message: 'Contact not found' });
    }
    res.status(200).json(contact);
  } catch (err) {
    res.status(500).json({ message: 'Error updating contact', error: err.message });
  }
};

exports.deleteContact = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    if (global.isMockDB) {
      const idx = mockDbStore.contacts.findIndex(c => c._id.toString() === id.toString() && c.userId.toString() === userId.toString());
      if (idx === -1) return res.status(404).json({ message: 'Contact not found' });
      mockDbStore.contacts.splice(idx, 1);
    } else {
      const result = await Contact.findOneAndDelete({ _id: id, userId });
      if (!result) return res.status(404).json({ message: 'Contact not found' });
    }
    res.status(200).json({ message: 'Contact deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting contact', error: err.message });
  }
};

exports.addCrmReminder = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { title, date } = req.body;
    
    if (!title || !date) {
      return res.status(400).json({ message: 'Title and Date are required' });
    }

    let contact;
    const newReminder = { title, date: new Date(date), completed: false };

    if (global.isMockDB) {
      const idx = mockDbStore.contacts.findIndex(c => c._id.toString() === id.toString() && c.userId.toString() === userId.toString());
      if (idx === -1) return res.status(404).json({ message: 'Contact not found' });
      
      if (!mockDbStore.contacts[idx].reminders) mockDbStore.contacts[idx].reminders = [];
      newReminder._id = 'reminder_' + Date.now();
      mockDbStore.contacts[idx].reminders.push(newReminder);
      contact = mockDbStore.contacts[idx];
    } else {
      contact = await Contact.findOneAndUpdate(
        { _id: id, userId },
        { $push: { reminders: newReminder } },
        { new: true }
      );
      if (!contact) return res.status(404).json({ message: 'Contact not found' });
    }
    res.status(200).json(contact);
  } catch (err) {
    res.status(500).json({ message: 'Error adding CRM reminder', error: err.message });
  }
};

// Weekly Founder Reviews
exports.getWeeklyReviews = async (req, res) => {
  try {
    const userId = req.user.id;
    const reports = await ReviewService.getHistory(userId);
    res.status(200).json(reports);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching review history', error: err.message });
  }
};

exports.generateCurrentReview = async (req, res) => {
  try {
    const userId = req.user.id;
    let user;
    if (global.isMockDB) {
      user = mockDbStore.users.find(u => u._id.toString() === userId.toString());
    } else {
      user = await User.findById(userId);
    }
    if (!user) return res.status(404).json({ message: 'User not found' });

    const scoreObj = await getUserReadinessScore(user);
    const newReport = await ReviewService.generateWeeklyReport(user, scoreObj.overall);
    res.status(200).json(newReport);
  } catch (err) {
    res.status(500).json({ message: 'Error generating weekly report', error: err.message });
  }
};

// Benchmarking
exports.getStartupBenchmarks = async (req, res) => {
  try {
    const userId = req.user.id;
    let user;
    if (global.isMockDB) {
      user = mockDbStore.users.find(u => u._id.toString() === userId.toString());
    } else {
      user = await User.findById(userId);
    }
    if (!user) return res.status(404).json({ message: 'User not found' });

    const scoreObj = await getUserReadinessScore(user);
    const comparison = await BenchmarkService.compareStartup(user, scoreObj.overall);
    res.status(200).json(comparison);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching benchmarking data', error: err.message });
  }
};

// Public Startup Profile
exports.getPublicProfile = async (req, res) => {
  try {
    const { id } = req.params;
    let user;
    if (global.isMockDB) {
      user = mockDbStore.users.find(u => u._id.toString() === id.toString());
    } else {
      user = await User.findById(id);
    }
    
    if (!user) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    if (!user.shareProfile) {
      return res.status(403).json({ message: 'This startup profile is private.' });
    }

    const scoreObj = await getUserReadinessScore(user);

    const publicDetails = {
      name: user.name,
      startupName: user.startupName,
      industry: user.industry,
      startupStage: user.startupStage,
      state: user.state,
      teamSize: user.teamSize || 1,
      website: user.website || '',
      customerCount: user.customerCount || 0,
      readinessScore: scoreObj.overall,
      categories: scoreObj.categories
    };

    res.status(200).json(publicDetails);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving public profile', error: err.message });
  }
};

// Ingestion Admin Controllers
exports.refreshOpportunities = async (req, res) => {
  try {
    const result = await IntelligenceService.refreshOpportunities();
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ message: 'Failed to refresh opportunities', error: err.message });
  }
};

exports.bulkImportOpportunities = async (req, res) => {
  try {
    const { opportunities } = req.body;
    if (!opportunities) {
      return res.status(400).json({ message: 'Opportunities data array is required' });
    }
    const imported = await IntelligenceService.bulkImport(opportunities);
    res.status(201).json({ message: `Successfully imported ${imported.length} opportunities`, count: imported.length });
  } catch (err) {
    res.status(500).json({ message: 'Bulk import failed', error: err.message });
  }
};

exports.createOpportunity = async (req, res) => {
  try {
    const opData = req.body;
    if (!opData.name || !opData.organization || !opData.type || !opData.description || !opData.deadline) {
      return res.status(400).json({ message: 'Name, Organization, Type, Description, and Deadline are required' });
    }

    const opName = opData.name;
    const opOrg = opData.organization;

    // Check duplicate
    let exists = false;
    if (global.isMockDB) {
      exists = mockDbStore.opportunities.some(o => 
        (o.name || o.title || '').trim().toLowerCase() === opName.trim().toLowerCase() && 
        (o.organization || '').trim().toLowerCase() === opOrg.trim().toLowerCase()
      );
    } else {
      exists = await Opportunity.findOne({
        $or: [
          { name: opName, organization: opOrg },
          { title: opName, organization: opOrg }
        ]
      });
    }

    if (exists) {
      return res.status(400).json({ message: 'An opportunity with this name and organization already exists.' });
    }

    let newOp;
    if (global.isMockDB) {
      newOp = {
        _id: 'opp_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
        ...opData,
        title: opName,
        opportunityType: opData.type,
        fundingAmountText: opData.fundingAmount || '',
        fundingAmountNumeric: Number(opData.fundingAmountNumeric) || (Number(opData.fundingAmount) ? Number(opData.fundingAmount) : 0),
        eligibilityCriteria: {
          stages: opData.startupStages || [],
          industries: opData.industryFocus || [],
          state: opData.state || 'National',
          minRevenue: Number(opData.minimumRevenue) || 0
        },
        lastUpdated: new Date()
      };
      mockDbStore.opportunities.push(newOp);
    } else {
      newOp = new Opportunity({
        ...opData,
        fundingAmountNumeric: Number(opData.fundingAmountNumeric) || (Number(opData.fundingAmount) ? Number(opData.fundingAmount) : 0),
        lastUpdated: new Date()
      });
      await newOp.save();
    }

    res.status(201).json({ message: 'Opportunity created successfully', opportunity: newOp });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create opportunity', error: err.message });
  }
};

exports.updateOpportunity = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    let op;
    if (global.isMockDB) {
      const idx = mockDbStore.opportunities.findIndex(o => o._id.toString() === id.toString());
      if (idx === -1) return res.status(404).json({ message: 'Opportunity not found' });
      
      mockDbStore.opportunities[idx] = {
        ...mockDbStore.opportunities[idx],
        ...updates,
        title: updates.name || mockDbStore.opportunities[idx].title,
        opportunityType: updates.type || mockDbStore.opportunities[idx].opportunityType,
        fundingAmountText: updates.fundingAmount || mockDbStore.opportunities[idx].fundingAmountText,
        fundingAmountNumeric: updates.fundingAmountNumeric !== undefined ? Number(updates.fundingAmountNumeric) : mockDbStore.opportunities[idx].fundingAmountNumeric,
        eligibilityCriteria: {
          stages: updates.startupStages || mockDbStore.opportunities[idx].startupStages || [],
          industries: updates.industryFocus || mockDbStore.opportunities[idx].industryFocus || [],
          state: updates.state || mockDbStore.opportunities[idx].state || 'National',
          minRevenue: updates.minimumRevenue !== undefined ? Number(updates.minimumRevenue) : (mockDbStore.opportunities[idx].minimumRevenue || 0)
        },
        lastUpdated: new Date()
      };
      op = mockDbStore.opportunities[idx];
    } else {
      op = await Opportunity.findById(id);
      if (!op) return res.status(404).json({ message: 'Opportunity not found' });

      Object.keys(updates).forEach(key => {
        op[key] = updates[key];
      });
      if (updates.fundingAmountNumeric !== undefined) {
        op.fundingAmountNumeric = Number(updates.fundingAmountNumeric);
      }
      op.lastUpdated = new Date();
      await op.save();
    }

    res.status(200).json({ message: 'Opportunity updated successfully', opportunity: op });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update opportunity', error: err.message });
  }
};

exports.deleteOpportunity = async (req, res) => {
  try {
    const { id } = req.params;

    if (global.isMockDB) {
      const idx = mockDbStore.opportunities.findIndex(o => o._id.toString() === id.toString());
      if (idx === -1) return res.status(404).json({ message: 'Opportunity not found' });
      mockDbStore.opportunities.splice(idx, 1);
    } else {
      const op = await Opportunity.findByIdAndDelete(id);
      if (!op) return res.status(404).json({ message: 'Opportunity not found' });
    }

    res.status(200).json({ message: 'Opportunity deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete opportunity', error: err.message });
  }
};

exports.getOpportunityAnalytics = async (req, res) => {
  try {
    let opportunities = [];
    if (global.isMockDB) {
      opportunities = [...mockDbStore.opportunities];
    } else {
      opportunities = await Opportunity.find({});
    }

    const now = new Date();
    const activeOpportunities = opportunities.filter(o => !o.isArchived && new Date(o.deadline) >= now);
    
    // Upcoming deadlines: within next 30 days
    const upcomingThreshold = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const upcomingDeadlines = opportunities.filter(o => !o.isArchived && new Date(o.deadline) >= now && new Date(o.deadline) <= upcomingThreshold);

    // Grouping Helpers
    const industries = {};
    const states = {};
    const categories = {};

    opportunities.forEach(o => {
      // Group by Industry
      const indFocus = o.industryFocus && o.industryFocus.length > 0 ? o.industryFocus : ['General'];
      indFocus.forEach(ind => {
        industries[ind] = (industries[ind] || 0) + 1;
      });

      // Group by State
      const st = o.state || 'National';
      states[st] = (states[st] || 0) + 1;

      // Group by Category (type)
      const cat = o.type || o.opportunityType || 'Government Grant';
      categories[cat] = (categories[cat] || 0) + 1;
    });

    res.status(200).json({
      total: opportunities.length,
      active: activeOpportunities.length,
      upcomingDeadlines: upcomingDeadlines.length,
      byIndustry: industries,
      byState: states,
      byCategory: categories
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to retrieve analytics', error: err.message });
  }
};
