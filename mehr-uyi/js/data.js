// Hayvonlar ro'yxati. Rasm qo'shish uchun "photo" maydoniga rasm manzilini yozing (masalan: "img/bars.jpg").
const ANIMALS = [
  { id: 1, name: "Bars", type: "it", emoji: "🐕", age: "yosh", ageText: "1 yosh", gender: "erkak", size: "katta",
    breed: "Aralash (cho'pon iti)", color: "#f4d9b0", vaccinated: true, sterilized: true, kids: true, urgent: false,
    character: ["Faol", "Sodiq", "Qo'riqchi"],
    story: "Barsni ko'chada och holda topishgan. Hozir sog'lom, o'ynoqi va odamlarga juda bog'langan. Hovlili uyga mos." },
  { id: 2, name: "Mosh", type: "mushuk", emoji: "🐈", age: "kichik", ageText: "4 oylik", gender: "erkak", size: "kichik",
    breed: "Oddiy uy mushugi", color: "#e8dcc8", vaccinated: true, sterilized: false, kids: true, urgent: false,
    character: ["O'ynoqi", "Qiziquvchan"],
    story: "Mosh aka-ukalari bilan quti ichida topilgan. Lotokka o'rgangan, kvartiraga juda mos." },
  { id: 3, name: "Laylo", type: "it", emoji: "🐩", age: "katta", ageText: "7 yosh", gender: "urg'ochi", size: "o'rta",
    breed: "Pudel aralash", color: "#f6e6ee", vaccinated: true, sterilized: true, kids: true, urgent: true,
    character: ["Tinch", "Mehribon", "Odobli"],
    story: "Egasi vafot etgach priyutga tushgan. Tinch oilaga, yoshi kattaroq insonlarga ideal hamroh." },
  { id: 4, name: "Oppoq", type: "mushuk", emoji: "🐱", age: "yosh", ageText: "2 yosh", gender: "urg'ochi", size: "kichik",
    breed: "Angora aralash", color: "#eef1f6", vaccinated: true, sterilized: true, kids: false, urgent: false,
    character: ["Mustaqil", "Nozik"],
    story: "Oppoq sokin muhitni yaxshi ko'radi. Kichik bolalar bo'lmagan uyga beriladi." },
  { id: 5, name: "Rex", type: "it", emoji: "🐕‍🦺", age: "yosh", ageText: "3 yosh", gender: "erkak", size: "katta",
    breed: "Nemis ovcharkasi aralash", color: "#e9dcc9", vaccinated: true, sterilized: true, kids: true, urgent: false,
    character: ["Aqlli", "O'rgatiladigan", "Faol"],
    story: "Rex buyruqlarni tez o'rganadi. Har kuni uzoq sayr qila oladigan egani kutmoqda." },
  { id: 6, name: "Pishloq", type: "mushuk", emoji: "🐈", age: "katta", ageText: "9 yosh", gender: "erkak", size: "o'rta",
    breed: "Sariq uy mushugi", color: "#fbe3c4", vaccinated: true, sterilized: true, kids: true, urgent: true,
    character: ["Erkatoy", "Dangasa", "Tinch"],
    story: "Pishloq quyoshda yotishni va erkalanishni yaxshi ko'radi. Uzoq vaqtdan beri uy kutmoqda." },
  { id: 7, name: "Tuzik", type: "it", emoji: "🐶", age: "kichik", ageText: "3 oylik", gender: "erkak", size: "o'rta",
    breed: "Aralash", color: "#f1e4d3", vaccinated: false, sterilized: false, kids: true, urgent: false,
    character: ["Quvnoq", "O'ynoqi"],
    story: "Tuzik birinchi emlashni oldi, ikkinchisi rejalashtirilgan. Bolali oilaga juda mos kuchukcha." },
  { id: 8, name: "Malika", type: "mushuk", emoji: "😺", age: "yosh", ageText: "1.5 yosh", gender: "urg'ochi", size: "kichik",
    breed: "Britaniya aralash", color: "#dfe5ee", vaccinated: true, sterilized: true, kids: true, urgent: false,
    character: ["Mehribon", "Ozoda"],
    story: "Malika juda toza va odobli. Boshqa mushuklar bilan yaxshi chiqishadi." },
  { id: 9, name: "Sherzod", type: "it", emoji: "🦮", age: "katta", ageText: "6 yosh", gender: "erkak", size: "katta",
    breed: "Labrador aralash", color: "#f5e7c8", vaccinated: true, sterilized: true, kids: true, urgent: false,
    character: ["Do'stona", "Sabrli", "Tinch"],
    story: "Avtohalokatdan so'ng oyog'i davolangan. Endi to'liq sog'lom, bolalarni juda yaxshi ko'radi." },
  { id: 10, name: "Quyon Bobo", type: "boshqa", emoji: "🐇", age: "yosh", ageText: "1 yosh", gender: "erkak", size: "kichik",
    breed: "Dekorativ quyon", color: "#eaf2e3", vaccinated: true, sterilized: false, kids: true, urgent: false,
    character: ["Tinch", "Uyatchan"],
    story: "Bayramdan keyin tashlab ketilgan. Kattaroq qafas va sabrli egani kutmoqda." },
  { id: 11, name: "Chiroyli", type: "boshqa", emoji: "🦜", age: "yosh", ageText: "2 yosh", gender: "urg'ochi", size: "kichik",
    breed: "To'lqinsimon to'tiqush", color: "#e3f1ee", vaccinated: false, sterilized: false, kids: true, urgent: false,
    character: ["Gapiradigan", "Quvnoq"],
    story: "Chiroyli bir necha so'zni ayta oladi. Kunduzi suhbatdosh kerak bo'lgan qush." },
  { id: 12, name: "Kulrang", type: "mushuk", emoji: "🐈‍⬛", age: "yosh", ageText: "3 yosh", gender: "erkak", size: "o'rta",
    breed: "Qora uy mushugi", color: "#e4e1ea", vaccinated: true, sterilized: true, kids: true, urgent: true,
    character: ["Sodiq", "O'ynoqi"],
    story: "Qora mushuklarni kamroq asrab olishadi — Kulrang esa eng mehribon mushuklarimizdan biri." }
];

