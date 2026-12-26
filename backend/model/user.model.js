const { DataTypes } = require('sequelize');
const sequelize = require('../helper/database');

const User = sequelize.define('equios_user', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: true,
    unique: true
  },
  user_type: {
    type: DataTypes.STRING(255),
    allowNull: true,
    validate: {
      isIn: [['Admin', 'Rider', 'Host','Rider_Relation']]
    }
  },
  profile_picture: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
    user_id: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
  dob: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  as_sessional_pass: {
    type: DataTypes.BOOLEAN,
    allowNull: true,
    defaultValue: false
  },
  as_plus: {
    type: DataTypes.BOOLEAN,
    allowNull: true,
    defaultValue: false
  },
  sessional_plus_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  sessional_pass_end_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  as_plus_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  as_plus_end_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  fcm_token: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  device_type: {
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
  tableName: 'equios_user',
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// Define associations
User.associate = (models) => {
  User.hasMany(models.Analytics, {
    foreignKey: 'user_id',
    sourceKey: 'user_id',
    as: 'analytics'
  });
  User.hasMany(models.SessionPass, {
    foreignKey: 'rider_id',
    sourceKey: 'id',
    as: 'sessionPasses',
  });
};

module.exports = User;
