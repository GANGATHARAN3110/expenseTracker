const logger = require("../utils/logger");
const {
  createGroup,
  getGroupsByUser,
  getGroupById,
  updateGroup,
  deleteGroup,
} = require("../services/groupService");

// Create group
async function addGroup(req, res) {
  try {
    const { name, type } = req.body;
    const created_by = req.user.user_id;

    if (!name) {
      logger.warn("Group name is missing in request body");
      return res.status(400).json({ message: "Group name is required" });
    }

    const group = await createGroup(name, type || "other", created_by);
    logger.info({ user: created_by, group }, "Group created successfully");
    res.status(201).json({ message: "Group created successfully", group });
  } catch (err) {
    if (err.message.includes("already have a group")) {
      logger.warn({ user: req.user.user_id, groupName: req.body.name }, err.message);
      return res.status(400).json({ message: err.message });
    }

    logger.error(err, "Failed to create group");
    res.status(500).json({ message: err.message });
  }
}

// List groups
async function listGroups(req, res) {
  try {
    const user_id = req.user.user_id;
    const groups = await getGroupsByUser(user_id);
    logger.info({ user: user_id, count: groups.length }, "Fetched user groups");
    res.json({ groups });
  } catch (err) {
    logger.error(err, "Failed to list groups");
    res.status(500).json({ message: err.message });
  }
}

// Get single group
async function getGroup(req, res) {
  try {
    const { group_id } = req.params;
    const group = await getGroupById(group_id);
    if (!group) {
      logger.warn({ group_id }, "Group not found");
      return res.status(404).json({ message: "Group not found" });
    }
    logger.info({ group_id }, "Fetched group details");
    res.json({ group });
  } catch (err) {
    logger.error(err, "Failed to get group");
    res.status(500).json({ message: err.message });
  }
}

// Update group
async function editGroup(req, res) {
  try {
    const { group_id } = req.params;
    const { name, type } = req.body;

    const group = await updateGroup(group_id, name, type);
    logger.info({ group_id, name, type }, "Group updated successfully");
    res.json({ message: "Group updated successfully", group });
  } catch (err) {
    logger.error(err, "Failed to update group");
    res.status(500).json({ message: err.message });
  }
}

// Delete group
async function removeGroup(req, res) {
  try {
    const { group_id } = req.params;
    const result = await deleteGroup(group_id);
    logger.info({ group_id }, "Group deleted");
    res.json(result);
  } catch (err) {
    logger.error(err, "Failed to delete group");
    res.status(500).json({ message: err.message });
  }
}

module.exports = { addGroup, listGroups, getGroup, editGroup, removeGroup };
