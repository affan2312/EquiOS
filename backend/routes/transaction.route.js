const express = require("express");
const {
  create_transaction,
  get_transactions,
  get_transaction,
  update_transaction,
  delete_transaction,
} = require("../controller/transaction.controller");

const TransactionRouter = express.Router();

TransactionRouter.post("/create_transaction", create_transaction);
TransactionRouter.get("/get_transactions", get_transactions);
TransactionRouter.get("/get_transaction/:id", get_transaction);
TransactionRouter.get("/get_transaction", get_transaction);
TransactionRouter.put("/update_transaction", update_transaction);
TransactionRouter.delete("/delete_transaction", delete_transaction);

module.exports = TransactionRouter;
