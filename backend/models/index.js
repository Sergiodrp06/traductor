const { Sequelize, DataTypes } = require('sequelize');
const env = process.env.NODE_ENV || 'development';
const conf = require('../config/config')[env];

const sequelize = new Sequelize(conf.database, conf.username, conf.password, conf);

const db = {};
db.Sequelize = Sequelize;
db.sequelize = sequelize;

db.Word = require('./word')(sequelize, DataTypes);

module.exports = db;