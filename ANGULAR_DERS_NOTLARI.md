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
