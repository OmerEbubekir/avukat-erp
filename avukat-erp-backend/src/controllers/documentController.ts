import { Request, Response } from 'express';
import prisma from '../config/db';
import fs from 'fs';
// DOSYA YÜKLE
export const uploadDocument = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = res.locals.user?.userId;
        const { caseId } = req.body;
        const file = req.file; // Multer dosyayı buraya koyar

        if (!userId) { res.status(401).json({ error: "Yetkisiz." }); return; }
        if (!file) { res.status(400).json({ error: "Lütfen bir dosya seçin." }); return; }
        if (!caseId) { res.status(400).json({ error: "Dosya bir davaya bağlanmalıdır (caseId eksik)." }); return; }

        // Dava var mı ve bana mı ait?
        const caseCheck = await prisma.case.findFirst({ where: { id: caseId, userId } });
        if (!caseCheck) {
            res.status(404).json({ error: "Dava bulunamadı." });
            return;
        }

        // Veritabanına kaydet
        const newDoc = await prisma.document.create({
            data: {
                fileName: file.originalname, // Kullanıcının gördüğü isim
                filePath: file.path,         // Sunucudaki yol
                fileType: file.mimetype,
                caseId: caseId,
                uploadedById: userId
            }
        });

        res.status(201).json({ message: "Dosya yüklendi.", document: newDoc });

    } catch (error) {
        console.error("Upload hatası:", error);
        res.status(500).json({ error: "Dosya yüklenirken hata oluştu." });
    }
};

// BİR DAVAYA AİT DOSYALARI LİSTELE
export const getCaseDocuments = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = res.locals.user?.userId;
        const { caseId } = req.params;

        const docs = await prisma.document.findMany({
            where: { caseId, uploadedById: userId },
            orderBy: { createdAt: 'desc' }
        });

        res.json(docs);
    } catch (error) {
        res.status(500).json({ error: "Dosyalar getirilemedi." });
    }
};

export const getAllDocuments = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = res.locals.user?.userId; // Çantadan alıyoruz ;)

        if (!userId) { res.status(401).json({ error: "Yetkisiz." }); return; }

        const docs = await prisma.document.findMany({
            where: { uploadedById: userId },
            include: { case: { select: { title: true, fileNumber: true } } }, // Hangi davaya ait olduğunu da getir
            orderBy: { createdAt: 'desc' }
        });

        res.json(docs);
    } catch (error) {
        res.status(500).json({ error: "Dosyalar alınamadı." });
    }
};

// 4. DÖKÜMAN GÜNCELLE (Dava değişikliği veya isim düzeltme)
export const updateDocument = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = res.locals.user?.userId;
        const { id } = req.params;
        const { fileName, caseId } = req.body;

        // Sadece dosya sahibi güncelleyebilir
        const count = await prisma.document.updateMany({
            where: { id, uploadedById: userId },
            data: { fileName, caseId }
        });

        if (count.count === 0) {
            res.status(404).json({ error: "Belge bulunamadı." });
            return;
        }

        res.json({ message: "Belge güncellendi." });
    } catch (error) {
        res.status(500).json({ error: "Güncelleme hatası." });
    }
};

// 5. DÖKÜMAN SİL (Hem DB hem Klasörden)
export const deleteDocument = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = res.locals.user?.userId;
        const { id } = req.params;

        // Önce dosya bilgilerini çek (Yolu lazım)
        const doc = await prisma.document.findFirst({
            where: { id, uploadedById: userId }
        });

        if (!doc) {
            res.status(404).json({ error: "Belge bulunamadı." });
            return;
        }

        // 1. Veritabanından sil
        await prisma.document.delete({ where: { id } });

        // 2. Fiziksel dosyayı sil (Varsa)
        if (fs.existsSync(doc.filePath)) {
            fs.unlinkSync(doc.filePath);
        }

        res.json({ message: "Belge ve kayıt silindi." });

    } catch (error) {
        console.error("Delete Error:", error);
        res.status(500).json({ error: "Silme işlemi başarısız." });
    }
};