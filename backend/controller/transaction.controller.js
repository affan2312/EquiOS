const catchAsync = require("../helper/catchAsync");
const {
  create_transaction_service,
  get_transactions_service,
  get_transaction_by_id_service,
  update_transaction_service,
  delete_transaction_service,
} = require("../service/transaction.service");

const create_transaction = catchAsync(async (req) => {
  return create_transaction_service(req.body);
});

const get_transactions = catchAsync(async (req) => {
  return get_transactions_service(req.query);
});

const get_transaction = catchAsync(async (req) => {
  const id = req.query.id || req.params.id;
  return get_transaction_by_id_service(id);
});

const update_transaction = catchAsync(async (req) => {
  return update_transaction_service(req.body);
});

const delete_transaction = catchAsync(async (req) => {
  const id = req.query.id ?? req.body?.id;
  return delete_transaction_service({ id });
});

module.exports = {
  create_transaction,
  get_transactions,
  get_transaction,
  update_transaction,
  delete_transaction,
};
