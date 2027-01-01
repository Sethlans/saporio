import { fastify } from 'fastify';
import cors from '@fastify/cors';
import { serializerCompiler, validatorCompiler, ZodTypeProvider } from 'fastify-type-provider-zod';
import { healthRoutes } from './modules/health/routes';

/**
 * Domain error for business logic failures. Maps to the standard API error envelope.
 */
export class AppError extends Error {
  readonly code: string;
  readonly details: unknown | null;

  constructor(code: string, message: string, details: unknown | null = null) {
    super(message);
    this.code = code;
    this.details = details;
  }
}

export function buildApp(options: Record<string, unknown> = {}) {
  const app = fastify(options).withTypeProvider<ZodTypeProvider>();

  app.setSerializerCompiler(serializerCompiler);
  app.setValidatorCompiler(validatorCompiler);

  app.register(cors);

  app.setErrorHandler((error: Error, request, reply) => {
    // Zod validation errors from Fastify schema validators
    if ('validation' in error && error.validation !== undefined) {
      reply.status(400);
      reply.send({
        error: {
          code: 'VALIDATION_ERROR',
          message: error.message,
          details: error.validation,
        },
      });
      return;
    }

    // Domain errors
    if (error instanceof AppError) {
      reply.status(500);
      reply.send({
        error: {
          code: error.code,
          message: error.message,
          details: error.details,
        },
      });
      return;
    }

    // Uncaught errors
    reply.status(500);
    reply.send({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: error.message,
        details: null,
      },
    });
  });

  app.register(healthRoutes);

  return app;
}