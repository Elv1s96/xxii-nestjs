import { Controller, Get, Logger, Res, Session } from '@nestjs/common';
import type { Response } from 'express';
import { join } from 'path';
import { AppService } from './app.service';
import { MetalogService } from './metalog/metalog.service';

@Controller()
export class AppController {
  private readonly PUBLIC_DIR = join(process.cwd(), 'public');

  constructor(
    private readonly appService: AppService,
    private readonly metalogLogger: MetalogService,
  ) { }
}
