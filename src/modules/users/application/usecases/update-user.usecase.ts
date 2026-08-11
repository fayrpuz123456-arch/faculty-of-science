/**
 * ================================================================
 * 📌 Use Case: تحديث مستخدم
 * ================================================================
 * Clean Architecture - Application Layer
 */

import { UserService, UpdateUserInput } from '../services/user.service';
import { UserEntity } from '../../../auth/domain/entities/user.entity';

export interface UpdateUserUseCaseInput extends UpdateUserInput {
  userId: string;
}

export class UpdateUserUseCase {
  constructor(private userService: UserService) {}

  async execute(input: UpdateUserUseCaseInput): Promise<UserEntity> {
    const { userId, ...updateData } = input;
    return this.userService.updateUser(userId, updateData);
  }
}