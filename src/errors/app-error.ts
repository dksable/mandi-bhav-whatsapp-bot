export type FieldError = {
  field: string;
  message: string;
};

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly errors: FieldError[] | undefined;

  public constructor(message: string, statusCode = 500, errors?: FieldError[]) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
}
