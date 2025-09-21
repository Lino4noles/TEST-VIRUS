import environmentManager from './environment';
import { logger } from '../utils/logger';

async function globalSetup() {
  try {
    environmentManager.load();
    const config = environmentManager.getConfig();

    logger.info('Global setup complete');
    logger.info(`BASE_URL: ${config.BASE_URL}`);
    logger.info(`GEO_LOCATION: ${config.GEO_LOCATION}`);
    logger.info(`BROWSERSTACK_USERNAME: ${config.BROWSERSTACK_USERNAME}`);
  } catch (error) {
    logger.error('Global setup failed:', error);
    throw error;
  }
}

export default globalSetup;