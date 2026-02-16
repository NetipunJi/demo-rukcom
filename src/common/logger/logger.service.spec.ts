import { Test, TestingModule } from '@nestjs/testing';
import { LoggerModule } from 'nestjs-pino';
import { PinoLogger } from 'nestjs-pino';

describe('PinoLogger', () => {
  let logger: PinoLogger;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        LoggerModule.forRoot({
          pinoHttp: {
            level: 'silent', // Silent in tests
          },
        }),
      ],
    }).compile();

    logger = await module.resolve<PinoLogger>(PinoLogger);
  });

  it('should be defined', () => {
    expect(logger).toBeDefined();
  });

  it('should have info method', () => {
    expect(typeof logger.info).toBe('function');
  });

  it('should set context', () => {
    logger.setContext('TestContext');
    expect(logger).toBeDefined();
  });
});
