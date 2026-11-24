# Angular Ders Notları

## Angular Signal ve Zoneless Değişiklik Algılama

### Karşılaşılan durum

Kategori servisi API'den başarılı şekilde veri döndürmesine rağmen değerler şablonda listelenmiyordu:

- İstek `200 OK` dönüyordu.
- CORS ayarları doğruydu.
- Yanıt `{ data: [...] }` biçimindeydi.
- `categoryName` alanları yanıt içinde bulunuyordu.

Projede Angular 21 kullanılıyor ve `zone.js` bulunmuyor. Zoneless çalışan Angular'da bir RxJS `subscribe` callback'i içinde normal sınıf alanına değer atamak, her durumda şablonun yeniden kontrol edilmesini bildirmez.

```ts
categories: CategoryDto[];

next: result => this.categories = result.data;
```

### Signal nedir?

Signal, Angular'ın değer değişikliklerini takip edebildiği reaktif bir veri taşıyıcısıdır. Signal değiştirildiğinde Angular, bu değeri kullanan şablonun güncellenmesi gerektiğini bilir.

```ts
categories = signal<CategoryDto[]>([]);
```

Signal değeri `.set()` ile değiştirilir:

```ts
this.categories.set(result.data);
```

Şablonda signal değeri fonksiyon gibi çağrılarak okunur:

```html
<ul *ngFor="let item of categories()">
  <li>{{ item.categoryName }}</li>
</ul>
```

### Neden signal kullanılır?

Signal yalnızca Angular 21'e özel değildir. Modern Angular uygulamalarında:

- State değişikliklerini açık ve takip edilebilir hale getirir.
- Zoneless değişiklik algılamayla doğal biçimde çalışır.
- Angular'a hangi şablon bölümlerinin güncellenmesi gerektiğini bildirir.
- `.set()`, `.update()`, `computed()` ve `effect()` gibi reaktif araçlar sunar.

Bu projede signal tercih edilmesinin doğrudan nedeni, HTTP cevabı geldikten sonra kategori listesinin zoneless ortamda güvenilir biçimde güncellenmesini sağlamaktır.

### İlgisiz Console mesajları

`Angular is running in development mode.` bir hata değil, geliştirme modu bilgisidir.

Tarayıcıdaki `A listener indicated an asynchronous response...` mesajı genellikle bir tarayıcı eklentisinden gelir ve kategori API isteğiyle ilgili değildir.

Bootstrap 6 alpha paketinin klasik script olarak yüklenmesi `Unexpected token 'export'` hatasına neden olmuştu. Bootstrap 5.3.8'e geçilerek bu bağımlılık uyumsuzluğu giderildi.

## Blog Detay Sayfasında Signal Kullanımı

### Karşılaşılan durum

`Blogdetails` bileşeninde blog verisi API'den eksiksiz geliyordu (`title`, `description`, `coverImage`, `category`, `user`, `comments`), fakat sayfada:

1. İlk denemede yalnızca bazı alanlar göründü (başlık vardı, açıklama ve resim yoktu).
2. Şablon `@if (blog)` içine alındığında ise hiçbir şey görünmedi.
3. Aynı sayfaya eklenen "Recent Posts" listesi de ekrana gelmedi.

Üç durumun ortak sebebi aynıdır: proje zoneless çalışıyor ve veriler normal sınıf alanlarına atanıyordu.

### Adım adım ne oluyordu?

```ts
blog: BlogDto;

getBlogById() {
  this.blogService.getBlogById(id).subscribe({
    next: result => this.blog = result.data
  });
}
```

1. Sayfa açılır, `blog` henüz `undefined`'dır.
2. Angular şablonu hemen çizer ve `{{blog.coverImage}}` gibi ifadeleri okumaya çalışır. `undefined` bir değerin alanı okunamayacağı için `Cannot read properties of undefined` hatası oluşur ve şablonun bir kısmı çizilemez. **(1. durum: yarım görünen sayfa)**
3. Şablon `@if (blog)` içine alındığında hata ortadan kalkar, fakat HTTP cevabı gelip `this.blog` dolduğunda Angular'a "değişiklik var" diyen hiçbir şey olmaz. `@if` false olarak kalır. **(2. durum: boş sayfa)**

Home sayfasında aynı sorun yaşanmamasının sebebi, orada `latestBlogs` alanının en baştan signal olarak tanımlanmış olmasıdır.

### Tek bir nesne için signal (blog detayı)

**Component (`blogdetails.ts`):**

```ts
import { Component, signal } from '@angular/core';

blog = signal<BlogDto | undefined>(undefined);

getBlogById() {
  this.blogService.getBlogById(this.route.snapshot.params["id"]).subscribe({
    next: result => this.blog.set(result.data)
  });
}
```

