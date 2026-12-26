const { DataTypes } = require("sequelize");
// const sequelize = require("../config/db");
const sequelize = require('../helper/database');

const Calendar = sequelize.define("equios_calendar", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    date: {
        type: DataTypes.DATE,
        allowNull: false
    },
    title: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    venue: {
        type: DataTypes.STRING(255),
        allowNull: true
    }
}, {
    tableName: "equios_calendar",
    timestamps: false
});

module.exports = Calendar;
