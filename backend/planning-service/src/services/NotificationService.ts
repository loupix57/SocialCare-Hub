import nodemailer from 'nodemailer';
import { logger } from '../utils/logger';

export class NotificationService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransporter({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  // Envoyer une notification par email
  async sendEmail(to: string, subject: string, content: string, html?: string) {
    try {
      const mailOptions = {
        from: process.env.SMTP_USER,
        to,
        subject,
        text: content,
        html: html || content,
      };

      const result = await this.transporter.sendMail(mailOptions);
      logger.info('Email envoyé avec succès', { to, subject, messageId: result.messageId });
      return result;
    } catch (error) {
      logger.error('Erreur lors de l\'envoi de l\'email', { error, to, subject });
      throw error;
    }
  }

  // Envoyer une notification SMS (via Twilio)
  async sendSMS(to: string, message: string) {
    try {
      // Ici, vous pourriez intégrer Twilio ou un autre service SMS
      // Pour l'instant, on simule l'envoi
      logger.info('SMS envoyé avec succès', { to, message });
      return { success: true, messageId: `sms_${Date.now()}` };
    } catch (error) {
      logger.error('Erreur lors de l\'envoi du SMS', { error, to, message });
      throw error;
    }
  }

  // Envoyer une notification push
  async sendPushNotification(userId: string, title: string, body: string, data?: any) {
    try {
      // Ici, vous pourriez intégrer Firebase Cloud Messaging ou un autre service
      // Pour l'instant, on simule l'envoi
      logger.info('Notification push envoyée avec succès', { userId, title, body });
      return { success: true, messageId: `push_${Date.now()}` };
    } catch (error) {
      logger.error('Erreur lors de l\'envoi de la notification push', { error, userId, title });
      throw error;
    }
  }

  // Envoyer une notification dans l'application
  async sendInAppNotification(userId: string, title: string, message: string, type: string = 'info') {
    try {
      // Ici, vous pourriez stocker la notification en base pour l'afficher dans l'UI
      logger.info('Notification in-app envoyée avec succès', { userId, title, message, type });
      return { success: true, messageId: `inapp_${Date.now()}` };
    } catch (error) {
      logger.error('Erreur lors de l\'envoi de la notification in-app', { error, userId, title });
      throw error;
    }
  }

  // Envoyer une notification multi-canal
  async sendMultiChannelNotification(
    userId: string,
    title: string,
    message: string,
    channels: string[],
    data?: any
  ) {
    try {
      const results = [];

      for (const channel of channels) {
        try {
          switch (channel.toUpperCase()) {
            case 'EMAIL':
              if (data?.email) {
                const result = await this.sendEmail(data.email, title, message);
                results.push({ channel: 'EMAIL', success: true, result });
              }
              break;

            case 'SMS':
              if (data?.phone) {
                const result = await this.sendSMS(data.phone, message);
                results.push({ channel: 'SMS', success: true, result });
              }
              break;

            case 'PUSH':
              const result = await this.sendPushNotification(userId, title, message, data);
              results.push({ channel: 'PUSH', success: true, result });
              break;

            case 'IN_APP':
              const inAppResult = await this.sendInAppNotification(userId, title, message);
              results.push({ channel: 'IN_APP', success: true, result: inAppResult });
              break;

            default:
              logger.warn('Canal de notification non supporté', { channel });
          }
        } catch (error) {
          logger.error('Erreur lors de l\'envoi via un canal', { channel, error });
          results.push({ channel, success: false, error: error.message });
        }
      }

      return results;
    } catch (error) {
      logger.error('Erreur lors de l\'envoi multi-canal', { error, userId, title });
      throw error;
    }
  }

  // Envoyer un rappel d'événement
  async sendEventReminder(userId: string, event: any, channels: string[]) {
    try {
      const title = `Rappel: ${event.title}`;
      const message = `Votre événement "${event.title}" commence dans ${event.notifyBefore} minutes.`;
      
      const data = {
        eventId: event.id,
        startTime: event.startTime,
        location: event.location,
        description: event.description,
      };

      return await this.sendMultiChannelNotification(userId, title, message, channels, data);
    } catch (error) {
      logger.error('Erreur lors de l\'envoi du rappel d\'événement', { error, userId, event });
      throw error;
    }
  }

  // Envoyer un rappel de tâche
  async sendTaskReminder(userId: string, task: any, channels: string[]) {
    try {
      const title = `Rappel de tâche: ${task.title}`;
      const message = `Votre tâche "${task.title}" est due ${task.dueDate ? `le ${new Date(task.dueDate).toLocaleDateString()}` : 'bientôt'}.`;
      
      const data = {
        taskId: task.id,
        dueDate: task.dueDate,
        priority: task.priority,
        description: task.description,
      };

      return await this.sendMultiChannelNotification(userId, title, message, channels, data);
    } catch (error) {
      logger.error('Erreur lors de l\'envoi du rappel de tâche', { error, userId, task });
      throw error;
    }
  }

  // Envoyer un rappel d'objectif
  async sendGoalReminder(userId: string, goal: any, channels: string[]) {
    try {
      const title = `Rappel d'objectif: ${goal.title}`;
      const message = `N\'oubliez pas votre objectif "${goal.title}" (${goal.progress}% complété).`;
      
      const data = {
        goalId: goal.id,
        progress: goal.progress,
        targetDate: goal.targetDate,
        description: goal.description,
      };

      return await this.sendMultiChannelNotification(userId, title, message, channels, data);
    } catch (error) {
      logger.error('Erreur lors de l\'envoi du rappel d\'objectif', { error, userId, goal });
      throw error;
    }
  }

  // Vérifier la configuration des notifications
  async testNotificationConfig() {
    try {
      const testEmail = process.env.TEST_EMAIL;
      if (testEmail) {
        await this.sendEmail(
          testEmail,
          'Test de configuration - Service Planification',
          'Ceci est un test de configuration du service de planification.'
        );
        logger.info('Test de configuration email réussi');
      }

      return { success: true, message: 'Configuration des notifications testée avec succès' };
    } catch (error) {
      logger.error('Erreur lors du test de configuration', { error });
      throw error;
    }
  }
} 