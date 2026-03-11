import { Injectable } from '@nestjs/common';
import { MetalogService } from './metalog/metalog.service';

@Injectable()
export class AppService {
  constructor(private readonly metalogLogger: MetalogService) {}
}
