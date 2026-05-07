// src/controllers/userController.js
const User = require('../models/userModel');

/**
 * @swagger
 * /api/user:
 *   post:
 *     summary: Cria um novo usuário (Apenas Admin)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
         application/json:
           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: [admin, recruiter, vigilante]
 *     responses:
 *       201:
 *         description: Usuário criado
 *       400:
 *         description: Erro na requisição
 *       401:
 *         description: Não autorizado
 *
 *   get:
 *     summary: Lista todos os usuários (Apenas Admin)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de usuários retornada
 *       401:
 *         description: Não autorizado
 *
 * /api/user/{id}:
 *   get:
 *     summary: Busca um usuário por ID
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Usuário encontrado
 *       404:
 *         description: Usuário não encontrado
 *
 *   put:
 *     summary: Atualiza um usuário (Apenas Admin)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string }
 *               email: { type: string }
 *               password: { type: string }
 *               role: { type: string }
 *     responses:
 *       200:
 *         description: Usuário atualizado
 *       404:
 *         description: Usuário não encontrado
 *
 *   delete:
 *     summary: Deleta um usuário (Apenas Admin)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
           type: string
 *     responses:
 *       200:
 *         description: Usuário deletado
 *       404:
 *         description: Usuário não encontrado
 */

const userController = {
    // Criar um novo usuário (Recrutador ou Vigilante)
    createUser: async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        
        // Verifica se o usuário já existe
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
        return res.status(400).json({ error: 'Este e-mail já está cadastrado.' });
        }

        const newUser = await User.create({
        name,
        email,
        password, // Em um cenário real, você deve usar bcrypt para hash da senha!
        role
        });

        return res.status(201).json({
        message: 'Usuário criado com sucesso',
        user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role }
        });
    } catch (error) {
        return res.status(500).json({ error: 'Erro ao criar usuário', details: error.message });
    }
    },

    // Listar todos os usuários
    getAllUsers: async (req, res) => {
    try {
        const users = await User.findAll({
        attributes: { exclude: ['password'] } // Nunca retorne a senha no listagem
        });
        return res.status(200).json(users);
    } catch (error) {
        return res.status(500).json({ error: 'Erro ao buscar usuários', details: error.message });
    }
    },

    // Buscar um usuário por ID
    getUserById: async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findByPk(id, {
        attributes: { exclude: ['password'] }
        });

        if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
        }

        return res.status(200).json(user);
    } catch (error) {
        return res.status(500).json({ error: 'Erro ao buscar usuário', details: error.message });
    }
    },

    // Atualizar dados de um usuário
    updateUser: async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, password, role } = req.body;

        const user = await User.findByPk(id);
        if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
        }

        // Atualiza apenas os campos enviados no corpo da requisição
        await user.update({ name, email, password, role });

        return res.status(200).json({
        message: 'Usuário atualizado com sucesso',
        user: { id: user.id, name: user.name, email: user.email, role: user.role }
        });
    } catch (error) {
        return res.status(500).json({ error: 'Erro ao atualizar usuário', details: error.message });
    }
    },

    // Deletar um usuário
    deleteUser: async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await User.destroy({ where: { id } });

        if (!deleted) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
        }

        return res.status(200).json({ message: 'Usuário removido com sucesso' });
    } catch (error) {
        return res.status(500).json({ error: 'Erro ao deletar usuário', details: error.message });
    }
    }
};

// src/routes/userRoutes.js
const express =require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');

// Criar um novo usuário (Apenas Admin pode criar outros usuários)
router.post('/', authMiddleware(['admin']), userController.createUser);

// Listar todos os usuários (Apenas Admin pode visualizar a lista completa)
router.get('/', authMiddleware(['admin']), userController.getAllUsers);

// Buscar um usuário específico por ID
router.get('/:id', authMiddleware(['admin', 'recruiter', 'vigilante']), userController.getUserById);

// Atualizar dados de um usuário (Admin pode atualizar qualquer um, ou o próprio usuário)
router.put('/:id', authMiddleware(['admin']), userController.updateUser);

// Deletar um usuário (Apenas Admin pode remover usuários)
router.delete('/:id', authMiddleware(['admin']), userController.deleteUser);

module.exports = router;

// module.exports = {
//   createUser,
//   getAllUsers,
//   getUserById,
//   updateUser,
//   deleteUser
// };