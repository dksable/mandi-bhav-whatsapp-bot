export class HttpError extends Error {
  public readonly statusCode: number;

  public constructor(message: string, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
  }
}
