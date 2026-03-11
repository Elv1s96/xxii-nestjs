import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { MetalogService } from './metalog/metalog.service';
// import { MetacomService } from './metacom/metacom.service';
import { getHttpsOptions } from './ssl/ssl.utils';
import session from 'express-session';
import * as dotenv from 'dotenv';

dotenv.config();

async function bootstrap() {
  const httpsOptions = getHttpsOptions();

  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
    httpsOptions: httpsOptions || undefined,
  });

  app.enableShutdownHooks();

  const metalogService = app.get(MetalogService);
  await metalogService.init();
  app.useLogger(metalogService);

  const configService = app.get(ConfigService);
  const SESSION_SECRET = process.env.SESSION_SECRET;
  if (!SESSION_SECRET) {
    throw new Error('SESSION_SECRET is not defined');
  }
  // Sessions setup
  app.use(
    session({
      secret: SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: 3600000, // 1 hour
        httpOnly: true,
        secure: false,
      },
    }),
  );

  // const metacomService = app.get(MetacomService);
  // const httpServer = await metacomService.listen(httpsOptions);

  // const expressApp = app.getHttpAdapter().getInstance();
  // httpServer.on('request', expressApp);

  // await app.init();

  const host = configService.get<string>('HOST') || 'localhost';
  const port = configService.get<number>('PORT') || 3000;
  const sslPort = configService.get<number>('SSL_PORT') || 3001;
  const activePort = httpsOptions ? sslPort : port;
  const protocol = httpsOptions ? 'https' : 'http';

  await app.listen(activePort, host);

  metalogService.log(
    `Server is running on: ${protocol}://${host}:${activePort}`,
    'Bootstrap',
  );
}
bootstrap();
