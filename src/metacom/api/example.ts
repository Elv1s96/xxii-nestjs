import { Logger } from '@nestjs/common';
import { ApiUnit } from './api-unit.interface';

const logger = new Logger('Metacom');

export const example: ApiUnit = {
    hello: async (args: { name: string }) => {
        logger.log(`Example/hello called for ${args.name}`);
        return { message: `Hello, ${args.name}!` };
    },

    add: async (args: { a: number; b: number }) => {
        logger.log(`Example/add called with ${args.a} and ${args.b}`);
        return { result: Number(args.a) + Number(args.b) };
    },
};
