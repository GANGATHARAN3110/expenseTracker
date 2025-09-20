const express = require("express");
const { authenticateToken } = require("../middlewares/authMiddleware");
const { settleExpense, listSettlements } = require("../controllers/settlementController");

const router = express.Router();

// JWT protected routes
router.use(authenticateToken);

/**
 * @swagger
 * tags:
 *   name: Settlements
 *   description: Manage settlements between group members
 */

/**
 * @swagger
 * /api/settlements:
 *   post:
 *     summary: Create a settlement between users
 *     tags: [Settlements]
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
 *               - to_user
 *               - amount
 *             properties:
 *               group_id:
 *                 type: integer
 *                 example: 1
 *               to_user:
 *                 type: integer
 *                 example: 3
 *               amount:
 *                 type: number
 *                 example: 500
 *     responses:
 *       201:
 *         description: Settlement created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Settlement successful
 *                 settlement:
 *                   type: object
 *                   properties:
 *                     settlement_id:
 *                       type: integer
 *                       example: 10
 *                     group_settlement_id:
 *                       type: integer
 *                       example: 4
 *                     group_id:
 *                       type: integer
 *                       example: 1
 *                     from_user:
 *                       type: integer
 *                       example: 2
 *                     to_user:
 *                       type: integer
 *                       example: 3
 *                     amount:
 *                       type: number
 *                       example: 500
 */
router.post("/", settleExpense);

/**
 * @swagger
 * /api/settlements/group/{group_id}:
 *   get:
 *     summary: Get all settlements for a group
 *     tags: [Settlements]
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
 *         description: List of settlements
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   settlement_id:
 *                     type: integer
 *                     example: 10
 *                   from_user:
 *                     type: integer
 *                     example: 2
 *                   from_user_name:
 *                     type: string
 *                     example: Alice
 *                   to_user:
 *                     type: integer
 *                     example: 3
 *                   to_user_name:
 *                     type: string
 *                     example: Bob
 *                   amount:
 *                     type: number
 *                     example: 500
 *                   created_at:
 *                     type: string
 *                     format: date-time
 *                     example: 2025-09-18T12:45:30Z
 */
router.get("/group/:group_id", listSettlements);

module.exports = router;
