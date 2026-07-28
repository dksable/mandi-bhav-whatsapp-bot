export type FieldError = {
    field: string;
    message: string;
};
export declare class AppError extends Error {
    readonly statusCode: number;
    readonly errors: FieldError[] | undefined;
    constructor(message: string, statusCode?: number, errors?: FieldError[]);
}
