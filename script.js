const data = window.siteData;

const qs = (selector, root = document) => root.querySelector(selector);
const qsa = (selector, root = document) => [...root.querySelectorAll(selector)];

function renderServices() {
  qs("[data-services]").innerHTML = data.services
    .map(
      (item) => `
        <article class="service-card reveal">
          <img src="${item.image}" alt="${item.title}">
          <div>
            <h3>${item.title}</h3>
            <p>${item.text}</p>
          </div>
        </article>
      `,
    )
    .join("");
}

function renderFilters() {
  qs("[data-filters]").innerHTML = data.filters
    .map(
      (item, index) => `
        <button type="button" class="${index === 0 ? "active" : ""}" data-filter="${item.value}">
          ${item.label}
        </button>
      `,
    )
    .join("");
}

function renderGallery(filter = "all") {
  const items = data.gallery.filter((item) => filter === "all" || item.category === filter);
  qs("[data-gallery]").innerHTML = items
    .map(
      (item) => `
        <button class="gallery-item ${item.shape} reveal" type="button" data-lightbox-src="${item.image}" data-lightbox-alt="${item.title}">
          <img src="${item.image}" alt="${item.title}">
          <span>${item.title}</span>
        </button>
      `,
    )
    .join("");

  observeRevealItems();
}

function renderPrices() {
  qs("[data-prices]").innerHTML = data.prices
    .map(
      (item) => `
        <article class="price-card ${item.featured ? "featured" : ""} reveal">
          <h3>${item.title}</h3>
          <p>${item.price}</p>
          <ul>
            ${item.items.map((service) => `<li>${service}</li>`).join("")}
          </ul>
          <a href="#contacts">${item.featured ? "Обсудить съемку" : "Записаться"}</a>
        </article>
      `,
    )
    .join("");
}

function renderSteps() {
  qs("[data-steps]").innerHTML = data.steps
    .map(
      ([number, title, text]) => `
        <article class="reveal">
          <span>${number}</span>
          <h3>${title}</h3>
          <p>${text}</p>
        </article>
      `,
    )
    .join("");
}

function renderAudience() {
  qs("[data-audience]").innerHTML = data.audience
    .map(
      ([title, text]) => `
        <article class="reveal">
          <h3>${title}</h3>
          <p>${text}</p>
        </article>
      `,
    )
    .join("");
}

function renderFaq() {
  qs("[data-faq]").innerHTML = data.faq
    .map(
      ([question, answer]) => `
        <details>
          <summary>${question}</summary>
          <p>${answer}</p>
        </details>
      `,
    )
    .join("");
}

function initFilters() {
  qs("[data-filters]").addEventListener("click", (event) => {
    const button = event.target.closest("[data-filter]");
    if (!button) return;

    qsa("[data-filter]").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    renderGallery(button.dataset.filter);
  });
}

function initLightbox() {
  const lightbox = qs("[data-lightbox]");
  const image = qs("[data-lightbox-image]");

  document.addEventListener("click", (event) => {
    const item = event.target.closest("[data-lightbox-src]");
    if (!item) return;

    image.src = item.dataset.lightboxSrc;
    image.alt = item.dataset.lightboxAlt;
    lightbox.hidden = false;
    document.body.classList.add("no-scroll");
  });

  const close = () => {
    lightbox.hidden = true;
    image.src = "";
    document.body.classList.remove("no-scroll");
  };

  qs("[data-lightbox-close]").addEventListener("click", close);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !lightbox.hidden) close();
  });
}

function initMenu() {
  const toggle = qs("[data-menu-toggle]");
  const closeButton = qs("[data-menu-close]");
  const nav = qs("[data-nav]");

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
    nav.setAttribute("aria-hidden", String(!isOpen));
    document.body.classList.toggle("no-scroll", isOpen);
  });

  closeButton.addEventListener("click", () => {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    nav.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
  });

  nav.addEventListener("click", (event) => {
    if (!event.target.closest("a")) return;
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    nav.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !nav.classList.contains("open")) return;
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    nav.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
  });
}

function initForm() {
  qs(".contact-form").addEventListener("submit", (event) => {
    event.preventDefault();
    qs("[data-form-note]").textContent = "Заявка подготовлена. На следующем этапе подключим отправку в Telegram или email.";
    event.currentTarget.reset();
  });
}

let revealObserver;

function observeRevealItems() {
  if (!revealObserver) return;
  qsa(".reveal:not(.is-visible)").forEach((item) => revealObserver.observe(item));
}

function initScrollEffects() {
  const progress = qs("[data-scroll-progress]");
  const parallaxItems = qsa("[data-parallax]");

  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16, rootMargin: "0px 0px -8% 0px" },
  );

  const update = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    progress.style.setProperty("--scroll-progress", `${Math.min(ratio * 100, 100)}%`);

    parallaxItems.forEach((item) => {
      const speed = Number(item.dataset.parallax || 0);
      const rect = item.getBoundingClientRect();
      const viewportOffset = rect.top + rect.height / 2 - window.innerHeight / 2;
      item.style.setProperty("--parallax-y", `${viewportOffset * speed}px`);
    });
  };

  observeRevealItems();
  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
}

function initHeroSlider() {
  const image = qs("[data-hero-image]");
  const current = qs("[data-hero-current]");
  const slides = data.gallery.slice(0, 4).map((item) => item.image);
  let index = 0;

  if (!image || !current || slides.length < 2) return;

  window.setInterval(() => {
    index = (index + 1) % slides.length;
    image.classList.add("is-changing");
    window.setTimeout(() => {
      image.src = slides[index];
      current.textContent = String(index + 1).padStart(2, "0");
      image.classList.remove("is-changing");
    }, 280);
  }, 4800);
}

renderServices();
renderFilters();
renderGallery();
renderPrices();
renderSteps();
renderAudience();
renderFaq();
initFilters();
initLightbox();
initMenu();
initForm();
initScrollEffects();
initHeroSlider();
