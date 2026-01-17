# HyperDX NestJS POC

A proof-of-concept project demonstrating how to integrate [HyperDX](https://hyperdx.io/) observability platform with a NestJS application. This project showcases distributed tracing and centralized logging using OpenTelemetry and Pino.

## Features

- 🔍 **Distributed Tracing** - Automatic trace collection using OpenTelemetry
- 📊 **Centralized Logging** - Logs sent to HyperDX with automatic trace correlation
- 🎯 **Trace Context Injection** - Automatic injection of trace IDs, span IDs, and trace flags into logs
- 🚀 **Dual Output** - Logs appear both in console (pretty-printed) and HyperDX
- 📦 **Reusable Logger Module** - Clean, injectable logger service for use across the application

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- HyperDX account and API key (optional - works without it for local development)

## Installation

```bash
# Install dependencies
npm install
```

## Configuration

Create a `.env` file in the root directory with the following variables:

```env
# HyperDX Configuration
HYPERDX_API_KEY=your-hyperdx-api-key-here
HYPERDX_SERVICE_NAME=your-service-name

# Application Configuration
PORT=3000
```

**Note:** If `HYPERDX_API_KEY` is not provided, the application will still run but logs will only be sent to the console (not to HyperDX).

## Running the Application

```bash
# Development mode with hot-reload
npm run start:dev

# Production mode
npm run build
npm run start:prod

# Debug mode
npm run start:debug
```

The application will start on `http://localhost:3000` (or the port specified in `PORT` env variable).

## Usage

### Using the Logger Service

The `AppLoggerService` is available for injection throughout your application:

```typescript
import { Injectable } from '@nestjs/common';
import { AppLoggerService } from './shared/app-logger/app-logger.service';

@Injectable()
export class YourService {
  constructor(private readonly logger: AppLoggerService) {}

  someMethod() {
    // Simple log
    this.logger.log({ message: 'Something happened' });

    // Log with data
    this.logger.log({
      message: 'User action',
      data: { userId: '123', action: 'login' },
    });

    // Error log
    this.logger.log({
      message: 'An error occurred',
      level: 'error',
      data: { error: 'Something went wrong' },
    });

    // Different log levels
    this.logger.log({ message: 'Debug info', level: 'debug' });
    this.logger.log({ message: 'Warning', level: 'warn' });
  }
}
```

### Example Endpoints

The project includes example endpoints in `AppController`:

- `POST /hello` - Demonstrates multiple log entries with different data
- `POST /error` - Demonstrates error-level logging

Test them with:

```bash
curl -X POST http://localhost:3000/hello
curl -X POST http://localhost:3000/error
```

## How It Works

### Architecture

1. **OpenTelemetry Integration**: HyperDX SDK initializes OpenTelemetry instrumentation for automatic trace collection
2. **Pino Logger**: High-performance structured logger with multiple transport targets
3. **Dual Transport**:
   - `pino-pretty` - Pretty-printed console output for local development
   - `@hyperdx/node-logger` - HyperDX transport for remote log aggregation
4. **Trace Context Mixin**: Automatically injects OpenTelemetry trace context (`trace_id`, `span_id`, `trace_flags`) into every log entry

### Log Flow

```
Application Code
    ↓
AppLoggerService.log()
    ↓
Pino Logger
    ↓
    ├─→ pino-pretty (Console)
    └─→ HyperDX Transport → HyperDX Platform
```

### Trace Correlation

Every log entry automatically includes:
- `trace_id` - Unique identifier for the entire trace
- `span_id` - Unique identifier for the current span
- `trace_flags` - Trace sampling flags

This allows HyperDX to correlate logs with distributed traces automatically.

## Project Structure

```
src/
├── app.controller.ts          # Example controller with logging
├── app.module.ts              # Root application module
├── main.ts                    # Application entry point
└── shared/
    └── app-logger/
        ├── app-logger.module.ts    # Logger module
        └── app-logger.service.ts   # Logger service implementation
```

## Available Scripts

```bash
# Development
npm run start:dev      # Start in watch mode
npm run start:debug    # Start in debug mode

# Production
npm run build          # Build the project
npm run start:prod     # Start production server

# Code Quality
npm run lint           # Run ESLint
npm run format         # Format code with Prettier

# Testing
npm run test           # Run unit tests
npm run test:watch     # Run tests in watch mode
npm run test:cov       # Run tests with coverage
npm run test:e2e       # Run end-to-end tests
```

## Dependencies

### Core
- `@nestjs/common` - NestJS core framework
- `@nestjs/config` - Configuration management
- `pino` - High-performance logger
- `pino-pretty` - Pretty console output

### Observability
- `@hyperdx/node-opentelemetry` - HyperDX OpenTelemetry SDK
- `@hyperdx/node-logger` - HyperDX Pino transport
- `@opentelemetry/api` - OpenTelemetry API

## Troubleshooting

### Logs not appearing in HyperDX

1. Verify `HYPERDX_API_KEY` is set correctly
2. Check that `HYPERDX_SERVICE_NAME` is configured
3. Ensure network connectivity to HyperDX endpoints
4. Check console for initialization errors

### Trace context not appearing in logs

- Ensure you're within an active OpenTelemetry span
- Verify HyperDX SDK initialization succeeded
- Check that the mixin function is working correctly

## License

UNLICENSED - Private project