| Kod | Amacı |
| --- | --- |
| `signal<BlogDto \| undefined>(undefined)` | Signal'in tipi `BlogDto` ya da `undefined` olabilir. Veri gelmeden önce değer yoktur, bu yüzden başlangıç değeri `undefined`'dır. |
| `this.blog.set(result.data)` | Signal'in değerini değiştirir ve Angular'a şablonu güncellemesi gerektiğini bildirir. |

**Şablon (`blogdetails.html`):**

```html
@if (blog(); as blog) {
  <h2>{{blog.title}}</h2>
  <p>{{blog.description}}</p>
  @for (item of blog.comments; track $index) { ... }
}
```

| Kod | Amacı |
| --- | --- |
| `blog()` | Signal'in içindeki değeri okur. Signal'ler şablonda fonksiyon gibi çağrılır. |
| `@if (blog(); ...)` | Değer `undefined` iken bloğu çizmez. Böylece `undefined` bir değerin alanını okuma hatası oluşmaz. |
| `as blog` | Okunan değere bir isim verir. Blok içinde `blog().title` yerine `blog.title` yazılabilir, mevcut şablon olduğu gibi kalır. |

Bu sayede blok içinde `blog.user?.firstName` ve `blog.category?.categoryName` gibi alanlar da güvenle okunur. Buradaki `?.` (optional chaining), `user` veya `category` boş gelirse hata vermek yerine boş değer döndürür.

### Liste için signal (Recent Posts)

**Component:**

```ts
latestBlogs = signal<BlogDto[]>([]);

getLatestBlogs() {
  this.blogService.getLatest5Blogs().subscribe({
    next: result => this.latestBlogs.set(result.data)
  });
}
```

| Kod | Amacı |
| --- | --- |
| `signal<BlogDto[]>` | Gelen veri tek bir blog değil, blog listesidir. Bu yüzden tip `BlogDto[]` olmalıdır. |
| `([])` | Başlangıç değeri boş dizidir. Böylece veri gelmeden `@for` hata vermez, sadece hiçbir şey çizmez. Bu sebeple `@if` gerekmez. |
| `.set(result.data)` | Liste geldiğinde signal'i günceller ve ekran yenilenir. |

**Şablon:**

```html
@for (item of latestBlogs(); track $index) {
  <h4>{{item.title}}</h4>
}
```

### Sık yapılan hatalar

| Hatalı | Doğru | Neden |
| --- | --- | --- |
| `this.latestBlogs = result.data` | `this.latestBlogs.set(result.data)` | `=` signal'e değer vermez, signal'in kendisini düz bir diziyle değiştirir. Angular değişikliği fark etmez. |
| `signal<BlogDto \| undefined>` (liste için) | `signal<BlogDto[]>([])` | Liste tutulacaksa tip dizi olmalıdır. |
| `@for (item of latestBlogs; ...)` | `@for (item of latestBlogs(); ...)` | Signal parantezle çağrılmadan değeri okunmaz. |
| `@if (blog) { {{blog.title}} }` | `@if (blog(); as blog) { {{blog.title}} }` | `blog` signal'in kendisidir (her zaman doludur). Değeri `blog()` ile okunur. |

### Özet kural

- HTTP'den gelen ve ekranda gösterilecek her veri signal olarak tutulur.
- Değer `.set()` ile atanır, şablonda `isim()` ile okunur.
- Tek nesne için başlangıç değeri `undefined` verilir ve şablonda `@if (x(); as x)` kullanılır.
- Liste için başlangıç değeri `[]` verilir ve doğrudan `@for (item of x(); ...)` kullanılır.

## Contact Info: Kursun Hata Gösterme Yöntemini Signal ile Kullanmak

### Karşılaşılan durum

`contact-info.html` içindeki formda derleme hataları alınıyordu, fakat kursta aynı kod hatasız çalışıyordu. Sebepler:

1. **`errors` tipi Blog bileşeninden kopyalanmıştı.** Tip yalnızca `'Title' | 'CoverImage' | 'BlogImage' | ...` anahtarlarına izin veriyordu. Şablondaki `error.address` ve `error.CategoryName` bu tipte olmadığı için TypeScript "property does not exist" hatası verdi.
2. **`contactInfos()` signal gibi çağrılıyordu**, fakat TS tarafında normal bir diziydi (`contactInfoDto[]`). Normal dizi fonksiyon gibi çağrılamaz.
3. **`onSelected(item)` metodu component'te yoktu.**
4. Kopyala-yapıştırdan kalanlar: aynı `Address` input'u iki kez yazılmıştı, Edit formu hâlâ `categoryName` kullanıyordu.

### Kurs neden hata almıyor?

Kursta `errors` tipsiz, normal bir dizidir (zone.js olan eski Angular). Şablonda hatalar `keyvalue` pipe ile okunur:

```html
<div *ngFor="let entry of (errorObj | keyvalue)">
  <div *ngIf="entry.key === 'Address'">...</div>
</div>
```

