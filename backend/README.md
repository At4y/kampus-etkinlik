# Kampüs Etkinlikleri API

Express ve Mongoose ile yazılmış, etkinlikleri JSON olarak veren REST API. Veriler MongoDB'de saklanır, sunucu yeniden başlasa da kayıtlar silinmez. Etkinlikler listelenir, aranır, güncellenir ve silinir. Kullanıcılar kayıt olup giriş yapabilir, etkinlik ekleme, güncelleme ve silme için JWT token gerekir. Bir etkinliği sadece onu ekleyen kullanıcı değiştirebilir ya da silebilir.

## Çalıştırma

    cd backend
    npm install
    cp .env.example .env
    npm run seed
    npm run dev

Windows PowerShell'de `cp` yerine `Copy-Item .env.example .env` kullanılabilir.
`.env` içindeki `MONGODB_URI` değerini kendi veritabanı adresinle değiştir (yerel MongoDB ya da Atlas). `JWT_SECRET` için uzun ve rastgele bir değer yaz. `.env` dosyası git'e girmez, gerçek adres ve gizli anahtar repoda bulunmaz.
`JWT_SECRET` ya da `CORS_ORIGIN` tanımlı değilse sunucu açılmaz.
Sunucu varsayılan olarak `http://localhost:3000` adresinde açılır.

Frontend ayrı bir klasörde çalışır:

    cd frontend
    npm install
    cp .env.example .env
    npm run dev

Frontend'in `.env` dosyasındaki `VITE_API_BASE_URL` backend'in adresidir (`http://localhost:3000`). İki sunucu da aynı anda açık olmalıdır. Backend'deki `CORS_ORIGIN` değeri frontend'in adresiyle (`http://localhost:5173`) harfi harfine aynı olmalıdır.

## Komutlar

| Komut | Ne yapar |
|---|---|
| npm run dev | Sunucuyu dosya değişikliklerini izleyerek başlatır |
| npm start | Sunucuyu başlatır |
| npm run seed | Etkinlikleri ve kullanıcıları siler, 1 örnek kullanıcı ve ona ait 6 örnek etkinlik ekler. Tekrar çalıştırınca yine 6 etkinlik kalır |

Seed'in oluşturduğu kullanıcının şifresi rastgele üretilir ve hiçbir yere yazılmaz, bu kullanıcıyla giriş yapılamaz. Test için `/auth/register` ile kendi kullanıcını oluştur.

## Ortam değişkenleri

| Değişken | Açıklama | Varsayılan |
|---|---|---|
| PORT | Sunucunun dinleyeceği port | 3000 |
| MONGODB_URI | MongoDB bağlantı adresi (sonunda veritabanı adı `kampus`) | yok, zorunlu |
| JWT_SECRET | Token'ları imzalamak için kullanılan gizli anahtar | yok, zorunlu |
| JWT_EXPIRES_IN | Token'ın geçerlilik süresi | 1h |
| CORS_ORIGIN | İstek atmasına izin verilen frontend adresi, sonunda `/` olmaz (örnek: `http://localhost:5173`) | yok, zorunlu |

## Veri modeli

Veriler `kampus` veritabanında iki koleksiyonda durur.

### events

| Alan | Tip | Kural |
|---|---|---|
| title | metin | zorunlu, 3-100 karakter |
| category | metin | zorunlu, Seminer / Atölye / Söyleşi / Yarışma |
| date | tarih | zorunlu, istekte ve yanıtta `GG-AA-YYYY` (örnek: `15-10-2026`) |
| capacity | sayı | en az 0, varsayılan 0 |
| time | metin | varsayılan boş |
| location | metin | varsayılan boş |
| description | metin | en fazla 500 karakter, varsayılan boş |
| owner | kullanıcı kimliği | etkinliği ekleyen kullanıcı, token'dan otomatik atanır |

Kayıt kimliği MongoDB'nin verdiği `_id` değeridir. `createdAt` ve `updatedAt` alanları otomatik eklenir. Tarih veritabanında gerçek bir tarih olarak durur, bu yüzden sıralama ve karşılaştırma doğru çalışır. `31-02-2026` gibi olmayan günler ve başka biçimler 400 döner.

### users

| Alan | Tip | Kural |
|---|---|---|
| name | metin | zorunlu |
| email | metin | zorunlu, benzersiz, küçük harfe çevrilir |
| passwordHash | metin | şifrenin bcrypt ile özeti, yanıtlarda hiç görünmez |

Şifre hiçbir zaman düz metin olarak saklanmaz.

## Kimlik doğrulama

