/**
 * ================================================================
 * 📌 Validators عامة
 * ================================================================
 */

import {
  IsNotEmpty,
  IsEmail,
  IsString,
  MinLength,
  MaxLength,
  IsOptional,
  IsPhoneNumber,
  IsUUID,
  IsEnum,
  IsDate,
  IsBoolean,
  IsNumber,
  Min,
  Max,
  Matches,
  IsUrl,
  IsArray,
  ValidateNested,
  IsObject,
  IsIn,
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';
import { Types } from 'mongoose';

/**
 * Validator للتحقق من ObjectId (MongoDB)
 */
export function IsObjectId(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'isObjectId',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any) {
          if (!value) return false;
          return Types.ObjectId.isValid(value);
        },
        defaultMessage(validationArguments: ValidationArguments) {
          return `${validationArguments.property} must be a valid ObjectId`;
        },
      },
    });
  };
}

/**
 * Validator للتحقق من التاريخ
 */
export function IsValidDate(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'isValidDate',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any) {
          if (!value) return false;
          const date = new Date(value);
          return !isNaN(date.getTime()) && date > new Date('1900-01-01');
        },
        defaultMessage(validationArguments: ValidationArguments) {
          return `${validationArguments.property} must be a valid date`;
        },
      },
    });
  };
}

/**
 * Validator للتحقق من الوقت (HH:MM)
 */
export function IsTimeFormat(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'isTimeFormat',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any) {
          if (!value) return false;
          return /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(value);
        },
        defaultMessage(validationArguments: ValidationArguments) {
          return `${validationArguments.property} must be in HH:MM format`;
        },
      },
    });
  };
}

/**
 * Validator لعدم التكرار مع الـ Database
 */
export function IsUnique(
  model: any,
  field: string,
  validationOptions?: ValidationOptions
) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'isUnique',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        async validate(value: any) {
          if (!value) return true;
          const count = await model.countDocuments({ [field]: value });
          return count === 0;
        },
        defaultMessage(validationArguments: ValidationArguments) {
          return `${validationArguments.property} already exists`;
        },
      },
    });
  };
}

/**
 * واجهة تنسيق الأخطاء
 */
export interface ValidationError {
  field: string;
  message: string;
  value?: any;
}

/**
 * تنسيق أخطاء الـ Validation
 */
export function formatValidationErrors(errors: any[]): ValidationError[] {
  const formatted: ValidationError[] = [];

  for (const error of errors) {
    if (error.constraints) {
      const messages = Object.values(error.constraints);
      formatted.push({
        field: error.property,
        message: messages.join(', '),
        value: error.value,
      });
    }

    if (error.children && error.children.length > 0) {
      const nested = formatValidationErrors(error.children);
      formatted.push(...nested);
    }
  }

  return formatted;
}