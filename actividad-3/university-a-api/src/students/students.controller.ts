import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { StudentsService } from './students.service';

@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Get()
  findAll() {
    return this.studentsService.findAll();
  }

  @Get(':matricula')
  findByMatricula(@Param('matricula') matricula: string) {
    const student = this.studentsService.findByMatricula(matricula);

    if (!student) {
      throw new NotFoundException(
        `No existe un estudiante con matrícula ${matricula}`,
      );
    }

    return student;
  }
}
