// src/config/database.js
const { Sequelize } = require('sequelize');
const path = require('path');

// Configuração do SQLite
// O arquivo 'database.sqlite' será criado na raiz do projeto
const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: path.join(__dirname, '../../database.sqlite'),
    logging: false // Defina como console.log para ver as queries SQL no terminal
});

module.exports = { sequelize };