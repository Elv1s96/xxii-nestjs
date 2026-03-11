import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { validate } from './config/config.schema';
import { MetalogService } from './metalog/metalog.service';
// import { LifecycleService } from './lifecycle.service';
import { SslModule } from './ssl/ssl.module';
import { StorageService } from './storage/storage.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate,
    }),
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'public'),
    }),
    SslModule,
  ],
  controllers: [AppController],
  providers: [AppService, MetalogService, StorageService], //LifecycleService
})
export class AppModule {}
