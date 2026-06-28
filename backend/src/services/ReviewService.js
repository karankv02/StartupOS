const { WeeklyReport, ComplianceItem, UserCompliance, Roadmap, Opportunity, mockDbStore } = require('../models/Schemas');
const OpportunityService = require('./OpportunityService');
const RecommendationService = require('./RecommendationService');

class ReviewService {
  static getStartOfWeek(date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
    const start = new Date(d.setDate(diff));
    start.setHours(0, 0, 0, 0);
    return start;
  }

  static async generateWeeklyReport(user, currentScore) {
    const userId = user._id;
    const startOfWeek = this.getStartOfWeek(new Date());

    // Check if report already exists for this week
    let existingReport = null;
    if (global.isMockDB) {
      existingReport = mockDbStore.weeklyReports.find(
        r => r.userId.toString() === userId.toString() && 
             new Date(r.weekStartDate).getTime() === startOfWeek.getTime()
      );
    } else {
      existingReport = await WeeklyReport.findOne({
        userId,
        weekStartDate: startOfWeek
      });
    }

    if (existingReport) {
      return existingReport;
    }

    // Report does not exist, gather information to generate it.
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
      opportunities = await Opportunity.find({});
    }

    // 1. Achievements
    const achievements = [];
    
    // Check completed compliance items
    complianceItems.forEach(item => {
      const isCompleted = userComps.some(uc => uc.complianceItemId.toString() === item._id.toString() && uc.completed);
      if (isCompleted) {
        achievements.push(`Compliance cleared: ${item.title}`);
      }
    });

    // Check completed roadmap tasks
    if (roadmap && roadmap.completedTasks && roadmap.completedTasks.length > 0) {
      const completedSet = new Set(roadmap.completedTasks);
      roadmap.steps.forEach((step, weekIdx) => {
        step.tasks.forEach((task, taskIdx) => {
          if (completedSet.has(`${weekIdx}_${taskIdx}`)) {
            achievements.push(`Roadmap milestone: Week ${weekIdx + 1} - ${task}`);
          }
        });
      });
    }

    if (achievements.length === 0) {
      achievements.push("Setup startup operating profile parameters.");
    }

    // 2. Missed / Pending Tasks
    const missedTasks = [];
    if (roadmap && roadmap.steps) {
      const completedSet = new Set(roadmap.completedTasks || []);
      roadmap.steps.forEach((step, weekIdx) => {
        step.tasks.forEach((task, taskIdx) => {
          if (!completedSet.has(`${weekIdx}_${taskIdx}`)) {
            // If it's week 1 or 2, and we have tasks uncompleted, they are "pending/missed"
            if (weekIdx < 2) {
              missedTasks.push(`Roadmap task: Week ${weekIdx + 1} - ${task}`);
            }
          }
        });
      });
    }
    if (missedTasks.length === 0) {
      missedTasks.push("No urgent roadmap items missed this week.");
    }

    // 3. Compliance Risks
    const complianceRisks = [];
    complianceItems.forEach(item => {
      const isCompleted = userComps.some(uc => uc.complianceItemId.toString() === item._id.toString() && uc.completed);
      if (!isCompleted) {
        if (item.title.toLowerCase().includes('founders agreement')) {
          complianceRisks.push(`Missing Founders Agreement: Critical regulatory risk for early-stage equity splits.`);
        } else if (item.title.toLowerCase().includes('dpiit')) {
          complianceRisks.push(`Missing DPIIT recognition: Excludes startup from government tax holiday and patent benefits.`);
        } else if (item.title.toLowerCase().includes('gst')) {
          complianceRisks.push(`Missing GSTIN registration: Invoices cannot be legally cleared for enterprise clients.`);
        } else {
          complianceRisks.push(`Pending item: ${item.title} (Authority: ${item.authority || 'Internal'})`);
        }
      }
    });

    if (complianceRisks.length === 0) {
      complianceRisks.push("Excellent compliance health! No immediate risks identified.");
    }

    // 4. Funding Opportunities
    const enriched = OpportunityService.getEnrichedOpportunities(user, opportunities);
    const eligibleOps = enriched.filter(e => e.eligibilityMatch?.status === 'Eligible' && !e.applied);
    
    // Sort by V2 score (relevance) or funding
    const fundingOpportunities = OpportunityService.sortOpportunities(eligibleOps, 'relevance')
      .slice(0, 3)
      .map(op => ({
        id: op._id.toString(),
        title: op.title,
        organization: op.organization,
        fundingAmountText: op.fundingAmountText,
        deadline: op.deadline,
        matchScore: op.matchScore || 85 // default/fallback if V2 not yet run
      }));

    // 5. Recommended Next Actions
    const mappedUserComps = complianceItems.map(item => {
      const match = userComps.find(uc => uc.complianceItemId.toString() === item._id.toString());
      return {
        complianceItemId: item._id,
        completed: match ? match.completed : false
      };
    });
    const recs = RecommendationService.generate(user, complianceItems, mappedUserComps, roadmap, enriched);
    const nextActions = recs.slice(0, 3).map(r => `${r.title} - ${r.description} (${r.priority} Priority)`);

    // Compile new report
    let newReport;
    if (global.isMockDB) {
      newReport = {
        _id: `report_${Date.now()}`,
        userId,
        weekStartDate: startOfWeek,
        achievements,
        missedTasks,
        complianceRisks,
        fundingOpportunities,
        nextActions,
        createdAt: new Date()
      };
      mockDbStore.weeklyReports.push(newReport);
    } else {
      newReport = new WeeklyReport({
        userId,
        weekStartDate: startOfWeek,
        achievements,
        missedTasks,
        complianceRisks,
        fundingOpportunities,
        nextActions
      });
      await newReport.save();
    }

    return newReport;
  }

  static async getHistory(userId) {
    if (global.isMockDB) {
      return mockDbStore.weeklyReports
        .filter(r => r.userId.toString() === userId.toString())
        .sort((a, b) => new Date(b.weekStartDate) - new Date(a.weekStartDate));
    } else {
      return await WeeklyReport.find({ userId }).sort({ weekStartDate: -1 });
    }
  }
}

module.exports = ReviewService;
