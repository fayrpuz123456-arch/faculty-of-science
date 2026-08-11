/**
 * ================================================================
 * 📌 Use Case: تسجيل الدخول (Login)
 * ================================================================
 * Clean Architecture - Application Layer
 * هذا الـ Use Case ينفذ عملية تسجيل الدخول
 */

import { AuthService } from '../services/auth.service';
import { UserEntity } from '../../domain/entities/user.entity';
import { ITokens } from '../../../../shared/interfaces';

export interface LoginUseCaseInput {
  email: string;
  password: string;
}

export interface LoginUseCaseOutput {
  user: UserEntity;
  tokens: ITokens;
}

export class LoginUseCase {
  constructor(private authService: AuthService) {}

  async execute(input: LoginUseCaseInput): Promise<LoginUseCaseOutput> {
    const { email, password } = input;

    // التحقق من صحة الإيميل
    if (!email || !email.includes('@')) {
      throw new Error('Invalid email format');
    }

    // التحقق من صحة كلمة المرور
    if (!password || password.length < 8) {
      throw new Error('Password must be at least 8 characters');
    }

    // تنفيذ تسجيل الدخول
    const result = await this.authService.login(email, password);

    return {
      user: result.user,
      tokens: result.tokens,
    };
  }
}