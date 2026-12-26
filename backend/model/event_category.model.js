const { DataTypes } = require('sequelize');
const sequelize = require('../helper/database');

const EventCategory = sequelize.define('equios_event_category', {  
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  category:{
    type: DataTypes.STRING(255),
    allowNull: true
  },
  event_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  video_url: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  description:{
    type: DataTypes.STRING(1000),
    allowNull: true
  },
  with_analystics:{
    type: DataTypes.BOOLEAN,
    allowNull: true,
    defaultValue: true
  },
  event_type: {
    type: DataTypes.STRING(20),
    allowNull: true,
    validate: {
      isIn: [['Dressage', 'Jumping']]
    }
  }
}, {
  timestamps: false,
  tableName: 'equios_event_category'
});

module.exports = EventCategory;