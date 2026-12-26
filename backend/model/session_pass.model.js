const { DataTypes } = require("sequelize");
const sequelize = require("../helper/database");

const SessionPass = sequelize.define("equios_session_pass", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  rider_id: {
    type: DataTypes.STRING(255),
    allowNull: false,
    references: {
      model: "equios_user",
      key: "id",
    },
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  },
  point: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  category: {
    type: DataTypes.STRING(50),
    allowNull: true,
    validate: {
      isIn: {
        args: [["Children", "Junior", "Open"]],
        msg: "category must be one of: Children, Junior, Open",
      },
    },
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: sequelize.literal("CURRENT_TIMESTAMP"),
  },
  updated_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: sequelize.literal("CURRENT_TIMESTAMP"),
  },
}, {
  tableName: "equios_session_pass",
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
});

SessionPass.associate = (models) => {
  SessionPass.belongsTo(models.User, {
    foreignKey: "rider_id",
    targetKey: "id",
    as: "rider",
  });
};

module.exports = SessionPass;
