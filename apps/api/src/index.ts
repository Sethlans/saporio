import { buildApp } from './app';
import { parseEnv } from './config/env';
import { createDbClient } from './db/client';
import { runMigrations } from './db/migrate';

const env = parseEnv();
const { db } = createDbClient(env.DATABASE_PATH);
runMigrations(db);
const app = buildApp({ db });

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