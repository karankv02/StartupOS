const mongoose = require('mongoose');

// User Schema
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  startupName: { type: String, default: '' },
  industry: { type: String, default: '' },
  state: { type: String, default: '' },
  startupStage: { type: String, default: 'Idea', enum: ['Idea', 'Validation', 'MVP', 'Early Revenue', 'Growth'] },
  role: { type: String, default: 'user', enum: ['user', 'admin'] },
  
  // Expanded founder profile intelligence
  teamSize: { type: Number, default: 1 },
  monthlyRevenue: { type: Number, default: 0 },
  fundingRaised: { type: Number, default: 0 },
  businessModel: { type: String, default: '' },
  website: { type: String, default: '' },
  startupAge: { type: Number, default: 0 }, // in months
  customerCount: { type: Number, default: 0 },
  dpiitRecognized: { type: Boolean, default: false },
  isIncubated: { type: Boolean, default: false },
  
  // Bookmarks & applications tracking
  savedOpportunities: [{ type: String }],
  appliedOpportunities: [{ type: String }],
  
  // Public Profile and CRM Settings
  shareProfile: { type: Boolean, default: false },
  crmRemindersEnabled: { type: Boolean, default: true },

  createdAt: { type: Date, default: Date.now }
});

// Government Scheme Schema
const GovernmentSchemeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  eligibility: { type: String, required: true },
  category: { type: String, required: true },
  fundingAmount: { type: String, required: true },
  applicationLink: { type: String, default: '' },
  state: { type: String, required: true }
});

// Compliance Item Schema
const ComplianceItemSchema = new mongoose.Schema({
  stage: { type: String, required: true }, // 'Idea', 'MVP', 'Growth'
  title: { type: String, required: true },
  description: { type: String, required: true },
  deadlineDays: { type: Number, default: 30 },
  authority: { type: String, default: '' }
});

// User Compliance Tracker Schema
const UserComplianceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  complianceItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'ComplianceItem', required: true },
  completed: { type: Boolean, default: false },
  completedAt: { type: Date }
});

// Roadmap Schema
const RoadmapSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  stage: { type: String, required: true },
  industry: { type: String, required: true },
  steps: [{
    week: { type: Number, required: true },
    title: { type: String, required: true },
    tasks: [{ type: String }]
  }],
  completedTasks: [{ type: String }], // Array of keys like "weekIdx_taskIdx"
  createdAt: { type: Date, default: Date.now }
});

// Resource Schema
const ResourceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true }, // fundraising, marketing, product, sales, legal
  link: { type: String, default: '' }
});

// Chat History Schema
const ChatHistorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  conversationId: { type: String, required: true },
  title: { type: String, default: 'New Chat' },
  messages: [{
    role: { type: String, required: true }, // user, assistant
    content: { type: String, required: true },
    timestamp: { type: Date, default: Date.now }
  }],
  updatedAt: { type: Date, default: Date.now }
});

// Opportunity Schema
const OpportunitySchema = new mongoose.Schema({
  name: { type: String, required: true },
  title: { type: String }, // Backward compatibility
  organization: { type: String, required: true },
  type: { type: String, required: true }, // e.g. 'Government Grant', 'Accelerator', etc.
  opportunityType: { type: String }, // Backward compatibility
  description: { type: String, required: true },
  fundingAmount: { type: String, default: '' }, // Text representation e.g. "₹20,00,000"
  fundingAmountText: { type: String, default: '' }, // Backward compatibility
  fundingAmountNumeric: { type: Number, default: 0 }, // For sorting/comparisons
  equityRequirement: { type: String, default: '0%' },
  location: { type: String, default: 'National' },
  state: { type: String, default: 'National' },
  industryFocus: [{ type: String }],
  startupStages: [{ type: String }],
  minimumTeamSize: { type: Number, default: 0 },
  minimumRevenue: { type: Number, default: 0 },
  maximumStartupAge: { type: Number, default: 0 }, // in years
  requiresDPIIT: { type: Boolean, default: false },
  requiresIncubator: { type: Boolean, default: false },
  deadline: { type: Date, required: true },
  website: { type: String, default: '' },
  applicationLink: { type: String, default: '' },
  eligibilitySummary: { type: String, default: '' },
  benefits: [{ type: String }],
  lastUpdated: { type: Date, default: Date.now },
  isArchived: { type: Boolean, default: false },
  eligibilityCriteria: {
    stages: [{ type: String }],
    industries: [{ type: String }],
    state: { type: String, default: 'National' },
    minRevenue: { type: Number, default: 0 }
  }
});

