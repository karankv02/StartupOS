/**
 * RecommendationService
 * Audits a founder's profile, compliance list, and roadmap status,
 * outputting prioritized, actionable next steps.
 */
class RecommendationService {
  static generate(user, complianceItems, userComplianceItems, roadmap, opportunities = []) {
    const recommendations = [];

    // Helper to check if a compliance item is completed
    const isComplied = (titleKeyword) => {
      const item = complianceItems.find(c => c.title.toLowerCase().includes(titleKeyword.toLowerCase()));
      if (!item) return true; // Treat as completed if the item doesn't exist to avoid false recommendations
      const comp = userComplianceItems.find(uc => uc.complianceItemId.toString() === item._id.toString());
      return comp ? comp.completed : false;
    };

    const stage = (user.startupStage || 'Idea').trim();

    // 1. High Priority Legal & Compliance Recommendations
    if (!isComplied('founders agreement')) {
      recommendations.push({
        id: 'rec_founders_agreement',
        title: 'Draft Founders Agreement',
        description: 'Define vesting schedules, equity splits, and intellectual property transfers.',
        benefits: ['Avoid future equity disputes', 'Secure IP under company control', 'Standard investor due diligence check'],
        estimatedTime: '60 minutes',
        priority: 'High',
        actionTab: 'compliance',
        buttonText: 'Check Checklist'
      });
    }

    if (!isComplied('dpiit')) {
      recommendations.push({
        id: 'rec_dpiit_recognition',
        title: 'Apply for Startup India DPIIT Recognition',
        description: 'Get officially recognized by the Indian government to unlock tax exemptions and fast-track patents.',
        benefits: ['Income tax exemption eligibility', '80% rebate on patent filings', 'Relaxed public procurement norms'],
        estimatedTime: '20 minutes',
        priority: 'High',
        actionTab: 'compliance',
        buttonText: 'Start Recognition'
      });
    }

    if (['MVP', 'Early Revenue', 'Growth'].includes(stage) && !isComplied('gst')) {
      recommendations.push({
        id: 'rec_gst_registration',
        title: 'Complete GST Registration',
        description: 'Register for GSTIN to legally invoice corporate clients and clear commercial audit requirements.',
        benefits: ['Allows interstate sales & trading', 'Input tax credit recovery', 'Enables payment gateway integration'],
        estimatedTime: '30 minutes',
        priority: 'High',
        actionTab: 'compliance',
        buttonText: 'Check GST steps'
      });
    }

    if (['MVP', 'Early Revenue', 'Growth'].includes(stage) && !isComplied('trademark')) {
      recommendations.push({
        id: 'rec_trademark_filing',
        title: 'File Trademark Protection (TM)',
        description: 'Secure your brand name and logo from intellectual property copying.',
        benefits: ['Protects branding elements', 'Creates valuable intangible assets', 'Prevents clone websites'],
        estimatedTime: '45 minutes',
        priority: 'Medium',
        actionTab: 'compliance',
        buttonText: 'Secure Brand'
      });
    }

    // 2. Profile Optimization Recommendations (Founder Profile Intelligence)
    if (!user.website || user.website.trim() === '') {
      recommendations.push({
        id: 'rec_profile_website',
        title: 'Define Digital Presence',
        description: 'Add your company landing page or website domain to your founder profile.',
        benefits: ['Increases credibility for grant audits', 'Enables opportunity algorithms to double-check matching', 'Public validation check'],
        estimatedTime: '5 minutes',
        priority: 'Low',
        actionTab: 'settings',
        buttonText: 'Configure Website'
      });
    }

    if (!user.businessModel || user.businessModel.trim() === '') {
      recommendations.push({
        id: 'rec_profile_business_model',
        title: 'Refine Core Revenue Model',
        description: 'Set your primary business monetization system in Settings (e.g. SaaS, B2B marketplace).',
        benefits: ['Tailors custom week roadmap targets', 'Calibrates investor match compatibility checks'],
        estimatedTime: '10 minutes',
        priority: 'Medium',
        actionTab: 'settings',
        buttonText: 'Set Business Model'
      });
    }

    if ((user.teamSize || 1) === 1) {
      recommendations.push({
        id: 'rec_team_co_founders',
        title: 'Recruit Co-Founders & Core Team',
        description: 'Expand your team size. Single-founder startups have a lower eligibility rating for major accelerators.',
        benefits: ['Distributes execution pressure', 'Meets eligibility requirements for top accelerator cohorts'],
        estimatedTime: '45 minutes',
        priority: 'Medium',
        actionTab: 'roadmap',
        buttonText: 'View Team Tasks'
      });
    }

    if ((user.customerCount || 0) === 0 && ['Idea', 'Validation'].includes(stage)) {
      recommendations.push({
        id: 'rec_customer_interviews',
        title: 'Conduct Customer Validation Calls',
        description: 'Speak to 10 target users in your industry vertical to review the core problem.',
        benefits: ['Verifies problem assumptions before building', 'Discovers design friction points early'],
        estimatedTime: '120 minutes',
        priority: 'High',
        actionTab: 'roadmap',
        buttonText: 'Check Roadmap'
      });
    }

    // 3. Dynamic Opportunity Recommendations
    const eligibleUnapplied = opportunities.filter(
      op => op.eligibilityMatch?.status === 'Eligible' && !op.applied
    );
    if (eligibleUnapplied.length > 0) {
      const topOp = eligibleUnapplied[0];
      recommendations.push({
        id: `rec_apply_opportunity_${topOp._id}`,
        title: `Apply for ${topOp.title}`,
        description: `Your profile matches the eligibility criteria. Get funded or supported by ${topOp.organization}.`,
        benefits: [
          `Access to ${topOp.fundingAmountText || 'funding/support'}`,
          'Cohort mentorship & networking opportunities',
          'Government/Corporate backing validation'
        ],
        estimatedTime: '40 minutes',
        priority: 'High',
        actionTab: 'opportunities',
        buttonText: 'Apply Now'
      });
    }

    // Default recommendation if checklist is already perfect
    if (recommendations.length === 0) {
      recommendations.push({
        id: 'rec_all_clear',
        title: 'All Critical Actions Completed!',
        description: 'You have cleared all immediate startup checkpoints. Check your roadmap for weekly tasks.',
        benefits: ['Regulatory audit risk is extremely low', 'Maximum eligibility across matching grants active'],
        estimatedTime: '5 minutes',
        priority: 'Low',
        actionTab: 'roadmap',
        buttonText: 'Check Roadmap'
      });
    }

    // Sort: High priority first, then Medium, then Low
    const priorityOrder = { 'High': 3, 'Medium': 2, 'Low': 1 };
    return recommendations.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);
  }
}

module.exports = RecommendationService;
