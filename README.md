# ⚖️ Avukat ERP - Hukuk Bürosu Yönetim Sistemi

**Avukat ERP**, modern hukuk büroları ve bireysel avukatlar için geliştirilmiş; müvekkil, dava, görev ve döküman süreçlerini tek bir yerden yönetmeyi sağlayan kapsamlı bir **SaaS (Software as a Service)** projesidir.

Bu proje, uçtan uca (End-to-End) güvenli, ölçeklenebilir ve modern web teknolojileri kullanılarak geliştirilmiştir.

---

## 🚀 Öne Çıkan Özellikler

### 🔐 Güvenlik & Yetkilendirme
* **JWT Authentication:** Güvenli giriş ve oturum yönetimi.
* **SaaS Mimarisi:** Her avukat sadece kendi verilerine erişebilir (Data Isolation).
* **Security Hardening:** Helmet ile HTTP başlık güvenliği ve Rate Limiting ile DDoS koruması.
* **Zod Validation:** Backend ve Frontend tarafında sıkı veri doğrulama.

### 🗂️ Modüller
* **📊 Dashboard:** Anlık istatistikler, özet veriler ve yaklaşan görevler.
* **👥 Müvekkil Yönetimi:** Bireysel ve Kurumsal müvekkil kaydı, listeleme, düzenleme ve güvenli silme.
* **⚖️ Dava Yönetimi:** Dava takibi, durum yönetimi (Açık/Kapalı) ve müvekkil ilişkilendirmesi.
* **📅 Akıllı Takvim & Görevler:**
    * Google Takvim benzeri modern ajanda görünümü.
    * Görev durumuna ve tarihine göre akıllı renk kodları (Gecikmiş, Yaklaşan, Tamamlanan).
    * Sürükle-bırak hissi veren interaktif arayüz.
* **📂 Döküman Yönetimi:** Dava dosyalarına belge (PDF, Resim) yükleme, önizleme ve indirme.
* **🖨️ Raporlama:** Tek tıkla dava özetini ve ilgili görevleri PDF olarak alma.
* **🔍 Global Arama:** `Ctrl+K` (Command Palette) ile tüm sistemde hızlı arama.

---

## 🛠️ Teknoloji Yığını (Tech Stack)

### Backend (Sunucu Tarafı)
* **Runtime:** Node.js
* **Framework:** Express.js
* **Dil:** TypeScript
* **Veritabanı:** PostgreSQL
* **ORM:** Prisma
* **Araçlar:** PDFKit (Raporlama), Multer (Dosya Yönetimi), Node-Cron (Zamanlanmış Görevler), Nodemailer (E-posta), Helmet & Rate Limit (Güvenlik).

### Frontend (İstemci Tarafı)
* **Framework:** React (Vite)
* **Dil:** TypeScript
* **Stil:** Tailwind CSS
* **UI Kütüphanesi:** Shadcn/ui (Radix UI tabanlı)
* **State & Fetching:** Axios, React Hooks.
* **Form Yönetimi:** React Hook Form + Zod Resolver.
* **Takvim:** React Big Calendar.
* **Bildirimler:** Sonner (Toast Notifications).

---

## ⚙️ Kurulum ve Çalıştırma

Projeyi kendi bilgisayarınızda (Lokal) çalıştırmak için aşağıdaki adımları izleyin.

### 1. Projeyi Klonlayın
```bash
git clone [https://github.com/OmerEbubekir/avukat-erp.git](https://github.com/OmerEbubekir/avukat-erp.git)
cd avukat-erp

2. Backend Kurulumu
Backend klasörüne gidin ve paketleri yükleyin:

Bash

cd avukat-erp-backend
npm install
Ana dizinde .env dosyası oluşturun ve aşağıdaki ayarları kendi sisteminize göre düzenleyin:

Kod snippet'i

# Veritabanı Bağlantısı (PostgreSQL)
DATABASE_URL="postgresql://kullanici_adi:sifre@localhost:5432/avukat_erp_db?schema=public"

# Güvenlik Anahtarı (Rastgele uzun bir string)
JWT_SECRET="cok_gizli_super_anahtar"

# Mail Servisi (Gmail Uygulama Şifresi)
MAIL_USER="seninmailin@gmail.com"
MAIL_PASS="gmail_uygulama_sifresi"

# Port
PORT=3000
Veritabanı tablolarını oluşturun ve sunucuyu başlatın:

Bash

npx prisma db push
npm run dev
3. Frontend Kurulumu
Yeni bir terminal açın, Frontend klasörüne gidin ve paketleri yükleyin:

Bash

cd ../avukat-erp-frontend
npm install
Uygulamayı başlatın:

Bash

npm run dev
Tarayıcınızda http://localhost:5173 adresine giderek uygulamayı kullanabilirsiniz.

🤝 İletişim
Geliştirici: Ebubekir Ömer Yeniçağ GitHub: OmerEbubekir