import { Router } from 'express';
import { prisma } from '../index';
import { logger } from '../utils/logger';

const router = Router();

// GET /api/questionnaires - Liste des questionnaires
router.get('/', async (req, res) => {
  try {
    const { organizationId } = req.user;
    const { category, isActive, isTemplate, page = 1, limit = 10 } = req.query;

    const where: any = { organizationId };
    
    if (category) where.category = category;
    if (isActive !== undefined) where.isActive = isActive === 'true';
    if (isTemplate !== undefined) where.isTemplate = isTemplate === 'true';

    const questionnaires = await prisma.questionnaire.findMany({
      where,
      include: {
        _count: {
          select: {
            questions: true,
            evaluations: true
          }
        }
      },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
      orderBy: { createdAt: 'desc' }
    });

    const total = await prisma.questionnaire.count({ where });

    res.json({
      questionnaires,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });

  } catch (error) {
    logger.error('Erreur lors de la récupération des questionnaires:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
});

// GET /api/questionnaires/:id - Détails d'un questionnaire
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { organizationId } = req.user;

    const questionnaire = await prisma.questionnaire.findFirst({
      where: {
        id,
        organizationId
      },
      include: {
        questions: {
          orderBy: { order: 'asc' }
        },
        _count: {
          select: {
            evaluations: true
          }
        }
      }
    });

    if (!questionnaire) {
      return res.status(404).json({ error: 'Questionnaire non trouvé' });
    }

    res.json(questionnaire);

  } catch (error) {
    logger.error('Erreur lors de la récupération du questionnaire:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
});

// POST /api/questionnaires - Créer un questionnaire
router.post('/', async (req, res) => {
  try {
    const { organizationId, userId } = req.user;
    const { title, description, category, questions, isTemplate } = req.body;

    const questionnaire = await prisma.questionnaire.create({
      data: {
        title,
        description,
        category,
        isTemplate: isTemplate || false,
        organizationId,
        createdBy: userId,
        questions: {
          create: questions?.map((q: any, index: number) => ({
            order: index + 1,
            type: q.type,
            text: q.text,
            description: q.description,
            isRequired: q.isRequired || false,
            options: q.options,
            validationRules: q.validationRules,
            scoringRules: q.scoringRules,
            category: q.category,
            weight: q.weight || 1.0
          })) || []
        }
      },
      include: {
        questions: true
      }
    });

    logger.info(`Questionnaire créé: ${questionnaire.id}`);
    res.status(201).json(questionnaire);

  } catch (error) {
    logger.error('Erreur lors de la création du questionnaire:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
});

// PUT /api/questionnaires/:id - Modifier un questionnaire
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { organizationId } = req.user;
    const { title, description, category, isActive, questions } = req.body;

    const questionnaire = await prisma.questionnaire.findFirst({
      where: { id, organizationId }
    });

    if (!questionnaire) {
      return res.status(404).json({ error: 'Questionnaire non trouvé' });
    }

    const updatedQuestionnaire = await prisma.questionnaire.update({
      where: { id },
      data: {
        title,
        description,
        category,
        isActive,
        questions: questions ? {
          deleteMany: {},
          create: questions.map((q: any, index: number) => ({
            order: index + 1,
            type: q.type,
            text: q.text,
            description: q.description,
            isRequired: q.isRequired || false,
            options: q.options,
            validationRules: q.validationRules,
            scoringRules: q.scoringRules,
            category: q.category,
            weight: q.weight || 1.0
          }))
        } : undefined
      },
      include: {
        questions: {
          orderBy: { order: 'asc' }
        }
      }
    });

    logger.info(`Questionnaire modifié: ${id}`);
    res.json(updatedQuestionnaire);

  } catch (error) {
    logger.error('Erreur lors de la modification du questionnaire:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
});

// DELETE /api/questionnaires/:id - Supprimer un questionnaire
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { organizationId } = req.user;

    const questionnaire = await prisma.questionnaire.findFirst({
      where: { id, organizationId },
      include: {
        _count: {
          select: { evaluations: true }
        }
      }
    });

    if (!questionnaire) {
      return res.status(404).json({ error: 'Questionnaire non trouvé' });
    }

    if (questionnaire._count.evaluations > 0) {
      return res.status(400).json({ 
        error: 'Impossible de supprimer un questionnaire avec des évaluations associées' 
      });
    }

    await prisma.questionnaire.delete({ where: { id } });

    logger.info(`Questionnaire supprimé: ${id}`);
    res.status(204).send();

  } catch (error) {
    logger.error('Erreur lors de la suppression du questionnaire:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
});

// GET /api/questionnaires/:id/statistics - Statistiques d'un questionnaire
router.get('/:id/statistics', async (req, res) => {
  try {
    const { id } = req.params;
    const { organizationId } = req.user;

    const questionnaire = await prisma.questionnaire.findFirst({
      where: { id, organizationId },
      include: {
        evaluations: {
          where: { status: 'COMPLETED' },
          include: {
            answers: true
          }
        }
      }
    });

    if (!questionnaire) {
      return res.status(404).json({ error: 'Questionnaire non trouvé' });
    }

    const stats = {
      totalEvaluations: questionnaire.evaluations.length,
      averageScore: questionnaire.evaluations.length > 0 
        ? questionnaire.evaluations.reduce((sum, e) => sum + (e.score || 0), 0) / questionnaire.evaluations.length 
        : 0,
      completionRate: 0, // À calculer
      riskDistribution: {
        LOW: 0,
        MEDIUM: 0,
        HIGH: 0,
        CRITICAL: 0
      }
    };

    // Calcul de la distribution des risques
    questionnaire.evaluations.forEach(evaluation => {
      if (evaluation.riskLevel) {
        stats.riskDistribution[evaluation.riskLevel]++;
      }
    });

    res.json(stats);

  } catch (error) {
    logger.error('Erreur lors du calcul des statistiques:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
});

export default router; 