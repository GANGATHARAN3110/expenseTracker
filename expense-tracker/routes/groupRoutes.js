const express = require("express");
const { addGroup, listGroups, getGroup, editGroup, removeGroup } = require("../controllers/groupController");
const { authenticateToken } = require("../middlewares/authMiddleware");

const router = express.Router();
router.use(authenticateToken);

/**
 * @swagger
 * tags:
 *   name: Group
 *   description: Group management
 */

/**
 * @swagger
 * /api/group:
 *   post:
 *     summary: Create a new group
 *     tags: [Group]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name:
 *                 type: string
 *                 example: Trip to Goa
 *               type:
 *                 type: string
 *                 enum: [trip, home, office, other]
 *                 example: trip
 *     responses:
 *       201:
 *         description: Group created successfully
 *       400:
 *         description: Duplicate group name
 */
router.post("/", addGroup);

/**
 * @swagger
 * /api/group:
 *   get:
 *     summary: Get all groups for the logged-in user
 *     tags: [Group]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of groups
 */
router.get("/", listGroups);

/**
 * @swagger
 * /api/group/{group_id}:
 *   get:
 *     summary: Get a single group by ID
 *     tags: [Group]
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
 *         description: Group data
 *       404:
 *         description: Group not found
 */
router.get("/:group_id", getGroup);

/**
 * @swagger
 * /api/group/{group_id}:
 *   put:
 *     summary: Update group details
 *     tags: [Group]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: group_id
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
 *               name:
 *                 type: string
 *               type:
 *                 type: string
 *                 enum: [trip, home, office, other]
 *     responses:
 *       200:
 *         description: Group updated successfully
 */
router.put("/:group_id", editGroup);

/**
 * @swagger
 * /api/group/{group_id}:
 *   delete:
 *     summary: Delete a group
 *     tags: [Group]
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
 *         description: Group deleted successfully
 */
router.delete("/:group_id", removeGroup);

module.exports = router;