OpportunitySchema.pre('save', function(next) {
  if (this.name && !this.title) this.title = this.name;
  if (this.title && !this.name) this.name = this.title;
  
  if (this.type && !this.opportunityType) this.opportunityType = this.type;
  if (this.opportunityType && !this.type) this.type = this.opportunityType;
  
  if (this.fundingAmount && !this.fundingAmountText) this.fundingAmountText = this.fundingAmount;
  if (this.fundingAmountText && !this.fundingAmount) this.fundingAmount = this.fundingAmountText;
  
  // Sync eligibilityCriteria nested object
  if (!this.eligibilityCriteria) this.eligibilityCriteria = {};
  if (this.startupStages && this.startupStages.length > 0) this.eligibilityCriteria.stages = this.startupStages;
  if (this.industryFocus && this.industryFocus.length > 0) this.eligibilityCriteria.industries = this.industryFocus;
  if (this.state) this.eligibilityCriteria.state = this.state;
  if (this.minimumRevenue !== undefined) this.eligibilityCriteria.minRevenue = this.minimumRevenue;
  
  next();
});

// CRM Contact Schema
const ContactSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  organization: { type: String, default: '' },
  role: { type: String, required: true, enum: ['Investor', 'Mentor', 'Customer', 'Advisor'] },
  email: { type: String, default: '' },
  status: { type: String, required: true, enum: ['Lead', 'Contacted', 'In Discussion', 'Active', 'Inactive'] },
  lastContactDate: { type: Date, default: Date.now },
  notes: { type: String, default: '' },
  reminders: [{
    title: { type: String, required: true },
    date: { type: Date, required: true },
    completed: { type: Boolean, default: false }
  }]
});

// Weekly Report Schema
const WeeklyReportSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  weekStartDate: { type: Date, required: true },
  achievements: [{ type: String }],
  missedTasks: [{ type: String }],
  complianceRisks: [{ type: String }],
  fundingOpportunities: [{ type: mongoose.Schema.Types.Mixed }], // Array of matched opportunity snapshots
  nextActions: [{ type: String }],
  createdAt: { type: Date, default: Date.now }
});

// Benchmark Schema
const BenchmarkSchema = new mongoose.Schema({
  industry: { type: String, required: true },
  stage: { type: String, required: true },
  avgTeamSize: { type: Number, default: 0 },
  avgFunding: { type: Number, default: 0 },
  avgCustomerCount: { type: Number, default: 0 },
  avgReadinessScore: { type: Number, default: 0 }
});

// Notification Schema
const NotificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, required: true }, // 'opportunity', 'compliance', 'score', 'action'
  title: { type: String, required: true },
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

// Compile models
const User = mongoose.model('User', UserSchema);
const GovernmentScheme = mongoose.model('GovernmentScheme', GovernmentSchemeSchema);
const ComplianceItem = mongoose.model('ComplianceItem', ComplianceItemSchema);
const UserCompliance = mongoose.model('UserCompliance', UserComplianceSchema);
const Roadmap = mongoose.model('Roadmap', RoadmapSchema);
const Resource = mongoose.model('Resource', ResourceSchema);
const ChatHistory = mongoose.model('ChatHistory', ChatHistorySchema);
const Opportunity = mongoose.model('Opportunity', OpportunitySchema);
const Notification = mongoose.model('Notification', NotificationSchema);
const Contact = mongoose.model('Contact', ContactSchema);
const WeeklyReport = mongoose.model('WeeklyReport', WeeklyReportSchema);
const Benchmark = mongoose.model('Benchmark', BenchmarkSchema);

// In-Memory Database Store for fallback demo mode
const mockDbStore = {
  users: [],
  schemes: [],
  complianceItems: [],
  userCompliance: [],
  roadmaps: [],
  resources: [],
  chatHistories: [],
  opportunities: [],
  notifications: [],
  contacts: [],
  weeklyReports: [],
  benchmarks: []
};

module.exports = {
  User,
  GovernmentScheme,
  ComplianceItem,
  UserCompliance,
  Roadmap,
  Resource,
  ChatHistory,
  Opportunity,
  Notification,
  Contact,
  WeeklyReport,
  Benchmark,
  mockDbStore
};
