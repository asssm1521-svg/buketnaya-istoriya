"use strict";

(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const button = (cls, label) => {
    const b = el("button", cls);
    b.type = "button";
    if (label) b.setAttribute("aria-label", label);
    return b;
  };
  const icon = (id) => {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "icon");
    svg.setAttribute("aria-hidden", "true");
    const use = document.createElementNS(ns, "use");
    use.setAttribute("href", "#i-" + id);
    svg.append(use);
    return svg;
  };
  const pad = n => String(n).padStart(2, "0");
  const wrapIndex = (i, length) => (i + length) % length;
  const plural = (number, words) => {
    const n = Math.abs(number), end = n % 10, last = n % 100;
    return number + " " + words[(last > 10 && last < 15) ? 2 : end === 1 ? 0 : (end > 1 && end < 5) ? 1 : 2];
  };

  // Тексты и ссылки заполняются из config.js. Значения не разбираются как HTML.
  document.title = [SALON.name, SALON.city, SALON.address].filter(Boolean).join(" · ");
  $$("[data-field]").forEach(node => {
    const value = SALON[node.dataset.field];
    if (value) node.textContent = value;
    else node.hidden = true;
  });
  const words = SALON.name.trim().split(/\s+/);
  $("#first").textContent = words.shift() || "";
  $("#last").textContent = words.join(" ");
  if (!words.length) $(".line").hidden = true;
  $("#area").textContent = [SALON.district, SALON.city, SALON.postcode].filter(Boolean).join(", ");
  const secondAddress = (SALON.secondAddress || "").trim();
  if (secondAddress && SALON.branchCount > 1) {
    $("#branchFact").textContent = plural(SALON.branchCount, ["филиал", "филиала", "филиалов"]);
    $("#branchFact").closest("li").hidden = false;
    $("#second").textContent = "Адрес второго филиала — " + secondAddress;
    $("#second").hidden = false;
  }
  const holidayText = SALON.holidayHours || SALON.holidayNote;
  if (holidayText) $("#holidays").textContent = holidayText;
  else $("#holidays").hidden = true;

  $("#rating").textContent = SALON.reviews.rating;
  $("#ratingCounts").append(
    el("span", "", plural(SALON.reviews.ratingsCount, ["оценка", "оценки", "оценок"])),
    el("span", "", plural(SALON.reviews.reviewsCount, ["отзыв", "отзыва", "отзывов"]))
  );
  $("#mapLink").href = SALON.mapUrl;
  $("#reviewLink").href = REVIEWS_URL;

  // Форма доступна только при заданном HTTPS-адресе обработчика.
  const endpoint = String(WORKER_URL || "").trim();
  const configured = (() => {
    try {
      const url = new URL(endpoint);
      return url.protocol === "https:" && !url.username && !url.password;
    } catch { return false; }
  })();
  $("#orderCalls").hidden = configured;
  $("#itemNumbers").hidden = configured;
  $("#itemActions").hidden = !configured;
  $("#phones").closest(".contact").hidden = !configured;
  $("#booking").classList.toggle("by-phone", !configured);
  const tel = phone => "tel:+" + phone.replace(/\D/g, "");
  const headerPhone = $("#topPhone");
  if (SALON.phones[0]) {
    headerPhone.href = tel(SALON.phones[0]);
    headerPhone.setAttribute("aria-label", "Позвонить " + SALON.phones[0]);
    $("span", headerPhone).textContent = SALON.phones[0];
  } else headerPhone.hidden = true;
  SALON.phones.filter(Boolean).forEach((phone, index) => {
    const link = el("a", "", phone);
    link.href = tel(phone);
    link.setAttribute("aria-label", "Позвонить " + phone);
    if (configured) $("#phones").append(link.cloneNode(true));
    link.prepend(icon("phone"));
    link.className = index === 0 ? "btn" : "btn outline";
    $("#numbers").append(link);
    if (!configured) {
      $("#orderNumbers").append(link.cloneNode(true));
      $("#itemNumbers").append(link.cloneNode(true));
    }
  });

  // Меню и диалоги
  const burger = $("#burger"), nav = $("#nav");
  function menu(open) {
    nav.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    $("use", burger).setAttribute("href", open ? "#i-close" : "#i-menu");
  }
  burger.addEventListener("click", () => menu(!nav.classList.contains("open")));
  document.addEventListener("click", event => {
    if (nav.classList.contains("open") && !burger.contains(event.target)) menu(false);
  });
  document.addEventListener("focusin", event => {
    if (nav.classList.contains("open") && !event.target.closest("header")) menu(false);
  });
  matchMedia("(min-width:1000px)").addEventListener("change", () => menu(false));

  const viewer = $("#viewer"), detail = $("#detail"), calls = $("#calls");
  for (const dialog of $$("dialog")) {
    $(".dismiss", dialog).addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
    });
  }
  $$(".call").forEach(btn => btn.addEventListener("click", () => {
    if (detail.open) detail.close();
    calls.showModal();
  }));

  // Изображения. Пустая рамка автоматически исчезает при замене фото.
  function setPhoto(img, photo, animate = false) {
    const parent = img.parentElement;
    const unavailable = () => {
      parent.classList.add("empty");
      if (parent.matches("button")) parent.disabled = true;
    };
    parent.classList.remove("empty");
    if (parent.matches("button")) parent.disabled = false;
    img.onerror = unavailable;
    img.onload = () => {
      if (animate) {
        img.classList.remove("fresh");
        void img.offsetWidth;
        img.classList.add("fresh");
      }
    };
    img.alt = photo.alt;
    if (photo.file) img.src = photo.file;
    else unavailable();
  }
  const photos = [...SALON.photos, ...SALON.aboutPhotos];
  const heroCount = SALON.photos.length;
  let coverIndex = 0, viewIndex = 0;
  function showCover(index, animate = true) {
    coverIndex = wrapIndex(index, heroCount);
    setPhoto($("#hero"), photos[coverIndex], animate);
    $("#slideCount").textContent = pad(coverIndex + 1) + " / " + pad(heroCount);
  }
  function showFull(index) {
    viewIndex = wrapIndex(index, photos.length);
    const photo = photos[viewIndex];
    setPhoto($("#fullImg"), photo, true);
    $("#viewCount").textContent = pad(viewIndex + 1) + " / " + pad(photos.length);
    $("#photoCaption").textContent = photo.alt;
    if (!viewer.open) viewer.showModal();
  }
  function tile(photo, index) {
    const b = button("photo fallback", "Увеличить — " + photo.alt);
    const img = el("img");
    img.loading = "lazy";
    const zoom = el("span", "zoom");
    zoom.append(icon("zoom"));
    b.append(img, zoom);
    setPhoto(img, photo);
    b.addEventListener("click", () => showFull(index));
    return b;
  }
  showCover(0, false);
  photos.forEach((photo, i) => {
    if (i === 0) return;
    const grid = i < heroCount ? $("#photos") : $("#salonPhotos");
    grid.append(tile(photo, i));
  });
  $("#heroOpen").addEventListener("click", () => showFull(coverIndex));
  $$("[data-hero]").forEach(b => b.addEventListener("click", () => showCover(coverIndex + Number(b.dataset.hero))));
  $$("[data-view]").forEach(b => b.addEventListener("click", () => showFull(viewIndex + Number(b.dataset.view))));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      menu(false);
      burger.focus();
    }
    const direction = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!direction) return;
    if (viewer.open) showFull(viewIndex + direction);
    else if (event.target.closest(".frame")) showCover(coverIndex + direction);
  });
  function swipe(node, change) {
    let point;
    node.addEventListener("touchstart", event => {
      point = event.touches.length === 1 ? event.touches[0] : null;
    }, { passive: true });
    node.addEventListener("touchend", event => {
      if (!point) return;
      const dx = event.changedTouches[0].clientX - point.clientX;
      const dy = event.changedTouches[0].clientY - point.clientY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (event.cancelable) event.preventDefault();
        change(dx < 0 ? 1 : -1);
      }
      point = null;
    }, { passive: false });
  }
  swipe($("#heroOpen"), step => showCover(coverIndex + step));
  swipe($("#fullImg"), step => showFull(viewIndex + step));


  // Каждая карточка связана с товаром по id, в том числе при одинаковых названиях.
  const items = $("#items"), filters = $("#filters"), more = $("#more");
  let active = "all", expanded = false, currentProduct = null, selected = null;
  const limit = 6;
  function thumbnail(product) {
    const box = el("span", "thumb fallback");
    const img = el("img");
    img.loading = "lazy";
    box.append(img);
    setPhoto(img, { file: "images/catalog/" + product.id + ".jpg", alt: "" });
    return box;
  }
  function showProduct(product) {
    currentProduct = product;
    const body = $("#detailBody");
    const title = el("h3", "", product.name);
    title.id = "itemTitle";
    body.replaceChildren(thumbnail(product), title);
    const price = el("strong", "price", product.price);
    if (product.price) body.append(price);
    detail.showModal();
  }
  function productCard(product) {
    const row = button("product", "");
    row.setAttribute("aria-haspopup", "dialog");
    const text = el("span", "item-text");
    text.append(el("span", "", product.name));
    if (product.price) text.append(el("strong", "price", product.price));
    const plus = el("span", "item-open");
    plus.append(icon("plus"));
    row.append(thumbnail(product), text, plus);
    row.addEventListener("click", () => showProduct(product));
    return row;
  }
  function renderCatalog(focusFirstAdded = false) {
    const rows = active === "all" ? [...SALON.products] :
      SALON.products.filter(p => p.groups.includes(active));
    if (active === "all") {
      const order = new Map(SALON.firstProducts.map((id, i) => [id, i]));
      rows.sort((a, b) => (order.get(a.id) ?? Infinity) - (order.get(b.id) ?? Infinity));
    }
    const visible = expanded ? rows : rows.slice(0, limit);
    items.replaceChildren(...visible.map(productCard));
    if (focusFirstAdded) items.children[limit]?.focus({ preventScroll: true });
    $("#catalogCount").textContent = plural(rows.length, ["позиция", "позиции", "позиций"]);
    $$("#filters button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.group === active)));
    more.hidden = limit >= rows.length;
    more.setAttribute("aria-expanded", String(expanded));
    $("span", more).textContent = expanded ? "Свернуть каталог" : "Показать все " + rows.length;
    items.classList.remove("fresh");
    void items.offsetWidth;
    items.classList.add("fresh");
  }
  Object.entries({ all: "Все", ...SALON.categories }).forEach(([key, name]) => {
    const tab = button("", "");
    tab.textContent = name;
    tab.dataset.group = key;
    tab.setAttribute("aria-controls", "items");
    tab.addEventListener("click", () => {
      active = key;
      expanded = false;
      renderCatalog();
    });
    filters.append(tab);
  });
  more.addEventListener("click", () => {
    expanded = !expanded;
    renderCatalog(expanded);
    if (!expanded) {
      $("#filters button").focus({ preventScroll: true });
      $("#catalog").scrollIntoView();
    }
  });
  renderCatalog();

  // Форма. Адрес задаётся один раз в config.js.
  const form = $("#request"), submit = $("#submit"), feedback = $("#feedback");
  const nameInput = $("#name"), phoneInput = $("#phone"), commentInput = $("#comment");
  let busy = false;
  form.hidden = !configured;
  submit.disabled = !configured;
  function report(message = "", error = false) {
    feedback.textContent = message;
    feedback.classList.toggle("problem", error);
  }
  function selectProduct(product) {
    selected = product;
    $("#picked").hidden = !selected;
    const chosen = $("#chosen");
    chosen.replaceChildren();
    if (product) {
      chosen.textContent = [product.name, product.price].filter(Boolean).join(" · ");
    }
    report();
  }
  $("#choose").addEventListener("click", () => {
    detail.close();
    if (!busy) selectProduct(currentProduct);
    $("#booking").scrollIntoView({ block: "start" });
    if (!busy) nameInput.focus({ preventScroll: true });
  });
  $("#remove").addEventListener("click", () => {
    selectProduct(null);
    nameInput.focus({ preventScroll: true });
  });
  function fieldError(input, message) {
    const box = $("#" + input.id + "Error");
    box.hidden = !message;
    box.textContent = message;
    input.setAttribute("aria-invalid", String(Boolean(message)));
  }
  function validPhone(value) {
    if (!/^\+?[0-9\s().\-‒–—]+$/.test(value)) return false;
    const digits = value.replace(/\D/g, "");
    if (value.startsWith("+7")) return digits.length === 11;
    if (value.startsWith("+")) return digits.length >= 8 && digits.length <= 15;
    return digits.length === 10 || /^[78]\d{10}$/.test(digits);
  }
  form.addEventListener("input", e => {
    if (e.target === nameInput || e.target === phoneInput) fieldError(e.target, "");
    report();
  });
  function setBusy(state) {
    busy = state;
    [submit, $("#choose"), $("#remove")].forEach(b => b.disabled = busy);
    [nameInput, phoneInput, commentInput].forEach(input => input.readOnly = busy);
    form.setAttribute("aria-busy", String(busy));
  }
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!configured || busy) return;
    report();
    const name = nameInput.value.trim(), phone = phoneInput.value.trim();
    const valid = validPhone(phone);
    fieldError(nameInput, name ? "" : "Введите имя.");
    fieldError(phoneInput, valid ? "" : "Проверьте номер телефона и код страны.");
    if (!name || !valid) {
      (!name ? nameInput : phoneInput).focus();
      return;
    }
    const data = { name, phone, comment: commentInput.value.trim() };
    if (selected) Object.assign(data, { product: selected.name, price: selected.price, productId: selected.id });
    setBusy(true);
    let timer;
    try {
      report("Отправляем заявку…");
      const controller = new AbortController();
      timer = setTimeout(() => controller.abort(), 15000);
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        credentials: "omit", signal: controller.signal, body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error("HTTP " + response.status);
      const result = await response.text();
      if (result.trim()) {
        const payload = JSON.parse(result);
        if (!payload || payload.error || payload.ok === false || payload.success === false) throw new Error("Rejected");
      }
      form.reset();
      selectProduct(null);
      report("Заявка отправлена. Подтвердите детали заказа с салоном.");
    } catch {
      report("Не удалось подтвердить отправку. Ваши данные остались в форме. Позвоните в салон или попробуйте ещё раз.", true);
    } finally {
      clearTimeout(timer);
      setBusy(false);
    }
  });

  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add("arrive");
        observer.unobserve(entry.target);
      }
    });
    $$(".section-title,.about-copy,.review-layout").forEach(node => observer.observe(node));
  }
})();
