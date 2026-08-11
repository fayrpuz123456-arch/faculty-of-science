/**
 * ================================================================
 * 📌 Use Case: تسجيل الخروج (Logout)
 * ================================================================
 * Clean Architecture - Application Layer
 * هذا الـ Use Case ينفذ عملية تسجيل الخروج
 */

import { AuthService } from '../services/auth.service';

export interface LogoutUseCaseInput {
  userId: string;
}

export class LogoutUseCase {
  constructor(private authService: AuthService) {}

  async execute(input: LogoutUseCaseInput): Promise<void> {
    if (!input.userId) {
      throw new Error('User ID is required');
    }

    await this.authService.logout(input.userId);
  }
}