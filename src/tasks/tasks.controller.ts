import { Controller, Get, Post, Param } from '@nestjs/common';
import { TasksService } from './tasks.service';

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  createTask() {
    return this.tasksService.createTask();
  }

  @Get(':code')
  getTask(@Param('code') code: string) {
    return this.tasksService.getTask(code);
  }
}
