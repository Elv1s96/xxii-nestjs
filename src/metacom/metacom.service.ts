import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MetalogService } from '../metalog/metalog.service';
import { storageUnit } from './api/storage';
import { example as exampleUnit } from './api/example';
import { ChatService } from './api/chat';
import { ApiUnit } from './api/api-unit.interface';
import { StorageService } from '../storage/storage.service';
const { Server } = require('metacom');

@Injectable()
export class MetacomService implements OnModuleInit, OnModuleDestroy {
  private server: any;
  private httpServer: any;
  private api: Record<string, ApiUnit>;
  private application: any;

  constructor(
    private readonly configService: ConfigService,
    private readonly metalog: MetalogService,
    private readonly storage: StorageService,
    private readonly chatService: ChatService,
  ) { }

  async onModuleInit() {
    this.metalog.log('Metacom service initialized', 'Metacom');
  }

  private createApplication() {
    this.api = {
      chat: this.chatService,
      example: exampleUnit,
      storage: storageUnit(this.storage),
      system: {
        introspect: async (args: any) => {
          this.metalog.log('Introspection requested', 'Metacom');
          const units = Array.isArray(args) ? args : (args?.units || []);
          const result = {};
          for (const unit of units) {
            const unitObj = this.api[unit];
            if (unitObj) {
              result[unit] = {};
              const methods = new Set<string>();

              // 1. Own properties
              for (const key of Object.keys(unitObj)) {
                try {
                  if (typeof unitObj[key] === 'function') methods.add(key);
                } catch (e) { }
              }

              // 2. Prototype chain
              let proto = Object.getPrototypeOf(unitObj);
              while (proto && proto !== Object.prototype) {
                for (const key of Object.getOwnPropertyNames(proto)) {
                  if (key !== 'constructor' && !methods.has(key)) {
                    try {
                      if (typeof unitObj[key] === 'function') methods.add(key);
                    } catch (e) { }
                  }
                }
                proto = Object.getPrototypeOf(proto);
              }

              for (const method of methods) {
                result[unit][method] = {};
              }
            }
          }
          return result;
        },
      },
    };

    this.application = {
      console: this.metalog,
      static: { constructor: { name: 'NotStatic' } },
      getMethod: (unit: string, ver: string, methodName: string) => {
        this.metalog.log(`Getting method: ${unit}.${ver}/${methodName}`, 'Metacom');
        const unitObj = this.api[unit];
        if (unitObj && typeof unitObj[methodName] === 'function') {
          return {
            invoke: async (context: any, args: any) => {
              try {
                return await unitObj[methodName](args, context);
              } catch (err) {
                this.metalog.error(`Error invoking ${unit}.${methodName}: ${err.message}`, err.stack, 'Metacom');
                throw err;
              }
            },
            enter: async () => { },
            leave: () => { },
            access: 'public',
          };
        }
        return null;
      },
      getHook: () => null,
    };
  }

  async listen(httpsOptions?: any) {
    this.metalog.log('Starting Metacom server', 'Metacom');
    const port = Number(this.configService.get('PORT')) || 3000;
    const sslPort = Number(this.configService.get('SSL_PORT')) || 3001;
    const host = this.configService.get('HOST') || 'localhost';
    const isSsl = !!httpsOptions;
    const activePort = isSsl ? sslPort : port;

    if (!this.application) this.createApplication();

    const options = {
      host,
      port: activePort,
      protocol: isSsl ? 'https' : 'http',
      key: httpsOptions?.key,
      cert: httpsOptions?.cert,
      timeouts: { bind: 1000 },
      retry: 10,
    };

    this.server = new Server(this.application, options);
    this.httpServer = this.server.httpServer;

    await this.server.listen();
    this.metalog.log(`Metacom server listening on ${options.protocol}://${host}:${activePort}`, 'Metacom');

    return this.httpServer;
  }

  async onModuleDestroy() {
    if (this.server) {
      this.metalog.log('Closing Metacom server...', 'Metacom');

      try {
        // Metacom's server.close() is async and handles closing HTTP/WS
        await this.server.close();
        this.metalog.log('Metacom server closed', 'Metacom');

        // Small delay to ensure OS releases the port
        await new Promise((resolve) => setTimeout(resolve, 500));
      } catch (err) {
        this.metalog.error(
          `Error during Metacom server shutdown: ${err.message}`,
          err.stack,
          'Metacom',
        );
      }
    }
  }
}
