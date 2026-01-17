import { Controller, Post } from '@nestjs/common';
import { AppLoggerService } from './shared/app-logger/app-logger.service';

@Controller()
export class AppController {
  constructor(private readonly logger: AppLoggerService) {}

  @Post('create-post')
  async getHello() {
    const payload = {
      title: `Post ${Date.now()}`,
      body: `Body ${Date.now()}`,
      userId: 1,
    };
    this.logger.info('Creating post', {
      data: { payload },
    });

    const response = await fetch('https://jsonplaceholder.typicode.com/posts', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      this.logger.error('Failed to create post', {
        data: { response: response.statusText },
      });
      throw new Error('Failed to create post');
    }

    const responseData = (await response.json()) as Record<string, unknown>;

    this.logger.info('Post created', {
      data: { responseData: responseData },
      tag: 'create-post-response',
    });

    return 'Hello World!';
  }

  @Post('error')
  getError() {
    this.logger.error('bkash-logger-error');
    return 'Hello World!';
  }
}
