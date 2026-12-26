# KaleFit

**Yiğit Kale · 250408069**
BGP 201 Mobil Programlama • Bireysel dönem projesi
React Native • Expo SDK 58 • TypeScript

[KaleFit uygulama demosu](docs/KaleFit-demo.mp4) · [Kamera demosu](docs/KaleFit-kamera.mp4) · [Gizlilik politikası](docs/gizlilik.md) · [Teslim kontrolü ve sunum provası](docs/teslim-kontrol.md) · [Tüm egzersizler](docs/tum-egzersizler.md) · [Kayıtlardaki hareketler ve video kaynakları](docs/hareketler.md)

## Uygulamanın amacı

KaleFit, kas haritasından egzersiz seçip haftalık program oluşturmayı ve yapılan setleri kaydetmeyi sağlar. Örneğin kullanıcı arka bacağı seçer, Barbell Romanian Deadlift kartını açar, hedeflerini düzenler ve hareketi takvimindeki bir güne ekler. Antrenman sonrasında gerçek setler ile programdaki hedefleri ayrı ayrı inceleyebilir.

## Özellikler

- **Hareket formları** — Giriş, kayıt ve misafir ekranında Kadın veya Erkek seçin. Uygun HD klipler otomatik oynar. Kadın eğitmen filtresiyle örnek videoları listeleyin. Hareket kartında ve ayrıntılarda aynı video seçimi uygulanır. Cihazdaki videolarda yarım hız, duraklatma ve baştan oynatma seçenekleri var. Çevrimiçi videoları oynatmak için kapağa dokunun.

- **Hesap** — E-posta ve şifre ile kayıt, giriş, şifre sıfırlama, form doğrulama ve misafir modu.
- **Kas haritası** — Kadın ve erkek modellerinin ön ve arka çizimleri üzerinde 25 dokunulabilir alan bulunur. Kalça dahil her bölgeden egzersiz listesine geçilebilir. Model seçimi cihazda tutulur ve profil bilgisini değiştirmez. Profilde cinsiyet değişince harita bu tercihe döner. Görünüm ön ve arka ile sınırlıdır.
- **Egzersizler** — 1.161 yerel hareket, arama, favoriler, seviye ve ekipman filtreleri. wger servisi ek kayıtlar sağlar. Liste aşağı çekilerek yenilenebilir.
- **Hareket ayrıntısı** — Ekipman, seviye, kas boyu, ana ve yardımcı kaslar, renkli aktivasyon haritası, tahmini yük, notlar, puan ve paylaşım. Set, tekrar, yedekte kalan tekrar (RIR) ve dinlenme süresi düzenlenebilir.
- **Programlar** — 40 hazır seçenek, yeni program oluşturma, çoklu hareket seçimi, sıralama, gün atama ve haftalık kas dağılımı.
- **Takvim ve antrenman** — Planlı veya serbest antrenman, zamanlayıcı, set onayı, kg ve tekrar girişi, yarım kalan oturuma devam, özet, geçmiş kayıtlarını görüntüleme, düzenleme ve silme.
- **Gelişim ve profil** — Dönemsel grafikler, sağ ve sol ölçümler, ilerleme fotoğrafları, antrenman geçmişi ve ekipman tercihleri.
- **Profil fotoğrafı** — Profil → Profili düzenle ekranında **Fotoğraf çek** veya **Galeriden seç** düğmesini kullanın. Önizlemeyi kontrol edip **Değişiklikleri kaydet** düğmesine dokunun. Aynı yerden görseli değiştirebilir veya kaldırabilirsiniz.
- **İlerleme fotoğrafları** — Profil → Ölçülerim → Yeni kayıt ekranında bir ölçü girin. Ön, Yan ve Arka alanlarına tek tek dokunarak kamerayı veya galeriyi seçin. Her açı için **Fotoğrafı kaydet** ile onaylayın. Ölçüm kaydını ayrıca **Kaydet** ile tamamlayın.
- **İzinler** — Kamera yalnızca çekim seçildiğinde açılır. İzin reddinde kayıt korunur. Galeriyi kullanabilir veya izni ayarlardan açabilirsiniz. Web kamerası için HTTPS veya localhost gerekir. Fotoğraflar cihazda hesap başına ayrı tutulur. Misafirler aynı yerel profili kullanır.
- **KaleBot** — Yerel yanıtlar, düzenlenebilir program taslağı ve isteğe bağlı Gemini bağlantısı. KaleFit içinde gösterilen Pro özellikleri ücretsizdir.

