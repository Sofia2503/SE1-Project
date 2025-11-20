import { middleware } from "express-openapi-validator";
import { CONFIG } from "@config";
import { RequestHandler, Request, Response, NextFunction } from "express";

let isInitialized = false;
let validatorMiddleware: RequestHandler[] = [];

export async function openApiValidatorMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!isInitialized) {
      validatorMiddleware = middleware({
        apiSpec: CONFIG.SWAGGER_V1_FILE_PATH,
        validateRequests: true,
        validateResponses: false
      });
      isInitialized = true;
    }
   
    let i = 0;
    const run = () => {
      const handler = validatorMiddleware[i++];
      if (!handler) return next();
      handler(req, res, (err) => {
        if (err) return next(err);
        run();
      });
    };

    run();
  } catch (err) {
    next(err);
  }
}
