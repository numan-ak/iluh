# İluh

Batman'ın simgesi bir yarasa ve Hasankeyf'in suların altındaki hafızası. Tarayıcıda oynanan üç boyutlu bir oyun.

**[▶ Tarayıcıda oyna](https://numan-ak.github.io/iluh/)** · [Tanıtım videosu](https://numan-ak.github.io/assets/iluh-tanitim.mp4)

[![İluh, Batman'ın ışıkları ve at başı petrol pompasının üstünde uçarken](simge/og.jpg)](https://numan-ak.github.io/iluh/)

> A 3D browser game about a small bat in Batman, Türkiye. Call out in the dark and your echo wakes old Hasankeyf, the town now under a reservoir. Text and narration are in Turkish.

Su yükselir, koloni gider, İluh geride kalır. Ana menü Batman'ın gece kabartmasıdır: İluh Hasankeyf, Batman, Malabadi, Mereto ve Hallan Çemi arasında uçar, her durak kendi ezgisiyle açılır. Şu an iki bölüm oynanıyor ve her anının kendi oyunu var.

**Bölüm 1, Hasankeyf (dolunay)**

* **Atlı:** Yüzlerce yıldır aynı geceyi koşan Hasan'ın yanında uçar, surlardan Dicle'ye atlayışını izlersin.
* **Köprü:** Sular altındaki köprüyü sesinle boyarsın. Dalga nereye değerse orası uyanır.
* **Minare:** Şerefenin altına tüner, leyleğin gagasıyla tuttuğu ritmi tekrarlarsın.
* **Kubbe:** Puhu seni değil sesini arar. Uzakta seslenip onu oyalar, sessizce yaklaşırsın.
* **Yürüyen taş:** Zeynel Bey Türbesi'ne yeni yerine kadar eşlik edersin.
* **Eski şehir:** Sular bir geceliğine çekilir.
* **Nehir yolculuğu:** Bölümün sonunda İluh Dicle'yi ve Batman Çayı'nı izleyerek fırtına altındaki Malabadi'ye uçar.

**Bölüm 2, Malabadi Köprüsü (fırtınadan gün doğumuna)**

* **Sığınak:** Fırtınada kemerin altına sığınır, sesini taşa verirsin.
* **Taş taş:** 1147 yılında kemeri sesinle örersin. İki yan dengeli büyümezse taşlar çaya düşer.
* **Kervan:** Siste kalan kervana fenerleri yakarak yol açarsın.
* **Kubbe:** Evliya Çelebi, kemerin altına Ayasofya'nın kubbesi sığar diye yazmış. Işıktan kubbeyi sesinle iter, denersin.
* **Güneş:** Güneşin kemerin içinden doğuşunu izlersin.
* **Serbest uçuş:** Vadide günün saatini ve havayı kendin seçersin.

## Öne çıkanlar

* Ses dalgası bütün yüzeylerde ortak bir gölgelendirici ile yayılır.
* Bugünkü göl, yeni Hasankeyf ve suların altındaki eski şehir aynı haritadadır.
* İluh ileri uçar, süzülür, havada asılı kalır ve taşa tutunur. Kanadı suda halka, taşta toz, sazlarda yel bırakır.
* Hasan ile atı kemikli bir modeldir. Dört nala koşu ve pelerin kumaşı kodla canlandırılır (`arac/atli.py`, `src/atli.js`).
* Mağara evlerin içi gölgelendiricide hesaplanır, bakış açısına göre derinlik verir.
* Her sunum, yapının kendi süslemesinden gelen bir şerit ve ölçü çizgileriyle açılır. Keşif defterine kendi uçuşundan bir fotoğraf eklenir.
* Yarasa ve tarihi yapılar Blender ile `arac/model.py`, dokular `arac/doku.py` ile üretilir.
* Müzikler Kürt halk ezgilerinden ve dengbêj geleneğinden ilhamla bu oyun için yapıldı: her durağın ayrı bir ezgisi, finalde Kurmancî bir ağıt ve Malabadi yolculuğunda bir dengbêj şarkısı var.
* Anlatıcı, efektler ve müzik ElevenLabs ile hazırlandı. Dosyalar yoksa oyun kendi ürettiği seslerle çalışır.

## Kontroller

| | Bilgisayar | Telefon | Oyun kolu |
|---|---|---|---|
| Bak | Fare ya da ok tuşları | Sağ tarafta parmak | Sağ çubuk |
| Uç | W S A D, yükselmek E, alçalmak Q | Sol tarafta parmak | Sol çubuk |
| Seslen | Boşluk ya da tık | Seslen | A |
| Hızlan | Shift | Hızlan | Sağ tetik |
| Taşa tutun | F | Tutun | X |
| Zamanı ilerlet, geri al (Malabadi serbest uçuş) | T, R | Mola menüsü | Mola menüsü |
| Duraklat | Esc | Sağ üstteki düğme | Start |

## Çalıştırma

Windows'ta `start.bat` dosyasına çift tıkla. Kodu değiştirdikten sonra:

```
npm install
npm run build
```

Logo ve simgeler `arac/kimlik/logo.py` ile çizilir: `python arac/kimlik/logo.py simge`.

Bütün yazılar `src/metin.js` içindedir. Ses dosyaları `varlik/ses/` klasöründedir, parçaların yerleri `src/sesler.js` içindedir.

## Gerçek ve kurgu

Vadi, mesafeler ve yapılar oyun için sadeleştirildi, birebir ölçekli değildir. Hasan'ın atlayışı bir efsanedir. Bilgi kartlarının dayandığı kaynaklar:

* TDV İslâm Ansiklopedisi, Zeynel Bey Türbesi ve Batman maddeleri
* Wikipedia, Old Bridge (Hasankeyf) ve Batman Museum
* BEÜ Fen Bilimleri Dergisi 9 (3), 2020, Güneydoğu Türkiye Yarasaları
* Mardin Artuklu Üniversitesi, Dengbêjlik Geleneği ve Toplumsal Hafıza: Batman Örneği (2022)
* Milliyet ve Columbia Üniversitesi Mapping Mesopotamian Monuments, Malabadi Köprüsü
* TRT Haber, Mereto Dağı kar mağaraları
* Penn Museum ve Kültür Envanteri, Hallan Çemi
* bianet, NTV ve Hürriyet haberleri (mağaralar ve eserlerin taşınması)

## Teknoloji

Three.js, WebGL, Web Audio, ElevenLabs, Blender (Python), esbuild. Yazı tipleri: Alegreya ve Alegreya Sans (SIL Open Font License).
