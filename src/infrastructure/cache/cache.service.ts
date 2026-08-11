/**
 * ================================================================
 * 🗄️ خدمة التخزين المؤقت (Cache Service)
 * ================================================================
 * باستخدام Map (يمكن استبداله بـ Redis لاحقاً)
 */

import { logger } from '../../core/logger';

/**
 * واجهة خيارات التخزين المؤقت
 */
export interface CacheOptions {
  ttl?: number; // Time to live in seconds
  key?: string;
}

/**
 * خدمة التخزين المؤقت
 */
export class CacheService {
  private cache: Map<string, { value: any; expiresAt: number }>;
  private defaultTTL: number;

  constructor(defaultTTL: number = 300) { // 5 minutes default
    this.cache = new Map();
    this.defaultTTL = defaultTTL;

    // تنظيف الـ cache كل دقيقة
    setInterval(() => this.cleanup(), 60000);
  }

  /**
   * تخزين قيمة
   */
  public set<T>(
    key: string,
    value: T,
    ttl?: number
  ): void {
    const expiresAt = Date.now() + (ttl || this.defaultTTL) * 1000;
    this.cache.set(key, { value, expiresAt });

    logger.debug(`📦 Cache set: ${key} (expires in ${(ttl || this.defaultTTL)}s)`);
  }

  /**
   * الحصول على قيمة
   */
  public get<T>(key: string): T | null {
    const entry = this.cache.get(key);

    if (!entry) {
      logger.debug(`📦 Cache miss: ${key}`);
      return null;
    }

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      logger.debug(`📦 Cache expired: ${key}`);
      return null;
    }

    logger.debug(`📦 Cache hit: ${key}`);
    return entry.value as T;
  }

  /**
   * حذف قيمة
   */
  public delete(key: string): boolean {
    const deleted = this.cache.delete(key);
    if (deleted) {
      logger.debug(`📦 Cache deleted: ${key}`);
    }
    return deleted;
  }

  /**
   * مسح الـ cache بالكامل
   */
  public clear(): void {
    this.cache.clear();
    logger.debug('📦 Cache cleared');
  }

  /**
   * تنظيف الـ cache من القيم المنتهية
   */
  private cleanup(): void {
    const now = Date.now();
    let deleted = 0;

    for (const [key, entry] of this.cache) {
      if (now > entry.expiresAt) {
        this.cache.delete(key);
        deleted++;
      }
    }

    if (deleted > 0) {
      logger.debug(`📦 Cache cleanup: ${deleted} items removed`);
    }
  }

  /**
   * الحصول على حجم الـ cache
   */
  public size(): number {
    return this.cache.size;
  }

  /**
   * التحقق من وجود مفتاح
   */
  public has(key: string): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return false;
    }

    return true;
  }

  /**
   * الحصول على قيمة مع تحديث TTL
   */
  public getAndRefresh<T>(key: string, ttl?: number): T | null {
    const value = this.get<T>(key);
    if (value !== null) {
      this.set(key, value, ttl);
    }
    return value;
  }

  /**
   * تخزين قيم متعددة
   */
  public setMultiple(items: Array<{ key: string; value: any; ttl?: number }>): void {
    for (const item of items) {
      this.set(item.key, item.value, item.ttl);
    }
  }

  /**
   * الحصول على قيم متعددة
   */
  public getMultiple<T>(keys: string[]): Map<string, T | null> {
    const result = new Map<string, T | null>();
    for (const key of keys) {
      result.set(key, this.get<T>(key));
    }
    return result;
  }

  /**
   * توليد مفتاح للـ cache
   */
  public static generateKey(prefix: string, ...parts: (string | number | boolean)[]): string {
    return `${prefix}:${parts.join(':')}`;
  }
}

/**
 * Singleton instance
 */
export const cacheService = new CacheService();

export default cacheService;