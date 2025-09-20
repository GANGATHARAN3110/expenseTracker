const logger = require("../utils/logger");
const {
  addGroupMember,
  respondToInvite,
  removeGroupMember,
  getGroupMembers,
  updateGroupMember,
} = require("../services/groupMemberService");

// Invite member
async function inviteMemberController(req, res) {
  try {
    const { group_id, invited_email } = req.body;
    const invited_by = req.user.user_id; // logged-in user

    const member = await addGroupMember(group_id, invited_email, invited_by);

    logger.info({ group_id, invited_email }, "Member invited to group");
    res.status(201).json({ message: "Member invited", member });
  } catch (err) {
    logger.error(err, "Failed to invite member");
    res.status(400).json({ message: err.message });
  }
}

// Accept/Reject invite
async function respondToInviteController(req, res) {
  try {
    const { group_member_id, status } = req.body;
    const user_id = req.user.user_id;

    const result = await respondToInvite(group_member_id, user_id, status);

    logger.info({ group_member_id, status }, "Invite responded");
    res.status(200).json(result);
  } catch (err) {
    logger.error(err, "Failed to respond to invite");
    res.status(400).json({ message: err.message });
  }
}

// Remove member
async function removeGroupMemberController(req, res) {
  try {
    const { group_member_id } = req.params;
    const result = await removeGroupMember(group_member_id);

    logger.info({ group_member_id }, "Member removed from group");
    res.status(200).json(result);
  } catch (err) {
    logger.error(err, "Failed to remove member");
    res.status(400).json({ message: err.message });
  }
}

// List members
async function getGroupMembersController(req, res) {
  try {
    const { group_id } = req.params;
    const members = await getGroupMembers(group_id);

    logger.info({ group_id, count: members.length }, "Fetched group members");
    res.status(200).json({ members });
  } catch (err) {
    logger.error(err, "Failed to list group members");
    res.status(400).json({ message: err.message });
  }
}

// Update member info
async function updateGroupMemberController(req, res) {
  try {
    const { group_member_id } = req.params;
    const data = req.body;
    const member = await updateGroupMember(group_member_id, data);

    logger.info({ group_member_id }, "Group member updated");
    res.status(200).json({ message: "Member updated", member });
  } catch (err) {
    logger.error(err, "Failed to update member");
    res.status(400).json({ message: err.message });
  }
}

module.exports = {
  inviteMemberController,
  respondToInviteController,
  removeGroupMemberController,
  getGroupMembersController,
  updateGroupMemberController,
};
