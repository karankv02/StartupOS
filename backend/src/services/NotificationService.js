const { Notification, mockDbStore } = require('../models/Schemas');
const mongoose = require('mongoose');

/**
 * NotificationService
 * Manages fetching, marking read, clearing, and triggering notifications
 * for opportunities, compliance deadlines, readiness improvements, and actions.
 */
class NotificationService {
  static async getNotifications(userId) {
    if (global.isMockDB) {
      return mockDbStore.notifications
        .filter(n => n.userId.toString() === userId.toString())
        .sort((a, b) => b.createdAt - a.createdAt);
    } else {
      return await Notification.find({ userId }).sort({ createdAt: -1 });
    }
  }

  static async createNotification(userId, type, title, message) {
    if (global.isMockDB) {
      const newNotif = {
        _id: new mongoose.Types.ObjectId().toString(),
        userId: userId.toString(),
        type,
        title,
        message,
        read: false,
        createdAt: new Date()
      };
      mockDbStore.notifications.push(newNotif);
      return newNotif;
    } else {
      const newNotif = new Notification({
        userId,
        type,
        title,
        message
      });
      await newNotif.save();
      return newNotif;
    }
  }

  static async markAsRead(userId, notificationId) {
    if (global.isMockDB) {
      if (notificationId === 'all') {
        mockDbStore.notifications.forEach(n => {
          if (n.userId.toString() === userId.toString()) n.read = true;
        });
        return { success: true };
      } else {
        const notif = mockDbStore.notifications.find(
          n => n._id.toString() === notificationId.toString() && n.userId.toString() === userId.toString()
        );
        if (notif) {
          notif.read = true;
          return { success: true };
        }
        return { success: false, message: 'Notification not found' };
      }
    } else {
      if (notificationId === 'all') {
        await Notification.updateMany({ userId }, { read: true });
        return { success: true };
      } else {
        const notif = await Notification.findOneAndUpdate(
          { _id: notificationId, userId },
          { read: true },
          { new: true }
        );
        return { success: !!notif };
      }
    }
  }

  static async clearAll(userId) {
    if (global.isMockDB) {
      mockDbStore.notifications = mockDbStore.notifications.filter(
        n => n.userId.toString() !== userId.toString()
      );
      return { success: true };
    } else {
      await Notification.deleteMany({ userId });
      return { success: true };
    }
  }

  // Helper trigger methods
  static async triggerOpportunityMatch(userId, opTitle) {
    // Check if matching notification already exists to avoid spam
    const existing = await this.getNotifications(userId);
    const hasDuplicate = existing.some(n => n.type === 'opportunity' && n.title.includes(opTitle));
    if (hasDuplicate) return null;

    return await this.createNotification(
      userId,
      'opportunity',
      'New Matching Opportunity',
      `You match the eligibility criteria for: ${opTitle}. Apply early to maximize selection rates.`
    );
  }

  static async triggerReadinessImprovement(userId, oldScore, newScore) {
    if (newScore > oldScore) {
      return await this.createNotification(
        userId,
        'score',
        'Readiness Score Improved!',
        `Congratulations! Your Startup Readiness Score increased from ${oldScore}/100 to ${newScore}/100.`
      );
    }
  }

  static async triggerComplianceDeadline(userId, itemTitle, daysLeft) {
    const timeLabel = daysLeft < 0 ? 'is overdue' : `is due in ${daysLeft} days`;
    const severity = daysLeft < 0 ? 'Urgent: Compliance Overdue' : 'Upcoming Compliance Deadline';
    
    // Avoid creating identical notifications within 24 hours
    const existing = await this.getNotifications(userId);
    const hasRecent = existing.some(
      n => n.type === 'compliance' && n.title === severity && n.message.includes(itemTitle)
    );
    if (hasRecent) return null;

    return await this.createNotification(
      userId,
      'compliance',
      severity,
      `Your milestone "${itemTitle}" ${timeLabel}. Make sure all regulatory documents are submitted.`
    );
  }

  static async triggerActionRecommended(userId, actionTitle) {
    const existing = await this.getNotifications(userId);
    const hasDuplicate = existing.some(n => n.type === 'action' && n.message.includes(actionTitle));
    if (hasDuplicate) return null;

    return await this.createNotification(
      userId,
      'action',
      'Recommended Action Generated',
      `New checklist target generated: "${actionTitle}". Start now to increase your scale speed.`
    );
  }
}

module.exports = NotificationService;
