import { Request, Response, NextFunction } from 'express';

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  console.error(`[Error] ${err.message}`);
  console.error(err.stack);
  
  res.status(500).json({
    success: false,
    message: 'Something went wrong on our end.',
  });
}
