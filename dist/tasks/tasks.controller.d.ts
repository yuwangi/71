import { TasksService } from './tasks.service';
export declare class TasksController {
    private readonly tasksService;
    constructor(tasksService: TasksService);
    createTask(): Promise<{
        code: string;
    }>;
    getTask(code: string): Promise<import("./entities/task.entity").TaskEntity>;
}
