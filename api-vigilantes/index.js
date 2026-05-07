// index.js
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { sequelize } = require('./src/config/database');

// Carrega variáveis de ambiente do arquivo .env
dotenv.config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json()); // Permite que o Express entenda JSON no corpo das requisições
app.use(express.urlencoded({ extended: true }));

// Importação das Rotas
const authRoutes = require('./src/controllers/authController');
const userRoutes = require('./src/controllers/userController'); // Nova rota de usuários
const vacancyRoutes = require('./src/controllers/vacancyController'); // Nova rota de recrutadores


// Definição das Rotas
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/vacancies', vacancyRoutes);


const swaggerUi = require('swagger-ui-express');
//const swaggerSpec = require('./src/config/swagger');
const swaggerFile = require('./swagger-output.json');

// Rota para a documentação do Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerFile));

// Rota de teste para verificar se a API está online
app.get('/', (req, res) => {
    res.json({ message: "API Vigilantes Online" });
});

// Tratamento de erro global (Exemplo simples)
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Algo deu errado no servidor!' });
});

// Inicialização do Servidor e Banco de Dados
const PORT = process.env.PORT || 3000;

async function startServer() {
    try {
        // Sincroniza o Sequelize com o SQLite
        // force: false garante que não apague os dados ao reiniciar o servidor
        await sequelize.authenticate();
        console.log('✅ Conexão com o banco de dados estabelecida com sucesso.');
        
        await sequelize.sync({ force: false });
        console.log('✅ Banco de dados sincronizado.');

        app.listen(PORT, () => {
            console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('❌ Não foi possível conectar ao banco de dados:', error);
        process.exit(1);
    }
}

startServer();