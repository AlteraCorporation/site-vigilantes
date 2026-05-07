const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');

/**
 * @swagger
 * /api/vacancies:
 *   post:
 *     summary: Cria uma nova vaga (Apenas Recrutador)
 *     tags: [Vacancies]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type:string
 *               requirements:
 *                 type: string
 *     responses:
 *       201:
 *         description: Vaga criada
 *       400:
 *         description: Erro nos dados fornecidos
 *
 *   get:
 *     summary: Lista todas as vagas disponíveis
 *     tags: [Vacancies]
 *     security:
 *       - bearer
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de vagas retornada
 *
 * /api/vacancies/{vacancyId}/apply:
 *   get:
 *     summary: Candidata-se a uma vaga (Apenas Vigilante)
 *     tags: [Vacancies]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: vacancyId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       201:
 *         description: Candidatura realizada
 *       400:
:         description: Erro (já candidatado ou vaga inexistente)
 *       404:
 *         description: Vaga não encontrada
 *
 * /api/vacancies/{vacancyId}/{applicationId}/review:
 *   get:
 *     summary: Analisa uma candidatura (Apenas Recrutador)
 *     tags: [Vacancies]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: vacancyId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: applicationId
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
 *               status:
 *                 type: string
 *                 enum: [approved, rejected]
 *     responses:
 *       200:
 *         description: Status atualizado
 *       403:
 *         description: Sem permissão para esta vaga
 *       404:
 *         description: Candidatura não encontrada
 */

const vacancyController = {
  // Criar Vaga (Apenas Recrutador)
  create: async (req, res) => {
    try {
      const { title, description, requirements } = req.body;
      const vacancy = await Vacancy.create({
        title,
        description,
        requirements,
        recruiterId: req.user.id // ID extraído do token pelo authMiddleware
      });
      res.status(201).json(vacancy);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  // Listar Vagas (Todos autenticados)
  list: async (req, res) => {
    try {
      const vacancies = await Vacancy.findAll({
        include: [{ model: User, as: 'candidates', attributes: ['name', 'role'] }]
      });
      res.json(vacancies);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Candidatar-se a uma vaga (Apenas Vigilante)
  apply: async (req, res) => {
    const { vacancyId } = req.params;
    const userId = req.user.id;

    try {
      const vacancy = await Vacancy.findByPk(vacancyId);
      if (!vacancy) return res.status(404).json({ error: 'Vaga não encontrada' });

      // Verifica se já não está candidatado
      const alreadyApplied = await Application.findOne({
        where: { VacancyId: vacancyId, UserId: userId }
      });
      if (alreadyApplied) return res.status(400).json({ error: 'Você já se candidatou a esta vaga' });

      await vacancy.addCandidate(userId);
      res.status(201).json({ message: 'Candidatura enviada com sucesso!' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Analisar Candidatos (Apenas Recrutador daquela vaga)
  reviewApplication: async (req, res) => {
    const { applicationId } = req.params;
    const { status } = req.body; // 'approved' ou 'rejected'

    try {
      const application = await Application.findByPk(applicationId);
      if (!application) return res.status(404).json({ error: 'Candidatura não encontrada' });

      // Verifica se o usuário logado é o recrutador da vaga
      const vacancy = await Vacancy.findByPk(application.VacancyId);
      if (vacancy.recruiterId !== req.user.id) {
        return res.status(403).json({ error: 'Você não tem permissão para analisar esta vaga' });
      }

      application.status = status;
      await application.save();
      res.json({ message: `Status da candidatura atualizado para ${status}` });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
};

// Apenas Recrutadores podem criar vagas
router.post('/', authMiddleware(['recruiter']), vacancyController.create);

// Qualquer usuário autenticado pode ver vagas
router.get('/', authMiddleware(['admin', 'recruiter', 'vigilante']), vacancyController.list);

router.get('/:vacancyId/apply', authMiddleware(['vigilante']), vacancyController.apply);

router.get('/:vacancyId/:applicationId/review', authMiddleware(['recruiter', 'admin']), vacancyController.apply);

module.exports = router;