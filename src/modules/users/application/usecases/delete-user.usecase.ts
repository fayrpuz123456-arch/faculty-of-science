/**
 * ================================================================
 * 📌 Use Case: حذف مستخدم
 * ================================================================
 * Clean Architecture - Application Layer
 */

import { UserService } from '../services/user.service';

export interface DeleteUserUseCaseInput {
  userId: string;
}

export class DeleteUserUseCase {
  constructor(private userService: UserService) {}

  async execute(input: DeleteUserUseCaseInput): Promise<void> {
    await this.userService.deleteUser(input.userId);
  }
}