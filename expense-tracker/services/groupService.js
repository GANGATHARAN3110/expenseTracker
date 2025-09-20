const pool = require("../config/db");

/**
 * Create a new group
 * Prevents duplicate group names for the same user
 */
async function createGroup(name, type, created_by) {
  // Check if a group with the same name already exists for this user
  const [existing] = await pool.query(
    "SELECT * FROM expense_groups WHERE name = ? AND created_by = ?",
    [name, created_by]
  );

  if (existing.length > 0) {
    throw new Error("You already have a group with this name");
  }

  const [result] = await pool.query(
    `INSERT INTO expense_groups (name, type, created_by) VALUES (?, ?, ?)`,
    [name, type, created_by]
  );

  return {
    group_id: result.insertId,
    name,
    type,
    created_by,
  };
}

/**
 * Get all groups for a user
 */
async function getGroupsByUser(user_id) {
  const [rows] = await pool.query(
    `SELECT g.* 
     FROM expense_groups g
     JOIN group_members gm ON g.group_id = gm.group_id
     WHERE gm.user_id = ? OR g.created_by = ? 
     ORDER BY g.created_at DESC`,
    [user_id, user_id]
  );
  return rows;
}

/**
 * Get single group by id
 */
async function getGroupById(group_id) {
  const [rows] = await pool.query(
    `SELECT * FROM expense_groups WHERE group_id = ?`,
    [group_id]
  );
  return rows[0];
}

/**
 * Update group details
 */
async function updateGroup(group_id, name, type) {
  await pool.query(
    `UPDATE expense_groups SET name = ?, type = ? WHERE group_id = ?`,
    [name, type, group_id]
  );
  return { group_id, name, type };
}

/**
 * Delete group
 */
async function deleteGroup(group_id) {
  await pool.query(`DELETE FROM expense_groups WHERE group_id = ?`, [group_id]);
  return { message: "Group deleted successfully" };
}

module.exports = {
  createGroup,
  getGroupsByUser,
  getGroupById,
  updateGroup,
  deleteGroup,
};
