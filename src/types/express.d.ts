// src/types/express.d.ts
import { User } from '../../modules/users/domain/entities/user.entity';

declare global {
  namespace Express {
    interface Request {
      userId?: string;
      user?: User;
      userRole?: string;
    }
  }
}

export {};