1. `POST /auth/register` ile kayıt ol.
2. `POST /auth/login` ile giriş yap, yanıttaki `token` değerini al.
3. Korumalı isteklerde şu başlığı gönder:

        Authorization: Bearer <token>

Token'ın içinde kullanıcının kimliği (`sub`) bulunur ve `JWT_EXPIRES_IN` süresi sonunda geçerliliğini yitirir.

| Method | Endpoint | Amaç | Başarılı | Hata |
|---|---|---|---|---|
| POST | /auth/register | Yeni kullanıcı (`name`, `email`, `password`) | 201 | 400, 409 |
| POST | /auth/login | Giriş, token döner (`email`, `password`) | 200 | 401 |
| GET | /auth/me | Token sahibinin bilgisi | 200 | 401 |

- Şifre en az 6 karakter olmalıdır.
- Aynı e-posta ikinci kez kayıt olursa 409 döner.
- Yanlış e-posta ya da yanlış şifre aynı mesajla 401 döner (`Invalid email or password`), hangisinin yanlış olduğu belli edilmez.

## REST sözleşmesi

| Method | Endpoint | Amaç | Token | Başarılı | Hata | Durum |
|---|---|---|---|---|---|---|
| GET | /events | Listeyi getir (`?search=` ve `?category=` ile süzülür) | gerekmez | 200 | — | Çalışıyor |
| GET | /events/upcoming | Bugün ve sonrasındaki etkinlikler, tarihe göre sıralı | gerekmez | 200 | — | Çalışıyor |
| GET | /events/:id | Tek etkinlik | gerekmez | 200 | 404 | Çalışıyor |
| POST | /events | Yeni etkinlik | gerekir | 201 | 400, 401 | Çalışıyor |
| PATCH | /events/:id | Gönderilen alanları güncelle | gerekir, sadece sahibi | 200 | 400, 401, 403, 404 | Çalışıyor |
| DELETE | /events/:id | Sil | gerekir, sadece sahibi | 204 | 401, 403, 404 | Çalışıyor |

Ek olarak `GET /health` sunucunun ayakta olduğunu gösterir (200, `status`, `time`, `student`).
`/events/upcoming` adresi `/events/:id`'den önce tanımlıdır, yoksa "upcoming" bir id sanılırdı.
Geçersiz biçimli ya da olmayan `:id` değerleri her yerde 404 döner.

## Sahiplik kuralları

- Etkinliği ekleyen kullanıcı `owner` olur. Değer token'dan alınır, istekte `owner` gönderilse bile yok sayılır.
- Güncelleme ve silmede önce etkinliğin var olup olmadığına bakılır (yoksa 404), sonra sahibinin token sahibi olup olmadığına bakılır (değilse 403).
- Token yoksa, bozuksa ya da süresi dolmuşsa 401 döner. Token geçerli ama etkinlik başkasınınsa 403 döner.
- `owner` sonradan değiştirilemez.

## CORS

Backend yalnızca `CORS_ORIGIN` ile belirtilen adresten gelen tarayıcı isteklerine izin verir. Adres protokol, alan adı ve portuyla birebir eşleşmelidir (`localhost` ile `127.0.0.1` farklı adreslerdir).

## Sorgu parametreleri

| Parametre | Ne yapar | Örnek |
|---|---|---|
| search | Başlıkta büyük/küçük harf fark etmeden arar | `/events?search=git` |
| category | Kategoriye göre süzer | `/events?category=Atölye` |

İkisi birlikte kullanılabilir: `/events?search=git&category=Atölye`.

## PATCH kuralları

- Sadece gönderilen alanlar değişir, diğerleri aynı kalır.
- Yanıtta güncellenmiş kayıt döner.
- Boş body 400 döner (`Body is empty`).
- `_id`, `owner`, `createdAt`, `updatedAt` ve `__v` değiştirilemez, denenirse 400 döner.
- Schema kuralları güncellemede de çalışır, örneğin geçersiz kategori 400 döner.

## Status code'lar

- 200 tamam
- 201 oluşturuldu
- 204 içerik yok (silme başarılı, yanıt gövdesi boş)
- 400 eksik/yanlış veri
- 401 token yok, geçersiz ya da giriş bilgisi yanlış
- 403 giriş yapılmış ama bu etkinlik başkasının
- 404 bulunamadı
- 409 bu e-posta zaten kayıtlı
- 500 beklenmeyen sunucu hatası

## Hata biçimi

Bütün hatalar aynı biçimdedir:

    { "error": { "message": "Event not found" } }

Eksik veride `message` alanında doğrulama hatasının açıklaması gelir. Beklenmeyen hatalarda kullanıcıya sadece `Server error` gider, ayrıntı terminale yazılır.