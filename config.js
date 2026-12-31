/* Данные салона. Меняйте значения в кавычках и сохраняйте файл в UTF-8.
   WORKER_URL — публичный HTTPS-адрес обработчика POST. Ключи и пароли здесь не нужны.
   Если строка пустая, вместо формы выводятся кнопки звонка. */
const WORKER_URL = "";
const REVIEWS_URL = "https://go.2gis.com/uWo8s";

const SALON = {
  name: "Цветочный салон",
  city: "Новосибирск",
  address: "Улица Героев Революции, 31",
  district: "Первомайский район",
  postcode: "630046",
  phones: ["+7‒961‒876‒24‒87", "+7‒913‒487‒59‒45"],
  schedule: "Ежедневно с 09:00 до 21:00",
  holidayNote: "С 31 декабря по 10 января — Новогодние каникулы. Уточните время работы по телефону.",
  holidayHours: "", // Если объявление больше не нужно, очистите holidayNote.
  mapUrl: "https://go.2gis.com/uWo8s",
  summary: "Букеты из роз, пионов и гортензий, цветочные композиции в корзинах и коробках.",
  branchCount: 2,
  secondAddress: "", // Пустая строка скрывает адрес и число филиалов.
  // Данные на момент снимка экрана. Оценки и отзывы — разные показатели.
  reviews: { rating: "4.8", ratingsCount: 35, reviewsCount: 30 },

  // Первое изображение — обложка, следующие шесть — основная галерея.
  photos: [
    { file: "images/hero.jpg", alt: "Персиковые розы с зелёными веточками" },
    { file: "images/photo1.jpg", alt: "Большой круглый букет розовых роз" },
    { file: "images/photo2.jpg", alt: "Кремовые розы и розовые альстромерии" },
    { file: "images/photo3.jpg", alt: "Бордовые розы в крафтовой бумаге" },
    { file: "images/photo4.jpg", alt: "Сиреневые и белые цветы в корзине" },
    { file: "images/photo5.jpg", alt: "Композиция с красными и оранжевыми розами" },
    { file: "images/photo6.jpg", alt: "Хвойная композиция со свечами и ёлочными шарами" }
  ],
  aboutPhotos: [
    { file: "images/about.jpg", alt: "Корзина с белыми цветами и атласной лентой" },
    { file: "images/white.jpg", alt: "Белые розы крупным планом" }
  ],

  // Фильтры каталога. Группа роз названа по составу видимых позиций.
  categories: {
    roses: "Розы",
    hydrangeas: "Гортензии",
    peonies: "Пионы",
    bouquets: "Букеты цветов",
    baskets: "Корзины, композиции"
  },
  // Одна строка на товар. Одинаковое название при разных ценах оставлено дважды.
  // id соответствует миниатюре images/catalog/ID.jpg.
  products: [
    { id: "r1", groups: ["roses", "bouquets"], name: "Букет Розы пионовидные", price: "2 940,00 ₽" },
    { id: "r2", groups: ["roses"], name: "Букет Розы 50 см 9 шт", price: "4 120,00 ₽" },
    { id: "r3", groups: ["roses"], name: "Букет Розы 50 см 7 шт", price: "3 235,00 ₽" },
    { id: "r4", groups: ["roses"], name: "Букет Розы 50 см 9 шт", price: "3 086,10 ₽" },
    { id: "r5", groups: ["roses"], name: "Букет Розы 50 см 5 шт", price: "1 790,10 ₽" },

    { id: "g1", groups: ["hydrangeas"], name: "Букет Гортензии с Розами", price: "5 295,00 ₽" },
    { id: "g2", groups: ["hydrangeas"], name: "Букет Авторский", price: "5 439,00 ₽" },
    { id: "g3", groups: ["hydrangeas"], name: "Букет Вдохновляющий", price: "4 350,00 ₽" },
    { id: "g4", groups: ["hydrangeas"], name: "Букет с розой мандарин", price: "3 025,00 ₽" },
    { id: "g5", groups: ["hydrangeas"], name: "Букет Хризантемы с гортензией", price: "3 381,00 ₽" },

    { id: "p1", groups: ["peonies"], name: "Букет От сердца", price: "7 823,00 ₽" },
    { id: "p2", groups: ["peonies"], name: "Букет Облако нежности", price: "14 240,00 ₽" },
    { id: "p3", groups: ["peonies"], name: "Композиция Элегантность", price: "4 760,00 ₽" },
    { id: "p4", groups: ["peonies"], name: "Букет Азалия", price: "5 548,00 ₽" },

    { id: "b1", groups: ["bouquets", "baskets"], name: "Композиция Корзина «Зима»", price: "5 571,00 ₽" },
    { id: "b3", groups: ["bouquets"], name: "Букет Хризантемы с гипсофилой", price: "3 455,00 ₽" },
    { id: "b4", groups: ["bouquets"], name: "Букет Хризантемы 60 см 5 шт", price: "2 280,00 ₽" },

    { id: "k2", groups: ["baskets"], name: "Композиция Гипсофилы", price: "1 990,00 ₽" },
    { id: "k3", groups: ["baskets"], name: "Композиция Коробка с 21 розой", price: "8 953,00 ₽" },
    { id: "k4", groups: ["baskets"], name: "Композиция Коробка", price: "5 512,00 ₽" }
  ],
  // Порядок первых шести карточек при выборе «Все».
  firstProducts: ["r2", "g1", "p2", "b3", "b1", "p4"]
};
