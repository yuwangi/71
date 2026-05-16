"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var TasksService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TasksService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const schedule_1 = require("@nestjs/schedule");
const uuid_1 = require("uuid");
const task_entity_1 = require("./entities/task.entity");
let TasksService = TasksService_1 = class TasksService {
    tasksRepository;
    logger = new common_1.Logger(TasksService_1.name);
    constructor(tasksRepository) {
        this.tasksRepository = tasksRepository;
    }
    async createTask() {
        const code = (0, uuid_1.v4)();
        const task = this.tasksRepository.create({
            code,
            status: task_entity_1.TaskStatus.PENDING,
        });
        await this.tasksRepository.save(task);
        this.logger.log(`任务已创建: ${code}`);
        void this.simulateExternalCall(code);
        return { code };
    }
    async getTask(code) {
        const task = await this.tasksRepository.findOne({ where: { code } });
        if (!task) {
            this.logger.warn(`查询不存在的任务: ${code}`);
            throw new common_1.NotFoundException(`任务代码 ${code} 不存在`);
        }
        return task;
    }
    simulateExternalCall(code) {
        setTimeout(() => {
            void (async () => {
                try {
                    const task = await this.tasksRepository.findOne({ where: { code } });
                    if (task) {
                        task.status = task_entity_1.TaskStatus.PROCESSING;
                        await this.tasksRepository.save(task);
                        this.logger.log(`任务 ${code} 状态更新为: ${task_entity_1.TaskStatus.PROCESSING}`);
                    }
                }
                catch (error) {
                    this.logger.error(`执行任务 ${code} (PROCESSING) 模拟失败`, error instanceof Error ? error.stack : String(error));
                }
            })();
        }, 2000);
        setTimeout(() => {
            void (async () => {
                try {
                    const task = await this.tasksRepository.findOne({ where: { code } });
                    if (task) {
                        task.status = task_entity_1.TaskStatus.COMPLETED;
                        task.result = {
                            serviceName: 'ExternalAPI',
                            statusCode: 200,
                            data: {
                                processed: true,
                                timestamp: new Date().toISOString(),
                            },
                        };
                        await this.tasksRepository.save(task);
                        this.logger.log(`任务 ${code} 状态更新为: ${task_entity_1.TaskStatus.COMPLETED}`);
                    }
                }
                catch (error) {
                    this.logger.error(`执行任务 ${code} (COMPLETED) 模拟失败`, error instanceof Error ? error.stack : String(error));
                }
            })();
        }, 10000);
    }
    async handleCleanup() {
        this.logger.log('正在执行自动任务清理...');
        const expirationDate = new Date();
        expirationDate.setHours(expirationDate.getHours() - 24);
        const result = await this.tasksRepository.delete({
            status: task_entity_1.TaskStatus.COMPLETED,
            updatedAt: (0, typeorm_2.LessThan)(expirationDate),
        });
        this.logger.log(`清理完成。已删除 ${result.affected || 0} 条过期任务。`);
    }
};
exports.TasksService = TasksService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_DAY_AT_1AM),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TasksService.prototype, "handleCleanup", null);
exports.TasksService = TasksService = TasksService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(task_entity_1.TaskEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], TasksService);
//# sourceMappingURL=tasks.service.js.map