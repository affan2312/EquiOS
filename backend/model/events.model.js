const { DataTypes } = require('sequelize');
const sequelize = require('../helper/database');

const Events = sequelize.define('equios_events', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  event_name: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  event_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  club_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  image: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  as_sessional_pass: {
    type: DataTypes.BOOLEAN,
    allowNull: true,
    defaultValue: false
  }

}, {
  timestamps: false,
  tableName: 'equios_events'
});

module.exports = Events;
