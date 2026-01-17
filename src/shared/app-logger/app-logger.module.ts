import { Module } from '@nestjs/common';
import { AppLoggerService } from './app-logger.service';

@Module({
  imports: [],
  providers: [AppLoggerService],
  exports: [AppLoggerService],
})
export class AppLoggerModule {}
