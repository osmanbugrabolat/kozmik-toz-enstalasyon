# Kozmik Toz Enstalasyonu

Bu proje, **MediaPipe** kullanılarak geliştirilmiş interaktif, yapay zeka destekli bir görsel ve işitsel sanat deneyimidir. Web kamerası aracılığıyla kullanıcıların el hareketlerini algılar ve bu hareketlere göre ekranda dinamik "kozmik tozlar" ile eş zamanlı sesler/müzikler üretir.
[🔗 Projeyi Deneyimle (Canlı Demo)](https://osmanbugrabolat.github.io/kozmik-toz-enstalasyon/)

## 🚀 Özellikler

* **Gerçek Zamanlı El Takibi:** MediaPipe Hand Landmarker teknolojisi ile ellerin yüksek hassasiyetle izlenmesi.
* **İnteraktif Hareketler (Gestures):**
  * **Pinch (Çimdikleme):** Partiküllerin çekim kuvvetini ve yönünü kontrol eder.
  * **Fist (Yumruk):** Partikül etkileşimlerini ve ses efektlerini değiştirir.
  * **Clap (El Çırpma):** İki elin birbirine yaklaşmasıyla görsel patlamalar (burst) ve özel ses efektleri tetiklenir.
* **İki Farklı Evren (Realm):** 
  * *Lydian Evreni:* Mavi, mor ve turkuaz gibi soğuk uzay tonlarına sahip varsayılan evren.
  * *Phrygian Evreni:* Kırmızı, turuncu ve altın sarısı gibi sıcak tonlara sahip paralel evren.
  * *Evren Değiştirme:* Her iki el de ekranın en üst kısımlarına (ilk %15'lik alana) kaldırıldığında iki evren arasında geçiş yapılır.
* **Derinlik Algısı (Z-Axis):** Elin ekrandaki büyüklüğü baz alınarak kameraya olan uzaklığı hesaplanır. Bu, 3 boyutlu bir his yaratarak sistemin tepkilerini zenginleştirir.
* **Bağımsız Motorlar:**
  * `art_engine.js`: Ekranda gördüğümüz görsel şöleni ve partikül fiziğini hesaplar.
  * `audio_engine.js`: El hareketlerine ve evren durumuna bağlı olarak dinamik ses sentezler.

## 🛠️ GitHub'dan İndirme ve Kurulum

Projede bir yapay zeka modeli (`hand_landmarker.task`) ve çeşitli modüler JavaScript dosyaları bulunduğu için, tarayıcıların güvenlik (CORS) kuralları gereği bu dosyaları yerel bir sunucu (Local Web Server) üzerinden çalıştırmalısınız. 

İşte adım adım kurulum rehberi:

### Yöntem 1: Git Kullanarak (Önerilen)

1. **Repoyu Klonlayın:** Terminal veya komut satırınızı açıp aşağıdaki komutu çalıştırarak projeyi bilgisayarınıza indirin:
   ```bash
   git clone https://github.com/osmanbugrabolat/kozmik-toz-enstalasyon.git
   ```
2. **Proje Klasörüne Girin:**
   ```bash
   cd kozmik-toz-enstalasyon
   ```

### Yöntem 2: ZIP Olarak İndirme

1. Bu Github sayfasının sağ üst köşesindeki yeşil renkli **"Code"** butonuna tıklayın.
2. Açılan menüden **"Download ZIP"** seçeneğini seçerek dosyaları bilgisayarınıza indirin.
3. İnen ZIP dosyasını klasöre çıkartın (Extract).
4. Çıkardığınız klasörü VS Code veya tercih ettiğiniz başka bir kod editörü ile açın.

### Projeyi Çalıştırma

Projeyi tarayıcıda açmak için yerel sunucu başlatmanız gerekir. Bunun için iki kolay yol vardır:

*   **Seçenek A (Node.js Yüklü İse):** Terminalinizde proje klasöründeyken şu komutu çalıştırın:
    ```bash
    npx serve .
    ```
*   **Seçenek B (VS Code Kullanıyorsanız):** VS Code içerisinden eklentiler (Extensions) bölümüne gidip **"Live Server"** eklentisini kurun. Kurulum bittikten sonra `index.html` dosyasına sağ tıklayıp **"Open with Live Server"** seçeneğini seçin.

Tarayıcınız otomatik açılacak ve projeniz (genellikle `http://localhost:3000` veya `http://127.0.0.1:5500` adresinde) çalışmaya başlayacaktır. 
Tarayıcının talep edeceği **Kamera İznini** onaylayın, sesi başlatmak için **ekrana bir kez tıklayın** ve ellerinizi kameraya göstererek evreni kontrol etmeye başlayın!

## 📁 Dosya Yapısı

* `index.html`: Projenin ana yapısı, video ve canvas bileşenleri.
* `style.css`: Arayüz tasarımı, tam ekran yerleşimleri.
* `script.js`: MediaPipe el algılama motorunun yüklenmesi, jest algılama (yumruk, çırpma vb.) ve ana kontrol döngüsü.
* `art_engine.js`: Canvas tabanlı interaktif çizim ve görsel simülasyon motoru.
* `audio_engine.js`: El hareketlerine ve derinliğe duyarlı çalışan dinamik ses motoru.
* `hand_landmarker.task`: MediaPipe tarafından kullanılan el takibi yapay zeka model dosyası.

## 💻 Kullanılan Teknolojiler

* **HTML5 Canvas API** (Görselleştirme için)
* **Web Audio API** (Ses sentezleme için)
* **MediaPipe Tasks Vision** (Yapay Zeka / El Takibi için)
* **Vanilla ES6+ JavaScript**
