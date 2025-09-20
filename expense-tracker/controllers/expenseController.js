const logger = require("../utils/logger");
const { addExpense, updateExpense, deleteExpense, getGroupExpenses } = require("../services/expenseService");

// Add Expense
async function createExpense(req, res) {
  try {
    const { group_id, description, amount, paid_by, split_type, split_details } = req.body;

    const expense = await addExpense(group_id, description, amount, paid_by, split_type, split_details);
    logger.info({ group_id, expense_id: expense.expense_id }, "Expense added successfully");

    res.status(201).json({ message: "Expense added", expense });
  } catch (err) {
    logger.error(err, "Failed to add expense");
    res.status(400).json({ message: err.message });
  }
}

// Update Expense
async function editExpense(req, res) {
  try {
    const { expense_id } = req.params;
    const data = req.body;

    const expense = await updateExpense(expense_id, data);
    logger.info({ expense_id }, "Expense updated successfully");

    res.status(200).json({ message: "Expense updated", expense });
  } catch (err) {
    logger.error(err, "Failed to update expense");
    res.status(400).json({ message: err.message });
  }
}

// Delete Expense
async function removeExpense(req, res) {
  try {
    const { expense_id } = req.params;
    const result = await deleteExpense(expense_id);

    logger.info({ expense_id }, "Expense deleted");
    res.status(200).json(result);
  } catch (err) {
    logger.error(err, "Failed to delete expense");
    res.status(400).json({ message: err.message });
  }
}

// List Group Expenses
async function listExpenses(req, res) {
  try {
    const { group_id } = req.params;
    const expenses = await getGroupExpenses(group_id);

    logger.info({ group_id, count: expenses.length }, "Fetched group expenses");
    res.status(200).json(expenses);
  } catch (err) {
    logger.error(err, "Failed to list group expenses");
    res.status(400).json({ message: err.message });
  }
}

module.exports = { createExpense, editExpense, removeExpense, listExpenses };
