const { Benchmark, User, mockDbStore } = require('../models/Schemas');

// Fallback seed benchmarks if MongoDB is empty/not connected
const fallbackBenchmarks = [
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

class BenchmarkService {
  static async getBenchmark(industry, stage) {
    const cleanInd = (industry || 'SaaS').trim();
    const cleanStage = (stage || 'Idea').trim();

    let benchmark = null;

    if (global.isMockDB) {
      benchmark = mockDbStore.benchmarks.find(
        b => b.industry.toLowerCase() === cleanInd.toLowerCase() && b.stage.toLowerCase() === cleanStage.toLowerCase()
      );
    } else {
      benchmark = await Benchmark.findOne({
        industry: { $regex: new RegExp(`^${cleanInd}$`, 'i') },
        stage: { $regex: new RegExp(`^${cleanStage}$`, 'i') }
      });
    }

    if (!benchmark) {
      // Fallback search
      benchmark = fallbackBenchmarks.find(
        b => b.industry.toLowerCase() === cleanInd.toLowerCase() && b.stage.toLowerCase() === cleanStage.toLowerCase()
      );
    }

    // Double fallback (generic/default cohort if specific industry/stage is not in the seed)
    if (!benchmark) {
      benchmark = {
        industry: cleanInd,
        stage: cleanStage,
        avgTeamSize: 3,
        avgFunding: 500000,
        avgCustomerCount: 15,
        avgReadinessScore: 45
      };
    }

    return benchmark;
  }

  static async compareStartup(user, currentScore) {
    const benchmark = await this.getBenchmark(user.industry, user.startupStage);

    const userTeam = user.teamSize || 1;
    const userFunding = user.fundingRaised || 0;
    const userCustomers = user.customerCount || 0;
    const userScore = currentScore || 35;

    // A simple math model to estimate comparison percentiles
    const calcPercentile = (userVal, avgVal) => {
      if (userVal === 0 && avgVal === 0) return 50;
      if (userVal === 0) return 15;
      if (avgVal === 0) return 75;
      const ratio = userVal / avgVal;
      // standard distribution simulation
      const rawPct = Math.round(50 + (Math.log10(ratio) * 35));
      return Math.min(99, Math.max(5, rawPct));
    };

    const teamPercentile = calcPercentile(userTeam, benchmark.avgTeamSize);
    const fundingPercentile = calcPercentile(userFunding, benchmark.avgFunding);
    const customerPercentile = calcPercentile(userCustomers, benchmark.avgCustomerCount);
    const scorePercentile = calcPercentile(userScore, benchmark.avgReadinessScore);

    // Dynamic messaging
    const summaryText = `You are ahead of ${scorePercentile}% of ${user.industry || 'Tech'} startups in the ${user.startupStage || 'MVP'} stage based on your Startup Readiness Index.`;

    return {
      cohort: {
        industry: benchmark.industry,
        stage: benchmark.stage
      },
      averages: {
        teamSize: benchmark.avgTeamSize,
        funding: benchmark.avgFunding,
        customerCount: benchmark.avgCustomerCount,
        readinessScore: benchmark.avgReadinessScore
      },
      userValues: {
        teamSize: userTeam,
        funding: userFunding,
        customerCount: userCustomers,
        readinessScore: userScore
      },
      percentiles: {
        teamSize: teamPercentile,
        funding: fundingPercentile,
        customerCount: customerPercentile,
        readinessScore: scorePercentile
      },
      summary: summaryText
    };
  }

  // Future-proofing architecture to compute dynamically from actual DB user data
  static async computeRealAverages(industry, stage) {
    if (global.isMockDB) {
      return this.getBenchmark(industry, stage);
    }

    const matches = await User.find({
      industry: { $regex: new RegExp(`^${industry}$`, 'i') },
      startupStage: stage
    });

    if (matches.length < 3) {
      // Not enough data, return seeded values
      return this.getBenchmark(industry, stage);
    }

    const total = matches.length;
    const sumTeam = matches.reduce((acc, u) => acc + (u.teamSize || 1), 0);
    const sumFunding = matches.reduce((acc, u) => acc + (u.fundingRaised || 0), 0);
    const sumCustomers = matches.reduce((acc, u) => acc + (u.customerCount || 0), 0);
    
    // We'd dynamically import ReadinessScoreService to prevent circular dependency
    const { getUserReadinessScore } = require('./ReadinessScoreService');
    let sumScore = 0;
    for (const u of matches) {
      const scoreObj = await getUserReadinessScore(u);
      sumScore += scoreObj.overall;
    }

    return {
      industry,
      stage,
      avgTeamSize: Math.round((sumTeam / total) * 10) / 10,
      avgFunding: Math.round(sumFunding / total),
      avgCustomerCount: Math.round(sumCustomers / total),
      avgReadinessScore: Math.round(sumScore / total)
    };
  }
}

module.exports = BenchmarkService;
