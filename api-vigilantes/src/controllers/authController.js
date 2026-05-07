// src/controllers/authController.js
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const express = require('express');
const router = express.Router();
// Nota: Em um cenário real, você deve usar a biblioteca 'bcryptjs' para comparar senhas!

/**
 * @swagger
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 */

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Realiza o login do usuário
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 example: user@example.com
 *               password:
 *                 type: string
 *                 example: password123
 *     responses:
 *       200:
 *         description: Login bem-sucedido
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 token:
 *                   type: string
 *                 user:
 *                   type: object
 *                   properties:
             id: { type: string }
 *                   name: { type: string }
 *       401:
 *         description: Credenciais inválidas
 *       500:
 *         description: Erro no servidor
 *
 * @swagger
 * /api/auth/validateToken:
 *   get:
 *     summary: Valida se o token JWT é válido
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Token válido
 *       401:
 *         description: Token inválido ou ausente
 */

const authController = {
  // Realizar login
  login: async (req, res) => {
    const { email, password } = req.body;

    try {
      // 1. Verificar se o usuário existe
      const user = await User.findOne({ where: { email } });
      if (!user) {
        return res.status(401).json({ error: 'Credenciais inválidas' });
      }

      // 2. Verificar a senha 
      // ATENÇÃO: Aqui você deve usar bcrypt.compare(password, user.password)
      if (password !== user.password) {
        return res.status(401).json({ error: 'Credenciais inválidas' });
      }

      // 3. Gerar o Token JWT
      const token = jwt.sign(
        { id: user.id, role: user.role }, 
        process.env.JWT_SECRET, 
        { expiresIn: '1d' }
      );

      return res.status(200).json({
        message: 'Autenticação realizada com sucesso',
        token,
        user: {
          id: user.id,
          name: user.name,
        }
      });
    } catch (error) {
      return res.status(500).json({ error: 'Erro ao realizar login', details: error.message });
    }
  },

  // Validar se o token é válido (útil para checagem de sessão no front-end)
  validateToken: async (req, res) => {
    try {
      // O token já foi validado pelo authMiddleware antes de chegar aqui
      // O conteúdo do token está em req.user devido ao authMiddleware.js
      return res.status(200).json({ valid: true, user: req.user });
    } catch (error) {
      return res.status(401).json({ valid: false, error: 'Token inválido' });
    }
  }
};

// Criar um novo usuário (Apenas Admin pode criar outros usuários)
router.post('/', authController.login);

// Listar todos os usuários (Apenas Admin pode visualizar a lista completa)
router.get('/', authController.validateToken);

module.exports = router;