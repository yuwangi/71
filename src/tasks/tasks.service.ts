import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import { v4 as uuidv4 } from 'uuid';
import { TaskEntity, TaskStatus } from './entities/task.entity';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(
    @InjectRepository(TaskEntity)
    private readonly tasksRepository: Repository<TaskEntity>,
  ) {}

  async createTask(): Promise<{ code: string }> {
    const code = uuidv4();
    const task = this.tasksRepository.create({
      code,
      status: TaskStatus.PENDING,
    });
    await this.tasksRepository.save(task);
    this.logger.log(`任务已创建: ${code}`);

    // 模拟异步处理
    void this.simulateExternalCall(code);

    return { code };
  }

  async getTask(code: string): Promise<TaskEntity> {
    const task = await this.tasksRepository.findOne({ where: { code } });
    if (!task) {
      this.logger.warn(`查询不存在的任务: ${code}`);
      throw new NotFoundException(`任务代码 ${code} 不存在`);
    }
    return task;
  }

  private simulateExternalCall(code: string) {
    // 步骤 1: 2秒后状态变为 PROCESSING
    setTimeout(() => {
      void (async () => {
        try {
          const task = await this.tasksRepository.findOne({ where: { code } });
          if (task) {
            task.status = TaskStatus.PROCESSING;
            await this.tasksRepository.save(task);
            this.logger.log(
              `任务 ${code} 状态更新为: ${TaskStatus.PROCESSING}`,
            );
          }
        } catch (error: any) {
          this.logger.error(
            `执行任务 ${code} (PROCESSING) 模拟失败`,
            error instanceof Error ? error.stack : String(error),
          );
        }
      })();
    }, 2000);

    // 步骤 2: 10秒后状态变为 COMPLETED
    setTimeout(() => {
      void (async () => {
        try {
          const task = await this.tasksRepository.findOne({ where: { code } });
          if (task) {
            task.status = TaskStatus.COMPLETED;
            task.result = {
              serviceName: 'ExternalAPI',
              statusCode: 200,
              data: {
                processed: true,
                timestamp: new Date().toISOString(),
              },
            };
            await this.tasksRepository.save(task);
            this.logger.log(`任务 ${code} 状态更新为: ${TaskStatus.COMPLETED}`);
          }
        } catch (error: any) {
          this.logger.error(
            `执行任务 ${code} (COMPLETED) 模拟失败`,
            error instanceof Error ? error.stack : String(error),
          );
        }
      })();
    }, 10000);
  }

  // 缺少任务清理机制修复：每天凌晨 1 点清理 24 小时前的已完成或失败任务
  @Cron(CronExpression.EVERY_DAY_AT_1AM)
  async handleCleanup() {
    this.logger.log('正在执行自动任务清理...');
    const expirationDate = new Date();
    expirationDate.setHours(expirationDate.getHours() - 24);

    const result = await this.tasksRepository.delete({
      status: TaskStatus.COMPLETED, // 这里可以根据需要增加 FAILED
      updatedAt: LessThan(expirationDate),
    });

    this.logger.log(`清理完成。已删除 ${result.affected || 0} 条过期任务。`);
  }
}
