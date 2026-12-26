const { DataTypes } = require('sequelize');
const sequelize = require('../helper/database');

const Club = sequelize.define('equios_club', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  location: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  image: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  website: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  about:{
    type: DataTypes.TEXT,
    allowNull:true
  },
  campion_available:{
    type: DataTypes.BOOLEAN,
    allowNull: true,
    defaultValue: false
  }
}, {
  timestamps: false,
  tableName: 'equios_club'
});

module.exports = Club; 