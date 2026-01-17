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

  private createLog(
    level: 'info' | 'warn' | 'error' | 'debug' | 'trace',
    message: string,
    options?: { data?: Record<string, any>; tag?: string },
  ) {
    const logData = options?.data ? { ...options.data } : {};
    this.pinoLogger[level](
      { ...logData, ...(options?.tag && { tag: options.tag }) },
      message,
    );
  }

  info(
    message: string,
    options?: { data?: Record<string, any>; tag?: string },
  ) {
    this.createLog('info', message, options);
  }

  warn(
    message: string,
    options?: { data?: Record<string, any>; tag?: string },
  ) {
    this.createLog('warn', message, options);
  }

  error(
    message: string,
    options?: { data?: Record<string, any>; tag?: string },
  ) {
    this.createLog('error', message, options);
  }

  debug(
    message: string,
    options?: { data?: Record<string, any>; tag?: string },
  ) {
    this.createLog('debug', message, options);
  }
}
