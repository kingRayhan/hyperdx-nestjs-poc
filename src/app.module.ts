import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppLoggerModule } from './shared/app-logger/app-logger.module';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), AppLoggerModule],
  controllers: [AppController],
})
export class AppModule {}
