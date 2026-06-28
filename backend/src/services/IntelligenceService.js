const { Opportunity, mockDbStore } = require('../models/Schemas');

class IntelligenceService {
  static parseCSV(csvText) {
    const lines = csvText.split(/\r?\n/);
    if (lines.length < 2) return [];
    
    // Parse headers, mapping names like 'name'/'title' and 'type'/'opportunityType'
    const headers = lines[0].split(',').map(h => h.trim().replace(/^["']|["']$/g, ''));
    
    const results = [];
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      const values = [];
      let currentVal = '';
      let insideQuote = false;
      for (let j = 0; j < line.length; j++) {
        const char = line[j];
        if (char === '"' || char === "'") {
          insideQuote = !insideQuote;
        } else if (char === ',' && !insideQuote) {
          values.push(currentVal.trim().replace(/^["']|["']$/g, ''));
          currentVal = '';
        } else {
          currentVal += char;
        }
      }
      values.push(currentVal.trim().replace(/^["']|["']$/g, ''));
      
      const row = {};
      headers.forEach((header, index) => {
        let val = values[index] || '';
        let key = header;
        // Map common field names for flexibility
        if (header === 'title') key = 'name';
        if (header === 'opportunityType') key = 'type';
        if (header === 'industries') key = 'industryFocus';
        if (header === 'stages') key = 'startupStages';
        
        // Parse fields
        if (['industryfocus', 'industryFocus', 'startupstages', 'startupStages', 'benefits'].includes(key)) {
          row[key] = val ? val.split(';').map(item => item.trim()) : [];
        } else if (['requiresdpiit', 'requiresDPIIT', 'requiresincubator', 'requiresIncubator'].includes(key)) {
          row[key] = val.toLowerCase() === 'true';
        } else if (['minimumteamsize', 'minimumTeamSize', 'minimumrevenue', 'minimumRevenue', 'maximumstartupage', 'maximumStartupAge', 'fundingamountnumeric', 'fundingAmountNumeric'].includes(key)) {
          row[key] = Number(val) || 0;
        } else {
          row[key] = val;
        }
      });
      results.push(row);
    }
    return results;
  }

  static async refreshOpportunities() {
    const newFeeds = [
      {
        name: "Startup India Seed Fund Scheme V2",
        organization: "DPIIT",
        description: "Official seed funding pipeline for recognized Indian startups to build product prototypes and early validation models.",
        type: "Government Grant",
        fundingAmount: "₹20,00,000",
        fundingAmountNumeric: 2000000,
        deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 60),
        equityRequirement: "0%",
        website: "https://startupindia.gov.in",
        location: "National",
        state: "National",
        industryFocus: ["General"],
        startupStages: ["Idea", "Validation", "MVP"],
        minimumTeamSize: 2,
        minimumRevenue: 0,
        maximumStartupAge: 2,
        requiresDPIIT: true,
        requiresIncubator: false,
        eligibilitySummary: "Must be a DPIIT-recognized startup incorporated less than 2 years ago with a viable business plan.",
        benefits: ["₹20 Lakhs grant for prototype development", "Up to ₹50 Lakhs for commercialization", "Mentorship access"],
        lastUpdated: new Date()
      },
      {
        name: "Maharashtra Innovation Mission Accelerator",
        organization: "MSINS",
        description: "Fintech, Agritech, and Healthtech cohort Accelerator program supported by the government of Maharashtra.",
        type: "Accelerator",
        fundingAmount: "₹15,00,000",
        fundingAmountNumeric: 1500000,
        deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
        equityRequirement: "0%",
        website: "https://msins.in",
        location: "Maharashtra",
        state: "Maharashtra",
        industryFocus: ["Fintech", "Agritech", "Healthtech", "SaaS"],
        startupStages: ["MVP", "Early Revenue"],
        minimumTeamSize: 2,
        minimumRevenue: 25000,
        maximumStartupAge: 5,
        requiresDPIIT: false,
        requiresIncubator: false,
        eligibilitySummary: "Startups registered in Maharashtra with ready MVP and monthly revenue of ₹25,000+.",
        benefits: ["₹15 Lakhs seed funding grant", "Maharashtra government pilot work orders", "Regulatory sandbox access"],
        lastUpdated: new Date()
      },
      {
        name: "CIIE.CO India Accelerator Program",
        organization: "IIM Ahmedabad",
        description: "Premier incubator and accelerator cohort offering extensive seed investments, corporate networking, and office spacing.",
        type: "Incubator",
        fundingAmount: "₹50,00,000",
        fundingAmountNumeric: 5000000,
        deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 25),
        equityRequirement: "3%",
        website: "https://ciie.co",
        location: "National",
        state: "National",
        industryFocus: ["AI", "SaaS", "Fintech", "Deeptech"],
        startupStages: ["Validation", "MVP"],
        minimumTeamSize: 2,
        minimumRevenue: 0,
        maximumStartupAge: 3,
        requiresDPIIT: false,
        requiresIncubator: true,
        eligibilitySummary: "Pre-seed/seed stage startups looking for deep business scaling support and office spacing.",
        benefits: ["₹50 Lakhs seed investment", "Mentorship from IIM Ahmedabad network", "Office space and cloud credits"],
        lastUpdated: new Date()
      }
    ];

    let insertedCount = 0;

    if (global.isMockDB) {
      newFeeds.forEach(feed => {
        const exists = mockDbStore.opportunities.some(o => 
          (o.name || o.title || '').trim().toLowerCase() === feed.name.trim().toLowerCase() &&
          (o.organization || '').trim().toLowerCase() === feed.organization.trim().toLowerCase()
        );
        if (!exists) {
          const newOp = {
            ...feed,
            title: feed.name,
            opportunityType: feed.type,
            fundingAmountText: feed.fundingAmount,
            _id: `opp_ingest_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
            lastUpdated: new Date()
          };
          mockDbStore.opportunities.push(newOp);
          insertedCount++;
        }
      });
    } else {
      for (const feed of newFeeds) {
        const exists = await Opportunity.findOne({
          $or: [
            { name: feed.name, organization: feed.organization },
            { title: feed.name, organization: feed.organization }
          ]
        });
        if (!exists) {
          const newOp = new Opportunity({
            ...feed,
            title: feed.name,
            opportunityType: feed.type,
            fundingAmountText: feed.fundingAmount,
            lastUpdated: new Date()
          });
          await newOp.save();
          insertedCount++;
        }
      }
    }

    return {
      success: true,
      insertedCount,
      timestamp: new Date(),
      message: `Ecosystem databases parsed successfully. Added ${insertedCount} new opportunities.`
    };
  }

  static async bulkImport(data) {
    let opportunitiesList = [];
    if (typeof data === 'string') {
      const trimmed = data.trim();
      if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
        opportunitiesList = JSON.parse(trimmed);
        if (!Array.isArray(opportunitiesList)) {
          opportunitiesList = [opportunitiesList];
        }
      } else {
        opportunitiesList = this.parseCSV(trimmed);
      }
    } else if (Array.isArray(data)) {
      opportunitiesList = data;
    } else {
      throw new Error("Invalid data format for bulk import");
    }

    const imported = [];

    if (global.isMockDB) {
      opportunitiesList.forEach((op, index) => {
        const opName = op.name || op.title || 'Unnamed Opportunity';
        const opOrg = op.organization || 'Ecosystem Partner';
        
        // Duplicate Check
        const exists = mockDbStore.opportunities.some(o => 
          (o.name || o.title || '').trim().toLowerCase() === opName.trim().toLowerCase() && 
          (o.organization || '').trim().toLowerCase() === opOrg.trim().toLowerCase()
        );
        
        if (!exists) {
          const newOp = {
            _id: `opp_import_${Date.now()}_${index}`,
            name: opName,
            title: opName,
            organization: opOrg,
            type: op.type || op.opportunityType || 'Government Grant',
            opportunityType: op.type || op.opportunityType || 'Government Grant',
            description: op.description || 'No description provided.',
            fundingAmount: op.fundingAmount || op.fundingAmountText || '0',
            fundingAmountText: op.fundingAmount || op.fundingAmountText || '0',
            fundingAmountNumeric: Number(op.fundingAmountNumeric) || (Number(op.fundingAmount) ? Number(op.fundingAmount) : 0),
            equityRequirement: op.equityRequirement || '0%',
            location: op.location || op.state || 'National',
            state: op.state || op.location || 'National',
            industryFocus: op.industryFocus || op.industries || op.eligibilityCriteria?.industries || [],
            startupStages: op.startupStages || op.stages || op.eligibilityCriteria?.stages || [],
            minimumTeamSize: Number(op.minimumTeamSize) || op.eligibilityCriteria?.minTeamSize || 0,
            minimumRevenue: Number(op.minimumRevenue) || op.eligibilityCriteria?.minRevenue || 0,
            maximumStartupAge: Number(op.maximumStartupAge) || 0,
            requiresDPIIT: Boolean(op.requiresDPIIT) || false,
            requiresIncubator: Boolean(op.requiresIncubator) || false,
            deadline: op.deadline ? new Date(op.deadline) : new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
            website: op.website || '',
            applicationLink: op.applicationLink || '',
            eligibilitySummary: op.eligibilitySummary || '',
            benefits: op.benefits || [],
            lastUpdated: new Date()
          };
          mockDbStore.opportunities.push(newOp);
          imported.push(newOp);
        }
      });
    } else {
      for (const op of opportunitiesList) {
        const opName = op.name || op.title || 'Unnamed Opportunity';
        const opOrg = op.organization || 'Ecosystem Partner';

        // Duplicate Check
        const exists = await Opportunity.findOne({
          $or: [
            { name: opName, organization: opOrg },
            { title: opName, organization: opOrg }
          ]
        });

        if (!exists) {
          const newOp = new Opportunity({
            name: opName,
            title: opName,
            organization: opOrg,
            type: op.type || op.opportunityType || 'Government Grant',
            opportunityType: op.type || op.opportunityType || 'Government Grant',
            description: op.description || 'No description provided.',
            fundingAmount: op.fundingAmount || op.fundingAmountText || '0',
            fundingAmountText: op.fundingAmount || op.fundingAmountText || '0',
            fundingAmountNumeric: Number(op.fundingAmountNumeric) || (Number(op.fundingAmount) ? Number(op.fundingAmount) : 0),
            equityRequirement: op.equityRequirement || '0%',
            location: op.location || op.state || 'National',
            state: op.state || op.location || 'National',
            industryFocus: op.industryFocus || op.industries || [],
            startupStages: op.startupStages || op.stages || [],
            minimumTeamSize: Number(op.minimumTeamSize) || 0,
            minimumRevenue: Number(op.minimumRevenue) || 0,
            maximumStartupAge: Number(op.maximumStartupAge) || 0,
            requiresDPIIT: Boolean(op.requiresDPIIT) || false,
            requiresIncubator: Boolean(op.requiresIncubator) || false,
            deadline: op.deadline ? new Date(op.deadline) : new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
            website: op.website || '',
            applicationLink: op.applicationLink || '',
            eligibilitySummary: op.eligibilitySummary || '',
            benefits: op.benefits || [],
            lastUpdated: new Date()
          });
          await newOp.save();
          imported.push(newOp);
        }
      }
    }

    return imported;
  }
}

module.exports = IntelligenceService;
