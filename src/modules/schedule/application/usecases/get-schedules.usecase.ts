import { ScheduleService } from '../services/schedule.service';
import { ScheduleEntity } from '../../domain/entities/schedule.entity';
import { ScheduleFilter } from '../../domain/repositories/schedule.repository';

export interface GetSchedulesUseCaseInput {
  filter?: ScheduleFilter;
  limit?: number;
  offset?: number;
}

export interface GetSchedulesUseCaseOutput {
  schedules: ScheduleEntity[];
  total: number;
}

export class GetSchedulesUseCase {
  constructor(private scheduleService: ScheduleService) {}

  async execute(input: GetSchedulesUseCaseInput): Promise<GetSchedulesUseCaseOutput> {
    const { filter, limit = 20, offset = 0 } = input;
    return this.scheduleService.getSchedules(filter, limit, offset);
  }
}