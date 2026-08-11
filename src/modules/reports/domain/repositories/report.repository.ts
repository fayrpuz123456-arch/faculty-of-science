/**
 * ================================================================
 * 📌 واجهة مستودع التقارير
 * ================================================================
 * Clean Architecture - Domain Layer
 */

import { IReport } from '../entities/report.entity';

export interface ReportFilter {
  type?: string;
  status?: string;
  generatedBy?: string;
  fromDate?: Date;
  toDate?: Date;
}

export interface IReportRepository {
  findById(id: string): Promise<IReport | null>;
  findAll(filter?: ReportFilter, limit?: number, offset?: number): Promise<{
    reports: IReport[];
    total: number;
  }>;
  findByUser(userId: string, filter?: ReportFilter): Promise<IReport[]>;
  create(data: Partial<IReport>): Promise<IReport>;
  update(id: string, data: Partial<IReport>): Promise<IReport>;
  delete(id: string): Promise<void>;
  updateStatus(id: string, status: string, fileUrl?: string): Promise<IReport>;
  count(filter?: ReportFilter): Promise<number>;
}