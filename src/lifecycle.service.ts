import {
    Injectable,
    OnModuleInit,
    OnApplicationBootstrap,
    OnModuleDestroy,
    BeforeApplicationShutdown,
} from '@nestjs/common';
import { MetalogService } from './metalog/metalog.service';

@Injectable()
export class LifecycleService
    implements
    OnModuleInit,
    OnApplicationBootstrap,
    OnModuleDestroy,
    BeforeApplicationShutdown {
    constructor(private readonly logger: MetalogService) { }

    onModuleInit() {
        this.logger.log('1. [OnModuleInit]: Modules initialized. Checking resources...', 'Lifecycle');
    }

    onApplicationBootstrap() {
        this.logger.log('2. [OnApplicationBootstrap]: Application is fully ready and listening on the port.', 'Lifecycle');
    }

    onModuleDestroy() {
        this.logger.log('3. [OnModuleDestroy]: Starting the process of stopping modules...', 'Lifecycle');
    }

    beforeApplicationShutdown(signal: string) {
        this.logger.log(`4. [BeforeApplicationShutdown]: Signal: ${signal}. Closing connections and clearing buffers.`, 'Lifecycle');
    }
}
