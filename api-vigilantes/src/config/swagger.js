// src/config/swagger.js
// const swaggerJsdoc = require('swagger-jsdoc');

// const options = {
//   definition: {
//     openapi: '3.0.0',
//     info: {
//       title: 'API Vigilantes',
//       version: '1.0.0',
//       description: 'Documentação da API de Recrutamento e Seleção',
//     },
//     servers: [
//       {
//         url: 'http://localhost:3000',
//         description: 'Servidor de Desenvolvimento',
//       },
//     ],
//     components: {
//       securitySchemes: {
//         bearerAuth: {
//           type: 'http',
//           scheme: 'bearer',
//           bearerFormat: 'JWT',
//         },
//       },
//     },
//   },
//   // Caminho para os arquivos que contêm as anotações swagger (ex: controllers)
//   apis: ['./src/controllers/*.js', './index.js'], 
// };

// const swaggerSpec = swaggerJsdoc(options);

const swaggerAutogen = require('swagger-autogen')();

const doc = {
  info: {
    title: 'My API',
    description: 'Description'
  },
  host: 'localhost:3000'
};

const outputFile = './swagger-output.json';
const endpointsFiles = ['./index.js','./src/controllers/*.js']; // Path to your main file where routes are defined

/* NOTE: if you use the express Router, you must pass in the 
   file that contains the route definitions */

swaggerAutogen(outputFile, endpointsFiles, doc);

//module.exports = swaggerSpec;