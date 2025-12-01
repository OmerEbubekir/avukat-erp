import { Request, Response } from 'express';
import prisma from '../config/db';
import PDFDocument from 'pdfkit';

// DAVA ÖZET RAPORU
export const generateCaseReport = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = res.locals.user?.userId;
        const { caseId } = req.params;

        // 1. Verileri Çek
        const caseData = await prisma.case.findFirst({
            where: { id: caseId, userId },
            include: {
                client: true, // Müvekkil bilgisi
                tasks: true,  // Görevler
                documents: true // Dosyalar
            }
        });

        if (!caseData) {
            res.status(404).json({ error: "Dosya bulunamadı." });
            return;
        }

        // 2. PDF Dokümanı Oluştur
        const doc = new PDFDocument({ margin: 50 });

        // 3. Response Header Ayarları (İndirme işlemi için)
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=Dava_Raporu_${caseData.fileNumber}.pdf`);

        // PDF'i Response'a bağla (Pipe)
        doc.pipe(res);

        // --- PDF İÇERİĞİ ÇİZİMİ BAŞLIYOR ---

        // Başlık
        doc.fontSize(20).text('DAVA DOSYASI OZETI', { align: 'center' });
        doc.moveDown();

        // Çizgi
        doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown();

        // Dava Bilgileri
        doc.fontSize(14).text('Dosya Bilgileri', { underline: true });
        doc.fontSize(12).text(`Dosya No: ${caseData.fileNumber}`);
        doc.text(`Konu: ${caseData.title}`);
        doc.text(`Mahkeme: ${caseData.court}`);
        doc.text(`Durum: ${caseData.status}`);
        doc.moveDown();

        // Müvekkil Bilgileri
        doc.fontSize(14).text('Muvekkil Bilgileri', { underline: true });
        doc.fontSize(12).text(`Ad Soyad: ${caseData.client.fullName}`);
        doc.text(`Telefon: ${caseData.client.phone || '-'}`);
        doc.text(`Email: ${caseData.client.email || '-'}`);
        doc.moveDown();

        // Görevler Listesi
        doc.fontSize(14).text(`Gorevler (${caseData.tasks.length})`, { underline: true });
        if (caseData.tasks.length > 0) {
            caseData.tasks.forEach((task, index) => {
                const status = task.isCompleted ? '[OK]' : '[Bekliyor]';
                doc.fontSize(10).text(`${index + 1}. ${status} ${task.title} (${task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '-'})`);
            });
        } else {
            doc.fontSize(10).text('Kayitli gorev yok.');
        }
        doc.moveDown();

        // Dökümanlar Listesi
        doc.fontSize(14).text(`Dosyalar (${caseData.documents.length})`, { underline: true });
        if (caseData.documents.length > 0) {
            caseData.documents.forEach((d, index) => {
                doc.fontSize(10).text(`${index + 1}. ${d.fileName}`);
            });
        } else {
            doc.fontSize(10).text('Yuklu belge yok.');
        }

        // Alt Bilgi
        doc.moveDown(2);

        doc.fillColor('grey').fontSize(8).text('Bu rapor Avukat ERP Sistemi tarafindan otomatik olusturulmustur.', {
            align: 'center'
        });

        // --- BİTİŞ ---
        doc.end(); // PDF'i bitir ve gönder

    } catch (error) {
        console.error(error);
        if (!res.headersSent) {
            res.status(500).json({ error: "Rapor oluşturulamadı." });
        }
    }
};