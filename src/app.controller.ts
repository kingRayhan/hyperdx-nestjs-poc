import { Controller, Post } from '@nestjs/common';
import { AppLoggerService } from './shared/app-logger/app-logger.service';

@Controller()
export class AppController {
  constructor(private readonly logger: AppLoggerService) {}

  @Post('hello')
  async getHello(): Promise<string> {
    this.logger.log({ message: 'bkash-logger-info' });

    await new Promise((resolve) => setTimeout(resolve, 1000));
    this.logger.log({
      message: 'bkash-logger-info-2',
      data: { userId: '123' },
    });
    this.logger.log({
      message: 'bkash-logger-info-3',
      data: { userId: '456' },
    });

    await new Promise((resolve) => setTimeout(resolve, 2000));
    this.logger.log({
      message: 'bkash-logger-info-4',
      data: { userId: '789' },
    });
    this.logger.log({
      message: 'bkash-logger-info-5',
      data: { userId: '101' },
    });

    return 'Hello World!';
  }

  @Post('error')
  getError() {
    this.logger.log({ message: 'bkash-logger-error', level: 'error' });
    return 'Hello World!';
  }
}
