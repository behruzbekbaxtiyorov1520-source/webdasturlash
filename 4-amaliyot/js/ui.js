// Element yaratadi. Matn faqat textContent orqali qo'yiladi (innerHTML ishlatilmaydi — XSS himoyasi).
function yarat(teg, sinf, matn) {
    const element = document.createElement(teg);
    if (sinf) element.className = sinf;
    if (matn !== undefined) element.textContent = matn;
    return element;
}
// <p><strong>Yorliq:</strong> qiymat</p>
function qator(yorliq, qiymat) {
    const p = yarat("p");
    p.append(yarat("strong", null, yorliq), " " + qiymat);
    return p;
}
// Rasm yaratadi; fayl topilmasa, "rasm yo'q" belgisi qo'yiladi
function rasmYarat(manzil, alt) {
    const rasm = document.createElement("img");
    rasm.src = manzil;
    rasm.alt = alt;
    rasm.loading = "lazy";
    rasm.addEventListener("error", function () {
        if (!rasm.src.endsWith("rasmlar/yoq.svg")) rasm.src = "rasmlar/yoq.svg";
    });
    return rasm;
}
// localStorage bilan xavfsiz ishlash (brauzer taqiqlagan bo'lsa ham sahifa buzilmaydi)
function saqlashdanOl(kalit, standart) {
    try {
        const matn = localStorage.getItem(kalit);
        return matn === null ? standart : JSON.parse(matn);
    } catch (xato) {
        return standart;
    }
}
function saqlashgaYoz(kalit, qiymat) {
    try {
        localStorage.setItem(kalit, JSON.stringify(qiymat));
    } catch (xato) {
        /* saqlab bo'lmadi */
    }
}
function menyuniSozla() {
    const tugma = document.getElementById("menyu-tugma");
    const menyu = document.getElementById("asosiy-menyu");
    if (!tugma || !menyu) return;

    function holatniOrnat(ochiq) {
        menyu.classList.toggle("ochiq", ochiq);
        tugma.setAttribute("aria-expanded", String(ochiq));
        tugma.setAttribute("aria-label", ochiq ? "Menyuni yopish" : "Menyuni ochish");
        tugma.textContent = ochiq ? "✕" : "☰";
    }
    tugma.addEventListener("click", function () {
        holatniOrnat(!menyu.classList.contains("ochiq"));
    });
    // Havola bosilganda menyu yopiladi (event delegation: tinglovchi faqat <nav> da)
    menyu.addEventListener("click", function (e) {
        if (e.target.closest("a")) holatniOrnat(false);
    });
}
const SEVIMLI_KALIT = "avtoelon-sevimlilar";
function sevimlilarniOl() {
    const royxat = saqlashdanOl(SEVIMLI_KALIT, []);
    return Array.isArray(royxat) ? royxat : [];
}
// Sevimlilarga qo'shadi yoki olib tashlaydi. Yangi holatni qaytaradi (true — sevimli).
function sevimliniAlmashtir(id) {
    let royxat = sevimlilarniOl();
    const bormi = royxat.includes(id);
    royxat = bormi ? royxat.filter(x => x !== id) : [...royxat, id];
    saqlashgaYoz(SEVIMLI_KALIT, royxat);
    sevimliHisobniYangila();
    return !bormi;
}
function sevimliHisobniYangila() {
    const hisob = document.getElementById("sevimli-soni");
    if (hisob) hisob.textContent = sevimlilarniOl().length;
}
// Yurak tugmasining ko'rinishini holatga moslaydi
function sevimliTugmaHolati(tugma, faolmi) {
    tugma.textContent = faolmi ? "♥" : "♡";
    tugma.classList.toggle("faol", faolmi);
    tugma.setAttribute("aria-pressed", String(faolmi));
    tugma.setAttribute("aria-label", faolmi ? "Sevimlilardan olib tashlash" : "Sevimlilarga qo'shish");
}
let modalFon = null;
let oldingiFokus = null;
function modalOch(mashina) {
    modalYop();
    oldingiFokus = document.activeElement;
    modalFon = yarat("div", "modal-fon");
    modalFon.setAttribute("role", "dialog");
    modalFon.setAttribute("aria-modal", "true");
    modalFon.setAttribute("aria-labelledby", "modal-sarlavha");
    const oyna = yarat("div", "modal");
    const yopish = yarat("button", "modal-yopish", "×");
    yopish.type = "button";
    yopish.setAttribute("aria-label", "Yopish");
    yopish.addEventListener("click", modalYop);
    const sarlavha = yarat("h2", null, mashina.nomi);
    sarlavha.id = "modal-sarlavha";
    const teglar = yarat("div", "teglar");
    mashina.teglar.forEach(teg => teglar.append(yarat("span", "teg", teg)));
    oyna.append(
        yopish,
        rasmYarat(mashina.rasm, mashina.nomi),
        sarlavha,
        qator("Narxi:", narxFormat(mashina.narx) + " so'm"),
        qator("Yili:", mashina.yil),
        qator("Rangi:", mashina.rang),
        qator("Yurgan masofa:", narxFormat(mashina.yurgan) + " km"),
        qator("Dvigatel quvvati:", mashina.quvvat + " ot kuchi"),
        qator("Kuzov turi:", mashina.kategoriya),
        qator("Holati:", mashina.mavjud ? "Sotuvda" : "Sotilgan"),
        teglar
    );
    modalFon.append(oyna);
    // Fon (qora qism) ustiga bosilsa yopiladi; oyna ichiga bosilsa — yo'q
    modalFon.addEventListener("click", function (e) {
        if (e.target === modalFon) modalYop();
    });
    document.body.append(modalFon);
    document.body.classList.add("modal-ochiq");
    yopish.focus();
}
function modalYop() {
    if (!modalFon) return;
    modalFon.remove();
    modalFon = null;
    document.body.classList.remove("modal-ochiq");
    if (oldingiFokus) oldingiFokus.focus();
}
// Escape tugmasi bilan yopish
document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") modalYop();
});
function formaniSozla() {
    const forma = document.getElementById("elon-forma");
    if (!forma) return;
    const xabarBlok = document.getElementById("forma-xabar");
    const hozirgiYil = new Date().getFullYear();
    // Har bir qoida xato matnini qaytaradi; bo'sh qator ("") — xato yo'q
    const qoidalar = [
        {
            id: "ism",
            tekshir: v => {
                if (v === "") return "Ismingizni kiriting.";
                if (v.length < 2) return "Ism kamida 2 ta belgidan iborat bo'lsin.";
                if (v.length > 50) return "Ism 50 ta belgidan oshmasin.";
                return "";
            }
        },
        {
            id: "email",
            tekshir: v => {
                if (v === "") return "Email manzilini kiriting.";
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Email formati noto'g'ri (masalan: ali@example.com).";
                return "";
            }
        },
        {
            id: "tel",
            tekshir: v => {
                const raqam = v.replace(/[\s()-]/g, ""); // bo'sh joy va chiziqchalarni hisobga olmaymiz
                if (raqam === "") return "Telefon raqamini kiriting.";
                if (!/^\+998\d{9}$/.test(raqam)) return "Telefon +998XXXXXXXXX ko'rinishida bo'lsin (9 ta raqam).";
                return "";
            }
        },
        {
            id: "model",
            tekshir: v => {
                if (v === "") return "Avtomobil modelini kiriting.";
                if (v.length < 2) return "Model nomi kamida 2 ta belgi bo'lsin.";
                if (v.length > 40) return "Model nomi 40 ta belgidan oshmasin.";
                return "";
            }
        },
        {
            id: "yil",
            tekshir: v => {
                if (v === "") return "Ishlab chiqarilgan yilni kiriting.";
                const yil = Number(v);
                if (!Number.isInteger(yil) || yil < 1990 || yil > hozirgiYil) {
                    return "Yil 1990 va " + hozirgiYil + " oralig'ida bo'lsin.";
                }
                return "";
            }
        },
        {
            id: "narx",
            tekshir: v => {
                if (v === "") return "";
                if (!(Number(v) > 0)) return "Narx musbat son bo'lsin.";
                return "";
            }
        },
        {
            id: "izoh",
            tekshir: v => {
                if (v === "") return "";
                if (v.length < 10) return "Izoh kamida 10 ta belgi bo'lsin (hozir " + v.length + ").";
                if (v.length > 300) return "Izoh 300 ta belgidan oshmasin (hozir " + v.length + ").";
                return "";
            }
        }
    ];
    // Xato matnini maydon ostida ko'rsatadi yoki tozalaydi
    function xatoniKorsat(input, xabar) {
        const xatoEl = document.getElementById(input.id + "-xato");
        if (xatoEl) xatoEl.textContent = xabar;
        input.classList.toggle("xato-input", xabar !== "");
        input.setAttribute("aria-invalid", String(xabar !== ""));
    }
    function bittasiniTekshir(qoida) {
        const input = document.getElementById(qoida.id);
        const xabar = qoida.tekshir(input.value.trim());
        xatoniKorsat(input, xabar);
        return { input, xabar };
    }
    forma.addEventListener("submit", function (e) {
        e.preventDefault(); // sahifa qayta yuklanishini to'xtatamiz
        xabarBlok.hidden = true;
        const natijalar = qoidalar.map(bittasiniTekshir);
        const birinchiXato = natijalar.find(n => n.xabar !== "");
        if (birinchiXato) {
            birinchiXato.input.focus();
            return;
        }
        forma.reset();
        xabarBlok.textContent = "Rahmat! E'loningiz qabul qilindi, tez orada siz bilan bog'lanamiz.";
        xabarBlok.hidden = false;
    });
    // Foydalanuvchi yozayotganda tegishli maydon qayta tekshiriladi
    // (event delegation: bitta tinglovchi butun formada)
    forma.addEventListener("input", function (e) {
        const qoida = qoidalar.find(q => q.id === e.target.id);
        if (qoida) bittasiniTekshir(qoida);
        xabarBlok.hidden = true;
    });
}
menyuniSozla();
sevimliHisobniYangila();
formaniSozla();