Kas renkleri ve kas boyu sınıfları yaklaşık yorumlardır. Bazı varyasyonlar için baskın kas boyu bilinmediğinde “Değişken” gösterilir. MSS göstergesi hareketin türüne, seviyesine, set sayısına ve hedef RIR'a bağlı bir planlama tahminidir. Merkezi sinir sistemi yorgunluğunu ölçmez. Varsayılan hedefler düzenlenebilir örneklerdir.

## Kurulum ve çalıştırma

Node.js ve npm kurulu olmalıdır. Depo kökünde aşağıdaki komutları çalıştırın.

```sh
npm ci
npx expo start -c
```

- Mevcut bilgisayarda proje kökündeki `KaleFit-Baslat.cmd` doğrudan 8082 numaralı bağlantı noktasında Expo'yu açar. Telefon ve geliştirme bilgisayarı aynı güvenilir ağdayken SDK 58 ile uyumlu Expo Go üzerinden QR kodunu tarayın.
- Web önizlemesi için terminalde `w`, Android emülatörü için `a` kullanın. iOS simülatörü macOS ve Xcode gerektirir.
- İlk inceleme için **Misafir olarak devam et** seçeneğini kullanın. Misafir kayıtları ilgili uygulama veya tarayıcıda saklanır. Hesapla giriş yapıldığında bu kayıtlar otomatik aktarılmaz.
- Yeni bir kurulumda bulut özelliklerini kullanmak için `.env.example` dosyasını `.env` olarak kopyalayın. Mevcut bir `.env` dosyasını ezmeyin. Ortam değişikliği sonrasında Expo'yu yeniden başlatın.

### Firebase

Firebase projesindeki web uygulaması ayarlarını örnek dosyadaki `EXPO_PUBLIC_FIREBASE_*` alanlarına yazın. Authentication'da e-posta ve şifre sağlayıcısı, Firestore'da kullanıcıya özel erişim kuralları gerekir. [firestore.rules](firestore.rules) depodaki kural tanımıdır. Yerel dosyanın değiştirilmesi buluta otomatik yayın yapmaz.

Oturum açan kullanıcının profili ve etkin programı `users/{uid}` belgesinde, antrenmanları `workouts/{id}` belgelerinde tutulur. Listeleme oturum sahibinin kimliğine göre sorgulanır. Cihazdaki fotoğraflar ve kişisel egzersiz klipleri yereldir.

### KaleBot ve Node.js

Geliştirmede Metro, [sunucu kodunu](src/services/coachServer.cjs) yükler. `GEMINI_API_KEY` yalnızca sunucu içindir. Model `GEMINI_MODEL` ile seçilir. Gemini açıldığında mevcut ileti ve önceki en fazla dört mesaj çevrimiçi yanıt için gönderilir. Kişisel bilgi paylaşmayın. Anahtar veya bağlantı yoksa yerel rehber çalışır. Yayınlanacak bir sürüm için ayrı bir HTTPS sunucusu ve `EXPO_PUBLIC_COACH_URL` gerekir. Geliştirme sunucusunu herkese açık ağa açmayın.

## Ekran görüntüleri

