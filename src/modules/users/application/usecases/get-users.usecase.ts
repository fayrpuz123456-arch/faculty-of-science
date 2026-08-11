/**
 * ================================================================
 * 📌 Use Case: الحصول على قائمة المستخدمين
 * ================================================================
 * Clean Architecture - Application Layer
 */

import { UserService } from '../services/user.service';
import { UserEntity } from '../../../auth/domain/entities/user.entity';
import { UserFilter } from '../../domain/repositories/user.repository';

export interface GetUsersUseCaseInput {
  filter?: UserFilter;
  limit?: number;
  offset?: number;
}

export interface GetUsersUseCaseOutput {
  users: UserEntity[];
  total: number;
}

export class GetUsersUseCase {
  constructor(private userService: UserService) {}

  async execute(input: GetUsersUseCaseInput): Promise<GetUsersUseCaseOutput> {
    const { filter, limit = 20, offset = 0 } = input;

    return this.userService.getUsers(filter, limit, offset);
  }
}