const STORIES = [
  { name: "Jasur", emoji: "🐕", family: "Karimovlar oilasi", text: "Jasur bizga kelganidan beri uyimiz quvonchga to'ldi. Bolalarim har kuni u bilan sayrga chiqishadi.", year: "2025" },
  { name: "Mila", emoji: "🐈", family: "Nodira, Toshkent", text: "Priyutdagilar hamma savollarimga javob berishdi. Mila endi butun uyning bekasi!", year: "2026" },
  { name: "Dog'li", emoji: "🐶", family: "Aziz va Madina", text: "Katta yoshdagi itni olishdan qo'rqqan edik. Bekor ekan — Dog'li eng tinch va aqlli do'stimiz.", year: "2025" }
];

const FAQ = [
  { q: "Hayvonni asrab olish pullikmi?", a: "Asrab olish bepul. Biroq hayvonning emlash va sterilizatsiya xarajatlarini qoplash uchun ixtiyoriy xayriya qabul qilamiz." },
  { q: "Qanday hujjatlar kerak?", a: "Pasport (yoki ID-karta) va yashash manzilingiz. Biz siz bilan asrab olish shartnomasini tuzamiz." },
  { q: "Hayvon menga to'g'ri kelmasa nima bo'ladi?", a: "Hayvonni ko'chaga chiqarish mumkin emas. Har qanday holatda uni bizga qaytarib olib kelishingiz mumkin — biz unga yangi uy topamiz." },
  { q: "Ijara kvartirada yashasam bo'ladimi?", a: "Ha, agar uy egasi hayvon saqlashga ruxsat bergan bo'lsa. Ruxsatnoma haqida suhbatda so'raymiz." },
  { q: "Hayvonlar emlanganmi va sog'lommi?", a: "Barcha katta yoshdagi hayvonlar veterinar ko'rigidan o'tgan, emlangan va sterilizatsiya qilingan. Kichiklarning emlash jadvali beriladi." },
  { q: "Hayvonni olishdan oldin ko'rsam bo'ladimi?", a: "Albatta! Seshanbadan yakshanbagacha 10:00–18:00 da priyutga kelib, hayvon bilan tanishishingiz mumkin." },
  { q: "Asrab olgandan keyin yordam berasizlarmi?", a: "Ha. Birinchi oyda kuzatib boramiz, veterinar va ozuqa bo'yicha maslahat beramiz, Telegram guruhimizga qo'shamiz." }
];

const NEEDS = [
  { icon: "🥫", title: "Ozuqa", text: "Quruq va nam it/mushuk ozuqasi" },
  { icon: "💊", title: "Dori-darmon", text: "Antiparazitar, vitaminlar, bint" },
  { icon: "🧺", title: "Yotoq va choyshab", text: "Eski adyol, sochiq, yostiqlar" },
  { icon: "🧴", title: "Tozalik vositalari", text: "Dezinfeksiya, lotok to'ldiruvchi" },
  { icon: "🦴", title: "O'yinchoqlar", text: "Koptok, arqon, tirnash ustuni" },
  { icon: "🪢", title: "Bo'yinbog' va tasma", text: "Turli o'lchamdagi bo'yinbog'lar" }
];
