/**
 * ================================================================
 * 📌 Use Case: الحصول على مستخدم بواسطة ID
 * ================================================================
 * Clean Architecture - Application Layer
 */

import { UserService } from '../services/user.service';
import { UserEntity } from '../../../auth/domain/entities/user.entity';

export interface GetUserUseCaseInput {
  userId: string;
}

export class GetUserUseCase {
  constructor(private userService: UserService) {}

  async execute(input: GetUserUseCaseInput): Promise<UserEntity> {
    return this.userService.getUserById(input.userId);
  }
}