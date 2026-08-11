/**
 * ================================================================
 * 📌 تنفيذ مستودع التقارير
 * ================================================================
 * Clean Architecture - Infrastructure Layer
 */

import { IReportRepository, ReportFilter } from '../../domain/repositories/report.repository';
import { IReport } from '../../domain/entities/report.entity';
import { ReportModel } from '../models/report.model';

export class ReportRepositoryImpl implements IReportRepository {
  async findById(id: string): Promise<IReport | null> {
    const doc = await ReportModel.findById(id);
    if (!doc) return null;
    return this.toDomain(doc);
  }

  async findAll(
    filter?: ReportFilter,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ reports: IReport[]; total: number }> {
    const query: any = {};

    if (filter?.type) query.type = filter.type;
    if (filter?.status) query.status = filter.status;
    if (filter?.generatedBy) query.generatedBy = filter.generatedBy;

    if (filter?.fromDate || filter?.toDate) {
      query.generatedAt = {};
      if (filter.fromDate) query.generatedAt.$gte = filter.fromDate;
      if (filter.toDate) query.generatedAt.$lte = filter.toDate;
    }

    const [docs, total] = await Promise.all([
      ReportModel.find(query).skip(offset).limit(limit).sort({ createdAt: -1 }),
      ReportModel.countDocuments(query),
    ]);

    return {
      reports: docs.map((doc) => this.toDomain(doc)),
      total,
    };
  }

  async findByUser(
    userId: string,
    filter?: ReportFilter
  ): Promise<IReport[]> {
    const query: any = { generatedBy: userId };
    if (filter?.type) query.type = filter.type;
    if (filter?.status) query.status = filter.status;

    const docs = await ReportModel.find(query).sort({ createdAt: -1 });
    return docs.map((doc) => this.toDomain(doc));
  }

  async create(data: Partial<IReport>): Promise<IReport> {
    const doc = new ReportModel(data);
    await doc.save();
    return this.toDomain(doc);
  }

  async update(id: string, data: Partial<IReport>): Promise<IReport> {
    const doc = await ReportModel.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    );
    if (!doc) {
      throw new Error('Report not found');
    }
    return this.toDomain(doc);
  }

  async delete(id: string): Promise<void> {
    const result = await ReportModel.findByIdAndDelete(id);
    if (!result) {
      throw new Error('Report not found');
    }
  }

  async updateStatus(
    id: string,
    status: string,
    fileUrl?: string
  ): Promise<IReport> {
    const update: any = { status };
    if (fileUrl) update.fileUrl = fileUrl;
    if (status === 'completed') {
      update.size = 0; // مؤقتاً
    }

    const doc = await ReportModel.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true }
    );
    if (!doc) {
      throw new Error('Report not found');
    }
    return this.toDomain(doc);
  }

  async count(filter?: ReportFilter): Promise<number> {
    const query: any = {};
    if (filter?.type) query.type = filter.type;
    if (filter?.status) query.status = filter.status;
    if (filter?.generatedBy) query.generatedBy = filter.generatedBy;
    return ReportModel.countDocuments(query);
  }

  private toDomain(doc: any): IReport {
    const obj = doc.toObject();
    return {
      id: obj._id.toString(),
      type: obj.type || 'attendance',
      title: obj.title || '',
      description: obj.description,
      generatedBy: obj.generatedBy || '',
      generatedAt: obj.generatedAt || new Date(),
      parameters: obj.parameters || {},
      data: obj.data || {},
      format: obj.format || 'pdf',
      fileUrl: obj.fileUrl,
      size: obj.size,
      status: obj.status || 'pending',
      createdAt: obj.createdAt,
      updatedAt: obj.updatedAt,
    };
  }
}