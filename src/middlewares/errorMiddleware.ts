import { ErrorDTO, ErrorDTOToJSON } from "@dto/ErrorDTO";
import { createAppError } from "@services/errorService";
import { Request, Response, NextFunction } from "express";

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (err.errors) {
    // Errore generato da express-openapi-validator
    res.status(err.status || 400).json({
      code: err.status || 400,
      name: err.name || "BadRequest",
      message: err.message || "Invalid request",
      details: err.errors,
    });
  } else {
    // Altri errori
    res.status(err.status || 500).json({
      code: err.status || 500,
      name: err.name || "InternalServerError",
      message: err.message || "An unexpected error occurred",
    });
  }
}
