const logger = require("../utils/logger");
const { logActivity, getActivitiesByGroup } = require("../services/activityService");

// Log activity
async function createActivity(req, res) {
  try {
    const { group_id, user_id, action, details } = req.body;
    const activity = await logActivity(group_id, user_id, action, details);

    logger.info({ group_id, user_id, action }, "Activity logged");
    res.status(201).json({ message: "Activity logged", activity });
  } catch (err) {
    logger.error(err, "Failed to log activity");
    res.status(400).json({ message: err.message });
  }
}

// List activities for a group
async function listActivities(req, res) {
  try {
    const { group_id } = req.params;
    const activities = await getActivitiesByGroup(group_id);

    logger.info({ group_id, count: activities.length }, "Fetched group activities");
    res.status(200).json({ activities });
  } catch (err) {
    logger.error(err, "Failed to list activities");
    res.status(400).json({ message: err.message });
  }
}

module.exports = { createActivity, listActivities };
