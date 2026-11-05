### Dosyayı Ekledikten Sonra:
1. Projenizin en üst klasöründe `screenshots` adında bir klasör açıp telefonunuzdan aldığınız ekran görüntülerini `screenshot_list.png`, `screenshot_detail.png` ve `screenshot_saved.png` isimleriyle içine atın[cite: 1].
2. `README.md` dosyasını VS Code'da kaydedin.
3. Resmi takvimin başlangıcı olan **5 Kasım** günü terminalden şu komutla ilk commit'inizi gönderebilirsiniz[cite: 1]:
   ```bash
   git add README.md screenshots/
   git commit -m "README dokumantasyonu ve ekran goruntuleri eklendi"
   git push

   
# BSM447 Mobil Uygulama Geliştirme Dönem Ödevi

Bu proje, Sakarya Üniversitesi BSM447 Mobil Uygulama Geliştirme dersi kapsamında React Native ve Expo kullanılarak geliştirilmiştir.

---

## 📌 Proje Bilgileri

* **Öğrenci Numarası:** B231210027
* **Konu:** K11 - Bilgi Yarışması
* **Varyant:** b - Bilim ve Doğa
* **API Adresi:** `https://opentdb.com/api.php?amount=30&category=17`
* **Ek Kural:** 8. Kural - Son 5 Arama
* **Kalıcı Veri Yöntemi:** AsyncStorage (`@react-native-async-storage/async-storage`)

---

## 🚀 Proje Mimarisi ve Ekranlar

Uygulama şartnameye uygun olarak **React Navigation (Bottom Tab + Native Stack)** mimarisiyle kurgulanmıştır:

1. **Sorular Ekranı (Liste - Bottom Tab):**
   * Open Trivia DB üzerinden "Bilim ve Doğa" kategorisindeki soruları çeker ve listeler.
   * Büyük/küçük harfe duyarsız arama kutusu içerir.
   * **Ek Kural 8:** Yapılan son 5 arama, arama çubuğunun altında etkileşimli çipler (badge) olarak gösterilir. Çipe dokunulduğunda arama kutusu o kelimeyle dolar ve liste anında filtrelenir.
   * Her soru kartında sorunun zorluk derecesi (easy, medium, hard) renkli rozetlerle belirtilir.

2. **Soru Çözümü Ekranı (Detay - Native Stack):**
   * Sorudaki ve şıklardaki HTML entity kodları (`&quot;`, `&#039;`, `&amp;` vb.) temizlenerek düzgün metin formatında sunulur.
   * Doğru cevap ve yanlış cevaplar birleştirilip rastgele sırayla listelenir.
   * Kullanıcı bir şık seçtiğinde; şık doğruysa **yeşil**, yanlışsa seçilen şık **kırmızı** ve doğru olan şık **yeşil** renge boyanır.
   * "+ Tekrar Listeme Ekle / Çıkar" butonuyla soru yerel hafızaya kaydedilir.

3. **Tekrar Listem Ekranı (Kaydedilenler - Bottom Tab):**
   * Detay ekranından kaydedilen sorular listelenir.
   * Cihaz hafızasında saklandığı için uygulama tamamen kapatılıp açılsa bile kayıtlar korunur.
   * Kayıtlı bir soruya dokunulduğunda aynı detay ekranı açılarak soru tekrar çözülebilir.

---

## 📱 Ekran Görüntüleri

| Sorular Ekranı | Soru Çözümü (Detay) | Tekrar Listem (Kaydedilenler) |
| :---: | :---: | :---: |
| ![Sorular](screenshots/screenshot_list.png) | ![Detay](screenshots/screenshot_detail.png) | ![Kaydedilenler](screenshots/screenshot_saved.png) |

---

## 🔗 İndirme ve Tanıtım Bağlantıları

* **Önizleme APK İndirme Bağlantısı:** [APK İndir (EAS Build Preview)](https://expo.dev/accounts/...) *(EAS build tamamlanınca link eklenecek)*
* **Uygulama Tanıtım Videosu (Maks. 1 Dakika):** [Uygulama Tanıtım Videosu (YouTube / Drive)](https://...) *(Ekran kaydı linki eklenecek)*

---

## 🛠️ Kurulum ve Yerel Çalıştırma

Projeyi yerel ortamınızda çalıştırmak için:

```bash
# Proje bağımlılıklarını yükleyin
npm install

# Uygulamayı başlatın
npx expo start

# Tünel modu ile başlatmak için (Farklı ağlar / Expo Go)
npx expo start --tunnel