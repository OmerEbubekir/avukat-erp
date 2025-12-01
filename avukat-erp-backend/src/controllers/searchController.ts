import { Request, Response } from 'express';
import prisma from '../config/db';

export const globalSearch = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = res.locals.user?.userId;
        const { q } = req.query; // URL'den gelen arama kelimesi (?q=ahmet)

        if (!userId) { res.status(401).json({ error: "Yetkisiz." }); return; }
        if (!q || typeof q !== 'string' || q.length < 2) {
            // En az 2 harf girilmeli
            res.json({ clients: [], cases: [] });
            return;
        }

        // Paralel Arama (Hem Müvekkil Hem Dava)
        const [clients, cases] = await Promise.all([
            // 1. Müvekkillerde Ara
            prisma.client.findMany({
                where: {
                    userId,
                    OR: [
                        { fullName: { contains: q, mode: 'insensitive' } }, // Büyük/küçük harf duyarsız
                        { email: { contains: q, mode: 'insensitive' } }
                    ]
                },
                take: 5 // En fazla 5 sonuç getir
            }),

            // 2. Davalarda Ara
            prisma.case.findMany({
                where: {
                    userId,
                    OR: [
                        { title: { contains: q, mode: 'insensitive' } },
                        { fileNumber: { contains: q, mode: 'insensitive' } }
                    ]
                },
                take: 5
            })
        ]);

        res.json({ clients, cases });

    } catch (error) {
        console.error("Search Error:", error);
        res.status(500).json({ error: "Arama hatası." });
    }
};