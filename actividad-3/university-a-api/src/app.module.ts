import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { StudentsModule } from './students/students.module';
import { CentralizerModule } from './centralizer/centralizer.module';

@Module({
  imports: [StudentsModule, CentralizerModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
