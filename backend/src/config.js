import dotenv from 'dotenv';

dotenv.config();

// Railway is checked as well as NODE_ENV so that a missing NODE_ENV can't leave a deployment open.
export const isProduction =
  process.env.NODE_ENV === 'production' ||
  Boolean(process.env.RAILWAY_ENVIRONMENT_NAME || process.env.RAILWAY_ENVIRONMENT);

export const appPassword = process.env.APP_PASSWORD?.trim() || null;

if (isProduction && !appPassword) {
  console.error('APP_PASSWORD is not set. BoardVault will not start in production without it.');
  process.exit(1);
}
