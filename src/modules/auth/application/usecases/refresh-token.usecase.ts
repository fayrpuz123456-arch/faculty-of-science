/**
 * ================================================================
 * 📌 Use Case: تجديد التوكن (Refresh Token)
 * ================================================================
 * Clean Architecture - Application Layer
 * هذا الـ Use Case ينفذ عملية تجديد التوكن
 */

import { AuthService } from '../services/auth.service';
import { ITokens } from '../../../../shared/interfaces';

export interface RefreshTokenUseCaseInput {
  refreshToken: string;
}

export class RefreshTokenUseCase {
  constructor(private authService: AuthService) {}

  async execute(input: RefreshTokenUseCaseInput): Promise<ITokens> {
    if (!input.refreshToken) {
      throw new Error('Refresh token is required');
    }

    const tokens = await this.authService.refreshToken(input.refreshToken);

    return tokens;
  }
}