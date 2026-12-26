const { DataTypes } = require('sequelize');
const sequelize = require('../helper/database');

const Analytics = sequelize.define('user_page_analytics', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  user_id: {
    type: DataTypes.STRING(100),
    allowNull: false,
    references: {
      model: 'equios_user',
      key: 'user_id'
    }
  },
  page_name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  duration_seconds: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  timestamp: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  device_info: {
    type: DataTypes.JSON,
    allowNull: true
  },
  session_id: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  updated_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  timestamps: true,
  tableName: 'user_page_analytics',
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      fields: ['user_id']
    },
    {
      fields: ['timestamp']
    },
    {
      fields: ['page_name']
    }
  ]
});

// Define associations
Analytics.associate = (models) => {
  Analytics.belongsTo(models.User, {
    foreignKey: 'user_id',
    targetKey: 'user_id',
    as: 'user'
  });
};

module.exports = Analytics; 