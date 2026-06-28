const express = require('express');
const router = express.Router();
const { auth, adminOnly } = require('../middleware/auth');
const {
  register,
  login,
  forgotPassword,
  getProfile,
  updateProfile,
  getSchemes,
  getComplianceChecklist,
  toggleComplianceItem,
  getRoadmap,
  toggleRoadmapTask,
  getResources,
  getConversations,
  getChatDetails,
  copilotChat,
  addScheme,
  editScheme,
  deleteScheme,
  addResource,
  deleteResource,
  getOpportunities,
  toggleSaveOpportunity,
  markApplyOpportunity,
  getNotifications,
  markNotificationsRead,
  clearAllNotifications,
  getDashboardAnalytics,
  getActionRecommendations,
  
  // Phase 3 controllers
  getContacts,
  createContact,
  updateContact,
  deleteContact,
  addCrmReminder,
  getWeeklyReviews,
  generateCurrentReview,
  getStartupBenchmarks,
  getPublicProfile,
  refreshOpportunities,
  bulkImportOpportunities,
  createOpportunity,
  updateOpportunity,
  deleteOpportunity,
  getOpportunityAnalytics
} = require('../controllers/controllers');

// Authentication routes
router.post('/auth/register', register);
router.post('/auth/login', login);
router.post('/auth/forgot-password', forgotPassword);
router.get('/auth/profile', auth, getProfile);
router.put('/auth/profile', auth, updateProfile);

// Government Schemes routes
router.get('/schemes', auth, getSchemes);

// Compliance routes
router.get('/compliance', auth, getComplianceChecklist);
router.post('/compliance/toggle', auth, toggleComplianceItem);

// Startup Roadmap routes
router.get('/roadmap', auth, getRoadmap);
router.post('/roadmap/toggle-task', auth, toggleRoadmapTask);

// Opportunities routes
router.get('/opportunities', auth, getOpportunities);
router.post('/opportunities/:id/save', auth, toggleSaveOpportunity);
router.post('/opportunities/:id/apply', auth, markApplyOpportunity);

// Notification routes
router.get('/notifications', auth, getNotifications);
router.post('/notifications/mark-read', auth, markNotificationsRead);
router.post('/notifications/clear-all', auth, clearAllNotifications);

// Analytics & Recommendations routes
router.get('/dashboard/analytics', auth, getDashboardAnalytics);
router.get('/recommendations', auth, getActionRecommendations);

// Resource Hub routes
router.get('/resources', auth, getResources);

// AI Copilot routes
router.get('/copilot/conversations', auth, getConversations);
router.get('/copilot/conversations/:conversationId', auth, getChatDetails);
router.post('/copilot/chat', auth, copilotChat);

// Public Startup Profile (Unprotected)
router.get('/public/profile/:id', getPublicProfile);

// CRM routes
router.get('/crm', auth, getContacts);
router.post('/crm', auth, createContact);
router.put('/crm/:id', auth, updateContact);
router.delete('/crm/:id', auth, deleteContact);
router.post('/crm/:id/reminder', auth, addCrmReminder);

// Review routes
router.get('/reviews', auth, getWeeklyReviews);
router.post('/reviews/generate', auth, generateCurrentReview);

// Benchmark routes
router.get('/benchmarks', auth, getStartupBenchmarks);

// Admin routes (protected)
router.post('/admin/schemes', auth, adminOnly, addScheme);
router.put('/admin/schemes/:id', auth, adminOnly, editScheme);
router.delete('/admin/schemes/:id', auth, adminOnly, deleteScheme);
router.post('/admin/resources', auth, adminOnly, addResource);
router.delete('/admin/resources/:id', auth, adminOnly, deleteResource);
router.post('/admin/opportunities/refresh', auth, adminOnly, refreshOpportunities);
router.post('/admin/opportunities/import', auth, adminOnly, bulkImportOpportunities);
router.post('/admin/opportunities', auth, adminOnly, createOpportunity);
router.put('/admin/opportunities/:id', auth, adminOnly, updateOpportunity);
router.delete('/admin/opportunities/:id', auth, adminOnly, deleteOpportunity);
router.get('/admin/opportunities/analytics', auth, adminOnly, getOpportunityAnalytics);

module.exports = router;
