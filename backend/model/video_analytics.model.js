const { DataTypes } = require('sequelize');
const sequelize = require('../helper/database');

const VideoAnalytics = sequelize.define('equios_video_analysics', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  user_id: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  ai_response: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  type:{
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  video_url:{
    type: DataTypes.TEXT,
    allowNull: true
  },
  updated_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  timestamps: true,
  tableName: 'equios_video_analysics',
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = VideoAnalytics;

