const { DataTypes } = require('sequelize');
const sequelize = require('../helper/database');

const EventResult = sequelize.define('equios_event_result', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  horse_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  rider_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  cleared: {
    type: DataTypes.BOOLEAN,
    allowNull: true,
    defaultValue: false
  },
  category_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  rank: {
    type: DataTypes.STRING,
    allowNull: true
  },
  timestamps:{
    type: DataTypes.STRING,
    allowNull: true
  },
  penality:{
    type: DataTypes.INTEGER,
    allowNull: true
  },
  percentage:{
    type: DataTypes.INTEGER,
    allowNull: true
  },
  penalty_2:{
    type: DataTypes.INTEGER,
    allowNull: true
  },
  duration:{
    type: DataTypes.TEXT,
    allowNull: true
  },
  order:{
    type: DataTypes.INTEGER,
    allowNull: true
  },
  rider_name:{
    type: DataTypes.STRING,
    allowNull: true
  },
  horse_name:{
    type: DataTypes.STRING,
    allowNull: true
  }
}, {
  timestamps: false,
  tableName: 'equios_event_result'
});

module.exports = EventResult;