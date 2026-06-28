/**
 * OpportunityService V2
 * Matches startup profiles against programs (grants, accelerators, hackathons)
 * and calculates dynamic eligibility status + match reasons + 0-100 match score.
 */
class OpportunityService {
  static matchOpportunity(user, opportunity) {
    const userState = (user.state || '').trim().toLowerCase();
    const userStage = (user.startupStage || 'Idea').trim().toLowerCase();
    const userIndustry = (user.industry || '').trim().toLowerCase();
    const userRevenue = user.monthlyRevenue || 0;
    const userTeamSize = user.teamSize || 1;
    const userAgeYears = (user.startupAge || 0) / 12; // user.startupAge is in months
    const userDpiit = user.dpiitRecognized || false;
    const userIncubated = user.isIncubated || false;

    // Normalizing opportunity eligibility properties
    const opState = (opportunity.state || 'National').trim().toLowerCase();
    const allowedStages = (opportunity.startupStages || []).map(s => s.trim().toLowerCase());
    const allowedIndustries = (opportunity.industryFocus || []).map(i => i.trim().toLowerCase());
    const minRevenue = opportunity.minimumRevenue || 0;
    const minTeamSize = opportunity.minimumTeamSize || 0;
    const maxAgeYears = opportunity.maximumStartupAge || 0;
    const reqDpiit = opportunity.requiresDPIIT || false;
    const reqIncubator = opportunity.requiresIncubator || false;

    let status = 'Eligible';
    let reason = 'Your startup fits all criteria for this program.';
    const matchReasons = [];
    
    // Scoring Weights:
    // 1. State: 20 pts
    // 2. Stage: 20 pts
    // 3. Industry: 20 pts
    // 4. Revenue: 10 pts
    // 5. Team Size: 10 pts
    // 6. DPIIT: 10 pts
    // 7. Incubator: 10 pts
    let statePts = 0;
    let stagePts = 0;
    let industryPts = 0;
    let revenuePts = 0;
    let teamPts = 0;
    let dpiitPts = 0;
    let incubatorPts = 0;

    let isDisqualified = false;

    // 1. State Check (20 pts)
    if (opState === 'national' || opState === '') {
      statePts = 20;
      matchReasons.push('National eligibility - open to all states.');
    } else if (userState !== '' && opState === userState) {
      statePts = 20;
      matchReasons.push(`State matches: both located in ${opportunity.state || opState}.`);
    } else if (userState !== '' && opState !== userState) {
      statePts = 0;
      isDisqualified = true;
      reason = `Restricted to startups in ${opportunity.state || opState}. Your startup is in ${user.state || 'another state'}.`;
      matchReasons.push(`Mismatched state location (restricted to ${opportunity.state || opState})`);
    } else {
      statePts = 10;
      matchReasons.push(`Requires registration in ${opportunity.state || opState}.`);
    }

    // 2. Stage Check (20 pts)
    const stageOrder = ['idea', 'validation', 'mvp', 'early revenue', 'growth', 'scale'];
    const userStageIdx = stageOrder.indexOf(userStage);

    if (allowedStages.length === 0) {
      stagePts = 20;
      matchReasons.push(`Applies to all startup stages.`);
    } else if (allowedStages.includes(userStage)) {
      stagePts = 20;
      matchReasons.push(`Startup stage (${user.startupStage}) matches target focus.`);
    } else {
      const minAllowedIdx = Math.min(...allowedStages.map(s => stageOrder.indexOf(s)));
      if (userStageIdx < minAllowedIdx) {
        // User stage is earlier than allowed
        stagePts = 10;
        if (status === 'Eligible') {
          status = 'Possibly Eligible';
          reason = `Targets later stages (${opportunity.startupStages.join(', ')}). You are at the ${user.startupStage} stage.`;
        }
        matchReasons.push(`Current stage (${user.startupStage}) is earlier than required (${opportunity.startupStages.join(', ')})`);
      } else {
        // User stage is more advanced than allowed
        stagePts = 0;
        isDisqualified = true;
        reason = `Designed for early stages (${opportunity.startupStages.join(', ')}). Your venture is already at ${user.startupStage}.`;
        matchReasons.push(`Startup stage is too advanced for this early program`);
      }
    }

    // 3. Industry Focus Check (20 pts)
    if (allowedIndustries.length === 0 || allowedIndustries.includes('general')) {
      industryPts = 20;
      matchReasons.push('Broad sector eligibility - open to all industries.');
    } else if (userIndustry) {
      const isIndustryMatch = allowedIndustries.some(ind => userIndustry.includes(ind) || ind.includes(userIndustry));
      if (isIndustryMatch) {
        industryPts = 20;
        matchReasons.push(`Perfect sector match for ${user.industry}.`);
      } else {
        industryPts = 5;
        if (status === 'Eligible') {
          status = 'Possibly Eligible';
          reason = `Focuses on ${opportunity.industryFocus.join(', ')}. Startups in ${user.industry} may face lower priority.`;
        }
        matchReasons.push(`Outside primary sector focus (${opportunity.industryFocus.join(', ')})`);
      }
    } else {
      industryPts = 10;
      matchReasons.push(`Targets industries: ${opportunity.industryFocus.join(', ')}.`);
    }

    // 4. Revenue Check (10 pts)
    if (minRevenue === 0) {
      revenuePts = 10;
      matchReasons.push('No minimum revenue threshold required.');
    } else if (userRevenue >= minRevenue) {
      revenuePts = 10;
      matchReasons.push(`Monthly revenue (₹${userRevenue.toLocaleString()}) meets threshold (₹${minRevenue.toLocaleString()}).`);
    } else {
      revenuePts = 0;
      isDisqualified = true;
      reason = `Requires minimum revenue of ₹${minRevenue.toLocaleString()}/mo. Yours is ₹${userRevenue.toLocaleString()}/mo.`;
      matchReasons.push(`Revenue below program threshold of ₹${minRevenue.toLocaleString()}`);
    }

    // 5. Team Size Check (10 pts)
    if (userTeamSize >= minTeamSize) {
      teamPts = 10;
      if (minTeamSize > 0) {
        matchReasons.push(`Team size (${userTeamSize}) meets minimum threshold (${minTeamSize}).`);
      } else {
        matchReasons.push('No minimum team size required.');
      }
    } else {
      teamPts = 5;
      if (status === 'Eligible') {
        status = 'Possibly Eligible';
        reason = `Requires at least ${minTeamSize} team members. Your team size is currently ${userTeamSize}.`;
      }
      matchReasons.push(`Team size is below the recommended minimum of ${minTeamSize}`);
    }

    // 6. Startup Age Check (Disqualification if too old)
    if (maxAgeYears === 0) {
      matchReasons.push('No maximum startup age limit.');
    } else if (userAgeYears <= maxAgeYears) {
      matchReasons.push(`Startup age (${userAgeYears.toFixed(1)} yrs) is within limits (max ${maxAgeYears} yrs).`);
    } else {
      isDisqualified = true;
      reason = `Startup age exceeds the limit of ${maxAgeYears} years (your startup is ${userAgeYears.toFixed(1)} years old).`;
      matchReasons.push(`Age limit exceeded (restricted to ${maxAgeYears} years)`);
    }

    // 7. DPIIT Check (10 pts)
    if (!reqDpiit) {
      dpiitPts = 10;
    } else if (userDpiit) {
      dpiitPts = 10;
      matchReasons.push('Has required DPIIT recognition.');
    } else {
      dpiitPts = 2;
      if (status === 'Eligible') {
        status = 'Possibly Eligible';
        reason = 'Requires DPIIT recognition. Obtain Startup India recognition to qualify.';
      }
      matchReasons.push('Requires DPIIT recognition');
    }

    // 8. Incubator Check (10 pts)
    if (!reqIncubator) {
      incubatorPts = 10;
    } else if (userIncubated) {
      incubatorPts = 10;
      matchReasons.push('Incubated in a recognized startup center.');
    } else {
      incubatorPts = 2;
      if (status === 'Eligible') {
        status = 'Possibly Eligible';
        reason = 'Requires affiliation with a recognized business incubator.';
      }
      matchReasons.push('Requires incubator registration');
    }

    let score = statePts + stagePts + industryPts + revenuePts + teamPts + dpiitPts + incubatorPts;

    if (isDisqualified) {
      status = 'Not Eligible';
      score = Math.min(score, 30); // Cap score to max 30 if disqualified
    }

    return {
      status,
      reason,
      matchScore: score,
      matchReasons: matchReasons.slice(0, 4)
    };
  }

