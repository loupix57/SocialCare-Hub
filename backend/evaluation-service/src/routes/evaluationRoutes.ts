import { Router } from 'express';
import { prisma } from '../index';
import { logger } from '../utils/logger';

const router = Router();

// GET /api/evaluations - Liste des évaluations
router.get('/', async (req, res) => {
  try {
    const { organizationId } = req.user;
    const { clientId, questionnaireId, status, riskLevel, page = 1, limit = 10 } = req.query;

    const where: any = { organizationId };
    
    if (clientId) where.clientId = clientId;
    if (questionnaireId) where.questionnaireId = questionnaireId;
    if (status) where.status = status;
    if (riskLevel) where.riskLevel = riskLevel;

    const evaluations = await prisma.evaluation.findMany({
      where,
      include: {
        questionnaire: {
          select: { title: true, category: true }
        },
        _count: {
          select: { answers: true, reports: true }
        }
      },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
      orderBy: { createdAt: 'desc' }
    });

    const total = await prisma.evaluation.count({ where });

    res.json({
      evaluations,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });

  } catch (error) {
    logger.error('Erreur lors de la récupération des évaluations:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
});

// GET /api/evaluations/:id - Détails d'une évaluation
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { organizationId } = req.user;

    const evaluation = await prisma.evaluation.findFirst({
      where: { id, organizationId },
      include: {
        questionnaire: {
          include: {
            questions: {
              orderBy: { order: 'asc' }
            }
          }
        },
        answers: {
          include: {
            question: true
          },
          orderBy: {
            question: {
              order: 'asc'
            }
          }
        },
        aiDiagnostics: {
          where: { status: 'COMPLETED' }
        },
        reports: true
      }
    });

    if (!evaluation) {
      return res.status(404).json({ error: 'Évaluation non trouvée' });
    }

    res.json(evaluation);

  } catch (error) {
    logger.error('Erreur lors de la récupération de l\'évaluation:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
});

// POST /api/evaluations - Créer une évaluation
router.post('/', async (req, res) => {
  try {
    const { organizationId, userId } = req.user;
    const { clientId, questionnaireId, priority, notes } = req.body;

    const evaluation = await prisma.evaluation.create({
      data: {
        clientId,
        questionnaireId,
        evaluatorId: userId,
        organizationId,
        priority: priority || 'MEDIUM',
        notes,
        status: 'DRAFT'
      },
      include: {
        questionnaire: {
          include: {
            questions: {
              orderBy: { order: 'asc' }
            }
          }
        }
      }
    });

    logger.info(`Évaluation créée: ${evaluation.id}`);
    res.status(201).json(evaluation);

  } catch (error) {
    logger.error('Erreur lors de la création de l\'évaluation:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
});

// PUT /api/evaluations/:id - Modifier une évaluation
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { organizationId } = req.user;
    const { status, priority, notes, recommendations } = req.body;

    const evaluation = await prisma.evaluation.findFirst({
      where: { id, organizationId }
    });

    if (!evaluation) {
      return res.status(404).json({ error: 'Évaluation non trouvée' });
    }

    const updatedEvaluation = await prisma.evaluation.update({
      where: { id },
      data: {
        status,
        priority,
        notes,
        recommendations,
        completedAt: status === 'COMPLETED' ? new Date() : null
      }
    });

    logger.info(`Évaluation modifiée: ${id}`);
    res.json(updatedEvaluation);

  } catch (error) {
    logger.error('Erreur lors de la modification de l\'évaluation:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
});

// POST /api/evaluations/:id/answers - Soumettre les réponses
router.post('/:id/answers', async (req, res) => {
  try {
    const { id } = req.params;
    const { organizationId } = req.user;
    const { answers } = req.body;

    const evaluation = await prisma.evaluation.findFirst({
      where: { id, organizationId },
      include: {
        questionnaire: {
          include: {
            questions: true
          }
        }
      }
    });

    if (!evaluation) {
      return res.status(404).json({ error: 'Évaluation non trouvée' });
    }

    // Supprimer les anciennes réponses
    await prisma.answer.deleteMany({
      where: { evaluationId: id }
    });

    // Créer les nouvelles réponses
    const createdAnswers = await prisma.answer.createMany({
      data: answers.map((answer: any) => ({
        evaluationId: id,
        questionId: answer.questionId,
        value: answer.value,
        score: answer.score,
        notes: answer.notes
      }))
    });

    // Calculer le score total
    const totalScore = answers.reduce((sum: number, answer: any) => sum + (answer.score || 0), 0);
    const maxScore = evaluation.questionnaire.questions.reduce((sum: number, q: any) => sum + (q.weight || 1), 0);
    const percentage = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;

    // Mettre à jour l'évaluation
    await prisma.evaluation.update({
      where: { id },
      data: {
        score: totalScore,
        maxScore,
        percentage,
        status: 'COMPLETED',
        completedAt: new Date()
      }
    });

    logger.info(`Réponses soumises pour l'évaluation: ${id}`);
    res.json({ message: 'Réponses soumises avec succès' });

  } catch (error) {
    logger.error('Erreur lors de la soumission des réponses:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
});

// DELETE /api/evaluations/:id - Supprimer une évaluation
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { organizationId } = req.user;

    const evaluation = await prisma.evaluation.findFirst({
      where: { id, organizationId }
    });

    if (!evaluation) {
      return res.status(404).json({ error: 'Évaluation non trouvée' });
    }

    await prisma.evaluation.delete({ where: { id } });

    logger.info(`Évaluation supprimée: ${id}`);
    res.status(204).send();

  } catch (error) {
    logger.error('Erreur lors de la suppression de l\'évaluation:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
});

export default router; 