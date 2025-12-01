import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';

export const validate = (schema: ZodSchema<any>) => async (req: Request, res: Response, next: NextFunction) => {
    // safeParseAsync kullanıyoruz. Bu metod hata fırlatmaz, sonucu bize verir.
    const result = await schema.safeParseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
    });

    // Eğer validasyon başarısızsa (success: false)
    if (!result.success) {
        // Hataları direkt alıyoruz, artık "error instanceof ZodError" kontrolüne gerek yok.
        const errorMessages = result.error.issues.map((e: { message: any; }) => e.message);

        return res.status(400).json({
            error: "Validasyon Hatası",
            messages: errorMessages
        });
    }

    // Başarılıysa yola devam
    next();
};