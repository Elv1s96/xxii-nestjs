import { Logger } from '@nestjs/common';
import { ApiUnit } from './api-unit.interface';
import { StorageService } from '../../storage/storage.service';

const logger = new Logger('Metacom');

export const storageUnit = (storage: StorageService): ApiUnit => ({
    get: async (args: { id: string }) => {
        logger.log(`Storage/get called for id: ${args.id}`);
        return await storage.get(args.id);
    },

    set: async (args: { id: string; data: any }) => {
        logger.log(`Storage/set called for id: ${args.id}`);
        await storage.set(args.id, args.data);
        return { status: 'ok' };
    },

    update: async (args: { id: string; delta: any }) => {
        logger.log(`Storage/update called for id: ${args.id}`);
        await storage.update(args.id, args.delta);
        return { status: 'ok' };
    },

    has: async (args: { id: string }) => {
        logger.log(`Storage/has called for id: ${args.id}`);
        const exists = await storage.has(args.id);
        return { exists };
    },
});
