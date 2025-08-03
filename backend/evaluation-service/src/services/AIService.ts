import { prisma } from '../index';
import { logger } from '../utils/logger';
import OpenAI from 'openai';
import Sentiment from 'sentiment';
import nlp from 'compromise';

export class AIService {
  private openai: OpenAI;
  private sentiment: Sentiment;

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
    this.sentiment = new Sentiment();
  }

  // Analyse de sentiment des réponses textuelles
  async analyzeSentiment(text: string): Promise<{
    score: number;
    comparative: number;
    tokens: string[];
    words: string[];
    positive: string[];
    negative: string[];
  }> {
    try {
      const result = this.sentiment.analyze(text);
      logger.info(`Analyse de sentiment effectuée pour le texte: ${text.substring(0, 50)}...`);
      return result;
    } catch (error) {
      logger.error('Erreur lors de l\'analyse de sentiment:', error);
      throw error;
    }
  }

  // Évaluation des risques basée sur les réponses
  async assessRisk(evaluationId: string): Promise<{
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    confidence: number;
    factors: string[];
    recommendations: string[];
  }> {
    try {
      const evaluation = await prisma.evaluation.findUnique({
        where: { id: evaluationId },
        include: {
          answers: {
            include: {
              question: true
            }
          },
          questionnaire: true
        }
      });

      if (!evaluation) {
        throw new Error('Évaluation non trouvée');
      }

      // Analyse des réponses pour détecter les signaux d'alerte
      const riskFactors = [];
      let riskScore = 0;

      for (const answer of evaluation.answers) {
        const value = answer.value as any;
        
        // Analyse des réponses textuelles
        if (typeof value === 'string' && value.length > 10) {
          const sentiment = await this.analyzeSentiment(value);
          if (sentiment.score < -2) {
            riskFactors.push('Sentiment négatif détecté');
            riskScore += 2;
          }
        }

        // Analyse des scores faibles
        if (answer.score !== null && answer.score < 3) {
          riskFactors.push('Score faible détecté');
          riskScore += 1;
        }

        // Détection de mots-clés à risque
        const text = typeof value === 'string' ? value : JSON.stringify(value);
        const doc = nlp(text);
        const riskKeywords = ['suicide', 'violence', 'dépression', 'isolement', 'drogue', 'alcool'];
        
        for (const keyword of riskKeywords) {
          if (doc.has(keyword)) {
            riskFactors.push(`Mot-clé à risque détecté: ${keyword}`);
            riskScore += 3;
          }
        }
      }

      // Détermination du niveau de risque
      let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
      if (riskScore >= 8) riskLevel = 'CRITICAL';
      else if (riskScore >= 5) riskLevel = 'HIGH';
      else if (riskScore >= 2) riskLevel = 'MEDIUM';
      else riskLevel = 'LOW';

      // Génération de recommandations avec OpenAI
      const recommendations = await this.generateRecommendations(evaluation, riskLevel, riskFactors);

      return {
        riskLevel,
        confidence: Math.min(0.95, 0.5 + (riskScore * 0.1)),
        factors: riskFactors,
        recommendations
      };

    } catch (error) {
      logger.error('Erreur lors de l\'évaluation des risques:', error);
      throw error;
    }
  }

  // Génération de recommandations avec IA
  async generateRecommendations(evaluation: any, riskLevel: string, factors: string[]): Promise<string[]> {
    try {
      const prompt = `
        En tant qu'expert en travail social, analysez cette évaluation et générez des recommandations.
        
        Niveau de risque: ${riskLevel}
        Facteurs de risque: ${factors.join(', ')}
        Catégorie: ${evaluation.questionnaire.category}
        
        Générez 3-5 recommandations concrètes et actionnables pour les travailleurs sociaux.
        Format: Liste simple, une recommandation par ligne.
      `;

      const completion = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "Vous êtes un expert en travail social spécialisé dans l'évaluation et l'intervention."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 300,
        temperature: 0.7
      });

      const recommendations = completion.choices[0]?.message?.content
        ?.split('\n')
        .filter(line => line.trim().length > 0)
        .map(line => line.replace(/^[-*]\s*/, '').trim())
        .slice(0, 5) || [];

      return recommendations;

    } catch (error) {
      logger.error('Erreur lors de la génération des recommandations:', error);
      return [
        'Effectuer un suivi régulier',
        'Évaluer les besoins en soutien',
        'Considérer une intervention spécialisée'
      ];
    }
  }

  // Analyse prédictive des progrès
  async predictProgress(clientId: string, category: string): Promise<{
    predictedScore: number;
    confidence: number;
    timeline: number; // en semaines
    factors: string[];
  }> {
    try {
      // Récupération de l'historique des évaluations
      const evaluations = await prisma.evaluation.findMany({
        where: {
          clientId,
          questionnaire: {
            category
          },
          status: 'COMPLETED'
        },
        orderBy: {
          createdAt: 'asc'
        },
        take: 10
      });

      if (evaluations.length < 2) {
        return {
          predictedScore: 0,
          confidence: 0.3,
          timeline: 12,
          factors: ['Données insuffisantes pour prédiction']
        };
      }

      // Calcul de la tendance
      const scores = evaluations.map(e => e.score || 0);
      const trend = this.calculateTrend(scores);
      
      // Prédiction basée sur la tendance
      const lastScore = scores[scores.length - 1];
      const predictedScore = Math.max(0, Math.min(10, lastScore + trend * 3));
      
      // Facteurs influençant la prédiction
      const factors = [];
      if (trend > 0.5) factors.push('Tendance positive');
      if (trend < -0.5) factors.push('Tendance négative');
      if (evaluations.length >= 5) factors.push('Historique riche');
      else factors.push('Historique limité');

      return {
        predictedScore,
        confidence: Math.min(0.9, 0.4 + (evaluations.length * 0.1)),
        timeline: 12,
        factors
      };

    } catch (error) {
      logger.error('Erreur lors de la prédiction des progrès:', error);
      throw error;
    }
  }

  // Traitement des diagnostics en attente
  async processPendingDiagnostics(): Promise<void> {
    try {
      const pendingDiagnostics = await prisma.aIDiagnostic.findMany({
        where: {
          status: 'PROCESSING'
        },
        include: {
          evaluation: true
        }
      });

      logger.info(`Traitement de ${pendingDiagnostics.length} diagnostics en attente`);

      for (const diagnostic of pendingDiagnostics) {
        try {
          let output: any = {};
          
          switch (diagnostic.type) {
            case 'SENTIMENT_ANALYSIS':
              const answers = await prisma.answer.findMany({
                where: { evaluationId: diagnostic.evaluationId },
                include: { question: true }
              });
              
              const textAnswers = answers
                .filter(a => typeof a.value === 'string')
                .map(a => a.value as string)
                .join(' ');
              
              if (textAnswers) {
                output = await this.analyzeSentiment(textAnswers);
              }
              break;

            case 'RISK_ASSESSMENT':
              output = await this.assessRisk(diagnostic.evaluationId);
              break;

            case 'PROGRESS_PREDICTION':
              output = await this.predictProgress(
                diagnostic.evaluation.clientId,
                diagnostic.evaluation.questionnaire.category
              );
              break;

            default:
              output = { error: 'Type de diagnostic non supporté' };
          }

          // Mise à jour du diagnostic
          await prisma.aIDiagnostic.update({
            where: { id: diagnostic.id },
            data: {
              output,
              status: 'COMPLETED',
              confidence: output.confidence || 0.8,
              processingTime: Date.now() - diagnostic.createdAt.getTime()
            }
          });

        } catch (error) {
          logger.error(`Erreur lors du traitement du diagnostic ${diagnostic.id}:`, error);
          
          await prisma.aIDiagnostic.update({
            where: { id: diagnostic.id },
            data: {
              status: 'FAILED',
              error: error instanceof Error ? error.message : 'Erreur inconnue'
            }
          });
        }
      }

    } catch (error) {
      logger.error('Erreur lors du traitement des diagnostics en attente:', error);
      throw error;
    }
  }

  // Calcul de tendance simple
  private calculateTrend(values: number[]): number {
    if (values.length < 2) return 0;
    
    const n = values.length;
    const sumX = (n * (n - 1)) / 2;
    const sumY = values.reduce((sum, val) => sum + val, 0);
    const sumXY = values.reduce((sum, val, index) => sum + (index * val), 0);
    const sumX2 = values.reduce((sum, _, index) => sum + (index * index), 0);
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    return slope;
  }
} 