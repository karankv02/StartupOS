const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDB } = require('./config/db');
const apiRouter = require('./routes/api');
const { mockDbStore, GovernmentScheme, ComplianceItem, Resource, Opportunity, Notification } = require('./models/Schemas');
const { sampleSchemes, sampleCompliances, sampleResources, sampleOpportunities } = require('./scripts/seed');

// Initialize configuration
dotenv.config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', apiRouter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    mode: global.isMockDB ? 'demo-in-memory' : 'mongodb',
    timestamp: new Date()
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  // Connect to DB
  await connectDB();

  // Handle Seeding (automatic fallback/initial setup helper)
  try {
    if (global.isMockDB) {
      // Seed the mock database store in memory
      mockDbStore.schemes = sampleSchemes.map((s, idx) => ({ ...s, _id: `scheme_${idx + 1}` }));
      mockDbStore.complianceItems = sampleCompliances.map((c, idx) => ({ ...c, _id: `comp_${idx + 1}` }));
      mockDbStore.resources = sampleResources.map((r, idx) => ({ ...r, _id: `res_${idx + 1}` }));
      mockDbStore.opportunities = sampleOpportunities.map((o, idx) => ({ ...o, _id: `opp_${idx + 1}` }));
      mockDbStore.notifications = [];
      console.log('Demo mode loaded: In-memory store successfully initialized with seed data.');
    } else {
      // MongoDB Seeding Check
      const schemeCount = await GovernmentScheme.countDocuments();
      if (schemeCount === 0) {
        console.log('MongoDB collection is empty. Performing automatic seeding...');
        await GovernmentScheme.insertMany(sampleSchemes);
        await ComplianceItem.insertMany(sampleCompliances);
        await Resource.insertMany(sampleResources);
        await Opportunity.insertMany(sampleOpportunities);
        console.log('MongoDB collection successfully seeded with default data.');
      } else {
        const oppCount = await Opportunity.countDocuments();
        if (oppCount === 0) {
          console.log('Opportunities collection is empty. Seeding opportunities...');
          await Opportunity.insertMany(sampleOpportunities);
        }
        console.log('MongoDB data detected. Skipping automatic seed.');
      }
    }
  } catch (err) {
    console.error('Warning: Error during automatic seed check:', err.message);
  }

  // Start Server
  app.listen(PORT, () => {
    console.log(`🚀 StartupOS AI Server listening on port ${PORT}`);
    console.log(`API base route: http://localhost:${PORT}/api`);
  });
};

startServer();
