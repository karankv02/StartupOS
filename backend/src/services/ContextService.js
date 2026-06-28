const { ComplianceItem, UserCompliance, Roadmap, Opportunity, mockDbStore } = require('../models/Schemas');

class ContextService {
  static async getFormattedContext(user, currentScore) {
    const userId = user._id;

    // Gather statistics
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

    // Calculations
    const totalComp = complianceItems.length;
    const completedComp = userComps.filter(c => c.completed).length;
    const compProgress = totalComp > 0 ? Math.round((completedComp / totalComp) * 100) : 0;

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

    const savedOps = opportunities
      .filter(o => (user.savedOpportunities || []).includes(o._id.toString()))
      .map(o => o.title)
      .join(', ') || 'None';

    const appliedOps = opportunities
      .filter(o => (user.appliedOpportunities || []).includes(o._id.toString()))
      .map(o => o.title)
      .join(', ') || 'None';

    // Format prompt text block
    const promptBlock = `
---
[START STARTUP CONTEXT MEMORY]
Startup Name: "${user.startupName || 'Unnamed Startup'}"
Industry Sector: "${user.industry || 'Tech'}"
Operating Region: "${user.state || 'National'}"
Operational Stage: "${user.startupStage || 'Idea'} Stage"
Team Size: ${user.teamSize || 1} members
Monthly Revenue: ₹${(user.monthlyRevenue || 0).toLocaleString()}
Customer Count: ${user.customerCount || 0}
Readiness Score: ${currentScore || 35}/100
Compliance Progress: ${compProgress}% completed
Strategic Roadmap Progress: ${roadmapProgress}% completed
Bookmarked Opportunities: [${savedOps}]
Applied Opportunities: [${appliedOps}]
[END STARTUP CONTEXT MEMORY]
---
`;
    return promptBlock;
  }
}

module.exports = ContextService;
