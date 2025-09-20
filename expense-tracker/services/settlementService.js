const pool = require("../config/db");

async function createSettlement(group_id, from_user, to_user, amount) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [settlementResult] = await conn.query(
      `INSERT INTO settlements (group_id, from_user, to_user, amount)
       VALUES (?, ?, ?, ?)`,
      [group_id, from_user, to_user, amount]
    );
    const settlement_id = settlementResult.insertId;

    // 2️⃣ Update balances for from_user and to_user
    // Decrease from_user balance
    await conn.query(
      `UPDATE expense_per_person ep
       JOIN expenses e ON ep.expense_id = e.expense_id
       SET ep.balance = ep.balance - ?
       WHERE e.group_id = ? AND ep.user_id = ?`,
      [amount, group_id, from_user]
    );

    // Increase to_user balance
    await conn.query(
      `UPDATE expense_per_person ep
       JOIN expenses e ON ep.expense_id = e.expense_id
       SET ep.balance = ep.balance + ?
       WHERE e.group_id = ? AND ep.user_id = ?`,
      [amount, group_id, to_user]
    );

    // 3️⃣ Optionally insert into group_settlements
    const [groupSettlementResult] = await conn.query(
      `INSERT INTO group_settlements (group_id, settled_by, total_amount)
       VALUES (?, ?, ?)`,
      [group_id, from_user, amount]
    );

    await conn.commit();
    return { settlement_id, group_settlement_id: groupSettlementResult.insertId, group_id, from_user, to_user, amount };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

// ===== Get Settlements by Group =====
async function getGroupSettlements(group_id) {
  const [settlements] = await pool.query(
    `SELECT s.settlement_id, s.from_user, fu.username AS from_user_name,
            s.to_user, tu.username AS to_user_name, s.amount, s.created_at
     FROM settlements s
     LEFT JOIN users fu ON s.from_user = fu.user_id
     LEFT JOIN users tu ON s.to_user = tu.user_id
     WHERE s.group_id = ?
     ORDER BY s.created_at DESC`,
    [group_id]
  );

  return settlements;
}

module.exports = { createSettlement, getGroupSettlements };

