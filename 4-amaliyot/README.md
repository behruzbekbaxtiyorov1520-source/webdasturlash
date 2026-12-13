# AvtoE'lon — 4-amaliy ish

**Loyiha mavzusi:** AvtoE'lon — Urganch shahridagi avtomobil e'lonlari sayti (2-amaliy ishning davomi).
Bu ishda sayt JavaScript bilan jonlantirildi: ma'lumotlar massivdan olinadi, katalog DOM orqali yaratiladi, interaktiv komponentlar qo'shildi.

## Fayl tuzilmasi

```
amaliy-04/
├── index.html, katalog.html, aloqa.html, batafsil.html
├── css/style.css
├── js/data.js      ← mashinalar massivi (12 ta obyekt)
├── js/katalog.js   ← statistika, chiqarish, qidiruv, filtr, saralash
├── js/ui.js        ← modal, forma tekshiruvi, tungi rejim, menyu, sevimlilar
├── rasmlar/
└── README.md
```

## Qo'shilgan imkoniyatlar

**A qism — ma'lumotlar**
- `data.js` da 12 ta obyekt: id, nomi, kategoriya, narx, mavjud (true/false), rasm, yil, rang, yurgan, quvvat va `teglar` massivi
- Statistika bloki: jami e'lonlar, o'rtacha narx, eng qimmat avtomobil, sotuvdagilar soni

**B qism — DOM**
- Kartalar `katalog.html` da qo'lda yozilmagan, massivdan `createElement` bilan yaratiladi
- Nom bo'yicha qidiruv (katta-kichik harf farqlanmaydi), kuzov turi filtri, saralash (narx o'sish/kamayish, alifbo)
- Qidiruv, filtr va saralash birgalikda ishlaydi; natija bo'lmasa «Hech narsa topilmadi», ko'rsatilayotgan soni yangilanadi
- Barcha matnlar `textContent` orqali chiqariladi

**C qism — interaktiv komponentlar**
- Modal oyna (yopish: ×, fon ustiga bosish, Escape)
- Event delegation: karta tugmalari uchun bitta tinglovchi `#katalog` konteynerida
- `aloqa.html` formasi: `preventDefault()`, har bir maydon ostida xato matni, muvaffaqiyat xabari va formani tozalash
- Tanlov komponentlar: mobil menyu (hamburger), tungi rejim (localStorage), sevimlilar hisoblagichi (localStorage)

## Massiv metodlari qayerda ishlatilgan

| Metod | Fayl va funksiya | Nima uchun |
|-------|------------------|------------|
| `reduce` | `katalog.js` → `statistikaniChiqar()` | narxlar yig'indisi (o'rtacha narx) va eng katta narx |
| `find` | `katalog.js` → `statistikaniChiqar()`, delegation tinglovchisi; `ui.js` → `formaniSozla()` | eng qimmat mashina; bosilgan kartaning obyekti; birinchi xatoli maydon |
| `filter` | `katalog.js` → `yangila()`, `statistikaniChiqar()`; `ui.js` → `sevimliniAlmashtir()` | qidiruv + filtr; sotuvdagilar soni; sevimlidan olib tashlash |
| `map` | `katalog.js` → `chiqar()`, `kategoriyalarniToldir()`; `ui.js` → `formaniSozla()` | obyektlardan kartalar; kategoriyalar ro'yxati; maydonlarni tekshirish |
| `sort` | `katalog.js` → `saralash()` | narx va nom bo'yicha saralash (nusxa ustida) |
| `forEach` | `katalog.js`, `ui.js` | teglarni chiqarish, kategoriya variantlarini qo'shish |
| `includes` | `katalog.js`, `ui.js` | nom bo'yicha qidiruv, sevimlilarni tekshirish |

## Ishga tushirish

`index.html` yoki `katalog.html` ni brauzerda oching (server shart emas).
