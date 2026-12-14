import { Module } from '@nestjs/common';
import { StudentsModule } from '../students/students.module';
import { CentralizerController } from './centralizer.controller';
import { CentralizerHttpClient } from './centralizer-http.client';
import { CentralizerService } from './centralizer.service';
import { UniversityAAdapter } from './adapters/university-a.adapter';

@Module({
  imports: [StudentsModule],
  controllers: [CentralizerController],
  providers: [
    CentralizerService,
    CentralizerHttpClient,
    UniversityAAdapter,
  ],
})
export class CentralizerModule {}
