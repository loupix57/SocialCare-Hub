import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { createError } from './errorHandler';

// Schéma de validation pour les clients
const clientSchema = Joi.object({
  firstName: Joi.string().min(2).max(50).required(),
  lastName: Joi.string().min(2).max(50).required(),
  dateOfBirth: Joi.date().max('now').optional(),
  gender: Joi.string().valid('MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY').optional(),
  email: Joi.string().email().optional(),
  phone: Joi.string().pattern(/^[\+]?[1-9][\d]{0,15}$/).optional(),
  address: Joi.string().max(200).optional(),
  city: Joi.string().max(100).optional(),
  postalCode: Joi.string().max(10).optional(),
  country: Joi.string().max(100).optional(),
  socialSecurityNumber: Joi.string().max(20).optional(),
  emergencyContact: Joi.string().max(100).optional(),
  emergencyPhone: Joi.string().pattern(/^[\+]?[1-9][\d]{0,15}$/).optional(),
  maritalStatus: Joi.string().valid('SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED', 'SEPARATED', 'CIVIL_PARTNERSHIP').optional(),
  occupation: Joi.string().max(100).optional(),
  income: Joi.number().positive().optional(),
  housingType: Joi.string().valid('OWNED', 'RENTED', 'SOCIAL_HOUSING', 'HOMELESS', 'TEMPORARY', 'OTHER').optional(),
  status: Joi.string().valid('ACTIVE', 'INACTIVE', 'CLOSED', 'WAITING_LIST').optional(),
  priority: Joi.string().valid('LOW', 'MEDIUM', 'HIGH', 'URGENT').optional(),
  riskLevel: Joi.string().valid('LOW', 'MEDIUM', 'HIGH', 'CRITICAL').optional(),
  assignedWorkerId: Joi.string().uuid().optional(),
});

// Middleware de validation pour les données client
export const validateClientData = (req: Request, res: Response, next: NextFunction) => {
  const { error, value } = clientSchema.validate(req.body, { abortEarly: false });

  if (error) {
    const errorMessage = error.details.map(detail => detail.message).join(', ');
    throw createError(`Données de validation invalides: ${errorMessage}`, 400);
  }

  req.body = value;
  next();
};

// Schéma de validation pour les documents
const documentSchema = Joi.object({
  title: Joi.string().min(1).max(100).required(),
  description: Joi.string().max(500).optional(),
  category: Joi.string().valid('IDENTITY', 'MEDICAL', 'LEGAL', 'FINANCIAL', 'SOCIAL', 'EDUCATION', 'OTHER').required(),
  isPrivate: Joi.boolean().optional(),
  clientId: Joi.string().uuid().required(),
});

// Middleware de validation pour les documents
export const validateDocumentData = (req: Request, res: Response, next: NextFunction) => {
  const { error, value } = documentSchema.validate(req.body, { abortEarly: false });

  if (error) {
    const errorMessage = error.details.map(detail => detail.message).join(', ');
    throw createError(`Données de validation invalides: ${errorMessage}`, 400);
  }

  req.body = value;
  next();
};

// Schéma de validation pour les évaluations
const assessmentSchema = Joi.object({
  title: Joi.string().min(1).max(100).required(),
  description: Joi.string().max(500).optional(),
  type: Joi.string().valid('PSYCHOLOGICAL', 'SOCIAL', 'MEDICAL', 'EDUCATIONAL', 'VOCATIONAL', 'RISK', 'OTHER').required(),
  score: Joi.number().integer().min(0).optional(),
  maxScore: Joi.number().integer().min(1).optional(),
  notes: Joi.string().max(1000).optional(),
  clientId: Joi.string().uuid().required(),
});

// Middleware de validation pour les évaluations
export const validateAssessmentData = (req: Request, res: Response, next: NextFunction) => {
  const { error, value } = assessmentSchema.validate(req.body, { abortEarly: false });

  if (error) {
    const errorMessage = error.details.map(detail => detail.message).join(', ');
    throw createError(`Données de validation invalides: ${errorMessage}`, 400);
  }

  req.body = value;
  next();
};

// Schéma de validation pour les rendez-vous
const appointmentSchema = Joi.object({
  title: Joi.string().min(1).max(100).required(),
  description: Joi.string().max(500).optional(),
  startTime: Joi.date().greater('now').required(),
  endTime: Joi.date().greater(Joi.ref('startTime')).required(),
  location: Joi.string().max(200).optional(),
  type: Joi.string().valid('INITIAL', 'FOLLOW_UP', 'EMERGENCY', 'GROUP', 'HOME_VISIT', 'TELEPHONE', 'VIDEO').required(),
  notes: Joi.string().max(1000).optional(),
  clientId: Joi.string().uuid().required(),
  workerId: Joi.string().uuid().required(),
});

// Middleware de validation pour les rendez-vous
export const validateAppointmentData = (req: Request, res: Response, next: NextFunction) => {
  const { error, value } = appointmentSchema.validate(req.body, { abortEarly: false });

  if (error) {
    const errorMessage = error.details.map(detail => detail.message).join(', ');
    throw createError(`Données de validation invalides: ${errorMessage}`, 400);
  }

  req.body = value;
  next();
};

// Schéma de validation pour les interventions
const interventionSchema = Joi.object({
  title: Joi.string().min(1).max(100).required(),
  description: Joi.string().min(1).max(1000).required(),
  type: Joi.string().valid('COUNSELING', 'CASE_MANAGEMENT', 'CRISIS_INTERVENTION', 'ADVOCACY', 'EDUCATION', 'REFERRAL', 'OTHER').required(),
  startDate: Joi.date().optional(),
  endDate: Joi.date().greater(Joi.ref('startDate')).optional(),
  outcome: Joi.string().max(500).optional(),
  clientId: Joi.string().uuid().required(),
  workerId: Joi.string().uuid().required(),
});

// Middleware de validation pour les interventions
export const validateInterventionData = (req: Request, res: Response, next: NextFunction) => {
  const { error, value } = interventionSchema.validate(req.body, { abortEarly: false });

  if (error) {
    const errorMessage = error.details.map(detail => detail.message).join(', ');
    throw createError(`Données de validation invalides: ${errorMessage}`, 400);
  }

  req.body = value;
  next();
};

// Schéma de validation pour les notes
const noteSchema = Joi.object({
  title: Joi.string().min(1).max(100).required(),
  content: Joi.string().min(1).max(2000).required(),
  type: Joi.string().valid('GENERAL', 'MEDICAL', 'BEHAVIORAL', 'PROGRESS', 'INCIDENT', 'OTHER').required(),
  isPrivate: Joi.boolean().optional(),
  clientId: Joi.string().uuid().required(),
});

// Middleware de validation pour les notes
export const validateNoteData = (req: Request, res: Response, next: NextFunction) => {
  const { error, value } = noteSchema.validate(req.body, { abortEarly: false });

  if (error) {
    const errorMessage = error.details.map(detail => detail.message).join(', ');
    throw createError(`Données de validation invalides: ${errorMessage}`, 400);
  }

  req.body = value;
  next();
}; 