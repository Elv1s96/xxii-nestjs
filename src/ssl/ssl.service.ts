import { Injectable, Logger } from '@nestjs/common';
import { getHttpsOptions } from './ssl.utils';

@Injectable()
export class SslService {
    private readonly logger = new Logger(SslService.name);

    async getHttpsOptions() {
        return getHttpsOptions();
    }
}
