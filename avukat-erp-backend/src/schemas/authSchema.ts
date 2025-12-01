import { z } from 'zod';

// Kayıt Olma Kuralları
export const registerSchema = z.object({
    body: z.object({
        email: z.string().email("Geçerli bir email adresi giriniz."),
        password: z.string().min(6, "Şifre en az 6 karakter olmalıdır."),
        fullName: z.string().min(2, "İsim en az 2 karakter olmalıdır."),
        phone: z.string().optional() // İsteğe bağlı
    })
});

// Giriş Yapma Kuralları
export const loginSchema = z.object({
    body: z.object({
        email: z.string().email("Geçerli bir email adresi giriniz."),
        password: z.string().min(1, "Şifre zorunludur.")
    })
});