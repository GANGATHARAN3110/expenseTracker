const pool = require("../config/db");

// ===== Invite/Add a member to a group =====
async function addGroupMember(group_id, invited_email, invited_by) {
  // Check if the user is already invited
  const [existing] = await pool.query(
    "SELECT * FROM group_members WHERE group_id = ? AND invited_email = ?",
    [group_id, invited_email]
  );

  if (existing.length > 0) {
    throw new Error("This user is already invited to the group");
  }

  const [result] = await pool.query(
    `INSERT INTO group_members (group_id, invited_email, invited_by, status) 
     VALUES (?, ?, ?, 'pending')`,
    [group_id, invited_email, invited_by]
  );

  return {
    group_member_id: result.insertId,
    group_id,
    invited_email,
    invited_by,
    status: "pending",
    message: "Invitation created",
  };
}

// ===== Accept or Reject Invitation =====
async function respondToInvite(group_member_id, user_id, status) {
  if (!["accepted", "rejected"].includes(status)) {
    throw new Error("Invalid status");
  }

  await pool.query(
    `UPDATE group_members 
     SET user_id = ?, status = ?, joined_at = IF(?='accepted', NOW(), NULL)
     WHERE group_member_id = ?`,
    [user_id, status, status, group_member_id]
  );

  return { group_member_id, status, user_id };
}

// ===== Remove a group member =====
async function removeGroupMember(group_member_id) {
  await pool.query(
    "DELETE FROM group_members WHERE group_member_id = ?",
    [group_member_id]
  );
  return { message: "Member removed successfully", group_member_id };
}

// ===== Get all members of a group =====
async function getGroupMembers(group_id) {
  const [members] = await pool.query(
    `SELECT gm.group_member_id, gm.invited_email, gm.status, 
            u.user_id, u.username, u.email
     FROM group_members gm
     LEFT JOIN users u ON gm.user_id = u.user_id
     WHERE gm.group_id = ?`,
    [group_id]
  );

  return members;
}

// ===== Update member info (if needed) =====
async function updateGroupMember(group_member_id, data) {
  const fields = [];
  const values = [];

  if (data.status) {
    fields.push("status = ?");
    values.push(data.status);
  }
  if (data.user_id) {
    fields.push("user_id = ?");
    values.push(data.user_id);
  }

  if (fields.length === 0) throw new Error("Nothing to update");

  values.push(group_member_id);

  await pool.query(
    `UPDATE group_members SET ${fields.join(", ")} WHERE group_member_id = ?`,
    values
  );

  return { group_member_id, updated: data };
}

module.exports = {
  addGroupMember,
  respondToInvite,
  removeGroupMember,
  getGroupMembers,
  updateGroupMember,
};
