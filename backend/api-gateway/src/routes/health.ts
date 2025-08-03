import { Router, Request, Response } from 'express';
import { logger } from '../utils/logger';

const router = Router();

// Health check simple
router.get('/', (req: Request, res: Response) => {
  res.json({
    status: 'OK',
    service: 'api-gateway',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    version: process.env.npm_package_version || '1.0.0'
  });
});

// Health check détaillé avec vérification des services
router.get('/detailed', async (req: Request, res: Response) => {
  const startTime = Date.now();
  
  try {
    // Vérifier les services connectés
    const services = {
      user: process.env.USER_SERVICE_URL || 'http://localhost:3001',
      client: process.env.CLIENT_SERVICE_URL || 'http://localhost:3002',
      planning: process.env.PLANNING_SERVICE_URL || 'http://localhost:3003',
      evaluation: process.env.EVALUATION_SERVICE_URL || 'http://localhost:3004',
      collaboration: process.env.COLLABORATION_SERVICE_URL || 'http://localhost:3005',
      resources: process.env.RESOURCES_SERVICE_URL || 'http://localhost:3006',
      communication: process.env.COMMUNICATION_SERVICE_URL || 'http://localhost:3007',
      finance: process.env.FINANCE_SERVICE_URL || 'http://localhost:3008',
      analytics: process.env.ANALYTICS_SERVICE_URL || 'http://localhost:3009',
      training: process.env.TRAINING_SERVICE_URL || 'http://localhost:3010',
      mobile: process.env.MOBILE_SERVICE_URL || 'http://localhost:3011'
    };

    // Vérifier la connectivité des services
    const serviceStatus = await Promise.allSettled(
      Object.entries(services).map(async ([name, url]) => {
        try {
          const response = await fetch(`${url}/health`, {
            method: 'GET',
            timeout: 5000
          });
          
          return {
            name,
            url,
            status: response.ok ? 'OK' : 'ERROR',
            statusCode: response.status,
            responseTime: Date.now() - startTime
          };
        } catch (error) {
          return {
            name,
            url,
            status: 'UNAVAILABLE',
            error: error instanceof Error ? error.message : 'Unknown error',
            responseTime: Date.now() - startTime
          };
        }
      })
    );

    const results = serviceStatus.map((result, index) => {
      const serviceName = Object.keys(services)[index];
      if (result.status === 'fulfilled') {
        return result.value;
      } else {
        return {
          name: serviceName,
          status: 'ERROR',
          error: result.reason?.message || 'Unknown error'
        };
      }
    });

    const allServicesHealthy = results.every(service => service.status === 'OK');
    const responseTime = Date.now() - startTime;

    logger.info('Health check detailed', {
      allServicesHealthy,
      responseTime,
      services: results
    });

    res.json({
      status: allServicesHealthy ? 'OK' : 'DEGRADED',
      service: 'api-gateway',
      timestamp: new Date().toISOString(),
      responseTime: `${responseTime}ms`,
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      version: process.env.npm_package_version || '1.0.0',
      services: results,
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
        external: Math.round(process.memoryUsage().external / 1024 / 1024)
      }
    });

  } catch (error) {
    logger.error('Health check error', { error: error instanceof Error ? error.message : 'Unknown error' });
    
    res.status(500).json({
      status: 'ERROR',
      service: 'api-gateway',
      error: 'Erreur lors de la vérification de santé',
      timestamp: new Date().toISOString()
    });
  }
});

// Health check pour les load balancers
router.get('/ping', (req: Request, res: Response) => {
  res.status(200).send('pong');
});

// Health check avec métriques système
router.get('/metrics', (req: Request, res: Response) => {
  const metrics = {
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: {
      used: process.memoryUsage().heapUsed,
      total: process.memoryUsage().heapTotal,
      external: process.memoryUsage().external,
      rss: process.memoryUsage().rss
    },
    cpu: process.cpuUsage(),
    platform: process.platform,
    nodeVersion: process.version,
    environment: process.env.NODE_ENV || 'development'
  };

  res.json(metrics);
});

export { router as healthCheck }; 