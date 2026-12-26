const { DataTypes } = require('sequelize');
const sequelize = require('../helper/database');

const Horse = sequelize.define('equios_horse', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  breed: {
    type: DataTypes.STRING(255), 
    allowNull: true
  },
  dob: {
    type: DataTypes.DATE,
    allowNull: true
  },
  gender: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  image: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  horse_id:{
    type: DataTypes.STRING(20),
    allowNull: true
  }
}, {
  timestamps: false,
  tableName: 'equios_horse'
});

module.exports = Horse;
