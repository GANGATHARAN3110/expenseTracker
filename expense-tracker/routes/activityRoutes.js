const express = require("express");
const { createActivity, listActivities } = require("../controllers/activityController");
const { authenticateToken } = require("../middlewares/authMiddleware");

const router = express.Router();

router.use(authenticateToken);

/**
 * @swagger
 * tags:
 *   name: Activities
 *   description: Track group activities
 */

/**
 * @swagger
 * /api/activities:
 *   post:
 *     summary: Log an activity manually
 *     tags: [Activities]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - group_id
 *               - user_id
 *               - action
 *             properties:
 *               group_id:
 *                 type: integer
 *                 example: 1
 *               user_id:
 *                 type: integer
 *                 example: 2
 *               action:
 *                 type: string
 *                 example: "added expense"
 *               details:
 *                 type: string
 *                 example: "Added lunch expense of 500 INR"
 *     responses:
 *       201:
 *         description: Activity logged successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Activity logged
 *                 activity:
 *                   type: object
 *                   properties:
 *                     activity_id:
 *                       type: integer
 *                       example: 15
 *                     group_id:
 *                       type: integer
 *                       example: 1
 *                     user_id:
 *                       type: integer
 *                       example: 2
 *                     action:
 *                       type: string
 *                       example: "added expense"
 *                     details:
 *                       type: string
 *                       example: "Added lunch expense of 500 INR"
 *                     created_at:
 *                       type: string
 *                       format: date-time
 *                       example: 2025-09-18T12:45:30Z
 */
router.post("/", createActivity);

/**
 * @swagger
 * /api/activities/{group_id}:
 *   get:
 *     summary: Get all activities for a group
 *     tags: [Activities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: group_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Group ID
 *     responses:
 *       200:
 *         description: List of group activities
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 activities:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       activity_id:
 *                         type: integer
 *                         example: 15
 *                       group_id:
 *                         type: integer
 *                         example: 1
 *                       user_id:
 *                         type: integer
 *                         example: 2
 *                       username:
 *                         type: string
 *                         example: "Alice"
 *                       type:
 *                         type: string
 *                         example: "expense"
 *                       reference_id:
 *                         type: integer
 *                         example: 101
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                         example: 2025-09-18T12:45:30Z
 */
router.get("/:group_id", listActivities);

module.exports = router;
