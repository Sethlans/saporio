import { z } from 'zod';
import { FastifyInstance } from 'fastify';

const HealthResponseSchema = z.object({
  status: z.literal('ok'),
  service: z.literal('saporio-api'),
  timestamp: z.string(),
});

export function healthRoutes(app: FastifyInstance) {
  app.get('/api/health', {
    schema: {
      response: HealthResponseSchema,
    },
    handler: () => ({
      status: 'ok',
      service: 'saporio-api',
      timestamp: new Date().toISOString(),
    }),
  });
}