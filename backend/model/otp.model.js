const { DataTypes } = require("sequelize");
// const sequelize = require("../config/db");
const sequelize = require('../helper/database');

const OTP = sequelize.define("equios_otp", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    email: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    otp: {
        type: DataTypes.STRING(255),
        allowNull: false
    }
}, {
    tableName: "equios_otp",
    timestamps: false
});

module.exports = OTP;