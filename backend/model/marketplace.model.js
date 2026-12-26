const { DataTypes } = require('sequelize');
const sequelize = require('../helper/database');

const Marketplace = sequelize.define('equios_marketplace_listing', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  userid: {
    type: DataTypes.STRING(255),
    allowNull: true,
    references: {
      model: 'equios_user',
      key: 'id'
    },
    onDelete: 'SET NULL'
  },
  horse_name: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  horse_identification_number: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  horse_birth_year: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  horse_gender: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  horse_level: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  horse_breed: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  horse_color: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  horse_height_cm: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  horse_description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  horse_discipline: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  vet_records: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  price: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  type: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  horse_location: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  // Step 2: Pedigree Information
  sire_name: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  sire_identification_number: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  dam_sire_name: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  dam_sire_identification_number: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  // Step 3: Media Uploads
  horse_photos: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  horse_videos: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  youtube_link: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  // Step 4: Seller Info
  seller_name: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  seller_email: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  seller_phone: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  terms_and_conditions: {
    type: DataTypes.BOOLEAN,
    allowNull: true
  },

  // Metadata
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
  isactive:{
    type: DataTypes.BOOLEAN,
    allowNull: true,
    defaultValue: false
  }
  }, {
    timestamps: false,
    tableName: 'equios_marketplace_listing'
  });

module.exports = Marketplace; 