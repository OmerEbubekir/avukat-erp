import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Dosyaların kaydedileceği klasörü belirle
const uploadDir = 'uploads/';

// Klasör yoksa oluştur (Hata almamak için)
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir); // Dosyalar buraya gidecek
    },
    filename: (req, file, cb) => {
        // Dosya ismini benzersiz yap (Çakışmayı önlemek için)
        // Örn: 1732025000-dilekce.pdf
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

// Filtre (Sadece PDF ve Resimlere izin verelim - Güvenlik)
const fileFilter = (req: any, file: any, cb: any) => {
    if (
        file.mimetype === 'application/pdf' ||
        file.mimetype === 'image/jpeg' ||
        file.mimetype === 'image/png' ||
        file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' // .docx
    ) {
        cb(null, true);
    } else {
        cb(new Error('Desteklenmeyen dosya türü! Sadece PDF, Word ve Resim yüklenebilir.'), false);
    }
};

export const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // Max 5MB sınırı
    fileFilter: fileFilter
});