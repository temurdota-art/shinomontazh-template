(() => {
  "use strict";

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  /* ---------- Год в подвале ---------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Тень у шапки и прогресс чтения ---------- */
  const header = $(".site-header");
  const progressBar = $(".scroll-progress span");
  if (header) {
    let frame = 0;
    const updateHeader = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
      if (progressBar) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        progressBar.style.transform = `scaleX(${ratio})`;
      }
      frame = 0;
    };
    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(updateHeader);
    };
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    updateHeader();
  }

  /* ---------- Появление блоков при прокрутке ---------- */
  const revealItems = [
    ...$$(".section-head").map((el) => ({ el, cls: "reveal" })),
    ...$$(".proof-grid, .service-list, .price-grid, .price-note, .cta-line, .rating-summary, .process-list, .photo-grid, .review-grid, .faq-list, .contacts-grid, .final-cta-inner")
      .map((el) => ({ el, cls: "reveal-group" }))
  ];

  if (revealItems.length) {
    revealItems.forEach(({ el, cls }) => el.classList.add(cls));

    if ("IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });

      revealItems.forEach(({ el }) => revealObserver.observe(el));
    } else {
      revealItems.forEach(({ el }) => el.classList.add("is-visible"));
    }
  }

  /* ---------- Колёса выезжают в секции услуг ---------- */
  const decorSections = $$(".services");
  if (decorSections.length) {
    if ("IntersectionObserver" in window) {
      const decorObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-inview");
            decorObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
      decorSections.forEach((el) => decorObserver.observe(el));
    } else {
      decorSections.forEach((el) => el.classList.add("is-inview"));
    }
  }

  /* ---------- Протекторы раскатываются при показе раздела ---------- */
  const treadSections = $$(".prices, .process, .gallery, .reviews, .faq, .contacts");
  treadSections.forEach((section) => {
    const decor = document.createElement("div");
    decor.className = "tread-decor";
    decor.setAttribute("aria-hidden", "true");
    decor.innerHTML = '<span class="tread-strip tread-strip--left"></span><span class="tread-strip tread-strip--right"></span>';
    section.prepend(decor);
  });

  if (treadSections.length) {
    const startTread = (section) => section.querySelector(".tread-decor").classList.add("is-inview");
    if ("IntersectionObserver" in window) {
      const treadObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            startTread(entry.target);
            treadObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
      treadSections.forEach((el) => treadObserver.observe(el));
    } else {
      treadSections.forEach(startTread);
    }
  }

  /* ---------- Активный раздел в меню ---------- */
  const navLinks = $$('.site-nav > a[href^="#"]');
  const spySections = navLinks
    .map((link) => ({ link, section: document.querySelector(link.getAttribute("href")) }))
    .filter((item) => item.section);

  if (spySections.length && header) {
    let spyFrame = 0;
    const updateSpy = () => {
      const line = header.getBoundingClientRect().bottom + 90;
      let current = null;
      spySections.forEach((item) => {
        if (item.section.getBoundingClientRect().top <= line) current = item;
      });
      spySections.forEach((item) => {
        const active = item === current;
        item.link.classList.toggle("is-active", active);
        if (active) item.link.setAttribute("aria-current", "true");
        else item.link.removeAttribute("aria-current");
      });
      spyFrame = 0;
    };
    const requestSpy = () => {
      if (!spyFrame) spyFrame = window.requestAnimationFrame(updateSpy);
    };
    window.addEventListener("scroll", requestSpy, { passive: true });
    window.addEventListener("resize", requestSpy);
    updateSpy();
  }

  /* ---------- Мобильное меню ---------- */
  const burger = $(".burger");
  const nav = $("#siteNav");
  const scrim = $(".nav-scrim");
  const body = document.body;

  const setNav = (open) => {
    body.classList.toggle("nav-open", open);
    if (burger) {
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    }
    if (scrim) scrim.hidden = !open;
  };

  if (burger && nav) {
    burger.addEventListener("click", () => setNav(!body.classList.contains("nav-open")));
    scrim?.addEventListener("click", () => setNav(false));
    $$("a", nav).forEach((link) => link.addEventListener("click", () => setNav(false)));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && body.classList.contains("nav-open")) setNav(false);
    });
    const desktopNav = window.matchMedia("(min-width: 961px)");
    desktopNav.addEventListener("change", (event) => {
      if (event.matches) setNav(false);
    });
  }

  /* ---------- Статус «открыто / закрыто» ---------- */
  const statusEls = $$("[data-status]");
  const siteConfig = window.SITE_CONFIG || {};
  const openHour = Number.isFinite(Number(siteConfig.openHour)) ? Number(siteConfig.openHour) : 9;
  const closeHour = Number.isFinite(Number(siteConfig.closeHour)) ? Number(siteConfig.closeHour) : 22;
  const sundayClosed = siteConfig.sundayClosed !== false;
  const pad = (value) => String(value).padStart(2, "0");

  const updateOpenStatus = () => {
    let hours = openHour;
    let minutes = 0;
    let day = new Date().getDay();

    try {
      const options = {
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23"
      };
      if (siteConfig.timezone) options.timeZone = siteConfig.timezone;

      const parts = new Intl.DateTimeFormat("en-US", options).formatToParts(new Date());
      hours = Number(parts.find((part) => part.type === "hour")?.value ?? openHour);
      minutes = Number(parts.find((part) => part.type === "minute")?.value ?? 0);
      const weekday = parts.find((part) => part.type === "weekday")?.value ?? "";
      const index = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(weekday);
      if (index >= 0) day = index;
    } catch (error) {
      const now = new Date();
      hours = now.getHours();
      minutes = now.getMinutes();
      day = now.getDay();
    }

    const total = hours * 60 + minutes;
    const isSunday = day === 0;
    const isOpen = (!isSunday || !sundayClosed)
      && total >= openHour * 60
      && total < closeHour * 60;

    const openLabel = `${pad(openHour)}:00`;
    const closeLabel = `${pad(closeHour)}:00`;

    let text = `Открыто до ${closeLabel}`;
    if (!isOpen) {
      if (isSunday && sundayClosed) {
        text = `Закрыто до пн ${openLabel}`;
      } else if (total < openHour * 60) {
        text = `Закрыто до ${openLabel}`;
      } else if (day === 6 && sundayClosed) {
        text = `Закрыто до пн ${openLabel}`;
      } else {
        text = `Закрыто до ${openLabel}`;
      }
    }

    statusEls.forEach((el) => {
      el.dataset.state = isOpen ? "open" : "closed";
      const label = $("[data-status-text]", el);
      if (label) label.textContent = text;
    });
  };

  if (statusEls.length) {
    updateOpenStatus();
    window.setInterval(updateOpenStatus, 60000);
  }

  /* ---------- Форма записи ---------- */
  const form = $("#bookingForm");
  if (form) {
    const nameInput = $("#name");
    const phoneInput = $("#phone");
    const serviceSelect = $("#service");
    const success = $("#formSuccess");
    const waFallback = $("#waFallback");
    const resetBtn = $("#formReset");
    const submitLabel = $("[data-submit-label]");
    const transportNote = $("[data-transport-note]");
    const successTitle = $("[data-success-title]");
    const successText = $("[data-success-text]");
    const waBase = window.SiteData?.whatsappUrl || "";

    if (waBase) {
      if (submitLabel) submitLabel.textContent = "Отправить в WhatsApp";
      if (transportNote) transportNote.textContent = "Откроется WhatsApp с готовым сообщением — останется нажать «Отправить».";
    } else if (transportNote) {
      transportNote.textContent = "Отправка заявки появится после настройки мессенджера.";
    }

    const showSuccess = () => {
      form.classList.add("is-sent");
      if (success) {
        success.hidden = false;
        success.focus({ preventScroll: true });
        success.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    };

    const setError = (input, message) => {
      if (!input) return;
      const field = input.closest(".field");
      field?.classList.toggle("has-error", Boolean(message));
      input.setAttribute("aria-invalid", message ? "true" : "false");
      const errorEl = document.getElementById(`${input.id}Error`);
      if (errorEl) errorEl.textContent = message;
    };

    const formatPhone = (raw) => {
      let digits = String(raw).replace(/\D/g, "");
      if (!digits) return "";
      if (digits[0] === "8") digits = `7${digits.slice(1)}`;
      if (digits[0] !== "7") digits = `7${digits}`;
      digits = digits.slice(0, 11);

      let result = "+7";
      if (digits.length > 1) result += ` (${digits.slice(1, 4)}`;
      if (digits.length >= 5) result += `) ${digits.slice(4, 7)}`;
      if (digits.length >= 8) result += `-${digits.slice(7, 9)}`;
      if (digits.length >= 10) result += `-${digits.slice(9, 11)}`;
      return result;
    };

    [nameInput, phoneInput].forEach((input) => {
      if (input) input.setAttribute("aria-describedby", `${input.id}Error`);
    });

    phoneInput?.addEventListener("input", () => {
      phoneInput.value = formatPhone(phoneInput.value);
      if (phoneInput.value.replace(/\D/g, "").length === 11) setError(phoneInput, "");
    });

    nameInput?.addEventListener("input", () => {
      if (nameInput.value.trim().length >= 2) setError(nameInput, "");
    });

    const validate = () => {
      let firstInvalid = null;

      if (!nameInput || nameInput.value.trim().length < 2) {
        setError(nameInput, "Пожалуйста, укажите имя");
        firstInvalid = firstInvalid || nameInput;
      } else {
        setError(nameInput, "");
      }

      const digits = (phoneInput?.value || "").replace(/\D/g, "");
      if (digits.length !== 11 || !digits.startsWith("7")) {
        setError(phoneInput, "Введите телефон в формате +7 (XXX) XXX-XX-XX");
        firstInvalid = firstInvalid || phoneInput;
      } else {
        setError(phoneInput, "");
      }

      return firstInvalid;
    };

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const firstInvalid = validate();
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const name = nameInput ? nameInput.value.trim() : "";
      const phone = phoneInput ? phoneInput.value.trim() : "";
      const service = serviceSelect ? serviceSelect.value : "";

      const message = [
        "Здравствуйте! Хочу записаться в шиномонтаж.",
        "",
        `Имя: ${name}`,
        `Телефон: ${phone}`,
        `Услуга: ${service}`,
        "",
        "Подскажите, пожалуйста, удобное время."
      ].join("\n");

      const url = waBase
        ? `${waBase}${waBase.includes("?") ? "&" : "?"}text=${encodeURIComponent(message)}`
        : "";

      if (!url) {
        if (successTitle) successTitle.textContent = "Форма готова";
        if (successText) successText.textContent = "Данные никуда не отправлены: на сайте ещё не указан WhatsApp. Добавьте номер в js/site-config.js — и заявки начнут уходить в мессенджер.";
        if (waFallback) waFallback.hidden = true;
        showSuccess();
        return;
      }

      if (waFallback) {
        waFallback.href = url;
        waFallback.hidden = false;
      }
      if (successTitle) successTitle.textContent = "Почти готово";
      if (successText) successText.textContent = "Мы открыли WhatsApp с вашим сообщением — останется нажать «Отправить».";

      const link = document.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener";
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      link.remove();

      showSuccess();
    });

    resetBtn?.addEventListener("click", () => {
      form.reset();
      if (phoneInput) phoneInput.value = "";
      [nameInput, phoneInput].forEach((input) => setError(input, ""));
      form.classList.remove("is-sent");
      if (success) success.hidden = true;
      nameInput?.focus();
    });

    /* ---------- Подстановка услуги и фокус при переходе к форме ---------- */
    const desktop = window.matchMedia("(min-width: 961px)");

    const setService = (value) => {
      if (!serviceSelect || !value) return;
      const option = Array.from(serviceSelect.options).find((item) => item.value === value);
      if (option) serviceSelect.value = value;
    };

    $$('a[href="#zapis"]').forEach((link) => {
      link.addEventListener("click", () => {
        if (link.dataset.service) setService(link.dataset.service);
        if (desktop.matches) {
          window.setTimeout(() => nameInput?.focus({ preventScroll: true }), 480);
        }
      });
    });
  }

  /* ---------- Галерея: лайтбокс ---------- */
  const lightbox = $("#lightbox");
  if (lightbox) {
    const lightboxImg = $("#lightboxImage");
    const lightboxCaption = $("#lightboxCaption");
    const closeBtn = $(".lightbox-close", lightbox);

    const openLightbox = (figure) => {
      const source = $("img", figure);
      if (!source || !lightboxImg) return;
      lightboxImg.src = source.currentSrc || source.src;
      lightboxImg.alt = source.alt || "";
      if (lightboxCaption) lightboxCaption.textContent = figure.dataset.caption || "";
      if (typeof lightbox.showModal === "function") {
        lightbox.showModal();
      } else {
        lightbox.setAttribute("open", "");
      }
    };

    $$("[data-lightbox]").forEach((figure) => {
      const captionText = ($("figcaption", figure)?.innerText || figure.dataset.caption || "фотография мастерской").replace(/\s+/g, " ").trim();
      figure.setAttribute("tabindex", "0");
      figure.setAttribute("role", "button");
      figure.setAttribute("aria-label", `${captionText}. Открыть фото`);
      figure.addEventListener("click", () => openLightbox(figure));
      figure.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openLightbox(figure);
        }
      });
    });

    closeBtn?.addEventListener("click", () => lightbox.close());
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) lightbox.close();
    });
  }
})();
