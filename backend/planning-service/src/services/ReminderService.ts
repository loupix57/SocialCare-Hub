import { prisma } from '../index';
import { NotificationService } from './NotificationService';
import { logger } from '../utils/logger';
import moment from 'moment';

export class ReminderService {
  private notificationService: NotificationService;

  constructor() {
    this.notificationService = new NotificationService();
  }

  // Vérifier les rappels à envoyer
  async checkReminders() {
    try {
      const now = new Date();
      const reminders = await prisma.reminder.findMany({
        where: {
          isCompleted: false,
          dueDate: {
            gte: now,
            lte: moment(now).add(1, 'hour').toDate(), // Rappels dans la prochaine heure
          },
        },
        include: {
          calendar: true,
        },
      });

      for (const reminder of reminders) {
        await this.processReminder(reminder);
      }

      logger.info(`Vérification des rappels terminée: ${reminders.length} rappels traités`);
    } catch (error) {
      logger.error('Erreur lors de la vérification des rappels', { error });
    }
  }

  // Traiter un rappel spécifique
  async processReminder(reminder: any) {
    try {
      const now = new Date();
      const dueTime = new Date(reminder.dueDate);
      const timeDiff = dueTime.getTime() - now.getTime();
      const minutesDiff = Math.floor(timeDiff / (1000 * 60));

      // Vérifier si le rappel doit être envoyé maintenant
      if (minutesDiff <= reminder.notifyBefore && minutesDiff >= 0) {
        await this.sendReminderNotification(reminder);
        
        // Marquer le rappel comme traité
        await prisma.reminder.update({
          where: { id: reminder.id },
          data: { isCompleted: true },
        });

        logger.info('Rappel envoyé et marqué comme traité', { reminderId: reminder.id });
      }
    } catch (error) {
      logger.error('Erreur lors du traitement du rappel', { error, reminderId: reminder.id });
    }
  }

  // Envoyer la notification de rappel
  async sendReminderNotification(reminder: any) {
    try {
      const channels = reminder.notificationChannels || ['IN_APP'];
      const title = `Rappel: ${reminder.title}`;
      const message = reminder.description || `Rappel pour: ${reminder.title}`;

      // Récupérer les informations utilisateur si disponible
      const userId = reminder.workerId || reminder.calendar?.createdById;
      
      if (userId) {
        await this.notificationService.sendMultiChannelNotification(
          userId,
          title,
          message,
          channels,
          {
            reminderId: reminder.id,
            type: reminder.type,
            priority: reminder.priority,
          }
        );
      }

      logger.info('Notification de rappel envoyée', { reminderId: reminder.id, channels });
    } catch (error) {
      logger.error('Erreur lors de l\'envoi de la notification de rappel', { error, reminderId: reminder.id });
    }
  }

  // Vérifier les événements à venir
  async checkUpcomingEvents() {
    try {
      const now = new Date();
      const upcomingEvents = await prisma.event.findMany({
        where: {
          startTime: {
            gte: now,
            lte: moment(now).add(24, 'hours').toDate(), // Événements dans les 24h
          },
          status: 'SCHEDULED',
        },
        include: {
          calendar: true,
        },
      });

      for (const event of upcomingEvents) {
        await this.processEventReminder(event);
      }

      logger.info(`Vérification des événements terminée: ${upcomingEvents.length} événements traités`);
    } catch (error) {
      logger.error('Erreur lors de la vérification des événements', { error });
    }
  }

  // Traiter un rappel d'événement
  async processEventReminder(event: any) {
    try {
      const now = new Date();
      const eventTime = new Date(event.startTime);
      const timeDiff = eventTime.getTime() - now.getTime();
      const minutesDiff = Math.floor(timeDiff / (1000 * 60));

      // Envoyer un rappel 15 minutes avant l'événement
      if (minutesDiff <= 15 && minutesDiff > 0) {
        await this.sendEventNotification(event);
        logger.info('Rappel d\'événement envoyé', { eventId: event.id });
      }
    } catch (error) {
      logger.error('Erreur lors du traitement du rappel d\'événement', { error, eventId: event.id });
    }
  }

  // Envoyer la notification d'événement
  async sendEventNotification(event: any) {
    try {
      const channels = ['IN_APP', 'EMAIL'];
      const title = `Événement à venir: ${event.title}`;
      const message = `Votre événement "${event.title}" commence dans 15 minutes.`;

      const userId = event.organizerId;
      
      if (userId) {
        await this.notificationService.sendMultiChannelNotification(
          userId,
          title,
          message,
          channels,
          {
            eventId: event.id,
            startTime: event.startTime,
            location: event.location,
            type: event.type,
          }
        );
      }

      // Notifier les participants
      if (event.attendees && event.attendees.length > 0) {
        for (const attendeeId of event.attendees) {
          if (attendeeId !== userId) {
            await this.notificationService.sendMultiChannelNotification(
              attendeeId,
              title,
              message,
              ['IN_APP'],
              {
                eventId: event.id,
                startTime: event.startTime,
                location: event.location,
                type: event.type,
              }
            );
          }
        }
      }

      logger.info('Notification d\'événement envoyée', { eventId: event.id });
    } catch (error) {
      logger.error('Erreur lors de l\'envoi de la notification d\'événement', { error, eventId: event.id });
    }
  }

