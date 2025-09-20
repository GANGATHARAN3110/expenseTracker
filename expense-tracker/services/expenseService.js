const pool = require("../config/db");

// ===== Add Expense =====
async function addExpense(group_id, description, amount, paid_by, split_type, split_details) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // 1️⃣ Insert into expenses
    const [expenseResult] = await conn.query(
      `INSERT INTO expenses (group_id, description, amount, paid_by, split_type) 
       VALUES (?, ?, ?, ?, ?)`,
      [group_id, description, amount, paid_by, split_type]
    );
    const expense_id = expenseResult.insertId;

    // 2️⃣ Calculate split per person
    let splits = [];

    if (split_type === "equal") {
      const [members] = await conn.query(
        `SELECT user_id FROM group_members WHERE group_id = ? AND status='accepted'`,
        [group_id]
      );

      const numMembers = members.length;
      const share = parseFloat((amount / numMembers).toFixed(2));

      splits = members.map(m => ({ user_id: m.user_id, amount: share }));
    } else if (split_type === "exact") {
      // split_details = [{ user_id, amount }, ...]
      splits = split_details;
    } else if (split_type === "percentage") {
      // split_details = [{ user_id, percentage }, ...]
      splits = split_details.map(s => ({
        user_id: s.user_id,
        amount: parseFloat(((amount * s.percentage) / 100).toFixed(2)),
      }));
    }

    // 3️⃣ Insert into expense_per_person
    for (let s of splits) {
      await conn.query(
        `INSERT INTO expense_per_person (expense_id, user_id, amount, balance)
         VALUES (?, ?, ?, ?)`,
        [expense_id, s.user_id, s.amount, s.amount]
      );
    }

    await conn.commit();
    return { expense_id, group_id, description, amount, paid_by, split_type, splits };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

// ===== Update Expense =====
async function updateExpense(expense_id, data) {
  const fields = [];
  const values = [];

  if (data.description) { fields.push("description = ?"); values.push(data.description); }
  if (data.amount) { fields.push("amount = ?"); values.push(data.amount); }
  if (data.paid_by) { fields.push("paid_by = ?"); values.push(data.paid_by); }
  if (data.split_type) { fields.push("split_type = ?"); values.push(data.split_type); }

  if (fields.length === 0) throw new Error("Nothing to update");

  values.push(expense_id);

  await pool.query(
    `UPDATE expenses SET ${fields.join(", ")} WHERE expense_id = ?`,
    values
  );

  // Optional: Recalculate expense_per_person if amount or split_type changed
  if (data.split_type || data.amount) {
    // Delete existing splits
    await pool.query("DELETE FROM expense_per_person WHERE expense_id = ?", [expense_id]);
    // Re-add splits (caller should provide split_details)
  }

  return { expense_id, updated: data };
}

// ===== Delete Expense =====
async function deleteExpense(expense_id) {
  await pool.query("DELETE FROM expenses WHERE expense_id = ?", [expense_id]);
  return { message: "Expense deleted", expense_id };
}

// ===== Get all expenses in a group =====
async function getGroupExpenses(group_id) {
  const [expenses] = await pool.query(
    `SELECT e.expense_id, e.description, e.amount, e.paid_by, e.split_type, u.username as paid_by_name,
            JSON_ARRAYAGG(JSON_OBJECT('user_id', ep.user_id, 'amount', ep.amount, 'balance', ep.balance)) as splits
     FROM expenses e
     LEFT JOIN users u ON e.paid_by = u.user_id
     LEFT JOIN expense_per_person ep ON e.expense_id = ep.expense_id
     WHERE e.group_id = ?
     GROUP BY e.expense_id`,
    [group_id]
  );

  return expenses;
}

module.exports = { addExpense, updateExpense, deleteExpense, getGroupExpenses };
 