`keyvalue` pipe bir nesneyi `{ key, value }` çiftlerinden oluşan listeye çevirir. Kod `errorObj.Address` diye bir alana doğrudan erişmediği, sadece `entry.key` ile karşılaştırma yaptığı için TypeScript "böyle bir alan yok" hatası veremez.

### Neden kurstaki gibi normal dizi kullanmadık?

Bu proje zoneless çalışıyor (bkz. ilk bölüm). Normal dizi kullanılırsa HTTP cevabından sonra ekran güncellenmez, veriler geç gelir ya da hiç gelmez. Bu yüzden kursun **şablon mantığını** aldık, ama verileri **signal** içinde tuttuk.

### Yapılan değişiklikler (`contact-info.ts`)

| Kod | Amacı |
| --- | --- |
| `contactInfos = signal<contactInfoDto[]>([])` | Liste signal oldu. Veri gelince ekran hemen güncellenir. Şablondaki `contactInfos()` artık doğru. |
| `this.contactInfos.set(result.data)` | `getAll` cevabını signal'e yazar. |
| `this.contactInfos.update(list => [...list, result.data])` | Yeni kaydı listeye ekler. `push` kullanılmaz: `push` dizinin içini değiştirir ama signal'in değeri hâlâ aynı dizi olduğu için Angular değişikliği fark etmez. `update` ile **yeni bir dizi** oluşturulur ve signal tetiklenir. |
| `errors = signal<Record<string, string>[]>([])` | Blog'a özel tip kaldırıldı. Artık her biri "alan adı → hata mesajı" olan nesnelerin listesi. Herhangi bir alan adı (`Address`, `Email`...) kabul edilir. |
| `onSelected(model)` | Edit butonuna basınca seçilen kaydı `editContactInfo`'ya kopyalar ve eski hataları temizler. |
| `{ ...model }` | Kaydın **kopyası** alınır. Kopya alınmasaydı edit formunda yazılan her harf, kaydetmeden tablodaki satırı da değiştirirdi. |
| `location.reload()` kaldırıldı | Signal sayesinde ekran zaten güncelleniyor. Update ve delete sonrası `getcontactInfos()` ile liste yeniden çekiliyor, sayfayı yenilemeye gerek yok. |

### Yapılan değişiklikler (`contact-info.html`)

Kursun kodu, signal'e uyarlanarak kullanıldı:

```html
<form #createForm="ngForm" (ngSubmit)="create(); createForm.resetForm()">
  <input name="address" [(ngModel)]="newContactInfo.address" required>
  <div *ngIf="errors().length > 0">
    <div *ngFor="let errorObj of errors()">
      <div *ngFor="let entry of (errorObj | keyvalue)">
        <div *ngIf="entry.key === 'Address'">
          <span class="text-danger">{{entry.value}}</span>
        </div>
      </div>
    </div>
  </div>
</form>
```

| Kod | Amacı |
| --- | --- |
| `#createForm="ngForm"` | Forma bir isim verir. Böylece şablonda form nesnesine (`createForm`) erişilebilir. |
| `create(); createForm.resetForm()` | Önce kaydı gönderir, sonra formdaki alanları temizler. |
| `errors()` (kurstaki `errors` yerine) | Kursla tek fark budur. Signal'in değeri parantezle okunur. |
| `errorObj \| keyvalue` | Hata nesnesini `{ key, value }` listesine çevirir. |
| `entry.key === 'Address'` | Sadece bu input'a ait hatayı gösterir. Backend (C#) alan adlarını büyük harfle döndürdüğü için `'Address'` yazılır, `'address'` değil. |
| `name="address"`, `name="email"`... | `ngModel` kullanan her input'un formda **benzersiz** bir `name` değeri olmalıdır. Aynı name iki kez kullanılırsa iki input birbirini ezer. |
| Email, Phone, MapUrl alanları | İkinci Address input'unun yerine DTO'daki diğer alanlar eklendi. |
| Edit formu | `categoryName` yerine contact info alanları kullanıldı. |
| `data-bs-dismiss="modal"` | Close butonlarının modalı gerçekten kapatmasını sağlar. |

> **Not:** `createForm.resetForm()`, `create()` hemen ardından çalışır. Backend validation hatası dönerse hata mesajları görünür, fakat formdaki yazılar silinmiş olur. Bu kursun davranışıdır.

### Özet kural

- Kurstan kod alırken: **şablon mantığı aynı kalır, veri tutan alanlar signal olur.** Kursta `x` yazan yerde, x signal ise `x()` yazılır.
- Signal içindeki diziye eleman eklemek için `push` değil, `update(list => [...list, yeni])` kullanılır.
- Bir bileşenden kopyalanan tipler (`errors` gibi) yeni bileşenin alanlarına göre düzeltilmelidir.
