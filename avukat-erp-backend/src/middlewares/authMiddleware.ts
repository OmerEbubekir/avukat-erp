import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export const authenticateToken = (req: Request, res: Response, next: NextFunction): void => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        res.status(401).json({ error: "Erişim reddedildi. Token yok." });
        return;
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as { userId: string; email: string };

        // Kimliği çantaya koy (res.locals)
        res.locals.user = decoded;

        next();
    } catch (error) {
        res.status(401).json({ error: "Geçersiz veya süresi dolmuş token." });
    }
};