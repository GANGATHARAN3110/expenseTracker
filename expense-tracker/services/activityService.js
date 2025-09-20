const pool = require("../config/db");

/**
 * Add an activity entry
 */
async function addActivity(group_id, user_id, type, reference_id = null) {
  const [result] = await pool.query(
    `INSERT INTO activities (group_id, user_id, type, reference_id)
     VALUES (?, ?, ?, ?)`,
    [group_id, user_id, type, reference_id]
  );

  return {
    activity_id: result.insertId,
    group_id,
    user_id,
    type,
    reference_id,
  };
}

/**
 * List all activities for a group
 */
async function getGroupActivities(group_id) {
  const [rows] = await pool.query(
    `SELECT a.*, u.username 
     FROM activities a
     JOIN users u ON a.user_id = u.user_id
     WHERE a.group_id = ?
     ORDER BY a.created_at DESC`,
    [group_id]
  );

  return rows;
}

module.exports = {
  addActivity,
  getGroupActivities,
};
