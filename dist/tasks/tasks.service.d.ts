import { Repository } from 'typeorm';
import { TaskEntity } from './entities/task.entity';
export declare class TasksService {
    private readonly tasksRepository;
    private readonly logger;
    constructor(tasksRepository: Repository<TaskEntity>);
    createTask(): Promise<{
        code: string;
    }>;
    getTask(code: string): Promise<TaskEntity>;
    private simulateExternalCall;
    handleCleanup(): Promise<void>;
}
