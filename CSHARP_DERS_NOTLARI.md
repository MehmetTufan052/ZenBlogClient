# C# Ders Notları

## `get; set;` ile `get; init;` Farkı

### Kısa tanım

| Yazım | Değer ne zaman atanabilir? | Sonradan değiştirilebilir mi? |
| --- | --- | --- |
| `{ get; set; }` | Her zaman, her yerden | Evet |
| `{ get; init; }` | Yalnızca nesne oluşturulurken | Hayır |

`init`, C# 9 (.NET 5) ile geldi. "Bu değer nesne oluşturulurken bir kez verilir, sonra değişmez" demenin yoludur.

### `get; set;`: okunur ve her zaman değiştirilebilir

```csharp
public class Blog
{
    public string Title { get; set; }
}

var blog = new Blog { Title = "Docker" };
blog.Title = "Kubernetes";   // ✅ Sorun yok, değer değişti
```

### `get; init;`: sadece oluşturulurken atanır

```csharp
public class BlogDto
{
    public string Title { get; init; }
}

var dto = new BlogDto { Title = "Docker" };   // ✅ Oluşturulurken atanabilir
dto.Title = "Kubernetes";                     // ❌ Derleme hatası (CS8852)
```

Hata kodu çalışma zamanında değil, **derleme sırasında** yakalanır. Yani yanlışlıkla değer değiştirme ihtimali daha kod yazılırken ortadan kalkar.

### `init` değeri nerelerde atanabilir?

| Yer | Örnek | `init` ile olur mu? |
| --- | --- | --- |
| Object initializer | `new BlogDto { Title = "x" }` | ✅ |
| Constructor içinde | `public BlogDto(string t) { Title = t; }` | ✅ |
| `with` ifadesi (record'larda) | `var yeni = dto with { Title = "y" };` | ✅ (eskisi değişmez, yeni kopya oluşur) |
| Nesne oluştuktan sonra | `dto.Title = "y";` | ❌ |
| Başka bir metotta | `void Guncelle() { Title = "y"; }` | ❌ |

### Diğer seçeneklerle karşılaştırma

| Yazım | Dışarıdan okunur | Dışarıdan atanır | Sınıf içinden sonradan değişir | Ne zaman kullanılır? |
| --- | --- | --- | --- | --- |
| `{ get; set; }` | ✅ | ✅ (her zaman) | ✅ | Değeri sonradan değişebilen veriler |
| `{ get; init; }` | ✅ | ✅ (sadece oluştururken) | ❌ | Oluşturulduktan sonra değişmemesi gereken veriler |
| `{ get; private set; }` | ✅ | ❌ | ✅ | Değeri sadece sınıfın kendi metotlarıyla değişmesi gereken veriler |
| `{ get; }` | ✅ | ❌ | ❌ (sadece constructor'da atanır) | Tamamen salt okunur değerler |

### Nerede hangisi kullanılır?

**`get; set;` kullan:**
- **EF Core entity'leri** (`Blog`, `Category`, `Comment`): Güncelleme işleminde entity'nin alanları değiştirilir (`blog.Title = request.Title;`), bu yüzden `set` gerekir.
- **Formdan/istemciden gelip sonra işlenen modeller:** Örneğin bir alan sonradan doldurulacaksa (`UpdatedAt`, `UserId` gibi).
- **AutoMapper ile üzerine yazılan nesneler:** `mapper.Map(request, blog)` var olan nesnenin alanlarını değiştirir.

**`get; init;` kullan:**
- **Response DTO'ları** (API'nin döndürdüğü `BlogDto`, `CategoryDto`): Oluşturulup istemciye gönderilir, arada değişmesi için bir neden yoktur.
- **Command/Query nesneleri** (CQRS kullanılıyorsa `CreateBlogCommand`, `GetBlogByIdQuery`): İstek bir kez oluşur, handler içinde değiştirilmemelidir.
- **Bir kez belirlenen kimlik ve zaman alanları:** `Id`, `CreatedAt` gibi.
- **Ayar/konfigürasyon nesneleri:** Uygulama başında okunur, çalışırken değişmemelidir.

Kısa kural: **"Bu değer oluşturulduktan sonra değişmeli mi?"** Cevap evetse `set`, hayırsa `init`.

### `required` ile birlikte kullanım (C# 11)

`init` bir değerin değişmemesini sağlar ama **verilmesini zorunlu kılmaz**. Unutulursa varsayılan değer (`null`, `0`) olarak kalır. Zorunlu yapmak için `required` eklenir:

```csharp
public class CreateBlogRequest
{
    public required string Title { get; init; }
    public string? Description { get; init; }
}

var r1 = new CreateBlogRequest { Title = "Docker" };   // ✅
var r2 = new CreateBlogRequest();                      // ❌ Derleme hatası: Title verilmedi
```

### Record'larla ilişkisi

Pozisyonel `record` yazıldığında C#, özellikleri otomatik olarak `get; init;` şeklinde üretir:

```csharp
public record BlogDto(Guid Id, string Title, string Description);

// Yukarıdaki satır kabaca şuna eşittir:
// public Guid Id { get; init; }
// public string Title { get; init; }
// public string Description { get; init; }

var dto = new BlogDto(Guid.NewGuid(), "Docker", "test");
var kopya = dto with { Title = "Kubernetes" };   // Yeni nesne; dto değişmedi
```

Bu yüzden DTO'lar için record + `init` sık görülen bir tercihtir.

### JSON ve model binding

ASP.NET Core'un kullandığı `System.Text.Json`, `init` özelliklerini doldurabilir. Yani istemciden gelen JSON'u `init` özellikli bir request sınıfına bağlamak sorunsuz çalışır. Fark sadece senin kodunda ortaya çıkar: nesne oluştuktan sonra alanı değiştirmeye çalışırsan derleme hatası alırsın.

### Özet

- `set`: Değer her zaman değişebilir. Entity'ler ve güncellenen modeller için.
- `init`: Değer sadece oluştururken verilir. DTO'lar, request/command nesneleri, `Id` ve `CreatedAt` gibi alanlar için.
- `private set`: Değer dışarıdan değil, sadece sınıfın kendi metotlarıyla değişir.
- `required init`: Değer hem oluştururken verilmek **zorunda** hem de sonra değişmez.
