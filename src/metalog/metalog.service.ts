import { Injectable, LoggerService, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { openLog, Logger } from 'metalog';

@Injectable()
export class MetalogService implements LoggerService, OnModuleDestroy {
  private logger: Logger;

  constructor(private readonly configService: ConfigService) {}

  async init() {
    const path = this.configService.get('LOG_PATH');
    const workerId = this.configService.get('LOG_WORKER_ID');
    const writeInterval = this.configService.get('LOG_WRITE_INTERVAL');
    const writeBuffer = this.configService.get('LOG_WRITE_BUFFER');
    const keepDays = this.configService.get('LOG_KEEP_DAYS');
    const json = this.configService.get('LOG_JSON');
    const toFile = this.configService.get('LOG_TO_FILE');
    const toStdout = this.configService.get('LOG_TO_STDOUT');

    this.logger = await openLog({
      path,
      workerId,
      writeInterval,
      writeBuffer,
      keepDays,
      json,
      toFile,
      toStdout,
      home: process.cwd(),
    });
  }

  log(message: any, ...optionalParams: any[]) {
    const { msg, context } = this.parseParams(message, optionalParams);
    this.logger?.console.log(this.format(msg, context));
  }

  info(message: any, ...optionalParams: any[]) {
    this.log(message, ...optionalParams);
  }

  error(message: any, ...optionalParams: any[]) {
    const { msg, context } = this.parseParams(message, optionalParams);
    this.logger?.console.error(this.format(msg, context));
  }

  warn(message: any, ...optionalParams: any[]) {
    const { msg, context } = this.parseParams(message, optionalParams);
    this.logger?.console.warn(this.format(msg, context));
  }

  debug(message: any, ...optionalParams: any[]) {
    const { msg, context } = this.parseParams(message, optionalParams);
    this.logger?.console.debug(this.format(msg, context));
  }

  verbose(message: any, ...optionalParams: any[]) {
    const { msg, context } = this.parseParams(message, optionalParams);
    this.logger?.console.debug(this.format(msg, context));
  }

  private parseParams(message: any, params: any[]) {
    // In NestJS, the last parameter is typically the context
    let context = '';
    if (params.length > 0 && typeof params[params.length - 1] === 'string') {
      context = params.pop();
    }
    return { msg: message, context };
  }

  private format(message: any, context: string): string {
    return context ? `[${context}] ${message}` : message;
  }

  async onModuleDestroy() {
    if (this.logger) {
      await this.logger.close();
    }
  }
}
