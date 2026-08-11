import { ScheduleService, CreateScheduleInput } from '../services/schedule.service';
import { ScheduleEntity } from '../../domain/entities/schedule.entity';

export interface CreateScheduleUseCaseInput extends CreateScheduleInput {}

export class CreateScheduleUseCase {
  constructor(private scheduleService: ScheduleService) {}

  async execute(input: CreateScheduleUseCaseInput): Promise<ScheduleEntity> {
    return this.scheduleService.createSchedule(input);
  }
}