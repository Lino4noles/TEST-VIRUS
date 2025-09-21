import * as dotenv from 'dotenv';
import * as path from 'path';
import { logger } from '../utils/logger';
import { EnvironmentConfig, Environment } from '../types/environment.types';

class EnvironmentManager {
  private static instance: EnvironmentManager;
  private config!: EnvironmentConfig;

  private constructor() { }

  static getInstance(): EnvironmentManager {
    if (!EnvironmentManager.instance) {
      EnvironmentManager.instance = new EnvironmentManager();
    }
    return EnvironmentManager.instance;
  }

  load(): void {
    const env = (process.env.NODE_ENV || 'sit').toLowerCase() as Environment;
    const envPath = path.resolve(`.env.${env}`);
    dotenv.config({ path: envPath, override: true });

    const { BASE_URL, BROWSERSTACK_USERNAME, BROWSERSTACK_ACCESS_KEY, GEO_LOCATION } = process.env;

    // Validate required environment variables before setting config
    const required = ['BASE_URL', 'BROWSERSTACK_USERNAME', 'BROWSERSTACK_ACCESS_KEY'];
    const missing = required.filter(key => !process.env[key]);
    if (missing.length) {
      throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }

    // After validation, we know these variables exist, so non-null assertion is safe
    this.config = {
      BASE_URL: BASE_URL!,
      BROWSERSTACK_USERNAME: BROWSERSTACK_USERNAME!,
      BROWSERSTACK_ACCESS_KEY: BROWSERSTACK_ACCESS_KEY!,
      GEO_LOCATION: GEO_LOCATION || 'US',
    };

    logger.info(`Loaded config from ${envPath}`);
  }

  getConfig(): EnvironmentConfig {
    if (!this.config) this.load();
    return this.config;
  }

  get(key: keyof EnvironmentConfig): string {
    return this.getConfig()[key];
  }
}

export default EnvironmentManager.getInstance();