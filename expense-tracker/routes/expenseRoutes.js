const express = require("express");
const { authenticateToken } = require("../middlewares/authMiddleware");
const {
  createExpense,
  editExpense,
  removeExpense,
  listExpenses,
} = require("../controllers/expenseController");

const router = express.Router();

// JWT protected routes
router.use(authenticateToken);

/**
 * @swagger
 * tags:
 *   name: Expenses
 *   description: Expense management
 */

/**
 * @swagger
 * /api/expenses:
 *   post:
 *     summary: Create a new expense
 *     tags: [Expenses]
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
 *               - description
 *               - amount
 *               - paid_by
 *               - split_type
 *             properties:
 *               group_id:
 *                 type: integer
 *                 example: 1
 *               description:
 *                 type: string
 *                 example: Dinner at restaurant
 *               amount:
 *                 type: number
 *                 example: 1200
 *               paid_by:
 *                 type: integer
 *                 example: 2
 *               split_type:
 *                 type: string
 *                 enum: [equal, exact, percentage]
 *                 example: equal
 *               split_details:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     user_id:
 *                       type: integer
 *                     amount:
 *                       type: number
 *                     percentage:
 *                       type: number
 *                 example:
 *                   - user_id: 2
 *                     amount: 600
 *                   - user_id: 3
 *                     amount: 600
 *     responses:
 *       201:
 *         description: Expense created successfully
 */
router.post("/", createExpense);

/**
 * @swagger
 * /api/expenses/{expense_id}:
 *   put:
 *     summary: Update an expense
 *     tags: [Expenses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: expense_id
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
 *               description:
 *                 type: string
 *               amount:
 *                 type: number
 *               paid_by:
 *                 type: integer
 *               split_type:
 *                 type: string
 *                 enum: [equal, exact, percentage]
 *               split_details:
 *                 type: array
 *                 items:
 *                   type: object
 *     responses:
 *       200:
 *         description: Expense updated successfully
 */
router.put("/:expense_id", editExpense);

/**
 * @swagger
 * /api/expenses/{expense_id}:
 *   delete:
 *     summary: Delete an expense
 *     tags: [Expenses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: expense_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Expense deleted successfully
 */
router.delete("/:expense_id", removeExpense);

/**
 * @swagger
 * /api/expenses/group/{group_id}:
 *   get:
 *     summary: Get all expenses for a group
 *     tags: [Expenses]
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
 *         description: List of group expenses
 */
router.get("/group/:group_id", listExpenses);

module.exports = router;
