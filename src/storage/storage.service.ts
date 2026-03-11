import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { join } from 'path';
import * as gs from 'globalstorage';

@Injectable()
export class StorageService implements OnModuleInit, OnModuleDestroy {
    private gsInstance: any;
    private storagePath: string;

    constructor(private readonly configService: ConfigService) { }

    async onModuleInit() {
        this.storagePath =
            this.configService.get('STORAGE_PATH') || join(process.cwd(), 'storage_data');

        this.gsInstance = await gs.open({ path: this.storagePath });
    }

    async get(id: string) {
        try {
            return await this.gsInstance.get(id);
        } catch (err) {
            return null;
        }
    }

    async set(id: string, data: any) {
        await this.gsInstance.set(id, data);
    }

    async has(id: string) {
        return await this.gsInstance.has(id);
    }

    async update(id: string, delta: any) {
        await this.gsInstance.update(id, delta);
    }

    async onModuleDestroy() {
        if (this.gsInstance && this.gsInstance.close) {
            await this.gsInstance.close();
        }
    }
}
