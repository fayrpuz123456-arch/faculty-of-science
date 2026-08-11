import { ScheduleService, UpdateScheduleInput } from '../services/schedule.service';
import { ScheduleEntity } from '../../domain/entities/schedule.entity';

export interface UpdateScheduleUseCaseInput extends UpdateScheduleInput {
  scheduleId: string;
}

export class UpdateScheduleUseCase {
  constructor(private scheduleService: ScheduleService) {}

  async execute(input: UpdateScheduleUseCaseInput): Promise<ScheduleEntity> {
    const { scheduleId, ...updateData } = input;
    return this.scheduleService.updateSchedule(scheduleId, updateData);
  }
}