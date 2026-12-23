import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

export function readUserId(req: Request): string | undefined {
  try {
    const data = jwt.verify(req.cookies.token, process.env.JWT_SECRET!) as { userId: string };
    return data.userId;
  } catch {
    return undefined;
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  req.userId = readUserId(req);
  if (!req.userId) {
    res.status(401).json({ message: "Please log in" });
    return;
  }
  next();
}
