export class AppError extends Error {
  public readonly statusCode: number;
  public readonly detail: string;
  public readonly field: string | null;

  constructor(statusCode: number, detail: string, field: string | null = null) {
    super(detail);
    this.statusCode = statusCode;
    this.detail = detail;
    this.field = field;
  }
}