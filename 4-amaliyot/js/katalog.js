const konteyner = document.getElementById("katalog");
const qidiruv = document.getElementById("qidiruv");
const kategoriyaSelect = document.getElementById("kategoriya");
const saralashSelect = document.getElementById("saralash");
const sevimliFiltr = document.getElementById("faqat-sevimli");
const tozalashTugma = document.getElementById("tozalash");
const natijaSoni = document.getElementById("natija-soni");
const boshXabar = document.getElementById("bosh-xabar");
function statistikaniChiqar() {
    const jami = mashinalar.length;
    // reduce: barcha narxlar yig'indisini boshlang'ich qiymat 0 dan boshlab hisoblaymiz
    const ortachaNarx = mashinalar.reduce((yigindi, m) => yigindi + m.narx, 0) / jami;
    // reduce: eng katta narxni topamiz, find: shu narxdagi mashinani olamiz
    const engKattaNarx = mashinalar.reduce((eng, m) => Math.max(eng, m.narx), 0);
    const engQimmat = mashinalar.find(m => m.narx === engKattaNarx);
    // filter: sotuvdagi mashinalar soni
    const sotuvda = mashinalar.filter(m => m.mavjud).length;
    document.getElementById("stat-jami").textContent = jami + " ta";
    document.getElementById("stat-ortacha").textContent = narxFormat(Math.round(ortachaNarx)) + " so'm";
    document.getElementById("stat-qimmat").textContent = engQimmat.nomi;
    document.getElementById("stat-sotuvda").textContent = sotuvda + " ta";
}
function kartaYarat(m, sevimlilar) {
    const karta = yarat("article", "car-card karta");
    karta.dataset.id = m.id;
    if (!m.mavjud) {
        karta.append(yarat("span", "badge sotilgan", "Sotilgan"));
    } else if (m.teglar.includes("yangi")) {
        karta.append(yarat("span", "badge", "Yangi"));
    }
    const figura = yarat("figure");
    figura.append(rasmYarat(m.rasm, m.nomi));
    const teglar = yarat("div", "teglar");
    m.teglar.forEach(teg => teglar.append(yarat("span", "teg", teg)));
    // Tugmalar: tinglovchi bularga emas, ota konteynerga qo'yilgan (event delegation)
    const batafsil = yarat("button", "tugma", "Batafsil");
    batafsil.type = "button";
    batafsil.dataset.amal = "batafsil";
    const sevimli = yarat("button", "tugma-sevimli");
    sevimli.type = "button";
    sevimli.dataset.amal = "sevimli";
    sevimliTugmaHolati(sevimli, sevimlilar.includes(m.id));
    const tugmalar = yarat("div", "karta-tugmalar");
    tugmalar.append(batafsil, sevimli);
    karta.append(
        figura,
        yarat("h3", null, m.nomi),
        qator("Narxi:", narxFormat(m.narx) + " so'm"),
        qator("Yili:", m.yil),
        qator("Rangi:", m.rang),
        qator("Yurgan:", narxFormat(m.yurgan) + " km"),
        teglar,
        tugmalar
    );
    return karta;
}
function chiqar(royxat) {
    const sevimlilar = sevimlilarniOl();
    konteyner.innerHTML = ""; // faqat tozalash; foydalanuvchi matni bu yerga qo'yilmaydi
    // map: har bir obyektni DOM-kartaga aylantiramiz
    const kartalar = royxat.map(m => kartaYarat(m, sevimlilar));
    konteyner.append(...kartalar);
    natijaSoni.textContent = "Ko'rsatilmoqda: " + royxat.length + " ta (jami " + mashinalar.length + " ta)";
    boshXabar.hidden = royxat.length > 0;
}
function saralash(royxat, tur) {
    const nusxa = [...royxat]; // sort() massivning o'zini o'zgartiradi, shuning uchun nusxa olamiz
    switch (tur) {
        case "narx-osish":
            return nusxa.sort((a, b) => a.narx - b.narx);
        case "narx-kamayish":
            return nusxa.sort((a, b) => b.narx - a.narx);
        case "nom":
            return nusxa.sort((a, b) => a.nomi.localeCompare(b.nomi, "uz"));
        default:
            return nusxa; // standart: data.js dagi tartib
    }
}
function yangila() {
    const soz = qidiruv.value.trim().toLowerCase();
    const kategoriya = kategoriyaSelect.value;
    const faqatSevimli = sevimliFiltr.checked;
    const sevimlilar = sevimlilarniOl();
    // filter: uchta shart ham bajarilgan mashinalargina qoladi
    const royxat = mashinalar.filter(m =>
        m.nomi.toLowerCase().includes(soz) &&
        (kategoriya === "hammasi" || m.kategoriya === kategoriya) &&
        (!faqatSevimli || sevimlilar.includes(m.id))
    );
    chiqar(saralash(royxat, saralashSelect.value));
}
function kategoriyalarniToldir() {
    // map + Set: takrorlanmaydigan kategoriyalar ro'yxati
    const kategoriyalar = [...new Set(mashinalar.map(m => m.kategoriya))].sort();
    kategoriyalar.forEach(k => {
        const variant = yarat("option", null, k.charAt(0).toUpperCase() + k.slice(1));
        variant.value = k;
        kategoriyaSelect.append(variant);
    });
}
/*Hodisalar*/
qidiruv.addEventListener("input", yangila);
kategoriyaSelect.addEventListener("change", yangila);
saralashSelect.addEventListener("change", yangila);
sevimliFiltr.addEventListener("change", yangila);
tozalashTugma.addEventListener("click", function () {
    qidiruv.value = "";
    kategoriyaSelect.value = "hammasi";
    saralashSelect.value = "standart";
    sevimliFiltr.checked = false;
    yangila();
});
// EVENT DELEGATION — bitta tinglovchi barcha kartalarning tugmalari uchun
konteyner.addEventListener("click", function (e) {
    // closest: bosilgan joy tugma ichidagi belgi bo'lsa ham, tugmaning o'zini topadi
    const tugma = e.target.closest("button[data-amal]");
    if (!tugma) return;
    const karta = tugma.closest(".karta");
    const mashina = mashinalar.find(m => m.id === Number(karta.dataset.id));
    if (!mashina) return;
    if (tugma.dataset.amal === "batafsil") {
        modalOch(mashina);
    } else if (tugma.dataset.amal === "sevimli") {
        const faolmi = sevimliniAlmashtir(mashina.id);
        sevimliTugmaHolati(tugma, faolmi);
        if (sevimliFiltr.checked) yangila(); // "faqat sevimlilar" yoqilgan bo'lsa, ro'yxat yangilanadi
    }
});
statistikaniChiqar();
kategoriyalarniToldir();
yangila();