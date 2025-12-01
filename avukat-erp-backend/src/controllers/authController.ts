
import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../config/db';

// KAYIT OL (REGISTER)
export const register = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, password, fullName, phone } = req.body;

        // 1. Email kontrolü: Daha önce kayıtlı mı?
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            res.status(400).json({ error: "Bu email adresi zaten kullanımda." });
            return;
        }

        // 2. Şifreleme (Hashing)
        const hashedPassword = await bcrypt.hash(password, 10);

        // 3. Kullanıcıyı oluştur
        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                fullName,
                phone
            }
        });

        res.status(201).json({ message: "Kayıt başarılı!", userId: user.id });

    } catch (error) {
        console.error("Register Hatası:", error);
        res.status(500).json({ error: "Sunucu hatası oluştu." });
    }
};

// GİRİŞ YAP (LOGIN)
export const login = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, password } = req.body;

        // 1. Kullanıcıyı bul
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            res.status(401).json({ error: "Email veya şifre hatalı." }); // Güvenlik için detay vermiyoruz
            return;
        }

        // 2. Şifreyi kontrol et
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            res.status(401).json({ error: "Email veya şifre hatalı." });
            return;
        }

        // 3. Token oluştur (JWT)
        // Bu token, kullanıcının ID'sini içinde şifreli olarak taşır.
        const token = jwt.sign(
            { userId: user.id, email: user.email },
            process.env.JWT_SECRET as string,
            { expiresIn: '7d' } // Token 7 gün geçerli olsun
        );

        // 4. Cevap dön
        res.json({
            message: "Giriş başarılı!",
            token: token, // Frontend bu token'ı saklayacak
            user: {
                id: user.id,
                fullName: user.fullName,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Login Hatası:", error);
        res.status(500).json({ error: "Sunucu hatası oluştu." });
    }
};