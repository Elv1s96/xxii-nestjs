import { Test, TestingModule } from '@nestjs/testing';
import { MetalogService } from './metalog.service';

describe('MetalogService', () => {
  let service: MetalogService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MetalogService],
    }).compile();

    service = module.get<MetalogService>(MetalogService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
