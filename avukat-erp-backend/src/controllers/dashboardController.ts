import { Request, Response } from 'express';
import prisma from '../config/db';

export const getDashboardStats = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = res.locals.user?.userId;
        if (!userId) { res.status(401).json({ error: "Yetkisiz." }); return; }

        // 1. İstatistikleri Paralel Olarak Çek (Daha Hızlı Çalışır)
        const [totalClients, activeCases, pendingTasks, upcomingTasks] = await Promise.all([
            // Toplam Müvekkil Sayısı
            prisma.client.count({ where: { userId } }),

            // Aktif (Açık) Dava Sayısı
            prisma.case.count({ where: { userId, status: 'OPEN' } }),

            // Tamamlanmamış Görev Sayısı
            prisma.task.count({ where: { userId, isCompleted: false } }),

            // Yaklaşan 5 Görev (Tarihe göre sıralı)
            prisma.task.findMany({
                where: { userId, isCompleted: false },
                orderBy: { dueDate: 'asc' },
                take: 5,
                select: {
                    id: true,
                    title: true,
                    dueDate: true,
                    case: { select: { title: true } } // Hangi davaya ait?
                }
            })
        ]);

        // 2. Cevabı Dön
        res.json({
            stats: {
                totalClients,
                activeCases,
                pendingTasks
            },
            upcomingTasks // Ana sayfadaki "Yaklaşan İşler" listesi için
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Dashboard verileri alınamadı." });
    }
};