  static getEnrichedOpportunities(user, opportunities) {
    const savedSet = new Set(user.savedOpportunities || []);
    const appliedSet = new Set(user.appliedOpportunities || []);

    return opportunities.map(op => {
      const match = this.matchOpportunity(user, op);
      const opObj = op.toObject ? op.toObject() : op;
      const idStr = opObj._id ? opObj._id.toString() : '';

      return {
        ...opObj,
        eligibilityMatch: match,
        matchScore: match.matchScore,
        matchReasons: match.matchReasons,
        saved: savedSet.has(idStr),
        applied: appliedSet.has(idStr)
      };
    });
  }

  static sortOpportunities(opportunities, sortBy) {
    return [...opportunities].sort((a, b) => {
      if (sortBy === 'deadline') {
        return new Date(a.deadline) - new Date(b.deadline);
      }
      if (sortBy === 'fundingAmount') {
        // High to low (fall back to numeric for math sort)
        const amtA = a.fundingAmountNumeric || 0;
        const amtB = b.fundingAmountNumeric || 0;
        return amtB - amtA;
      }
      if (sortBy === 'relevance') {
        // Sort by Match Score (high to low)
        const scoreA = a.matchScore || 0;
        const scoreB = b.matchScore || 0;
        if (scoreA !== scoreB) return scoreB - scoreA;
        return new Date(a.deadline) - new Date(b.deadline); // Sub-sort by deadline
      }
      return 0;
    });
  }

  static getEligibleOpportunities(user, opportunities) {
    const enriched = this.getEnrichedOpportunities(user, opportunities);
    return enriched.filter(op => op.eligibilityMatch?.status === 'Eligible' || op.eligibilityMatch?.status === 'Possibly Eligible');
  }

  static getMatchScore(user, opportunity) {
    const match = this.matchOpportunity(user, opportunity);
    return match.matchScore;
  }

  static getUpcomingDeadlines(opportunities, days = 30) {
    const thresholdDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    return opportunities
      .filter(op => {
        const d = new Date(op.deadline);
        return d >= new Date() && d <= thresholdDate && !op.isArchived;
      })
      .sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
  }

  static getRecommendedPrograms(user, opportunities) {
    const enriched = this.getEnrichedOpportunities(user, opportunities);
    return enriched
      .filter(op => !op.isArchived && op.eligibilityMatch?.status !== 'Not Eligible')
      .sort((a, b) => b.matchScore - a.matchScore);
  }
}

module.exports = OpportunityService;
