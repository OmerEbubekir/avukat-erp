// src/controllers/taskController.ts
import { Request, Response } from 'express';
import prisma from '../config/db';

// 1. YENİ GÖREV OLUŞTUR
export const createTask = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = res.locals.user?.userId;
        const { title, description, dueDate, caseId } = req.body;

        if (!userId) { res.status(401).json({ error: "Yetkisiz." }); return; }

        // 1. Kullanıcının bildirim saati tercihini al (Yoksa sabah 9)
        const user = await prisma.user.findUnique({ where: { id: userId } });
        const notifyHour = user?.notificationHour || 9;

        const taskDate = new Date(dueDate);

        // 2. Görevi Oluştur
        const newTask = await prisma.task.create({
            data: {
                title, description, dueDate: taskDate, userId, caseId
            }
        });

        // 3. Profesyonel Dokunuş: Bildirimleri Hesapla ve Sıraya Diz
        // Yardımcı fonksiyon: Belirli gün öncesine tarih ayarla ve saati kullanıcının istediği saate çek
        const createReminderDate = (daysBefore: number) => {
            const d = new Date(taskDate);
            d.setDate(d.getDate() - daysBefore); // X gün geriye git
            d.setHours(notifyHour, 0, 0, 0);     // Saati ayarla (Örn: 09:00)
            return d;
        };

        const reminders = [
            { type: '1_WEEK', days: 7, msg: 'Görevinize 1 hafta kaldı.' },
            { type: '3_DAYS', days: 3, msg: 'Görevinize 3 gün kaldı.' },
            { type: '1_DAY', days: 1, msg: 'Görevinize 1 gün kaldı.' },
            { type: 'TODAY', days: 0, msg: 'Göreviniz BUGÜN sonlanıyor!' },
        ];

        const notificationsData = reminders
            .filter(r => createReminderDate(r.days) > new Date()) // Geçmiş tarihli hatırlatma oluşturma
            .map(r => ({
                userId,
                type: r.type,
                sendAt: createReminderDate(r.days),
                title: `Hatırlatma: ${newTask.title}`,
                message: r.msg
            }));

        // Hepsini tek seferde kaydet (Bulk Insert)
        if (notificationsData.length > 0) {
            await prisma.notification.createMany({ data: notificationsData });
        }

        res.status(201).json({ message: "Görev ve hatırlatmalar oluşturuldu.", task: newTask });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Hata oluştu." });
    }
};

// 2. GÖREVLERİMİ GETİR (Filtreleme Özellikli)
export const getTasks = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = res.locals.user?.userId;
        // Query params ile filtreleme yapabiliriz: ?completed=true gibi
        const { completed } = req.query;

        const whereClause: any = { userId };

        if (completed === 'true') whereClause.isCompleted = true;
        if (completed === 'false') whereClause.isCompleted = false;

        const tasks = await prisma.task.findMany({
            where: whereClause,
            include: { case: { select: { title: true } } }, // Hangi davaya ait olduğunu da göster
            orderBy: { dueDate: 'asc' } // Tarihi en yakın olan en üstte
        });

        res.json(tasks);
    } catch (error) {
        res.status(500).json({ error: "Görevler getirilemedi." });
    }
};

// 3. GÖREV DURUMUNU DEĞİŞTİR (Tamamlandı / Tamamlanmadı)
export const toggleTaskStatus = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = res.locals.user?.userId;
        const { id } = req.params;
        const { isCompleted } = req.body; // true veya false gönderilecek

        const updatedTask = await prisma.task.updateMany({
            where: { id, userId },
            data: { isCompleted }
        });

        if (updatedTask.count === 0) {
            res.status(404).json({ error: "Görev bulunamadı." });
            return;
        }

        res.json({ message: "Görev durumu güncellendi." });
    } catch (error) {
        res.status(500).json({ error: "Hata oluştu." });
    }
};

// 4. GÖREV SİL
export const deleteTask = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = res.locals.user?.userId;
        const { id } = req.params;

        const count = await prisma.task.deleteMany({
            where: { id, userId }
        });

        if (count.count === 0) {
            res.status(404).json({ error: "Görev bulunamadı." });
            return;
        }

        // Görevi silince Notification tablosundaki bekleyen mailleri de silmek gerekir (Cascade yoksa)
        // Prisma genelde ilişkili veriyi tutar ama manuel temizlik daha temizdir:
        // (Burası opsiyonel, veritabanı ayarına göre değişir)

        res.json({ message: "Görev silindi." });
    } catch (error) {
        res.status(500).json({ error: "Silme işlemi başarısız." });
    }
};

// GÖREV BİLGİLERİNİ GÜNCELLE (Başlık, Tarih vb.)
export const updateTask = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = res.locals.user?.userId;
        const { id } = req.params;
        const { title, description, dueDate, caseId } = req.body;

        const count = await prisma.task.updateMany({
            where: { id, userId },
            data: {
                title,
                description,
                dueDate: dueDate ? new Date(dueDate) : undefined,
                caseId
            }
        });

        if (count.count === 0) {
            res.status(404).json({ error: "Görev bulunamadı." });
            return;
        }

        res.json({ message: "Görev güncellendi." });
    } catch (error) {
        res.status(500).json({ error: "Güncelleme hatası." });
    }
};