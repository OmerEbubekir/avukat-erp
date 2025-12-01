import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// DEBUG: Bakalım şifreleri okuyabiliyor mu? (Şifrenin tamamını göstermez, güvenlik için)
console.log("📧 Mail Servisi Başlatılıyor...");

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
    },
});

export const sendReminderEmail = async (to: string, taskTitle: string, description: string | null) => {
    // Eğer şifre yoksa boşuna denemesin
    if (!process.env.MAIL_USER || !process.env.MAIL_PASS) {
        console.error("❌ Mail gönderme hatası: Mail kullanıcı adı veya şifresi tanımlanmamış.");
        return false;
    }

    try {
        const info = await transporter.sendMail({
            from: `"Avukat Asistan" <${process.env.MAIL_USER}>`,
            to: to,
            subject: `⏰ Hatırlatma: ${taskTitle}`,
            html: `
        <h3>Görev Hatırlatması</h3>
        <p>Merhaba, aşağıdaki görevin zamanı geldi:</p>
        <p><strong>Görev:</strong> ${taskTitle}</p>
        <p><strong>Açıklama:</strong> ${description || "Açıklama yok."}</p>
        <br>
        <p>İyi çalışmalar.</p>
      `,
        });
        console.log("✅ Mail gönderildi: %s", info.messageId);
        return true;
    } catch (error) {
        console.error("❌ Mail gönderme hatası:", error);
        return false;
    }
};