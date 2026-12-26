const { DataTypes } = require("sequelize");
const sequelize = require('../helper/database');

const Transaction = sequelize.define("equios_transaction", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    transaction_number: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    purpose: {
        type: DataTypes.STRING(255),
        allowNull: true
    },
    amount: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    status: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    user_id: {
        type:DataTypes.INTEGER,
        allowNull:true
    },
    created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        // Match DB-level default you requested
        defaultValue: sequelize.literal('CURRENT_TIMESTAMP')
    },
    updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        // Match DB-level default you requested
        defaultValue: sequelize.literal('CURRENT_TIMESTAMP')
    }
}, {
    tableName: "equios_transaction",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at"
});

module.exports = Transaction;
