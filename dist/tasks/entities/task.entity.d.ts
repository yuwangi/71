export declare enum TaskStatus {
    PENDING = "PENDING",
    PROCESSING = "PROCESSING",
    COMPLETED = "COMPLETED",
    FAILED = "FAILED"
}
export declare class TaskEntity {
    code: string;
    status: TaskStatus;
    result?: any;
    createdAt: Date;
    updatedAt: Date;
}
