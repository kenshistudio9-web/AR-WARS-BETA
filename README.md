# LIGHT WARS AR — Web starter

Bu klasör GitHub'a yüklenebilen bir HTML/CSS/JavaScript prototipidir.

## İçindekiler
- Dört modlu ana menü: 1v1, Multiplayer, Solo, Antrenman
- Kamera açma ve yerel fotoğraf çekme (fotoğraf yüklenmez)
- Solo drone hedefi ve skor/can/şarjör prototipi
- Hedef tahtası ve isabet istatistiği
- Supabase Auth bağlantı iskeleti
- Supabase oda oluşturma/katılma ve Realtime Broadcast başlangıç kodu
- Mobil uyumlu arayüz

## 1) GitHub'a yükle
1. GitHub'da `light-wars-ar` isimli bir repository oluştur.
2. Bu ZIP'in içindeki dosyaları repository'nin kök dizinine yükle.
3. Repository > Settings > Pages bölümüne gir.
4. Deploy from a branch > `main` > `/ (root)` seçip Save'e bas.
5. Pages adresin yayınlandığında siteyi HTTPS üzerinden aç.

## 2) Supabase ayarla
1. https://supabase.com/dashboard adresinden proje oluştur.
2. SQL Editor > New query bölümüne `supabase.sql` dosyasının tamamını yapıştırıp çalıştır.
3. Project Settings / API bölümünden Project URL ve Publishable key değerlerini al.
4. `config.js` içindeki `supabaseUrl` ve `supabaseAnonKey` alanlarını doldur.
5. Güncellenmiş `config.js` dosyasını GitHub'a tekrar yükle.

**Önemli:** `service_role` veya secret key'i asla `config.js` içine koyma. Bu dosya tarayıcıya gönderilir.

## 3) İlk test
- Siteyi aç.
- HESAP > e-posta, şifre ve kullanıcı adı ile kayıt ol.
- E-posta doğrulaması açıksa gelen e-postayı onayla.
- Giriş yap.
- Multiplayer > oda oluştur. Başka bir tarayıcı/cihazda ikinci hesapla giriş yapıp kodla katıl.

## Şu an tamamlanmış olanlar
- Menü, responsive arayüz, yerel solo ve hedef tahtası prototipleri.
- Kamera izni ve fotoğraf çekme (yerel önizleme).
- Supabase Auth bağlantısı.
- Oda tablosu üzerinden oda oluşturma ve bekleyen oda bulma.
- Realtime Broadcast için başlangıç bağlantısı.

## Henüz tamamlanmamış / gerçek oyun için gerekenler
- Fotoğraftan rakip yüzünü gerçek zamanlı ve güvenilir biçimde tanıma.
- Yüz eşleştirme için açık rıza, güvenli biyometrik veri işleme ve kötüye kullanım önlemleri.
- Kamera görüntüsüne sabitlenen gerçek dünya AR drone/hedef takibi. Bu sürüm ARCore kullanmaz; hedefler ekran koordinatlarında prototip olarak gösterilir.
- Sunucu tarafında otoriter maç motoru, oyuncu üyelikleri, isabet doğrulama, anti-cheat, rate limiting.
- Multiplayer'da oyuncu listesi/oda üyelik tablosu, maç başlatma ve sonuç kaydetme.
- Gerçek 1v1 eşleştirme kuyruğu ve reconnect yönetimi.

Bu sebeple mevcut sürüm çevrimiçi oda altyapısı başlangıcıdır; tamamlanmış, hileye dayanıklı bir PvP oyunu değildir.
