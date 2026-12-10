(() => {
  "use strict";

  const cfg = window.SITE_CONFIG || {};
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[ch]));

  const clean = (value) => String(value ?? "").trim();

  /* ---------- Телефон и ссылки ---------- */
  let digits = clean(cfg.phone).replace(/\D/g, "");
  if (digits.length === 10) digits = `7${digits}`;
  if (digits.startsWith("8")) digits = `7${digits.slice(1)}`;

  const telUrl = digits ? `tel:+${digits}` : "";

  const waValue = clean(cfg.whatsapp);
  const waHref = waValue
    ? (/^https?:\/\//i.test(waValue) ? waValue : `https://wa.me/${waValue.replace(/\D/g, "")}`)
    : (digits ? `https://wa.me/${digits}` : "");

  const tgValue = clean(cfg.telegram);
  const tgHref = tgValue
    ? (/^https?:\/\//i.test(tgValue) ? tgValue : `https://t.me/${tgValue.replace(/^@/, "")}`)
    : "";

  const links = {
    phone: telUrl,
    whatsapp: waHref,
    telegram: tgHref,
    route: clean(cfg.routeUrl),
    yandex: clean(cfg.yandexMapsUrl),
    twogis: clean(cfg.twogisUrl)
  };

  window.SiteData = {
    config: cfg,
    digits,
    telUrl,
    whatsappUrl: waHref,
    telegramUrl: tgHref,
    links
  };

  /* ---------- Текстовые данные и заглушки ---------- */
  const values = {
    brand: cfg.brand,
    address: cfg.address,
    phone: cfg.phone,
    hours: cfg.hours,
    sunday: cfg.sunday
  };

  $$("[data-field]").forEach((el) => {
    const value = clean(values[el.dataset.field]);
    if (value) {
      el.textContent = value;
      el.classList.add("is-filled");
      el.classList.remove("is-empty");
    } else {
      el.classList.add("is-empty");
    }
  });

  /* ---------- Ссылки ---------- */
  $$("[data-link]").forEach((el) => {
    const kind = el.dataset.link;
    const url = links[kind];
    const fallback = el.dataset.fallback;

    if (url) {
      el.setAttribute("href", url);
      el.classList.add("is-filled");
      el.classList.remove("is-empty");
      el.removeAttribute("aria-disabled");
      el.removeAttribute("title");

      if (kind === "phone") {
        el.removeAttribute("target");
        el.removeAttribute("rel");
      } else {
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener");
      }
    } else {
      if (fallback) {
        el.setAttribute("href", fallback);
        el.removeAttribute("aria-disabled");
      } else {
        el.removeAttribute("href");
        el.setAttribute("aria-disabled", "true");
        const label = el.textContent.replace(/\s+/g, " ").trim();
        if (label) el.setAttribute("aria-label", `${label} — ссылка появится после настройки`);
      }
      el.classList.add("is-empty");
      el.classList.remove("is-filled");
      el.title = "Ссылка появится после настройки";
    }
  });

  /* ---------- Рейтинг ---------- */
  const rating = cfg.rating || {};
  const ratingValue = clean(rating.value);

  if (ratingValue) {
    const ratingNum = Math.max(0, Math.min(5, Math.round(parseFloat(ratingValue.replace(",", ".")) || 0)));
    const starsHtml = Array.from({ length: 5 }, (_, index) =>
      `<svg class="icon${index < ratingNum ? " is-filled" : ""}" aria-hidden="true"><use href="#i-star"/></svg>`
    ).join("");

    $$("[data-rating-value]").forEach((el) => el.textContent = ratingValue);
    $$("[data-rating-stars]").forEach((el) => { el.innerHTML = starsHtml; });
    $$("[data-rating-count]").forEach((el) => {
      el.textContent = [clean(rating.count), clean(rating.source)].filter(Boolean).join(" · ");
    });
    $$(".rating-summary, .footer-rating").forEach((el) => el.classList.remove("is-empty"));

    const ratingUrl = clean(rating.url);
    if (ratingUrl) {
      const footerRating = $(".footer-rating");
      if (footerRating) {
        footerRating.setAttribute("href", ratingUrl);
        footerRating.setAttribute("target", "_blank");
        footerRating.setAttribute("rel", "noopener");
      }
    }
  }

  /* ---------- Отзывы ---------- */
  const reviews = Array.isArray(cfg.reviews) ? cfg.reviews.filter((item) => item && clean(item.text)) : [];
  const reviewGrid = $(".review-grid");

  if (reviewGrid && reviews.length) {
    reviewGrid.innerHTML = reviews.map((item, index) => {
      const score = Math.max(1, Math.min(5, Number(item.rating) || 5));
      const featured = index === 0 || item.featured === true;
      const meta = [clean(item.date), clean(item.source)].filter(Boolean).map(esc).join(", ");
      const stars = Array.from({ length: 5 }, (_, starIndex) =>
        `<svg class="icon${starIndex < score ? " is-filled" : ""}" aria-hidden="true"><use href="#i-star"/></svg>`
      ).join("");

      return `<blockquote class="review${featured ? " review--featured" : ""}">
        <div class="review-stars" role="img" aria-label="Оценка ${score} из 5">${stars}</div>
        <p>${esc(item.text)}</p>
        <footer>${esc(clean(item.author) || "Клиент")}${meta ? `<span>${meta}</span>` : ""}</footer>
      </blockquote>`;
    }).join("");
  }

  /* ---------- Фотографии ---------- */
  const photos = Array.isArray(cfg.photos) ? cfg.photos.filter((item) => item && clean(item.src)) : [];
  const photoGrid = $(".photo-grid");

  if (photoGrid && photos.length) {
    photoGrid.dataset.count = String(photos.length);
    photoGrid.innerHTML = photos.map((item) => {
      const title = clean(item.title) || "Фотография";
      const caption = clean(item.caption);
      return `<figure class="photo" data-lightbox data-caption="${esc(clean(item.alt) || caption || title)}">
        <img src="${esc(item.src)}" alt="${esc(clean(item.alt) || title)}" loading="lazy" decoding="async">
        <figcaption><strong>${esc(title)}</strong>${caption ? `<span>${esc(caption)}</span>` : ""}</figcaption>
      </figure>`;
    }).join("");
  }

  /* ---------- Карта ---------- */
  const mapUrl = clean(cfg.mapEmbedUrl);
  if (mapUrl) {
    const mapCard = $(".map-card");
    if (mapCard) {
      const iframe = document.createElement("iframe");
      iframe.src = mapUrl;
      iframe.title = "Карта проезда";
      iframe.loading = "lazy";
      iframe.allowFullscreen = true;
      mapCard.prepend(iframe);
      $(".map-placeholder", mapCard)?.remove();
      mapCard.classList.add("has-map");
    }
  }

  /* ---------- Микроразметка ---------- */
  if (document.querySelector(".legal-page")) return;

  const pad = (value) => String(value).padStart(2, "0");
  const openHour = Number.isFinite(Number(cfg.openHour)) ? Number(cfg.openHour) : 9;
  const closeHour = Number.isFinite(Number(cfg.closeHour)) ? Number(cfg.closeHour) : 22;
  const week = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  if (cfg.sundayClosed === false) week.push("Sunday");

  const data = {
    "@context": "https://schema.org",
    "@type": "AutoRepair",
    name: clean(cfg.brand) || "Шиномонтаж",
    description: "Шиномонтаж: сезонная смена шин, балансировка, ремонт проколов, правка дисков и хранение колёс.",
    priceRange: "₽₽",
    openingHoursSpecification: [{
      "@type": "OpeningHoursSpecification",
      dayOfWeek: week,
      opens: `${pad(openHour)}:00`,
      closes: `${pad(closeHour)}:00`
    }]
  };

  if (clean(cfg.address)) {
    data.address = {
      "@type": "PostalAddress",
      streetAddress: clean(cfg.address),
      addressCountry: "RU"
    };
  }
  if (clean(cfg.phone)) data.telephone = clean(cfg.phone);

  const sameAs = [clean(cfg.yandexMapsUrl), clean(cfg.twogisUrl)].filter(Boolean);
  if (sameAs.length) data.sameAs = sameAs;
  if (clean(cfg.yandexMapsUrl)) data.hasMap = clean(cfg.yandexMapsUrl);

  const ld = document.createElement("script");
  ld.type = "application/ld+json";
  ld.textContent = JSON.stringify(data);
  document.head.appendChild(ld);
})();
