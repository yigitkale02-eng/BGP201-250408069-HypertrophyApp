# KaleFit • Teslim kontrolü

**Yiğit Kale · 250408069 · BGP 201 Mobil Programlama**
Proje sağlık ve spor kategorisinde, bireysel bir antrenman günlüğüdür. Bu liste, 21 sayfalık yönergenin değerlendirme tablosunu projedeki kanıtlarla eşleştirir. Puan tahmini içermez.

## Öncelikli açık maddeler

1. **Canlı gösterim** için fiziksel telefonda veya mobil emülatörde prova yapılmalı. Bu incelemede Expo web kullanıldı. Android ve iOS JavaScript paketleri oluşturuldu. Telefonda profil fotoğrafı seçip kırpma, kaydetme, değiştirme ve kaldırma, iki ekranda kamera ve galeri izinlerini verme ve reddetme, uygulamaya geri dönme, klavye, ses ve titreşim ayrıca sınanmalı.
2. **Firebase** geçici hesapla canlı kayıt, oturum açma, profil, program ve antrenman işlemleri sınandı. Geçici veriler ve hesap silindi.
3. **GitHub** için BGP201-250408069-HypertrophyApp öğrenci deposu kullanılır. Commitlerdeki H7–H14 etiketleri ders konularını belirtir. İlk 12 commit 24 Aralık 2026, kamera ve son kontroller 26 Aralık 2026 tarihlidir. [Commit geçmişi](https://github.com/yigitkale02-eng/BGP201-250408069-HypertrophyApp/commits/main/) üzerinden incelenebilir. Aynı gün yüklenen çalışma geçmiş haftaların atölye katılımını kanıtlamaz. Öneri formu ve öğretim elemanı erişimi ayrıca doğrulanmalı.
4. **Teslim takvimi** için sayfa 7 ve 21, 15. haftayı anıyor. Sayfa 18–19’daki tablolar teslimi 14. haftada, sınıf sunumunu 15. haftada gösteriyor. Hazırlığı 14. haftada bitirmek daha güvenli. Ara kontrol de sayfa 18 ve 19’da sırasıyla 9. ve 12. haftayla ilişkilendirilmiş. Dersin duyurulmuş takvimi esas alınmalı.
5. **Medya** için ders dışına yayın yapmadan önce kaynakların kullanım izinleri kontrol edilmeli. Özel kesitler Git kapsamı dışında. Bazı örnek ekran kayıtları demoda yer alıyor. Gizli ortam ayarları ve bağımlılıklar Git dışında kalmalı.

## Final ürün ölçütleri

| Ölçüt | Puan | Projedeki karşılığı ve kontrol sonucu |
| --- | ---: | --- |
| Form ve doğrulama | 5 | `LoginScreen`, `validation.ts`, `SetTable` ve `Prescription`. Enter tuşuyla geçiş, çift @ içeren e-posta, hatalı set ve virgüllü ağırlık sınandı. |
| Harici API | 6 | `exerciseApi.ts` wger REST isteğini yapar. Başarılı gerçek yanıt alındı. Tekrar eden kayıt, bozuk veri, HTTP 503 ve ağ kesintisi otomatik sınandı. |
| Liste ve arama | 4 | `Catalog.tsx` FlatList, `HistoryScreen.tsx` aya göre SectionList kullanır. Arama, filtreler, yenileme ve boş sonuç durumu var. |
| Firebase Auth | 6 | `authService.ts` ve `firebase.ts`. İzole emülatörde kayıt, çıkış, geçersiz parola ve yeniden giriş geçti. |
| Firestore | 6 | `firestoreService.ts`. Profil ve altı günlük plan saklandı. Antrenman oluşturma, listeleme, güncelleme, silme ve başka hesaptan erişimin reddi yerel testte geçti. |
| Hata, yüklenme, boş durumlar | 4 | Kimlik, katalog, geçmiş ve antrenman ekranlarında ilgili durumlar ayrıldı. API erişilemezken yerel katalog kullanılabilir. |
| Arayüz | 6 | Ortak tema, iki anatomik model, ön ve arka kas seçimi ve detay haritası. Telefon genişliğinde etkileşim sınandı. Fiziksel cihaz kontrolü açık. |
| Kod ve klasörler | 4 | 13 ekran, her biri 300 satırın altında. Stack ve 5 sekme, bağlamlar, servisler, tipler ve tema ayrı. TypeScript, lint ve Expo Doctor geçti. |
| README ve demo | 4 | Öğrenci bilgisi, kurulum, kaynaklar, yapay zekâ beyanı, ekran görüntüleri ve 2–3 dakika aralığında demo hazır. |

## Dönem içi ve bonuslar

Sayfa 19’daki puan tablosu öneri için 7, altı haftalık ilerleme için 18, ara kontrol için 15, final ürün için 45 ve sunum için 15 puan ayırıyor. Sayfa 18’deki yüzde özetiyle bu tablonun dağılımı farklı. Burada toplamı 100 eden tablo kullanıldı.

- **Öneri ve ara kontrol** için önceki sunum ve öğretim elemanı onayı dosyalardan doğrulanamadı. Proje konusu benzersizliği ve atölye katılımı da sınıf kayıtlarına bağlı.
- **9–14. haftalar** için açıklayıcı hafta bilgisi içeren gerçek commit ve push geçmişi isteniyor. Sonradan tek yükleme haftalık çalışmaların kanıtı sayılmıyor.
- **9–13. hafta ek hedefleri** için alan odağı, aşağı çekerek yenileme, aylık gruplama, kayıt güncelleme, silme, çıkış, kamera ve galeri erişimi kodda bulunuyor. Galeri izni reddedildiğinde kullanıcıya uyarı gösteriliyor. Donanım bonusu için bunu cihazda göster.
- **14. hafta APK ve mağaza yayını** isteğe bağlı. İmzalı APK oluşturulmadı ve mağaza yayını yapılmadı. Expo dışa aktarımı APK üretmez.
- **Grup, Unity ve oyun örnekleri** bu bireysel spor uygulamasına uygulanmıyor. Kas atlası render edilmiş iki görünüm ve SVG dokunma alanlarından oluşuyor.

### Ek puan kontrolü · Yönerge s. 18–19

| Hafta | Hedef | Durum ve kanıt |
|---|---|---|
| 9 | Klavye ve odak | Var · LoginScreen alanlar arası geçiş ve hatalı alana odaklanma |
| 10 | Aşağı çekerek yenileme | Var · Catalog FlatList onRefresh |
| 11 | Gruplama | Var · HistoryScreen aylık SectionList |
| 12 | Güncelleme, silme, oturumu kapatma | Var · Firebase testleri geçti |
| 13 | Kamera veya galeri ve izin | Var · Profil düzenleme ve Ölçülerim → Ön, Yan, Arka. Kamera ile galeri seçimi, iptal ve izin reddi [ekran kaydında](KaleFit-kamera.mp4) gösteriliyor. [Gizlilik politikası](gizlilik.md). Fiziksel cihaz testi bekliyor. |
| 14 | APK | Yok |
| 15 | Mağaza | Yayın, kapalı test veya inceleme doğrulanmadı |

Haftalık bonus her hedef için +1, dönem toplamı en fazla +5. Donanım için ayrıca +2 yazıyor. Aynı özellik için iki bonusun birlikte sayılacağı garanti edilemez. Mağazada kapalı test veya inceleme +3, yayın +5. Toplam 100 ile sınırlı.

## Commitlerle ders hedefleri

| Hafta | İçerik | Commit |
| --- | --- | --- |
| 7–8 | Expo, tema ve ekran geçişleri | e5a43d8 |
| 9 | Formlar, klavye ve doğrulama | 2c854d7 |
| 10 | Harici API ve hata yönetimi | a6d0505 |
| 11 | Arama, filtreleme ve gruplama | fd7ec45 |
| 12 | Firebase oturumu ve veri işlemleri | 80fbcb2 |
| 13 | Galeri, kamera, izinler ve antrenmanlar | a35cea9, c2455fa, 94f1495, b3d1b7a |
| 13–14 | Hareket videoları ve ekipman eşlemesi | c5ca53d, 27818f0, 654d340 |
| 14 | Regresyon testleri, kamera kontrolleri ve demo | 5ddbee5, aeaedf2, 1e0d76d |

## Teknik doğrulama

- **Profil fotoğrafı** için 320 ve 390 piksel genişliklerinde form sınandı. Örnek görseli seçme, kaydetme, yeniden giriş, değiştirme, vazgeçme ve kaldırma web önizlemesinde geçti. Fotoğraf cihazda hesaba göre saklanır. Misafir profili aynı cihazda ortaktır.

- `npm ci` ile bağımsız kurulum yapıldı. Ortam dosyası ve özel klipler olmadan misafir akışı açıldı. Bu kurulumdan Android, iOS ve web paketleri üretildi. Web paketinde sanal kamera ile profil ve üç açı çekimi, önizleme, kaydetme, iptal, kaldırma, galeriden değiştirme ve izin reddinde kaydı koruma sınandı.
- `npm test`, `npx tsc --noEmit`, `npx expo lint` ve `npx expo-doctor` geçti. Mobil dışa aktarım APK üretmez.
- Android ve iOS paketlerinin her birinde 98 çevrimdışı MP4 klibi (97 CC0, 1 CC BY-SA) doğrulandı. 1.161 egzersizde iki profil için toplam 2.322 video seçimi otomatik kontrol edildi. Bu kontrol, uzaktaki her videonun her cihazda oynatılabildiğini göstermez. 40 program seçeneği sınandı.
- Son npm audit taramasında 0 açık bulundu.
- Firebase CLI ve uygun Java çalışma ortamı ile `firebase emulators:exec --only auth,firestore --project demo-kalefit --config firebase.test.json "node tests/firebase.cjs"` çalıştırılabilir. Test yalın bir demo kimliği ve yerel bağlantı noktaları kullanır. Başka kullanıcıya ait belgeye erişim denemelerindeki izin retleri testin beklenen sonucudur.

## 8 dakikalık bireysel sunum provası

| Süre | Gösterilecek işlem |
| --- | --- |
| 0–1 dk | Amacı anlat. Hatalı e-posta uyarısını göster. Hazır test hesabıyla giriş yap. |
| 1–2 dk | İki model arasında geç. Arkaya dön. Kalçayı seç ve Hip Thruster ısı haritasında ana kası göster. |
| 2–3 dk | Filtre ve arama uygula. Listeyi yenile. API başarısız olursa neden yerel sonuç geldiğini açıkla. |
| 3–5 dk | Programı düzenle, günü takvime ata, örnek set kaydet. Ekrandan çıkıp sayacın devam ettiğini göster. |
| 5–6 dk | Geçmişte hareketle ara. Test kaydını güncelle ve kendi test kaydını sil. |
| 6–8 dk | Kod üzerinden durum yönetimini, API yanıtını ve kullanıcıya göre Firestore sorgusunu anlat. |

### Kod soru-cevap provası

- **Form videosu nasıl seçiliyor?** `primaryVideo` profil ve egzersiz kimliğiyle ortak bir kaynak seçer. `BrowseScreen` ve `MovementVideo` aynı seçimi kullanır. Reverse Fly Machine için kadın profilinde eğitmen videosu, erkek profilinde yerel HD video açılır.

- **Bir kasa dokununca hangi kod çalışıyor?** `Atlas.tsx` seçili modele göre SVG yolunu çizer. `MuscleScreen.tsx` bölge adıyla `browse` ekranını açar. `useCatalog.ts` listeyi filtreler ve hedef kasa göre sıralar.
- **Kadın modelini seçmek profil bilgisini değiştirir mi?** Seçim cihazdaki antrenman ayarına yazılır. Profil cinsiyeti ayrıca değiştirildiğinde model varsayılanı buna uyar.
- **Neden iki kayıt sistemi var?** Misafir için AsyncStorage kullanılır. Hesaplı kullanımda `WorkoutContext` antrenmanları Firestore servisinden dinler. Galeri klipleri cihazda kalır.
- **Başka bir kişi kayıtları neden göremez?** İstemcideki sahiplik sorgusunun yanında `firestore.rules` belgenin sahibini oturum kimliğiyle karşılaştırır. Emülatör testi iki hesapla bunu sınar.
- **MSS ve renkler neyi ifade ediyor?** `exerciseDetails.ts` hareket ve hedeflerden yaklaşık bir sınıf üretir. `hypertrophyAnalyzer.ts` kaydedilen setlerle kas dağılımını hesaplar. Bunlar fizyolojik ölçüm değildir.
- **Gemini anahtarı nerede?** `coachServer.cjs` geliştirme bilgisayarında anahtarı ortamdan okur. `kaleBotService.ts` yanıt alınmadığında yerel rehbere döner.
