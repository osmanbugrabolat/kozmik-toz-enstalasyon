# Sihirli Sapan - HSD Edition 🎯🖐️

Sihirli Sapan, Google'ın **MediaPipe** teknolojisini kullanarak yapay zeka destekli el takibi ile oynanabilen, **Matter.js** fizik motoruyla güçlendirilmiş, web tabanlı bir *Angry Birds* klonudur. HSD Türkiye için özel olarak geliştirilen bu versiyonda, HSD maskotunu sapanla fırlatarak yazılım böceklerini (bug) ezmeye çalışıyorsunuz!

[🔗 Oyunu Oyna (Canlı Demo)](https://osmanbugrabolat.github.io/sihirli-sapan-hsd-edition/)

![Sihirli Sapan Oyun İçi Görsel](game.png)

## 🌟 Özellikler

- **👋 Yapay Zeka Destekli El Takibi:** Elinizi yumruk yaparak maskotu kavrayın, geri çekin ve parmaklarınızı açarak fırlatın! Sadece web kameranız yeterli.
- **🧱 Gelişmiş Fizik Motoru:** Matter.js kullanılarak gerçekçi yerçekimi, çarpışma ve yıkım fizikleri. Ahşap, cam ve taş yapıları stratejik olarak yıkın.
- **🏆 Rekabetçi Lider Tablosu:** Oyun içi skorunuzdan harcadığınız süreye (saniye başına 30 puan ceza) bağlı olarak düşülen puanla oluşturulan adil bir "Zaman Cezası" sistemi. Günlük, Haftalık ve Aylık listelerde zirveye yerleşin!
- **📈 10 Farklı Bölüm:** Her seviyede giderek zorlaşan hedefler, rastgele (procedural) kule üretim sistemi. 
- **🎨 HSD Özel Tasarımı:** HSD Türkiye renk paleti (Sarı, Kırmızı, Lacivert, Pembe), hareketli maskot animasyonları, özel fontlar ve modern arayüz tasarımı.

## 🎮 Nasıl Oynanır?

1. Oyuna girdiğinizde tarayıcınızın **kamera izni** uyarısına onay verin.
2. Ekranda elinizin iskeletini (mavi noktalar) gördüğünüzde sistem oyuna hazır demektir.
3. Adınızı girip oyuna başlayın.
4. Elinizi sapanın üzerine getirip **YUMRUK (kapalı el)** yapın.
5. Yumruğunuzu bozmadan elinizi geri ve aşağı doğru çekerek sapanı gerin.
6. Hedefi belirledikten sonra parmaklarınızı **AÇARAK** maskotu fırlatın!
7. Yapıları devirip böcekleri (bug) ezerek yüksek skor ve kısa süre yapmaya çalışın.

## 🛠️ Kurulum (Geliştiriciler İçin)

Proje tamamen **Vanilla JavaScript, HTML ve CSS** ile geliştirilmiştir. Herhangi bir derleme (build) işlemine gerek yoktur.

1. Repoyu bilgisayarınıza klonlayın:
   ```bash
   git clone https://github.com/osmanbugrabolat/sihirli-sapan-hsd-edition.git
   ```
2. Proje dizinine gidin:
   ```bash
   cd sihirli-sapan-hsd-edition
   ```
3. Tarayıcınızın güvenlik kuralları (CORS) gereği kameraya erişim için projeyi yerel bir sunucuda çalıştırmanız önerilir (Örn. `npx serve` veya VS Code *Live Server* eklentisi):
   ```bash
   npx serve .
   ```
4. Tarayıcınızda `http://localhost:3000` adresine giderek oynamaya başlayın.

## 🎨 Varlıklar (Assets) ve Teknolojiler

- **Fizik Motoru:** [Matter.js](https://brm.io/matter-js/) 
- **El Takibi (AI):** [Google MediaPipe Tasks Vision](https://developers.google.com/mediapipe)
- **Arayüz:** Saf (Vanilla) HTML/CSS. HSD kurumsal kimlik renkleri ve *Luckiest Guy* fontu kullanılmıştır.
- **Grafikler:** Sapan, maskot ve böcek çizimleri projeye özel SVG formatında üretilmiştir. Kule blokları ise kod ile çizilmektedir.

## 📜 Lisans

Bu proje **HSD Türkiye** için geliştirilmiş olup açık kaynak olarak paylaşılmaktadır. 
*Developed by Osman Buğra Bolat for HSD Türkiye.*
