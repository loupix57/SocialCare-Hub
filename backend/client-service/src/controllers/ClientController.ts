import { Request, Response } from 'express';
import { prisma } from '../index';
import { logger } from '../utils/logger';
import { createError } from '../middleware/errorHandler';

export class ClientController {
  // Récupérer tous les clients avec pagination et filtres
  async getAllClients(req: Request, res: Response) {
    try {
      const {
        page = 1,
        limit = 10,
        status,
        priority,
        assignedWorkerId,
        search,
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = req.query;

      const pageNum = parseInt(page as string);
      const limitNum = parseInt(limit as string);
      const skip = (pageNum - 1) * limitNum;

      // Construction des filtres
      const where: any = {
        organizationId: req.user!.organizationId,
      };

      if (status) where.status = status;
      if (priority) where.priority = priority;
      if (assignedWorkerId) where.assignedWorkerId = assignedWorkerId;
      if (search) {
        where.OR = [
          { firstName: { contains: search as string, mode: 'insensitive' } },
          { lastName: { contains: search as string, mode: 'insensitive' } },
          { email: { contains: search as string, mode: 'insensitive' } },
        ];
      }

      // Récupération des clients
      const [clients, total] = await Promise.all([
        prisma.client.findMany({
          where,
          skip,
          take: limitNum,
          orderBy: { [sortBy as string]: sortOrder as 'asc' | 'desc' },
          include: {
            _count: {
              select: {
                documents: true,
                assessments: true,
                appointments: true,
                interventions: true,
                notes: true,
              },
            },
          },
        }),
        prisma.client.count({ where }),
      ]);

      const totalPages = Math.ceil(total / limitNum);

      res.json({
        data: clients,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages,
          hasNext: pageNum < totalPages,
          hasPrev: pageNum > 1,
        },
      });
    } catch (error) {
      logger.error('Erreur lors de la récupération des clients', { error });
      throw createError('Erreur lors de la récupération des clients', 500);
    }
  }

