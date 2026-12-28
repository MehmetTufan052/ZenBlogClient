# ZenBlogClient

**ZenBlogClient**, **Angular 20** ile geliştirilmiş modern, responsive ve oturum korumalı **ZenBlog** frontend uygulamasıdır.

> Backend projesi için: [ZenBlogServer](https://github.com/MehmetTufan052/ZenBlogServer.git)

---

## 🛠️ Kullanılan Teknolojiler ve Kütüphaneler

- **Angular 20** & **TypeScript**
- **Bootstrap 5.3** & **Font Awesome**
- **@auth0/angular-jwt** (JWT çözümleme ve oturum yönetimi)
- **Swiper** (Son 5 blog slider'ı)
- **AOS (Animate On Scroll)**
- **SweetAlert2** & **AlertifyJS** (Kullanıcı bildirimleri ve onay pencereleri)
- **RxJS**

---

## 🧱 Mimari ve Klasör Yapısı

Uygulama; ziyaretçi arayüzü (`MainLayout`) ve yönetim paneli (`AdminLayout`) olarak iki ayrı layout yapısına sahiptir:

```text
src/app/
├── _layouts/
│   ├── main-layout/        # Ziyaretçi vitrin arayüzü
│   └── admin-layout/       # Yönetim paneli arayüzü
├── _main-components/       # home, blogdetails, comment-form, contact-main, send-message, login
├── _admin-components/      # blog, category, comment, contact-info, message, social
├── _services/              # API ile haberleşen HTTP servisleri
├── _models/                # DTO ve model tanımları
├── _interceptors/          # TokenInterceptor (isteklere otomatik JWT ekleme)
└── _guards/                # AuthGuard (admin rotalarının korunması)
```

---

## ✨ Öne Çıkan Özellikler

- **Layout Ayrımı:** Ziyaretçiler için blog vitrini (`MainLayout`), yöneticiler için ayrı kontrol paneli (`AdminLayout`).
- **JWT Tabanlı Güvenlik:** `TokenInterceptor` ile API isteklerine otomatik `Bearer` token eklenmesi ve `AuthGuard` ile yetkisiz erişimlerin engellenmesi.
- **Dinamik Blog Vitrini:** Son 5 blog slider'ı, kategori bazlı blog listeleme, detay sayfası ve hiyerarşik yorum / alt yorum (`SubComment`) akışı.
- **Admin Yönetim Paneli:** Blog, kategori, yorum, iletişim bilgileri, sosyal medya linkleri ve okunmuş/okunmamış iletişim mesajlarının yönetimi.

---

## 📸 Ekran Görüntüleri

<h3>Vitrin Arayüzü</h3>
<table>
  <tr>
    <td align="center">
      <b>Ana Sayfa</b><br />
      <img src="https://github.com/user-attachments/assets/635f424b-ffb9-48fd-961d-137cc6929361" alt="Ana Sayfa" width="420" />
    </td>
    <td align="center">
      <b>Blog Detay & Yorumlar</b><br />
      <img src="https://github.com/user-attachments/assets/e460f33e-e76d-460d-aac9-731406a33181" alt="Blog Detay" width="420" />
    </td>
  </tr>
  <tr>
    <td align="center">
      <b>İletişim Sayfası</b><br />
      <img src="https://github.com/user-attachments/assets/1cac9a91-73ce-489d-b9b0-564627aa8728" alt="İletişim" width="420" />
    </td>
    <td align="center">
      <b>Giriş Ekranı</b><br />
      <img src="https://github.com/user-attachments/assets/183cf538-4200-4e76-8b60-24c6238ab1d4" alt="Login" width="420" />
    </td>
  </tr>
</table>

<h3>Admin Paneli</h3>
<table>
  <tr>
    <td align="center">
      <b>Blog Yönetimi</b><br />
      <img src="https://github.com/user-attachments/assets/da7c3db2-343b-46cc-bf92-a65614d40a07" alt="Admin Blog Yönetimi" width="420" />
    </td>
    <td align="center">
      <b> Mesaj Yönetimi</b><br />
      <img src="https://github.com/user-attachments/assets/d722713c-f829-4a17-8610-4aa350e988b0" alt="Admin Mesaj Yönetimi" width="420" />
    </td>
  </tr>
</table>

---
