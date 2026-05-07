// src/models/applicationModel.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./userModel');
const Vacancy = require('./vacancyModel');

const Application = sequelize.define('Application', {
  status: { 
    type: DataTypes.ENUM('pending', 'approved', 'rejected'), 
    defaultValue: 'pending' 
  }
}, {
  // Define os relacionamentos
  throughTable: 'UserVacancies' 
});

// Relacionamentos
User.belongsToMany(Vacancy, { through: Application, as: 'applications' });
Vacancy.belongsToMany(User, { through: Application, as: 'candidates' });

module.exports = Application;