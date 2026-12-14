import { Controller, Get, Param, Post } from '@nestjs/common';
import { CentralizerService } from './centralizer.service';

@Controller('centralizer')
export class CentralizerController {
  constructor(private readonly centralizerService: CentralizerService) {}

  @Get('academic-records/:matricula/preview')
  previewAcademicRecord(@Param('matricula') matricula: string) {
    return this.centralizerService.previewAcademicRecord(matricula);
  }

  @Post('academic-records/sync-all')
  synchronizeAllStudents() {
    return this.centralizerService.synchronizeAllStudents();
  }

  @Post('academic-records/:matricula/sync')
  synchronizeStudent(@Param('matricula') matricula: string) {
    return this.centralizerService.synchronizeStudent(matricula);
  }
}
