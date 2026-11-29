import { ERROR_CODES, type ErrorCode } from '@makevillage/shared';

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly fields?: Array<{ path: string; message: string }>;

  constructor(
    code: ErrorCode,
    status: number,
    message: string,
    fields?: Array<{ path: string; message: string }>
  ) {
    super(message);
    this.code = code;
    this.status = status;
    this.fields = fields;
  }

  static badRequest(message: string, fields?: Array<{ path: string; message: string }>) {
    return new AppError(ERROR_CODES.BAD_REQUEST, 400, message, fields);
  }

  static validation(message: string, fields?: Array<{ path: string; message: string }>) {
    return new AppError(ERROR_CODES.VALIDATION, 422, message, fields);
  }

  static unauthenticated(message = 'Authentication required') {
    return new AppError(ERROR_CODES.UNAUTHENTICATED, 401, message);
  }

  static forbidden(message = 'You do not have permission to perform this action') {
    return new AppError(ERROR_CODES.FORBIDDEN, 403, message);
  }

  static notFound(message = 'Resource not found') {
    return new AppError(ERROR_CODES.NOT_FOUND, 404, message);
  }

  static conflict(code: ErrorCode, message: string) {
    return new AppError(code, 409, message);
  }
}
