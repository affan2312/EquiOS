const { Sequelize, DataTypes } = require('sequelize');
const { database } = require('../config');


const sequelize = new Sequelize(database.name, database.username, database.password, {
    host: database.host,
    port: database.PORT,
    dialect: database.dialect,
    dialectOptions: {
        ssl: {
            require: true,
            rejectUnauthorized: false
        }
    },
    logging: false 
});

module.exports = sequelize;