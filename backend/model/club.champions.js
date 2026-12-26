const { DataTypes } = require('sequelize');
const sequelize = require('../helper/database');

const ClubChampions = sequelize.define('equios_club_champion', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  points: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  riderid: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  clubid:{
    type: DataTypes.STRING(255),
    allowNull: true
  },
  createdat:{
    type: DataTypes.DATE,
    allowNull: true,
    defaultValue: DataTypes.NOW
  },
  updatedat:{
    type: DataTypes.DATE,
    allowNull: true,
    defaultValue: DataTypes.NOW
  },
  type:{
    type: DataTypes.STRING(255),
    allowNull: true
  }
}, {
  timestamps: false,
  tableName: 'equios_club_champion'
});

module.exports = ClubChampions; 