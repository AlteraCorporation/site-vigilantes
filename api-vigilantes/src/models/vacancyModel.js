const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./userModel');

const Vacancy = sequelize.define('Vacancy', {
  title: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  requirements: { type: DataTypes.TEXT },
});

// Relacionamento: Um Recrutador publica várias vagas
Vacancy.belongsTo(User, { as: 'recruiter', foreignKey: 'recruiterId' });

module.exports = Vacancy;