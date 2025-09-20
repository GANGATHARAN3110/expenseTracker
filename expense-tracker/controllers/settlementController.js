const logger = require("../utils/logger");
const { createSettlement, getGroupSettlements } = require("../services/settlementService");

// ===== Make a Settlement =====
async function settleExpense(req, res) {
  try {
    const { group_id, to_user, amount } = req.body;
    const from_user = req.user.user_id; // from JWT

    const settlement = await createSettlement(group_id, from_user, to_user, amount);
    logger.info({ group_id, from_user, to_user, amount }, "Settlement created successfully");

    res.status(201).json({ message: "Settlement successful", settlement });
  } catch (err) {
    logger.error(err, "Failed to create settlement");
    res.status(400).json({ message: err.message });
  }
}

// ===== Get all settlements in a group =====
async function listSettlements(req, res) {
  try {
    const { group_id } = req.params;
    const settlements = await getGroupSettlements(group_id);

    logger.info({ group_id, count: settlements.length }, "Fetched group settlements");
    res.status(200).json(settlements);
  } catch (err) {
    logger.error(err, "Failed to list settlements");
    res.status(400).json({ message: err.message });
  }
}

module.exports = { settleExpense, listSettlements };
