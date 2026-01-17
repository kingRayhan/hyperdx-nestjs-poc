import * as HyperDX from '@hyperdx/node-opentelemetry';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { context, trace, Tracer } from '@opentelemetry/api';
import pino, { Logger } from 'pino';

@Injectable()
export class AppLoggerService implements OnModuleInit {
  tracer: Tracer;
  pinoLogger: Logger;

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    const apiKey = this.configService.get<string>('HYPERDX_API_KEY');
    const service = this.configService.get<string>('HYPERDX_SERVICE_NAME')!;

    const targets: any[] = [
      {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'HH:mm:ss',
          ignore: 'pid,hostname',
        },
      },
    ];

    if (apiKey) {
      try {
        HyperDX.init({ apiKey, service });
        this.tracer = trace.getTracer(service);
        targets.push({
          target: '@hyperdx/node-logger/build/src/pino',
          options: { apiKey, service },
        });
      } catch (err) {
        console.error('Failed to initialize HyperDX', err);
      }
    }

    const transport = pino.transport({ targets });
    this.pinoLogger = pino(
      {
        mixin() {
          const span = trace.getSpan(context.active());
          const sc = span?.spanContext();
          if (!sc) return {} as Record<string, unknown>;
          return {
            trace_id: sc.traceId,
            span_id: sc.spanId,
            trace_flags: `0${(sc.traceFlags ?? 0).toString(16)}`,
          } as Record<string, unknown>;
        },
      },
      transport,
    );
  }

  log(payload: {
    message: string;
    data?: Record<string, any>;
    level?: 'info' | 'warn' | 'error' | 'debug' | 'trace';
  }) {
    const level = payload.level || 'info';
    const logData = payload.data ? { ...payload.data } : {};

    this.pinoLogger[level]({ ...logData }, payload.message);
  }
}
