import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet'; // <--- 1. Import
import rateLimit from 'express-rate-limit'; // <--- 2. Import

import { startReminderJob } from './jobs/reminderJob';
import authRoutes from './routes/authRoutes';
import clientRoutes from './routes/clientRoutes';
import taskRoutes from './routes/taskRoutes';
import userRoutes from './routes/userRoutes';
import caseRoutes from './routes/caseRoutes';
import documentRoutes from './routes/documentRoutes';
import dashboardRoutes from './routes/dashboardRoutes';
import path from 'path';
import searchRoutes from './routes/searchRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// --- GÜVENLİK KATMANI BAŞLANGIÇ ---

// 1. HTTP Başlıklarını Gizle (Hackerlar sunucu teknolojisini anlayamaz)
app.use(helmet());

// 2. Rate Limiting (Hız Sınırlama)
// Bir IP adresi 15 dakika içinde en fazla 100 istek atabilir.
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 Dakika
    max: 100, // Limit sayısı
    standardHeaders: true, // Rate limit bilgisini header'da gönder
    legacyHeaders: false,
    message: {
        error: "Çok fazla istek gönderdiniz. Lütfen 15 dakika sonra tekrar deneyin."
    }
});

// Bu limiti sadece '/api' ile başlayan rotalara uygula (Resimler vs. etkilenmesin)
app.use('/api', limiter);

// --- GÜVENLİK KATMANI BİTİŞ ---

app.use(cors());
app.use(express.json());

// Statik Dosyalar
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Rotalar
app.use('/api/auth', authRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/user', userRoutes);
app.use('/api/cases', caseRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/search', searchRoutes);
// Cron Job
startReminderJob();

app.get('/', (req, res) => {
    res.json({ message: "Avukat ERP API Çalışıyor!" });
});

app.listen(PORT, () => {
    console.log(`Server ${PORT} portunda çalışıyor...`);
});