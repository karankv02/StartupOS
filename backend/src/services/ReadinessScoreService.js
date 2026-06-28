/**
 * ReadinessScoreService
 * Calculates a dynamic Readiness Score (0-100) across 5 categories:
 * - Legal & Compliance (20 pts)
 * - Product Development (20 pts)
 * - Customer Validation (20 pts)
 * - Funding Readiness (20 pts)
 * - Growth & Marketing (20 pts)
 */
class ReadinessScoreService {
  static calculate(user, complianceItems, userComplianceItems, roadmap) {
    const stage = user.startupStage || 'Idea';
    
    // 1. Legal & Compliance Score (Max 20)
    const totalCompliance = complianceItems.length;
    const completedCompliance = userComplianceItems.filter(c => c.completed).length;
    const complianceScore = totalCompliance > 0 
      ? Math.round((completedCompliance / totalCompliance) * 20) 
      : 0;

    // 2. Product Development Score (Max 20)
    const stageScores = {
      'Idea': 2,
      'Validation': 4,
      'MVP': 6,
      'Early Revenue': 8,
      'Growth': 10
    };
    const productStageScore = stageScores[stage] || 2;
    
    let roadmapCompletionScore = 0;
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
      
      roadmapCompletionScore = totalTasks > 0
        ? Math.round((completedTasksCount / totalTasks) * 10)
        : 0;
    }
    const productScore = productStageScore + roadmapCompletionScore;

    // 3. Customer Validation Score (Max 20)
    const customerStageScores = {
      'Idea': 2,
      'Validation': 5,
      'MVP': 7,
      'Early Revenue': 9,
      'Growth': 10
    };
    const customerStageScore = customerStageScores[stage] || 2;
    
    let customerCountScore = 0;
    const count = user.customerCount || 0;
    if (count > 50) {
      customerCountScore = 6;
    } else if (count > 10) {
      customerCountScore = 4;
    } else if (count > 0) {
      customerCountScore = 2;
    }
    
    const websiteScore = user.website ? 4 : 0;
    const customerValidationScore = customerStageScore + customerCountScore + websiteScore;

    // 4. Funding Readiness Score (Max 20)
    const fundingHistoryScore = (user.fundingRaised || 0) > 0 ? 6 : 0;
    const teamSizeScore = (user.teamSize || 1) > 1 ? 4 : 1;
    
    // Check if DPIIT compliance item is completed
    const dpiitItem = complianceItems.find(c => c.title.toLowerCase().includes('dpiit'));
    const isDpiitCompleted = dpiitItem 
      ? userComplianceItems.some(uc => uc.complianceItemId.toString() === dpiitItem._id.toString() && uc.completed)
      : false;
      
    let fundingStageScore = 0;
    if (stage === 'Growth' || stage === 'Early Revenue') {
      fundingStageScore = 5;
    } else if (stage === 'MVP') {
      fundingStageScore = 3;
    } else if (stage === 'Validation') {
      fundingStageScore = 1;
    }
    
    const dpiitPoints = isDpiitCompleted ? 5 : 0;
    const fundingScore = fundingHistoryScore + teamSizeScore + fundingStageScore + dpiitPoints;

    // 5. Growth & Marketing Score (Max 20)
    let revenueScore = 0;
    const revenue = user.monthlyRevenue || 0;
    if (revenue > 500000) {
      revenueScore = 8;
    } else if (revenue > 100000) {
      revenueScore = 6;
    } else if (revenue > 0) {
      revenueScore = 4;
    }
    
    let growthScaleScore = 0;
    if (count > 500) {
      growthScaleScore = 6;
    } else if (count > 100) {
      growthScaleScore = 4;
    } else if (count > 10) {
      growthScaleScore = 2;
    }
    
    let modelSetupScore = 0;
    if (user.businessModel && user.website) {
      modelSetupScore = 6;
    } else if (user.businessModel || user.website) {
      modelSetupScore = 3;
    }
    const growthScore = revenueScore + growthScaleScore + modelSetupScore;

    const overall = complianceScore + productScore + customerValidationScore + fundingScore + growthScore;
    
    // Recommendations specific to score improvements
    const recommendations = [];
    if (completedCompliance < totalCompliance) {
      recommendations.push('Complete pending compliance checklist items to reduce regulatory risks.');
    }
    if (productStageScore < 10 && roadmapCompletionScore < 8) {
      recommendations.push('Execute weekly tasks in your custom Roadmap to progress your product stage.');
    }
    if (!user.website) {
      recommendations.push('Add your company website in Profile settings to establish digital validity.');
    }
    if (user.customerCount === 0) {
      recommendations.push('Conduct customer validation interviews and update user counts.');
    }
    if (!isDpiitCompleted) {
      recommendations.push('Complete Startup India DPIIT recognition to unlock grant and funding options.');
    }
    if (!user.businessModel) {
      recommendations.push('Specify your business model (e.g. SaaS, B2B, B2C) to target funding readiness.');
    }

    return {
      overall: Math.min(100, overall),
      categories: {
        legalCompliance: { score: complianceScore, max: 20 },
        productDev: { score: productScore, max: 20 },
        customerValidation: { score: customerValidationScore, max: 20 },
        fundingReadiness: { score: fundingScore, max: 20 },
        growthMarketing: { score: growthScore, max: 20 }
      },
      recommendations: recommendations.slice(0, 3)
    };
  }
}

module.exports = ReadinessScoreService;