| Giriş | Ön görünüm | Arka görünüm |
| --- | --- | --- |
| ![Giriş](docs/screenshots/01-giris.jpg) | ![Ön kas haritası](docs/screenshots/02-harita.jpg) | ![Arka kas haritası](docs/screenshots/03-arka.jpg) |
| **Kadın modeli** | **Arka görünüm** | **Kalça analizi** |
| ![Ön görünüm](docs/screenshots/14-kadin-on.jpg) | ![Arka görünüm](docs/screenshots/15-kadin-arka.jpg) | ![Kalça ısı haritası](docs/screenshots/16-kadin-kalca.jpg) |
| **Kadın eğitmen** | **Kadın sporcu · HD** | **Erkek sporcu · HD** |
| ![Kadın eğitmen](docs/screenshots/05-kadin.jpg) | ![Kadın HD](docs/screenshots/06-kadin-hd.jpg) | ![Erkek HD](docs/screenshots/07-erkek-hd.jpg) |
| **Program** | **Analiz** | **Takvim** |
| ![Program](docs/screenshots/08-program.jpg) | ![Analiz](docs/screenshots/09-analiz.jpg) | ![Takvim](docs/screenshots/10-takvim.jpg) |
| **Antrenman** | **Özet** | **KaleBot** |
| ![Antrenman](docs/screenshots/11-antrenman.jpg) | ![Özet](docs/screenshots/12-ozet.jpg) | ![KaleBot](docs/screenshots/13-kalebot.jpg) |
| **Kalça analizi • erkek** | **Profil** | **Fotoğrafı değiştir** |
| ![Kalça](docs/screenshots/17-erkek-kalca.jpg) | ![Profil](docs/screenshots/18-profil.jpg) | ![Fotoğraf seçimi](docs/screenshots/19-fotograf.jpg) |
| **Reverse Fly Machine** | **Bench Press seti** | **Kayıt sonrası** |
| ![Kadın eğitmen ve cihazdaki video](docs/screenshots/20-reverse-fly.jpg) | ![Set kaydı](docs/screenshots/21-set.jpg) | ![Antrenman geçmişi](docs/screenshots/22-gecmis.jpg) |
| **Açı seçimi sonrası** | **Kamera izni reddi** | **Çekim ve kayıt** |
| ![Ön görünüm](docs/screenshots/23-ilerleme.jpg) | ![Kamera izni verilmedi](docs/screenshots/24-izin.jpg) | [Kısa ekran kaydı](docs/KaleFit-kamera.mp4) · Yeşil görüntü tarayıcının sanal test kamerasıdır. |

Demo, Expo web önizlemesindeki gerçek kullanım kayıtları ve ekran görüntülerinden açıklamalı olarak kurgulandı. Örnek veriler misafir moduna aittir. Görüntüler farklı geliştirme aşamalarından alındığı için bazı küçük görsel farklar olabilir.

## Kod yapısı ve kütüphaneler

| Konum | Sorumluluk |
| --- | --- |
| `src/app`, `src/navigation` | Expo Router ile Stack ve beş sekmeli Tabs yapısı, rota parametreleri |
| `src/screens`, `src/components` | 13 ekran ve ortak arayüz parçaları, react-native-svg, Expo Video, Audio, Image Picker ve File System |
| `src/constants` | Renk paleti, yazı boyutları, Barlow Condensed ve Montserrat yazı tipleri, Türkçe etiketler |
| `src/context`, `src/hooks` | React Context ile kimlik, program ve oturum durumu, katalog filtreleri |
| `src/services` | Firebase Auth, Cloud Firestore, AsyncStorage, REST, Gemini sunucusu ve yerel medya |
| `src/data`, `src/utils`, `src/types` | Egzersiz verileri, bölge yolları, plan oluşturma, hesaplamalar, doğrulama ve TypeScript tipleri |

## Doğrulama

```sh
npm test
npx tsc --noEmit
npx expo lint
npx expo export --platform android --platform ios --platform web --output-dir .expo/verify
```

