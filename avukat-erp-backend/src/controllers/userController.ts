import { Request, Response } from 'express';
import prisma from '../config/db';

// KULLANICI AYARLARINI GÜNCELLE
export const updateSettings = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = res.locals.user?.userId;
        const { notificationHour } = req.body; // Örn: 14, 20, 9

        if (!userId) {
            res.status(401).json({ error: "Yetkisiz işlem." });
            return;
        }

        // Basit bir doğrulama: Saat 0 ile 23 arasında olmalı
        if (notificationHour === undefined || notificationHour < 0 || notificationHour > 23) {
            res.status(400).json({ error: "Lütfen 0-23 arasında geçerli bir saat giriniz." });
            return;
        }

        // Veritabanını güncelle
        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: {
                notificationHour: notificationHour
            }
        });

        res.json({
            message: "Ayarlar güncellendi.",
            newNotificationHour: updatedUser.notificationHour
        });

    } catch (error) {
        console.error("Settings Update Hatası:", error);
        res.status(500).json({ error: "Ayarlar güncellenemedi." });
    }
};

// KULLANICI BİLGİLERİNİ GETİR (Profil Sayfası İçin)
export const getProfile = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = res.locals.user?.userId;
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { id: true, fullName: true, email: true, notificationHour: true } // Şifreyi gönderme!
        });

        res.json(user);
    } catch (error) {
        res.status(500).json({ error: "Profil getirilemedi." });
    }
};