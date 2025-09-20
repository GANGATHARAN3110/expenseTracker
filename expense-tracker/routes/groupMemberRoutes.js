const express = require("express");
const {
  inviteMemberController,
  respondToInviteController,
  removeGroupMemberController,
  getGroupMembersController,
  updateGroupMemberController,
} = require("../controllers/groupMemberController");
const { authenticateToken } = require("../middlewares/authMiddleware");

const router = express.Router();
router.use(authenticateToken);

/**
 * @swagger
 * tags:
 *   name: Group Members
 *   description: Manage group invitations and members
 */

/**
 * @swagger
 * /api/group-members:
 *   post:
 *     summary: Invite a member to a group
 *     tags: [Group Members]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [group_id, invited_email]
 *             properties:
 *               group_id:
 *                 type: integer
 *                 example: 1
 *               invited_email:
 *                 type: string
 *                 example: "user@example.com"
 *     responses:
 *       201:
 *         description: Member invited successfully
 */
router.post("/", inviteMemberController);

/**
 * @swagger
 * /api/group-members/respond:
 *   post:
 *     summary: Accept or reject a group invitation
 *     tags: [Group Members]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [group_member_id, status]
 *             properties:
 *               group_member_id:
 *                 type: integer
 *                 example: 10
 *               status:
 *                 type: string
 *                 enum: [accepted, rejected]
 *                 example: accepted
 *     responses:
 *       200:
 *         description: Invitation response updated
 */
router.post("/respond", respondToInviteController);

/**
 * @swagger
 * /api/group-members/{group_member_id}:
 *   delete:
 *     summary: Remove a group member
 *     tags: [Group Members]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: group_member_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Member removed successfully
 */
router.delete("/:group_member_id", removeGroupMemberController);

/**
 * @swagger
 * /api/group-members/{group_id}:
 *   get:
 *     summary: Get all members of a group
 *     tags: [Group Members]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: group_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of group members
 */
router.get("/:group_id", getGroupMembersController);

/**
 * @swagger
 * /api/group-members/{group_member_id}:
 *   put:
 *     summary: Update group member info
 *     tags: [Group Members]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: group_member_id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [accepted, rejected, pending]
 *               user_id:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Member updated successfully
 */
router.put("/:group_member_id", updateGroupMemberController);

module.exports = router;
