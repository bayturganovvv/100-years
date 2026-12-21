# AFTER 100 YEARS (100 yildan keyin)

**AFTER 100 YEARS** — bu to'liq HTML, CSS, JavaScript (SVG + Canvas + Web Audio API + GSAP 3) da yaratilgan 5 daqiqalik (300 soniyalik), so'zsiz 2D animatsion qisqa metrajli film.

Muallif g'oyasi: **Azizbek**  
Ma'no: *"Hamma narsaning o'z vaqti bor."*

---

## Qanday ochish mumkin

1. Papkani oching va **`index.html`** faylini kompyuter yoki noutbuk brauzerida (Chrome, Edge, Firefox, Safari) ikki marta bosib oching.
   - Hech qanday server yoki build (`npm install` / Vite) shart emas — loyiha to'g'ridan-to'g'ri `file://` protokolida ham ishlaydi.
   - Eslatma: Film faqat ekran kengligi `>= 1024 px` bo'lgan noutbuk va kompyuterlar uchun mo'ljallangan.
2. **Kengaytirilgan versiya (Extended Cut, ~10:00):** URL oxiriga `?cut=extended` qo'shing (yoki bosh ekrandagi **Extended Cut · 10:00** tugmasini bosing).

## Boshqaruv tugmalari

- `Space` — O'ynatish / Pauza (Play / Pause)
- `←` / `→` — 5 soniya orqaga / oldinga o'tkazish
- `R` — Boshidan boshlash
- `M` — Ovozni o'chirish / yoqish
- `F` — To'liq ekran (Fullscreen)
- Pastki slayder orqali istalgan sahnaga surib o'tish (scrubbing) mumkin; audio va zarrachalar avtomatik moslashadi.

## Sahna davomiyliklarini tahrirlash

Barcha sahnalar va ularning vaqti faqat bitta joyda — [`js/config.js`](js/config.js) faylidagi `MAIN_SCENES` va `EXTENDED_INSERTIONS` massivlarida saqlanadi:

- Har bir sahnaning `duration` qiymatini (soniyalarda) o'zgartiring.
- `buildTimelineConfig()` barcha `start` va `end` nuqtalarini hamda umumiy film davomiyligini (`TOTAL_DURATION`) avtomatik qayta hisoblaydi.
- Muallif nomini o'zgartirish uchun `js/config.js` ichidagi `AUTHOR_NAME` qiymatini tahrirlang.

## Fayl tuzilmasi

- `index.html` — Bosh sahifa, teatr pleyeri va yakuniy ekran
- `css/style.css` — Kinematografik qorong'i dizayn, 1920×1080 bosqich masshtablash, desktop-only himoya
- `lib/gsap.min.js` — Lokal GSAP 3.12.5 animatsiya dvigateli
- `js/config.js` — Sahnalar jadvali, rang palitrasi va kengaytirilgan versiya sozlamalari
- `js/svg-utils.js` — SVG yordamchilar, filtrlar, harfma-harf sarlavha kartalari va rasmli o'y-bulutlar
- `js/characters.js` — Jasur, Bobo, Buvi, Ota, Ona, Madina, Ali, Zuhra va do'stlarning SVG riglari, qarish va emotsiya tizimi
- `js/props.js` — O'zbek hovlisi, olma daraxti, daryo, devor soati, qabrlar, kasalxona va Vaqt Ruhi
- `js/scenes/scene01.js` … `scene17.js` — Asosiy 17 ta sahna (`scene10b.js`, `scene13b.js`, `scene15b.js` esa Extended Cut uchun)
- `js/particles.js` — Canvas zarrachalar (oltin chang, gullar, barglar, qor, yomg'ir, chiroqchilar) va kino donadorligi (film grain)
- `js/audio.js` — Web Audio API yordamida sintez qilingan musiqa (D minor / D major), reverb va tabiiy tovushlar
- `js/engine.js` — Bosh vaqt chizig'i, virtual kamera va sinxronizatsiya
- `js/ui.js` — Boshqaruv paneli, klaviatura yorliqlari va ulashish tugmasi

## GitHub Pages yoki Netlify ga joylash (Deploy)

### GitHub Pages:
1. GitHub da yangi repozitoriy yarating va ushbu papkadagi barcha fayllarni yuklang.
2. **Settings → Pages** bo'limiga kiring, Source sifatida `Deploy from a branch` va `main` (`/ (root)`) ni tanlang.
3. Bir daqiqadan so'ng tayyor havola paydo bo'ladi.

### Netlify:
1. [app.netlify.com](https://app.netlify.com) ga kiring.
2. Butun loyiha papkasini **Sites** sahifasiga sudrab tashlang (Drag & Drop) — hech qanday build buyrug'i kerak emas.
