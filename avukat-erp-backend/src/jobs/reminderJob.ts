// src/jobs/reminderJob.ts
import cron from 'node-cron';
import prisma from '../config/db';
import { sendReminderEmail } from '../services/mailService';

export const startReminderJob = () => {
    // Her 5 dakikada bir çalışsın (Daha performanslı)
    cron.schedule('*/5 * * * *', async () => {
        const now = new Date();
        console.log('Postacı çalıştı:', now.toISOString());

        // Zamanı gelmiş (sendAt <= now) ve gönderilmemişleri bul
        const notifications = await prisma.notification.findMany({
            where: {
                sendAt: { lte: now },
                isSent: false
            },
            include: { user: true }
        });

        for (const notif of notifications) {
            // Mail at
            const success = await sendReminderEmail(
                notif.user.email,
                notif.title,
                `${notif.message} <br> (Otomatik Avukat Asistanı)`
            );

            if (success) {
                // Gönderildi işaretle (Silmiyoruz ki log kalsın, istersen silebilirsin)
                await prisma.notification.update({
                    where: { id: notif.id },
                    data: { isSent: true }
                });
                console.log(`✅ Mail gitti: ${notif.title}`);
            }
        }
    });
};