  // Rechercher des clients
  async searchClients(req: Request, res: Response) {
    try {
      const { q, limit = 10 } = req.query;
      const searchQuery = q as string;

      if (!searchQuery || searchQuery.length < 2) {
        return res.status(400).json({
          error: 'Le terme de recherche doit contenir au moins 2 caractères',
        });
      }

      const clients = await prisma.client.findMany({
        where: {
          organizationId: req.user!.organizationId,
          OR: [
            { firstName: { contains: searchQuery, mode: 'insensitive' } },
            { lastName: { contains: searchQuery, mode: 'insensitive' } },
            { email: { contains: searchQuery, mode: 'insensitive' } },
            { phone: { contains: searchQuery, mode: 'insensitive' } },
          ],
        },
        take: parseInt(limit as string),
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          status: true,
          priority: true,
          createdAt: true,
        },
      });

      res.json({ data: clients });
    } catch (error) {
      logger.error('Erreur lors de la recherche de clients', { error });
      throw createError('Erreur lors de la recherche de clients', 500);
    }
  }

  // Récupérer un client par ID
  async getClientById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const client = await prisma.client.findFirst({
        where: {
          id,
          organizationId: req.user!.organizationId,
        },
        include: {
          documents: {
            orderBy: { createdAt: 'desc' },
            take: 5,
          },
          assessments: {
            orderBy: { createdAt: 'desc' },
            take: 5,
          },
          appointments: {
            orderBy: { startTime: 'asc' },
            take: 5,
            where: {
              startTime: {
                gte: new Date(),
              },
            },
          },
          interventions: {
            orderBy: { createdAt: 'desc' },
            take: 5,
          },
          notes: {
            orderBy: { createdAt: 'desc' },
            take: 10,
          },
          familyMembers: true,
          goals: {
            where: { status: 'ACTIVE' },
            orderBy: { createdAt: 'desc' },
          },
          referrals: {
            orderBy: { createdAt: 'desc' },
            take: 5,
          },
          financialRecords: {
            orderBy: { date: 'desc' },
            take: 10,
          },
          _count: {
            select: {
              documents: true,
              assessments: true,
              appointments: true,
              interventions: true,
              notes: true,
              familyMembers: true,
              goals: true,
              referrals: true,
              financialRecords: true,
            },
          },
        },
      });

      if (!client) {
        throw createError('Client non trouvé', 404);
      }

      res.json({ data: client });
    } catch (error) {
      logger.error('Erreur lors de la récupération du client', { error, clientId: req.params.id });
      throw error;
    }
  }

  // Créer un nouveau client
  async createClient(req: Request, res: Response) {
    try {
      const clientData = {
        ...req.body,
        organizationId: req.user!.organizationId,
      };

      const client = await prisma.client.create({
        data: clientData,
        include: {
          _count: {
            select: {
              documents: true,
              assessments: true,
              appointments: true,
              interventions: true,
              notes: true,
            },
          },
        },
      });

      logger.info('Nouveau client créé', { clientId: client.id, userId: req.user!.id });

      res.status(201).json({
        message: 'Client créé avec succès',
        data: client,
      });
    } catch (error) {
      logger.error('Erreur lors de la création du client', { error, data: req.body });
      throw createError('Erreur lors de la création du client', 500);
    }
  }

  // Mettre à jour un client
  async updateClient(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      // Vérifier que le client existe et appartient à l'organisation
      const existingClient = await prisma.client.findFirst({
        where: {
          id,
          organizationId: req.user!.organizationId,
        },
      });

      if (!existingClient) {
        throw createError('Client non trouvé', 404);
      }

      const client = await prisma.client.update({
        where: { id },
        data: updateData,
        include: {
          _count: {
            select: {
              documents: true,
              assessments: true,
              appointments: true,
              interventions: true,
              notes: true,
            },
          },
        },
      });

      logger.info('Client mis à jour', { clientId: id, userId: req.user!.id });

      res.json({
        message: 'Client mis à jour avec succès',
        data: client,
      });
    } catch (error) {
      logger.error('Erreur lors de la mise à jour du client', { error, clientId: req.params.id });
      throw error;
    }
  }

  // Supprimer un client
  async deleteClient(req: Request, res: Response) {
    try {
      const { id } = req.params;

      // Vérifier que le client existe et appartient à l'organisation
      const existingClient = await prisma.client.findFirst({
        where: {
          id,
          organizationId: req.user!.organizationId,
        },
      });

      if (!existingClient) {
        throw createError('Client non trouvé', 404);
      }

      // Suppression en cascade (gérée par Prisma)
      await prisma.client.delete({
        where: { id },
      });

      logger.info('Client supprimé', { clientId: id, userId: req.user!.id });

      res.json({
        message: 'Client supprimé avec succès',
      });
    } catch (error) {
      logger.error('Erreur lors de la suppression du client', { error, clientId: req.params.id });
      throw error;
    }
  }

  // Obtenir les statistiques des clients
  async getClientStats(req: Request, res: Response) {
    try {
      const [
        totalClients,
        activeClients,
        inactiveClients,
        closedClients,
        waitingListClients,
        highPriorityClients,
        urgentClients,
      ] = await Promise.all([
        prisma.client.count({
          where: { organizationId: req.user!.organizationId },
        }),
        prisma.client.count({
          where: {
            organizationId: req.user!.organizationId,
            status: 'ACTIVE',
          },
        }),
        prisma.client.count({
          where: {
            organizationId: req.user!.organizationId,
            status: 'INACTIVE',
          },
        }),
        prisma.client.count({
          where: {
            organizationId: req.user!.organizationId,
            status: 'CLOSED',
          },
        }),
        prisma.client.count({
          where: {
            organizationId: req.user!.organizationId,
            status: 'WAITING_LIST',
          },
        }),
        prisma.client.count({
          where: {
            organizationId: req.user!.organizationId,
            priority: 'HIGH',
          },
        }),
        prisma.client.count({
          where: {
            organizationId: req.user!.organizationId,
            priority: 'URGENT',
          },
        }),
      ]);

      res.json({
        data: {
          total: totalClients,
          byStatus: {
            active: activeClients,
            inactive: inactiveClients,
            closed: closedClients,
            waitingList: waitingListClients,
          },
          byPriority: {
            high: highPriorityClients,
            urgent: urgentClients,
          },
        },
      });
    } catch (error) {
      logger.error('Erreur lors de la récupération des statistiques', { error });
      throw createError('Erreur lors de la récupération des statistiques', 500);
    }
  }

  // Obtenir les clients par statut
  async getClientsByStatus(req: Request, res: Response) {
    try {
      const { status } = req.query;

      const clients = await prisma.client.findMany({
        where: {
          organizationId: req.user!.organizationId,
          status: status as any,
        },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          status: true,
          priority: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      res.json({ data: clients });
    } catch (error) {
      logger.error('Erreur lors de la récupération des clients par statut', { error });
      throw createError('Erreur lors de la récupération des clients par statut', 500);
    }
  }

  // Obtenir les clients par priorité
  async getClientsByPriority(req: Request, res: Response) {
    try {
      const { priority } = req.query;

      const clients = await prisma.client.findMany({
        where: {
          organizationId: req.user!.organizationId,
          priority: priority as any,
        },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          status: true,
          priority: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      res.json({ data: clients });
    } catch (error) {
      logger.error('Erreur lors de la récupération des clients par priorité', { error });
      throw createError('Erreur lors de la récupération des clients par priorité', 500);
    }
  }

  // Exporter les clients en CSV
  async exportClientsCSV(req: Request, res: Response) {
    try {
      const clients = await prisma.client.findMany({
        where: { organizationId: req.user!.organizationId },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          status: true,
          priority: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      // Génération du CSV (simplifié)
      const csvHeader = 'ID,Prénom,Nom,Email,Téléphone,Statut,Priorité,Date de création\n';
      const csvData = clients
        .map(
          (client) =>
            `${client.id},${client.firstName},${client.lastName},${client.email || ''},${client.phone || ''},${client.status},${client.priority},${client.createdAt.toISOString()}`
        )
        .join('\n');

      const csv = csvHeader + csvData;

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=clients.csv');
      res.send(csv);
    } catch (error) {
      logger.error('Erreur lors de l\'export CSV', { error });
      throw createError('Erreur lors de l\'export CSV', 500);
    }
  }

  // Exporter un client en PDF
  async exportClientPDF(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const client = await prisma.client.findFirst({
        where: {
          id,
          organizationId: req.user!.organizationId,
        },
        include: {
          documents: true,
          assessments: true,
          appointments: true,
          interventions: true,
          notes: true,
          familyMembers: true,
          goals: true,
          referrals: true,
          financialRecords: true,
        },
      });

      if (!client) {
        throw createError('Client non trouvé', 404);
      }

      // Ici, vous pourriez utiliser une bibliothèque comme PDFKit pour générer le PDF
      // Pour l'instant, on retourne les données en JSON
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename=client-${id}.json`);
      res.json({ data: client });
    } catch (error) {
      logger.error('Erreur lors de l\'export PDF', { error, clientId: req.params.id });
      throw error;
    }
  }

  // Mise à jour en lot du statut
  async bulkUpdateStatus(req: Request, res: Response) {
    try {
      const { clientIds, status } = req.body;

      if (!clientIds || !Array.isArray(clientIds) || clientIds.length === 0) {
        throw createError('Liste des IDs de clients requise', 400);
      }

      if (!status) {
        throw createError('Nouveau statut requis', 400);
      }

      const result = await prisma.client.updateMany({
        where: {
          id: { in: clientIds },
          organizationId: req.user!.organizationId,
        },
        data: { status },
      });

      logger.info('Mise à jour en lot du statut', {
        updatedCount: result.count,
        status,
        userId: req.user!.id,
      });

      res.json({
        message: `${result.count} client(s) mis à jour avec succès`,
        updatedCount: result.count,
      });
    } catch (error) {
      logger.error('Erreur lors de la mise à jour en lot', { error });
      throw error;
    }
  }

  // Attribution en lot d'un travailleur
  async bulkAssignWorker(req: Request, res: Response) {
    try {
      const { clientIds, assignedWorkerId } = req.body;

      if (!clientIds || !Array.isArray(clientIds) || clientIds.length === 0) {
        throw createError('Liste des IDs de clients requise', 400);
      }

      if (!assignedWorkerId) {
        throw createError('ID du travailleur assigné requis', 400);
      }

      const result = await prisma.client.updateMany({
        where: {
          id: { in: clientIds },
          organizationId: req.user!.organizationId,
        },
        data: { assignedWorkerId },
      });

      logger.info('Attribution en lot d\'un travailleur', {
        updatedCount: result.count,
        assignedWorkerId,
        userId: req.user!.id,
      });

      res.json({
        message: `${result.count} client(s) assigné(s) avec succès`,
        updatedCount: result.count,
      });
    } catch (error) {
      logger.error('Erreur lors de l\'attribution en lot', { error });
      throw error;
    }
  }
} 