  // Vérifier les tâches en retard
  async checkOverdueTasks() {
    try {
      const now = new Date();
      const overdueTasks = await prisma.task.findMany({
        where: {
          isCompleted: false,
          dueDate: {
            lt: now,
          },
        },
        include: {
          calendar: true,
        },
      });

      for (const task of overdueTasks) {
        await this.processOverdueTask(task);
      }

      logger.info(`Vérification des tâches en retard terminée: ${overdueTasks.length} tâches traitées`);
    } catch (error) {
      logger.error('Erreur lors de la vérification des tâches en retard', { error });
    }
  }

  // Traiter une tâche en retard
  async processOverdueTask(task: any) {
    try {
      const channels = ['IN_APP', 'EMAIL'];
      const title = `Tâche en retard: ${task.title}`;
      const message = `Votre tâche "${task.title}" est en retard depuis le ${new Date(task.dueDate).toLocaleDateString()}.`;

      const userId = task.assignedTo;
      
      if (userId) {
        await this.notificationService.sendMultiChannelNotification(
          userId,
          title,
          message,
          channels,
          {
            taskId: task.id,
            dueDate: task.dueDate,
            priority: task.priority,
          }
        );
      }

      logger.info('Notification de tâche en retard envoyée', { taskId: task.id });
    } catch (error) {
      logger.error('Erreur lors du traitement de la tâche en retard', { error, taskId: task.id });
    }
  }

  // Nettoyer les anciens événements
  async cleanupOldEvents() {
    try {
      const thirtyDaysAgo = moment().subtract(30, 'days').toDate();
      
      const deletedEvents = await prisma.event.deleteMany({
        where: {
          endTime: {
            lt: thirtyDaysAgo,
          },
          status: {
            in: ['COMPLETED', 'CANCELLED'],
          },
        },
      });

      logger.info(`Nettoyage des anciens événements terminé: ${deletedEvents.count} événements supprimés`);
    } catch (error) {
      logger.error('Erreur lors du nettoyage des anciens événements', { error });
    }
  }

  // Synchroniser les calendriers
  async syncCalendars() {
    try {
      const calendars = await prisma.calendar.findMany({
        include: {
          events: {
            where: {
              startTime: {
                gte: new Date(),
              },
            },
          },
        },
      });

      for (const calendar of calendars) {
        await this.processCalendarSync(calendar);
      }

      logger.info(`Synchronisation des calendriers terminée: ${calendars.length} calendriers traités`);
    } catch (error) {
      logger.error('Erreur lors de la synchronisation des calendriers', { error });
    }
  }

  // Traiter la synchronisation d'un calendrier
  async processCalendarSync(calendar: any) {
    try {
      // Ici, vous pourriez synchroniser avec des calendriers externes (Google Calendar, Outlook, etc.)
      // Pour l'instant, on simule la synchronisation
      
      logger.info('Synchronisation du calendrier traitée', { calendarId: calendar.id, eventCount: calendar.events.length });
    } catch (error) {
      logger.error('Erreur lors de la synchronisation du calendrier', { error, calendarId: calendar.id });
    }
  }

  // Créer un rappel automatique pour un événement
  async createEventReminder(eventId: string, notifyBefore: number = 15) {
    try {
      const event = await prisma.event.findUnique({
        where: { id: eventId },
        include: { calendar: true },
      });

      if (!event) {
        throw new Error('Événement non trouvé');
      }

      const reminderDate = moment(event.startTime).subtract(notifyBefore, 'minutes').toDate();

      const reminder = await prisma.reminder.create({
        data: {
          title: `Rappel: ${event.title}`,
          description: `Rappel pour l'événement "${event.title}"`,
          dueDate: reminderDate,
          type: 'APPOINTMENT',
          notifyBefore: notifyBefore,
          notificationChannels: ['IN_APP', 'EMAIL'],
          calendarId: event.calendarId,
          eventId: event.id,
          workerId: event.organizerId,
        },
      });

      logger.info('Rappel automatique créé pour l\'événement', { eventId, reminderId: reminder.id });
      return reminder;
    } catch (error) {
      logger.error('Erreur lors de la création du rappel automatique', { error, eventId });
      throw error;
    }
  }

  // Créer un rappel pour une tâche
  async createTaskReminder(taskId: string, notifyBefore: number = 60) {
    try {
      const task = await prisma.task.findUnique({
        where: { id: taskId },
        include: { calendar: true },
      });

      if (!task || !task.dueDate) {
        throw new Error('Tâche non trouvée ou sans date d\'échéance');
      }

      const reminderDate = moment(task.dueDate).subtract(notifyBefore, 'minutes').toDate();

      const reminder = await prisma.reminder.create({
        data: {
          title: `Rappel: ${task.title}`,
          description: `Rappel pour la tâche "${task.title}"`,
          dueDate: reminderDate,
          type: 'DEADLINE',
          notifyBefore: notifyBefore,
          notificationChannels: ['IN_APP', 'EMAIL'],
          calendarId: task.calendarId,
          workerId: task.assignedTo,
        },
      });

      logger.info('Rappel automatique créé pour la tâche', { taskId, reminderId: reminder.id });
      return reminder;
    } catch (error) {
      logger.error('Erreur lors de la création du rappel de tâche', { error, taskId });
      throw error;
    }
  }
} 