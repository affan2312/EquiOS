const Transaction = require("../model/transaction.model");

const create_transaction_service = async (body) => {
  const { transaction_number, amount, status, user_id, purpose } = body;
  if (!transaction_number || amount === undefined || amount === null) {
    throw new Error("transaction_number and amount are required");
  }
  const row = await Transaction.create({
    transaction_number,
    amount,
    status: status ?? null,
    user_id: user_id ?? null,
    purpose: purpose ?? null,
  });
  return row;
};

const get_transactions_service = async (query) => {
  const where = {};
  if (query.user_id !== undefined && query.user_id !== "") {
    where.user_id = Number(query.user_id);
  }
  if (query.status !== undefined && query.status !== "") {
    where.status = query.status;
  }
  const rows = await Transaction.findAll({
    where,
    order: [["created_at", "DESC"]],
  });
  return rows;
};

const get_transaction_by_id_service = async (id) => {
  if (!id) {
    throw new Error("id is required");
  }
  const row = await Transaction.findByPk(id);
  if (!row) {
    throw new Error("Transaction not found");
  }
  return row;
};

const update_transaction_service = async (body) => {
  const { id, ...rest } = body;
  if (!id) {
    throw new Error("id is required");
  }
  const row = await Transaction.findByPk(id);
  if (!row) {
    throw new Error("Transaction not found");
  }
  const allowed = ["transaction_number", "amount", "status", "user_id", "purpose"];
  const payload = {};
  for (const key of allowed) {
    if (rest[key] !== undefined) {
      payload[key] = rest[key];
    }
  }
  await row.update(payload);
  return row;
};

const delete_transaction_service = async ({ id }) => {
  if (!id) {
    throw new Error("id is required");
  }
  const n = await Transaction.destroy({ where: { id } });
  if (!n) {
    throw new Error("Transaction not found");
  }
  return { deleted: true, id: Number(id) };
};

module.exports = {
  create_transaction_service,
  get_transactions_service,
  get_transaction_by_id_service,
  update_transaction_service,
  delete_transaction_service,
};
