import { databaseConfig } from './database.config';

describe('DatabaseConfig', () => {
  it('should load database configuration', () => {
    const config = databaseConfig();
    expect(config).toHaveProperty('type', 'postgres');
    expect(config).toHaveProperty('host');
    expect(config).toHaveProperty('port');
  });

  it('should have synchronize disabled in production', () => {
    process.env.NODE_ENV = 'production';
    const config = databaseConfig();
    expect(config.synchronize).toBe(false);
  });
});
