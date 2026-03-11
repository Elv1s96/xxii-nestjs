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

    constructor(
        private readonly configService: ConfigService,
        private readonly metalog: MetalogService,
        private readonly storage: StorageService,
        private readonly chatService: ChatService,
    ) { }

    async onModuleInit() {
        this.metalog.log('Starting Metacom server...', 'Metacom');
        const port = Number(this.configService.get('METACOM_PORT')) || 8000;
        const host = this.configService.get('HOST') || 'localhost';

        const api: Record<string, ApiUnit> = {
            chat: this.chatService,
            example: exampleUnit,
            storage: storageUnit(this.storage),
            system: {
                introspect: async (args: any) => {
                    const units = Array.isArray(args) ? args : (args?.units || []);
                    this.metalog.log(`Introspecting units: ${Array.isArray(units) ? units.join(', ') : units}`, 'Metacom');
                    const result = {};
                    for (const unit of units) {
                        const unitObj = api[unit];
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

        const application = {
            console: this.metalog,
            getMethod: (unit: string, ver: string, methodName: string) => {
                this.metalog.log(`Getting method: ${unit}.${ver}/${methodName}`, 'Metacom');

                const unitObj = api[unit];
                if (unitObj && typeof unitObj[methodName] === 'function') {
                    return {
                        invoke: async (context: any, args: any) => {
                            try {
                                // Bind the method to the unit object to preserve 'this' context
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
        };

        const options = {
            host,
            port,
            protocol: 'http',
            timeouts: { bind: 1000 },
            retry: 10,
        };

        try {
            this.server = new Server(application, options);
            await this.server.listen();
            this.metalog.log(`Metacom server is listening on http://${host}:${port}`, 'Metacom');
        } catch (err) {
            this.metalog.error(`Failed to start Metacom server: ${err.message}`, err.stack, 'Metacom');
        }
    }

    async onModuleDestroy() {
        if (this.server) {
            this.metalog.log('Closing Metacom server...', 'Metacom');

            try {
                const closePromise = new Promise((resolve, reject) => {
                    try {
                        this.server.close((err: any) => {
                            if (err) reject(err);
                            else resolve(true);
                        });
                    } catch (e) {
                        const result = this.server.close();
                        if (result instanceof Promise) resolve(result);
                        else resolve(true);
                    }
                });

                const timeoutPromise = new Promise((_, reject) =>
                    setTimeout(() => reject(new Error('Metacom server close timeout')), 5000),
                );

                await Promise.race([closePromise, timeoutPromise]);
                this.metalog.log('Metacom server closed', 'Metacom');

                await new Promise(resolve => setTimeout(resolve, 500));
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
