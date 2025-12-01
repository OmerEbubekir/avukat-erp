import { Request, Response } from 'express';
import prisma from '../config/db';

// MÜVEKKİL EKLE
export const createClient = async (req: Request, res: Response): Promise<void> => {
    try {
        // Middleware sayesinde artık "req.user" dolu geliyor!
        const userId = res.locals.user?.userId;
        const { fullName, phone, email, address, type } = req.body;

        if (!userId) {
            res.status(401).json({ error: "Yetkilendirme hatası." });
            return;
        }

        const newClient = await prisma.client.create({
            data: {
                fullName,
                phone,
                email,
                address,
                type,      // "INDIVIDUAL" veya "CORPORATE"
                userId: userId // İŞTE KRİTİK NOKTA: Token'dan gelen ID'yi kullanıyoruz
            }
        });

        res.status(201).json({ message: "Müvekkil başarıyla oluşturuldu.", client: newClient });

    } catch (error) {
        console.error("Client Create Hatası:", error);
        res.status(500).json({ error: "Müvekkil eklenirken hata oluştu." });
    }
};

// 2. MÜVEKKİLLERİMİ GETİR

export const getClients = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = res.locals.user?.userId;


        if (!userId) {
            res.status(401).json({ error: "Kimlik doğrulama hatası. Controller" });
            return;
        }

        // GÜVENLİK KİLİDİ BURASI: "where: { userId }"
        // Sadece token'daki userId'ye sahip kayıtları getir.
        const clients = await prisma.client.findMany({
            where: { userId: userId },
            orderBy: { createdAt: 'desc' }
        });

        res.json(clients);
    } catch (error) {
        console.error("Client Get Error:", error);
        res.status(500).json({ error: "Müvekkiller getirilemedi." });
    }
};

// 3. MÜVEKKİL GÜNCELLE
export const updateClient = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = res.locals.user?.userId;
        const { id } = req.params; // URL'den ID al
        const { fullName, phone, email, address, type } = req.body;

        // Kontrol: Bu müvekkil gerçekten bana mı ait?
        // updateMany kullanmamızın sebebi: where clause içinde userId kontrolü yapabilmek.
        // prisma.client.update() sadece ID ile çalışır, güvenlik açığı olabilir.
        const count = await prisma.client.updateMany({
            where: { id, userId },
            data: { fullName, phone, email, address, type }
        });

        if (count.count === 0) {
            res.status(404).json({ error: "Müvekkil bulunamadı veya yetkiniz yok." });
            return;
        }

        res.json({ message: "Müvekkil güncellendi." });
    } catch (error) {
        res.status(500).json({ error: "Güncelleme hatası." });
    }
};

// 4. MÜVEKKİL SİL

export const deleteClient = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = res.locals.user?.userId;
        const { id } = req.params;

        // 1. Önce bu müvekkil var mı ve bana mı ait?
        const client = await prisma.client.findFirst({
            where: { id, userId }
        });

        if (!client) {
            res.status(404).json({ error: "Müvekkil bulunamadı." });
            return;
        }

        // 2. KONTROL: Bu müvekkilin davası var mı?
        const activeCasesCount = await prisma.case.count({
            where: { clientId: id }
        });

        if (activeCasesCount > 0) {
            // BURASI ÇOK ÖNEMLİ: Özel hata mesajı dönüyoruz
            res.status(400).json({
                error: `Bu müvekkile ait ${activeCasesCount} adet dava dosyası var. Önce davaları silmelisiniz.`
            });
            return;
        }

        // 3. Sorun yoksa sil
        await prisma.client.delete({
            where: { id }
        });

        res.json({ message: "Müvekkil başarıyla silindi." });

    } catch (error) {
        console.error("Delete Error:", error);
        res.status(500).json({ error: "Silme işlemi sırasında sunucu hatası oluştu." });
    }
};