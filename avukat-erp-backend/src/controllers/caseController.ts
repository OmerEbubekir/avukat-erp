import { Request, Response } from 'express';
import prisma from '../config/db';
import { CaseStatus } from '@prisma/client'; // Enum yapısını çektik

// 1. YENİ DAVA OLUŞTUR
export const createCase = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = res.locals.user?.userId;
        const { title, fileNumber, court, description, clientId, startDate } = req.body;

        if (!userId) { res.status(401).json({ error: "Yetkisiz." }); return; }
        if (!clientId) { res.status(400).json({ error: "Dava bir müvekkile bağlanmalıdır (clientId eksik)." }); return; }

        // Müvekkil gerçekten bu avukata mı ait? (Güvenlik Kontrolü)
        const clientCheck = await prisma.client.findFirst({
            where: { id: clientId, userId: userId }
        });

        if (!clientCheck) {
            res.status(404).json({ error: "Müvekkil bulunamadı veya size ait değil." });
            return;
        }

        const newCase = await prisma.case.create({
            data: {
                title,
                fileNumber,
                court,
                description,
                startDate: startDate ? new Date(startDate) : new Date(),
                status: 'OPEN', // Varsayılan açık
                clientId,
                userId
            }
        });

        res.status(201).json({ message: "Dava dosyası açıldı.", case: newCase });

    } catch (error) {
        console.error("Case Create Hatası:", error);
        res.status(500).json({ error: "Dava oluşturulurken hata oluştu." });
    }
};

// 2. DAVALARI LİSTELE (Müvekkil bilgisiyle beraber!)
export const getMyCases = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = res.locals.user?.userId;

        const cases = await prisma.case.findMany({
            where: { userId },
            include: {
                client: true, // <--- SİHİR BURADA: Müvekkil detaylarını da getir!
                _count: {
                    select: { tasks: true } // Bu davada kaç tane görev var sayısını da getir
                }
            },
            orderBy: { startDate: 'desc' } // En yeni dava en üstte
        });

        res.json(cases);

    } catch (error) {
        res.status(500).json({ error: "Davalar getirilemedi." });
    }
};

// 3. DAVA DETAYINI GETİR (Tekil)
export const getCaseDetail = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = res.locals.user?.userId;
        const { id } = req.params; // URL'den ID alacağız (cases/:id)

        const singleCase = await prisma.case.findFirst({
            where: { id, userId }, // Sadece bana aitse getir
            include: {
                client: true,
                tasks: true // Bu davaya ait görevleri de dök
            }
        });

        if (!singleCase) {
            res.status(404).json({ error: "Dosya bulunamadı." });
            return;
        }

        res.json(singleCase);
    } catch (error) {
        res.status(500).json({ error: "Detay alınamadı." });
    }
};

// 4. DAVA GÜNCELLE
export const updateCase = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = res.locals.user?.userId;
        const { id } = req.params;
        const { title, fileNumber, court, status, description } = req.body;

        const count = await prisma.case.updateMany({
            where: { id, userId },
            data: { title, fileNumber, court, status, description }
        });

        if (count.count === 0) {
            res.status(404).json({ error: "Dosya bulunamadı." });
            return;
        }

        res.json({ message: "Dosya bilgileri güncellendi." });
    } catch (error) {
        res.status(500).json({ error: "Güncelleme hatası." });
    }
};

// 5. DAVA SİL
// DAVA SİL (GÜNCELLENMİŞ VERSİYON)
export const deleteCase = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = res.locals.user?.userId; // Çantadan ID alıyoruz
        const { id } = req.params;

        if (!userId) {
            res.status(401).json({ error: "Yetkisiz işlem." });
            return;
        }

        // 1. Önce Dava var mı ve bana mı ait kontrol et
        const caseCheck = await prisma.case.findFirst({
            where: { id, userId }
        });

        if (!caseCheck) {
            res.status(404).json({ error: "Dava dosyası bulunamadı." });
            return;
        }

        // 2. TEMİZLİK ZAMANI (Transaction kullanarak hepsini aynı anda yapıyoruz)
        await prisma.$transaction([
            // A. Bu davaya ait Döküman kayıtlarını sil
            prisma.document.deleteMany({
                where: { caseId: id }
            }),
            // B. Bu davaya ait Görevleri sil
            prisma.task.deleteMany({
                where: { caseId: id }
            }),
            // C. Son olarak Davayı sil
            prisma.case.delete({
                where: { id }
            })
        ]);

        res.json({ message: "Dava dosyası ve tüm içerikleri başarıyla silindi." });

    } catch (error) {
        console.error("Delete Case Error:", error);
        res.status(500).json({ error: "Silme işlemi başarısız. (Veritabanı hatası)" });
    }
};