`node tests/check.cjs --catalog` hareket dizinlerini yeniden üretir. Testler tüm yerel kayıtların program öğesine dönüşümünü, detay verilerini, hazır programların tutarlılığını, sayısal girişleri ve mevcut yerel kliplerin dosya yapısını kontrol eder. Fotoğraf testleri kamera ve galeri izinlerini, üç açıyı, iki hesap arasındaki ayrımı, değiştirme, kaldırma ve saklama hatalarını taklit edilmiş bir dosya sisteminde sınar. Yerel Firebase emülatörlerinde kimlik doğrulama, antrenman işlemleri ve kullanıcılar arası erişim denetimleri geçti. Mobil paket üretimi fiziksel telefon testinin yerini tutmaz. Canlı Firebase üzerinde geçici hesapla giriş ve antrenman işlemleri doğrulandı. Test verisi ve hesap kaldırıldı.

## Kaynaklar ve medya

- Ek çevrimdışı video [Legend Incline Bench Press](https://wger.de/media/exercise-video/1773/616c91f9-2970-4632-958f-a41a4a699bdd.MP4) · Goulart / wger · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). MP4 özgün dosyadır, kapak görseli videodan alınmıştır.

- [Ağırsağlam uygulama tanıtımı](https://www.agirsaglam.com/fitness-uygulama/) ve [App Store sayfası](https://apps.apple.com/tr/app/id1580231861) ile paylaşılan ekran kayıtları arayüz ve iş akışı referanslarıdır. KaleFit bağımsız bir ders projesidir.
- [Free Exercise DB](https://github.com/yuhonas/free-exercise-db) egzersiz verileri, İngilizce açıklamalar ve görsel çiftleri sağlar. Bazı görseller için internet gerekir.
- [wger REST API](https://wger.de/api/v2/exerciseinfo/?limit=40&language=2) liste verisi sağlar. 81 video bağlantısının eser, üretici ve lisans bilgileri [hareket dizininde](docs/hareketler.md) bulunur. Bağlantılar zamanla değişebilir.
- [Hareket kaynakları](docs/form-kaynaklari.md) 1.161 yerel egzersizi listeler. 97 farklı çevrimdışı 720p klip [Workout Free Videos](https://github.com/namnq/workout-free-videos/tree/b7a5096d57322df97018f7ce33a4ba1f9a077e55) projesinden (CC0) alındı. Bazı varyasyonlar ortak kaynak kullanır.
- [Kinetic](https://kinetic.place/) bağlantıları için [lisans](docs/kinetic-LICENSE.txt) eklendi. YouTube videoları bağlantı üzerinden açılır. Kadın sporcu içeren 222 hareket eşleşmesi var. Bunların çoğu çevrimiçi örneklerdir. Gömülü oynatıcı kullanılamazsa YouTube’da aç seçeneğini kullanın.
- `primaryVideo` her iki profilde de önce eşleşen yerel klibi seçer. Kadın profilinde uygun kadın eğitmen varsa onu açar. Uygun klip yoksa genel HD, wger veya YouTube kaynağına geçer. Yerel katalogdaki her egzersizin en az bir video kaynağı vardır. Benzer varyasyonlar aynı gösterimi kullanabilir. Yeni API kayıtlarında video yoksa YouTube’da arama seçeneği çıkar.
- [Reverse Fly Machine · Kelly Matthews](https://www.youtube.com/watch?v=wsNAD1BpiaE&t=147s) kadın profilinde ters açış bölümünden başlar. Bağlantı sorunu yaşarsanız **Cihazdaki HD** veya hareket ayrıntılarından **Genel HD** seçeneğini kullanın.
- Kişisel kayıtlar, .env ve node_modules Git kapsamı dışındadır.

## Yapay zekâ kullanım beyanı

OpenAI ChatGPT ve Codex, gereksinim analizi, ekran kayıtlarının incelenmesi, kod yazma ve yeniden düzenleme, tasarım, görsel üretimi, test, hata düzeltme ve dokümantasyon aşamalarında kapsamlı şekilde kullanıldı. Gemini, kullanıcının açabildiği KaleBot özelliğinde yanıt üretir. Sunumda kodun çalışma biçimini, veri akışını ve hesaplamaların sınırlarını açıklama sorumluluğu öğrenciye aittir.
