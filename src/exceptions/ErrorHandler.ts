import { Request, Response, NextFunction } from 'express';
import { StatusCodes, getReasonPhrase } from 'http-status-codes';

interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail: string;
  field?: string;
}

export function errorHandler(err: any, req: Request, res: Response, next: NextFunction): void {
  if (err.name === 'CastError') {
    res.status(StatusCodes.BAD_REQUEST).json({
      type: 'about:blank',
      title: getReasonPhrase(StatusCodes.BAD_REQUEST),
      status: StatusCodes.BAD_REQUEST,
      detail: `Nieprawidłowy format identyfikatora dla pola: ${err.path}`
    });
    return;
  }

  const status: number = err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR;
  const detail: string = err.statusCode ? err.detail : 'Wystąpił nieoczekiwany błąd serwera.';

  const problemDetails: ProblemDetails = {
    type: 'about:blank',
    title: getReasonPhrase(status),
    status,
    detail
  };

  if (err.field) {
    problemDetails.field = err.field;
  }

  res.status(status).json(problemDetails);
}