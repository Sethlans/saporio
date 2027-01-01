import { buildApp } from './app';
import { parseEnv } from './config/env';

const env = parseEnv();
const app = buildApp();

app.listen({ host: env.HOST, port: env.PORT }).then(() => {
  app.log.info('Server listening');
});

process.once('SIGINT', () => {
  app.close().then(() => {
    process.exit(0);
  });
});

process.once('SIGTERM', () => {
  app.close().then(() => {
    process.exit(0);
  });
});