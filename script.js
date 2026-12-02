
// ==========================================
// NAVIGATION & CONTACT
// ==========================================

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const contactPanel = document.getElementById("contactPanel");
const contactBackdrop = document.getElementById("contactBackdrop");
const contactClose = document.getElementById("contactClose");
const contactTriggers = document.querySelectorAll(".contact-trigger");
const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const mainContent = document.getElementById("mainContent");
const brand = document.querySelector(".brand");

const mobileScreen = matchMedia("(max-width: 700px)");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

let contactIsOpen = false;
let previousFocus = null;

// ==========================================
// HELPERS
// ==========================================

const clamp = value => Math.max(0, Math.min(1, value));

function smoothstep(value) {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
}

function onFrame(callback) {
  let pending = false;

  return () => {
    if (pending) return;

    pending = true;

    requestAnimationFrame(() => {
      try {
        callback();
      } finally {
        pending = false;
      }
    });
  };
}

// ==========================================
// MOBILE MENU
// ==========================================

function closeMenu() {
  menuToggle?.classList.remove("is-open");
  navLinks?.classList.remove("is-open");
  menuToggle?.setAttribute("aria-expanded", "false");
  menuToggle?.setAttribute("aria-label", "Open navigation");
}

function toggleMenu() {
  if (!navLinks || !menuToggle) return;

  if (contactIsOpen) closeContact(false);

  const isOpen = navLinks.classList.toggle("is-open");

  menuToggle.classList.toggle("is-open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));

  menuToggle.setAttribute(
    "aria-label",
    isOpen ? "Close navigation" : "Open navigation"
  );
}

menuToggle?.addEventListener("click", toggleMenu);

// ==========================================
// CONTACT WINDOW
// ==========================================

function openContact(trigger) {
  if (!contactPanel) return;

  if (contactIsOpen) {
    closeContact();
    return;
  }

  previousFocus = trigger;

  closeMenu();

  contactIsOpen = true;

  document.body.classList.add("contact-open");

  contactPanel.inert = false;
  contactPanel.setAttribute("aria-hidden", "false");
  contactPanel.classList.add("is-open");

  contactBackdrop?.classList.add("is-open");

  if (mainContent) mainContent.inert = true;

  contactTriggers.forEach(button => {
    button.setAttribute("aria-expanded", "true");
  });

  if (formStatus) formStatus.textContent = "";

  contactClose?.focus({ preventScroll: true });
}

function closeContact(restoreFocus = true) {
  if (!contactIsOpen || !contactPanel) return;

  contactIsOpen = false;

  document.body.classList.remove("contact-open");

  if (mainContent) mainContent.inert = false;

  contactPanel.classList.remove("is-open");
  contactBackdrop?.classList.remove("is-open");

  contactTriggers.forEach(button => {
    button.setAttribute("aria-expanded", "false");
  });

  if (restoreFocus) {
    const desktopContact = document.querySelector(".nav-contact");

    const target = mobileScreen.matches
      ? menuToggle
      : previousFocus?.getClientRects().length
        ? previousFocus
        : desktopContact;

    target?.focus({ preventScroll: true });

  } else if (contactPanel.contains(document.activeElement)) {
    document.activeElement.blur();
  }

  contactPanel.inert = true;
  contactPanel.setAttribute("aria-hidden", "true");
}

contactTriggers.forEach(trigger => {
  trigger.addEventListener("click", () => openContact(trigger));
});

contactClose?.addEventListener("click", () => closeContact());
contactBackdrop?.addEventListener("click", () => closeContact());

navLinks?.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    closeMenu();
    closeContact(false);
  });
});

brand?.addEventListener("click", () => {
  closeMenu();
  closeContact(false);
});

document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;

  if (contactIsOpen) {
    closeContact();
  } else if (navLinks?.classList.contains("is-open")) {
    closeMenu();
    menuToggle?.focus();
  }
});

mobileScreen.addEventListener("change", closeMenu);

// ==========================================
// CONTACT FORM
// ==========================================

const FORM_ENDPOINT = "";

contactForm?.addEventListener("submit", async event => {
  event.preventDefault();

  if (!contactForm.reportValidity() || !formStatus) return;

  const submitButton = contactForm.querySelector(".contact-submit");

  if (!FORM_ENDPOINT) {
    formStatus.textContent =
      "Preview mode. Email delivery is not connected yet.";
    return;
  }

  if (!submitButton) return;

  submitButton.disabled = true;
  submitButton.textContent = "Sending...";
  formStatus.textContent = "";

  try {
    const response = await fetch(FORM_ENDPOINT, {
      method: "POST",
      body: new FormData(contactForm),
      headers: {
        Accept: "application/json"
      }
    });

    if (!response.ok) {
      throw new Error("Message could not be sent.");
    }

    contactForm.reset();

    formStatus.textContent =
      "Thank you. I'll be in touch soon.";

  } catch {
    formStatus.textContent =
      "Your message could not be sent. Please try again.";

  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Send message";
  }
});

// ==========================================
// PHOTOGRAPHIC FEED
// ==========================================

(() => {
  const work = document.getElementById("work");
  const grid = document.getElementById("feedGrid");

  if (!work || !grid) return;

  const photos = [...grid.querySelectorAll(".feed-photo")];

  const formation = [
    [-160, -60, -5],
    [10, -95, 2],
    [160, -55, 5],
    [-190, 15, -4],
    [0, 45, 0],
    [190, 15, 4],
    [-150, 110, -3],
    [-5, 145, 2],
    [150, 110, 3]
  ];

  function sizeGrid() {
    const styles = getComputedStyle(work);
    const gap = parseFloat(getComputedStyle(grid).columnGap) || 5;

    const availableWidth =
      work.clientWidth -
      parseFloat(styles.paddingLeft) -
      parseFloat(styles.paddingRight);

    const availableHeight = Math.max(
      180,
      innerHeight -
      parseFloat(styles.paddingTop) -
      parseFloat(styles.paddingBottom)
    );

    const tileHeight = (availableHeight - gap * 2) / 3;
    const desiredWidth = tileHeight * .75 * 3 + gap * 2;

    grid.style.width = `${Math.max(0, Math.min(
      availableWidth,
      desiredWidth,
      mobileScreen.matches ? 480 : 680
    ))}px`;
  }

  function updateFormation() {
    const progress = reducedMotion.matches
      ? 1
      : clamp(
          (innerHeight - work.getBoundingClientRect().top) /
          Math.max(1, innerHeight)
        );

    const movement = mobileScreen.matches ? .25 : 1;

    photos.forEach((photo, index) => {
      const position = formation[index];

      if (!position) return;

      const delay = (index % 3) * .05;
      const eased = smoothstep((progress - delay) / (1 - delay));
      const remaining = 1 - eased;

      const x = position[0] * remaining * movement;
      const y = position[1] * remaining * movement;
      const rotation = position[2] * remaining * movement;
      const scale = .94 + eased * .06;

      photo.style.transform =
        `translate3d(${x}px, ${y}px, 0)
         rotate(${rotation}deg)
         scale(${scale})`;

      photo.style.opacity = .65 + eased * .35;

      photo.style.setProperty(
        "--photo-exposure",
        .28 * remaining
      );
    });
  }

  const update = onFrame(updateFormation);

  function resize() {
    sizeGrid();
    update();
  }

  photos.forEach(photo => {
    const image = photo.querySelector("img");

    if (!image) return;

    function checkImage() {
      image.classList.toggle(
        "image-unavailable",
        image.complete && !image.naturalWidth
      );
    }

    image.addEventListener("load", checkImage);
    image.addEventListener("error", checkImage);

    checkImage();
  });

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", resize);
  window.addEventListener("load", resize);

  mobileScreen.addEventListener("change", resize);
  reducedMotion.addEventListener("change", update);

  sizeGrid();
  updateFormation();
})();

// ==========================================
// FLOATING HEARTS — WORK ONLY
// ==========================================

const heartSVG = `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="
      M12 21.35 L10.55 20.03
      C5.4 15.36 2 12.28 2 8.5
      C2 5.42 4.42 3 7.5 3
      C9.24 3 10.91 3.81 12 5.09
      C13.09 3.81 14.76 3 16.5 3
      C19.58 3 22 5.42 22 8.5
      C22 12.28 18.6 15.36 13.45 20.04 Z
    "/>
  </svg>
`;

(() => {
  const work = document.getElementById("work");

  if (!work) return;

  const layer = document.createElement("div");

  layer.className = "like-flood";
  layer.setAttribute("aria-hidden", "true");

  document.body.appendChild(layer);

  const hearts = Array.from({ length: 90 }, () => {
    const element = document.createElement("div");

    element.className = "like-heart";
    element.innerHTML = heartSVG;

    layer.appendChild(element);

    return {
      element,
      horizontal: Math.random(),
      start: Math.random() * .42,
      duration: .32 + Math.random() * .24,
      drift: (Math.random() - .5) * 60
    };
  });

  function hide() {
    layer.style.visibility = "hidden";

    hearts.forEach(heart => {
      heart.element.style.opacity = "0";
    });
  }

  function updateHearts() {
    if (
      reducedMotion.matches ||
      document.body.classList.contains("contact-open")
    ) {
      hide();
      return;
    }

    const progress = clamp(
      (innerHeight - work.getBoundingClientRect().top) /
      Math.max(1, innerHeight)
    );

    if (progress <= 0 || progress >= 1) {
      hide();
      return;
    }

    layer.style.visibility = "visible";

    hearts.forEach(heart => {
      const life = (progress - heart.start) / heart.duration;

      if (life <= 0 || life >= 1) {
        heart.element.style.opacity = "0";
        return;
      }

      const x =
        heart.horizontal * (layer.clientWidth - 24) +
        Math.sin(life * Math.PI) * heart.drift;

      const y =
        layer.clientHeight + 24 -
        life * (layer.clientHeight + 48);

      heart.element.style.transform =
        `translate3d(${x}px, ${y}px, 0)`;

      heart.element.style.opacity =
        smoothstep(life / .08) *
        smoothstep((1 - life) / .18);
    });
  }

  const update = onFrame(updateHearts);

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  window.addEventListener("load", update);

  reducedMotion.addEventListener("change", update);

  new MutationObserver(update).observe(document.body, {
    attributes: true,
    attributeFilter: ["class"]
  });

  updateHearts();
})();

// ==========================================
// HERO SCROLL FADE
// ==========================================

(() => {
  const hero = document.getElementById("home");
  const work = document.getElementById("work");

  if (!hero || !work) return;

  function updateHero() {
    const progress = clamp(
      (innerHeight - work.getBoundingClientRect().top) /
      Math.max(1, innerHeight)
    );

    if (reducedMotion.matches || progress === 0) {
      hero.style.setProperty("--hero-opacity", "1");
      hero.style.setProperty("--portrait-edge", "100%");
      return;
    }

    hero.style.setProperty(
      "--hero-opacity",
      1 - smoothstep(progress / .55)
    );

    hero.style.setProperty(
      "--portrait-edge",
      `${100 - smoothstep(progress / .18) * 22}%`
    );
  }

  const update = onFrame(updateHero);

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  window.addEventListener("load", update);
  reducedMotion.addEventListener("change", update);

  updateHero();
})();

// ==========================================
// FEED COMMENTS
// ==========================================

(() => {
  const work = document.getElementById("work");
  const grid = document.getElementById("feedGrid");

  if (!work || !grid) return;

  const comments = [...work.querySelectorAll(".feed-comment")];

  if (!comments.length) return;

  let visible = false;
  let timers = [];

  work.classList.add("comments-ready");

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  function reveal() {
    if (visible) return;

    visible = true;
    clearTimers();

    [comments[0], comments[2], comments[1]]
      .filter(Boolean)
      .forEach((comment, index) => {
        timers.push(setTimeout(() => {
          comment.classList.add("is-visible");
        }, reducedMotion.matches ? 0 : 180 + index * 350));
      });
  }

  function hide() {
    if (!visible) return;

    visible = false;
    clearTimers();

    comments.forEach(comment => {
      comment.classList.remove("is-visible");
    });
  }

  function updateComments() {
    work.style.setProperty(
      "--actual-feed-width",
      `${grid.offsetWidth}px`
    );

    if (reducedMotion.matches) {
      reveal();
      return;
    }

    const progress = clamp(
      (innerHeight - work.getBoundingClientRect().top) /
      Math.max(1, innerHeight)
    );

    if (progress >= .99) reveal();
    else if (progress < .90) hide();
  }

  const update = onFrame(updateComments);

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  window.addEventListener("load", update);
  reducedMotion.addEventListener("change", update);

  if ("ResizeObserver" in window) {
    new ResizeObserver(update).observe(grid);
  }

  updateComments();
})();

// ==========================================
// SERVICES — BEHIND THE FEED
// ==========================================

(() => {
  const section = document.getElementById("services");
  const stage = document.getElementById("serviceStage");
  const headline = document.getElementById("serviceHeadline");
  const description = document.getElementById("serviceDescription");

  if (!section || !stage || !headline || !description) return;

  const buttons = [...section.querySelectorAll(".service-option")];

  section.querySelectorAll(
    ".service-skills, .service-experience"
  ).forEach(element => element.remove());

  stage.removeAttribute("aria-hidden");

  // ========================================
  // SERVICE COPY
  // ========================================

  const services = [
    {
      name: "connect",
      label: "Connect",
      headline: "Your business. Your goals.",
      description:
        "I work directly with you to understand your brand, refine your message and build a strategy around the people you want to reach."
    },
    {
      name: "plan",
      label: "Plan",
      headline: "You can count on me.",
      description:
        "Customized strategies and organized content calendars keep your business moving in the right direction."
    },
    {
      name: "create",
      label: "Create",
      headline: "Your story, brought to life.",
      description:
        "Original content that captures the personality of your business, from the photographs to the words that accompany them."
    },
    {
      name: "share",
      label: "Share",
      headline: "I've got you covered.",
      description:
        "From social media to email newsletters and website content, I keep your business visible, active and consistent."
    },
    {
      name: "grow",
      label: "Grow",
      headline: "Let's grow together.",
      description:
        "Responsive communication and meaningful relationships help your business become part of a thriving community."
    }
  ];

  buttons.forEach((button, index) => {
    if (services[index]) {
      button.textContent = services[index].label;
    }
  });

  // ========================================
  // ORIGINAL PHOTOGRAPHY
  // ========================================

  const photos = [
    {
      src: "assets/photo-5.png",
      alt: "Floral arrangement photography"
    },
    {
      src: "assets/photo-1.png",
      alt: "Coffee and food photography"
    },
    {
      src: "assets/photo-3.png",
      alt: "Restaurant photography"
    },
    {
      src: "assets/photo-4.png",
      alt: "Ice cream photography"
    }
  ];

  const portrait = "assets/kristen-connect.png";

  const colors = [
    "#e8b8a4",
    "#d0c1e1",
    "#c8d2bd",
    "#dfcb63"
  ];

  function pic(index) {
    const photo = photos[index % photos.length];

    return `
      <div class="on-pic">
        <img
          src="${photo.src}"
          alt="${photo.alt}"
          draggable="false"
        >
      </div>
    `;
  }

  // ========================================
  // SVG ICON LIBRARY
  // Refined Instagram-style proportions
  // ========================================

  const icons = {

    heart: `
      <path d="
        M12 20.7
        C11.5 20.7 3.5 14.8 2.1 10.1
        C.9 6.1 3.3 2.7 7.1 2.7
        C9.3 2.7 11 3.9 12 5.5
        C13 3.9 14.7 2.7 16.9 2.7
        C20.7 2.7 23.1 6.1 21.9 10.1
        C20.5 14.8 12.5 20.7 12 20.7
        Z
      "/>
    `,

    comment: `
      <path d="
        M21.4 11.5
        A9.4 9.4 0 0 1 12 20.9
        C10.6 20.9 9.3 20.6 8.1 20
        L2.8 21.1
        L4 16
        A9.4 9.4 0 1 1 21.4 11.5
        Z
      "/>
    `,

    send: `
      <path d="
        M21.8 2.8
        L15.1 21.2
        L10.7 12.8
        L2.2 8.3
        L21.8 2.8
        Z
      "/>
      <path d="M10.7 12.8L21.8 2.8"/>
    `,

    bookmark: `
      <path d="
        M5.3 3
        H18.7
        V21
        L12 15.7
        L5.3 21
        Z
      "/>
    `,

    follow: `
      <circle cx="9" cy="7" r="4"/>
      <path d="M2 21v-3a7 7 0 0 1 14 0v3M19 8v6M16 11h6"/>
    `,

    following: `
      <circle cx="9" cy="7" r="4"/>
      <path d="M2 21v-3a7 7 0 0 1 14 0v3M17 11l2 2 4-4"/>
    `,

    calendar: `
      <rect x="3" y="5" width="18" height="16" rx="1"/>
      <path d="M3 10h18M8 2v6M16 2v6M8 15l3 3 5-5"/>
    `,

    mail: `
      <rect x="2" y="4" width="20" height="16" rx="1"/>
      <path d="m2 5 10 8L22 5"/>
    `,

    file: `
      <path d="M5 2h10l4 4v16H5ZM15 2v5h4M8 12h8M8 16h8"/>
    `,

    screen: `
      <rect x="2" y="3" width="20" height="15" rx="1"/>
      <path d="M8 22h8M12 18v4"/>
    `,

    video: `
      <rect x="3" y="3" width="18" height="18" rx="3"/>
      <path d="M3 9h18M8 3l4 6M15 3l4 6M10 12l5 3-5 3Z"/>
    `,

    image: `
      <rect x="3" y="3" width="18" height="18" rx="1"/>
      <circle cx="8" cy="8" r="2"/>
      <path d="m3 18 6-6 4 4 4-5 4 5"/>
    `,

    cursor: `
      <path d="m5 3 15 11-7 1-3 7L5 3Z"/>
    `,

    type: `
      <path d="M4 5h16M12 5v15M8 20h8"/>
    `,

    palette: `
      <path d="M12 3a9 9 0 1 0 0 18h2
        a2 2 0 0 0 1-4c-1-1 0-2 2-2h2
        a3 3 0 0 0 3-3 10 10 0 0 0-10-9Z"/>
      <circle cx="7" cy="10" r=".7"/>
      <circle cx="12" cy="7" r=".7"/>
      <circle cx="17" cy="10" r=".7"/>
    `,

    home: `
      <path d="m3 10 9-7 9 7v11h-6v-7H9v7H3Z"/>
    `,

    search: `
      <circle cx="10.5" cy="10.5" r="6.5"/>
      <path d="m16 16 5 5"/>
    `,

    plus: `
      <rect x="3" y="3" width="18" height="18" rx="4"/>
      <path d="M12 7v10M7 12h10"/>
    `,

    user: `
      <circle cx="12" cy="12" r="9"/>
      <circle cx="12" cy="9" r="3"/>
      <path d="M6 19c0-6 12-6 12 0"/>
    `,

    wifi: `
      <path d="
        M2 8a16 16 0 0 1 20 0
        M5 12a11 11 0 0 1 14 0
        M8 16a6 6 0 0 1 8 0
      "/>
      <circle cx="12" cy="20" r=".7"/>
    `,

    battery: `
      <rect x="2" y="6" width="18" height="12" rx="3"/>
      <path d="M22 10v4"/>
      <rect x="5" y="9" width="12" height="6"
        fill="currentColor" stroke="none"/>
    `,

    signal: `
      <path d="M4 20v-5M9 20V11M14 20V7M19 20V3"/>
    `,

    shutter: `
      <circle cx="12" cy="12" r="9"/>
      <circle cx="12" cy="12" r="5"/>
    `,

    play: `
      <path d="m8 4 13 8-13 8Z"/>
    `,

    close: `
      <path d="M5 5l14 14M19 5 5 19"/>
    `
  };

  function icon(name) {
    return `
      <svg
        viewBox="0 0 24 24"
        class="on-icon on-icon-${name}"
        aria-hidden="true"
      >
        ${icons[name] || ""}
      </svg>
    `;
  }

  // ========================================
  // SCOPED SERVICE STYLES
  // ========================================

  document.getElementById("on-final-service-styles")?.remove();

  const style = document.createElement("style");

  style.id = "on-final-service-styles";

  style.textContent = `

    #serviceStage .on-final {
      position: absolute;
      inset: 0;
      overflow: hidden;
      box-sizing: border-box;
      font-family: Helvetica, Arial, sans-serif;
      color: #382d27;
      background: #f4f0ea;
      container-type: size;
    }

    #serviceStage .on-final * {
      box-sizing: border-box;
      min-width: 0;
    }

    #serviceStage .on-final button {
      font: inherit;
      color: inherit;
      cursor: pointer;
      border: 0;
      padding: 0;
      background: none;
    }

    #serviceStage .on-final button:focus-visible,
    #serviceStage .on-final [tabindex]:focus-visible {
      outline: 2px solid #bd4937;
      outline-offset: 2px;
    }

    #serviceStage .on-final [hidden] {
      display: none !important;
    }

    #serviceStage .on-final h3 {
      font-family: Helvetica, Arial, sans-serif;
      font-size: clamp(24px, 5.6cqw, 52px);
      font-weight: 700;
      line-height: 1.02;
      letter-spacing: -.055em;
      margin: 0;
    }

    #serviceStage .on-final p {
      font-family: Helvetica, Arial, sans-serif;
      font-size: clamp(12px, 2.25cqw, 18px);
      line-height: 1.5;
      margin: 0;
      color: #665249;
    }

    #serviceStage .on-final svg {
      stroke: currentColor;
      fill: none;
      stroke-width: 1.6;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    /* =====================================
       SHARED PHOTOGRAPHY
       ===================================== */

    #serviceStage .on-pic {
      position: relative;
      width: 100%;
      min-height: 0;
      overflow: hidden;
      background: #eeeae3;
    }

    #serviceStage .on-pic img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      max-width: none;
      max-height: none;
      object-fit: contain;
      object-position: center;
      display: block;
    }

    /* =====================================
       CONNECT
       ===================================== */

    #serviceStage .on-connect-final {
      display: grid;
      grid-template-columns: 53% 47%;
      background: #e8b8a4;
    }

    #serviceStage .on-invite {
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 5cqh;
      padding: 8%;
      position: relative;
      z-index: 2;
      animation: onEnter .85s .1s both;
    }

    #serviceStage .on-invite h3 {
      font-size: clamp(32px, min(12cqw, 20cqh), 112px);
      line-height: .94;
      letter-spacing: -.075em;
      white-space: nowrap;
    }

    #serviceStage .on-invite h3 b {
      color: #bd4937;
    }

    #serviceStage .on-invite p {
      font-size: clamp(12px, 2.3cqw, 18px);
      line-height: 1.6;
    }

    #serviceStage .on-portrait-area {
      display: grid;
      place-items: center;
      padding: 9%;
      background: #d0c1e1;
      animation: onReveal .9s both;
    }

    #serviceStage .on-portrait-area .on-pic {
      height: 92%;
      max-height: 100%;
      background: #d0c1e1;
    }

    /* =====================================
       PLAN
       ===================================== */

    #serviceStage .on-plan-final,
    #serviceStage .on-create-final {
      display: flex;
      flex-direction: column;
      padding: 4.5%;
      gap: 2.5cqh;
    }

    #serviceStage .on-calendar {
      flex: 1;
      min-height: 0;
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      grid-template-rows:
        auto
        minmax(0, 1.25fr)
        minmax(0, .72fr);
      gap: 1.5cqh 1cqw;
    }

    #serviceStage .on-day {
      font-size: clamp(10px, 1.8cqw, 15px);
      color: #80685c;
      border-bottom: 1px solid #d9cfc5;
      padding: 6px 0;
    }

    #serviceStage .on-entry {
      display: flex;
      flex-direction: column;
      min-height: 0;
      overflow: hidden;
      background: var(--tint);
      animation:
        onArrange .9s cubic-bezier(.22, 1, .36, 1) both;
    }

    #serviceStage .on-entry .on-pic {
      flex: 1 1 0;
      width: 100%;
      min-height: 0;
      padding: 0;
      margin: 0;
      border: 0;
      overflow: hidden;
      background: var(--tint);
    }

    #serviceStage .on-calendar .on-entry .on-pic img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      max-width: none;
      max-height: none;
      margin: 0;
      padding: 0;
      display: block;
      object-fit: cover;
      object-position: center;
    }

    #serviceStage .on-entry span {
      flex-shrink: 0;
      font-size: clamp(10px, 1.7cqw, 14px);
      line-height: 1.15;
      font-weight: 600;
      background: var(--tint);
      padding: 8px 5px;
      overflow-wrap: anywhere;
    }

    #serviceStage .on-task {
      background: var(--tint);
      justify-content: center;
      align-items: center;
      text-align: center;
      padding: 6px;
      gap: 6px;
    }

    #serviceStage .on-task svg {
      width: clamp(19px, 4cqw, 34px);
      height: clamp(19px, 4cqw, 34px);
      flex-shrink: 0;
    }

    #serviceStage .on-note {
      flex-shrink: 0;
    }

    /* =====================================
       CREATE
       ===================================== */

    #serviceStage .on-create-final {
      background: #e3e7dc;
    }

    #serviceStage .on-modes {
      display: flex;
      justify-content: space-between;
      gap: 5px;
      flex-shrink: 0;
    }

    #serviceStage .on-modes button {
      font-size: clamp(12px, 2.4cqw, 20px);
      letter-spacing: -.035em;
      color: #80685c;
      padding: 4px 0;
    }

    #serviceStage .on-modes button[aria-pressed="true"] {
      font-weight: 700;
      color: #382d27;
    }

    #serviceStage .on-work {
      flex: 1;
      min-height: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 5%;
      container-type: size;
    }

    /* =====================================
       PHOTOGRAPHY — DIGITAL CAMERA
       ===================================== */

    #serviceStage .on-photography {
      width: 100%;
      height: 100%;
      min-height: 0;
      display: grid;
      grid-template-columns: 56% 38%;
      gap: 6%;
      align-items: center;
    }

    #serviceStage .on-camera-area {
      height: 100%;
      min-height: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    #serviceStage .on-digital-camera {
      position: relative;
      width: min(100%, 137cqh);
      aspect-ratio: 1.55;
      container-type: inline-size;
      flex-shrink: 0;
    }

    #serviceStage .on-camera-body {
      position: absolute;
      inset: 12% 0 0;
      display: flex;
      align-items: stretch;
      flex-direction: column;
      padding: 2.5% 3% 3%;
      background:
        linear-gradient(
          145deg,
          #414340 0%,
          #252724 35%,
          #1e201e 75%,
          #343633 100%
        );
      border: 1px solid #141614;
      border-radius: 3.4cqw 5cqw 4.5cqw 3.4cqw;
      box-shadow:
        0 7px 12px #26312824,
        inset 0 1px 1px #ffffff26;
    }

    #serviceStage .on-camera-top {
      position: absolute;
      top: 0;
      left: 35%;
      width: 31%;
      height: 15%;
      background: linear-gradient(#444642, #232522);
      clip-path: polygon(
        18% 0,
        82% 0,
        100% 100%,
        0 100%
      );
      border-radius: 2cqw 2cqw 0 0;
    }

    #serviceStage .on-camera-dial {
      position: absolute;
      top: 7%;
      right: 11%;
      width: 20%;
      height: 7%;
      border-radius: 1cqw 1cqw 0 0;
      background:
        repeating-linear-gradient(
          90deg,
          #222 0 .7cqw,
          #5a5c57 .7cqw 1.2cqw
        );
      border: 1px solid #202220;
    }

    #serviceStage .on-camera-header {
      height: 13%;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 5%;
    }

    #serviceStage .on-camera-eye {
      width: 23%;
      height: 88%;
      margin-left: 33%;
      border-radius: 1cqw;
      background: #0b0d0b;
      border: 2px solid #555a54;
      box-shadow: 0 0 0 2px #181a18;
      display: grid;
      place-items: center;
    }

    #serviceStage .on-camera-eye i {
      width: 62%;
      height: 65%;
      background:
        linear-gradient(
          130deg,
          #151a1d,
          #36474b,
          #101516
        );
    }

    #serviceStage .on-camera-led {
      height: 1.4cqw;
      width: 1.4cqw;
      border-radius: 50%;
      background: #b75446;
    }

    #serviceStage .on-camera-back {
      flex: 1;
      min-height: 0;
      display: grid;
      grid-template-columns: 81% 19%;
      align-items: center;
    }

    #serviceStage .on-lcd {
      position: relative;
      height: 100%;
      min-height: 0;
      background: #0d0f0d;
      border: 1.3cqw solid #151715;
      border-radius: .9cqw;
      overflow: hidden;
      box-shadow: 0 0 0 1px #5a5d56;
    }

    #serviceStage .on-lcd-picture {
      position: absolute;
      inset: 0;
    }

    #serviceStage .on-lcd .on-pic {
      height: 100%;
      background: #101210;
    }

    #serviceStage .on-lcd .on-pic img {
      object-fit: contain;
    }

    #serviceStage .on-lcd-data {
      position: absolute;
      inset: auto 0 0;
      display: flex;
      justify-content: space-around;
      align-items: center;
      background: #111b;
      color: #fff;
      padding: 1.3cqw 0;
      font-size: 2.25cqw;
      line-height: 1;
      font-variant-numeric: tabular-nums;
      pointer-events: none;
    }

    #serviceStage .on-camera-focus {
      position: absolute;
      inset: 32% 35%;
      pointer-events: none;
      opacity: 0;
    }

    #serviceStage .on-camera-focus svg {
      width: 100%;
      height: 100%;
      color: white;
      stroke-width: 1;
    }

    #serviceStage .on-camera-focus.is-focusing {
      animation: onFocusMark .65s both;
    }

    #serviceStage .on-camera-flash {
      position: absolute;
      inset: 0;
      background: white;
      pointer-events: none;
      opacity: 0;
    }

    #serviceStage .on-camera-flash.is-capturing {
      animation: onCameraFlash .3s both;
    }

    #serviceStage .on-camera-controls {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-evenly;
      height: 100%;
      padding-left: 10%;
      color: #ddd;
    }

    #serviceStage .on-final .on-shutter {
      display: grid;
      place-items: center;
      width: 63%;
      aspect-ratio: 1;
      border-radius: 50%;
      color: #ddd;
      background:
        linear-gradient(#777a74, #272a26);
      border: 1px solid #92958e;
      box-shadow: 0 0 0 2px #141614;
    }

    #serviceStage .on-shutter svg {
      width: 72%;
      height: 72%;
    }

    #serviceStage .on-shutter:active {
      background: #111;
    }

    #serviceStage .on-camera-small {
      width: 23%;
      aspect-ratio: 1;
      border-radius: 50%;
      background: #111;
      border: 1px solid #5e635d;
    }

    #serviceStage .on-control-wheel {
      width: 77%;
      aspect-ratio: 1;
      border-radius: 50%;
      background: #171917;
      border: 1px solid #6b7069;
      display: grid;
      place-items: center;
      box-shadow: inset 0 0 0 2px #313530;
    }

    #serviceStage .on-control-wheel span {
      display: grid;
      place-items: center;
      width: 51%;
      aspect-ratio: 1;
      border-radius: 50%;
      border: 1px solid #666b64;
      font-size: 2.1cqw;
      background: #292c28;
    }

    #serviceStage .on-camera-guide {
      font-size: 2.2cqw;
      color: #a7aaa4;
      letter-spacing: .08em;
    }

    /* =====================================
       CONTACT SHEET
       ===================================== */

    #serviceStage .on-contact-sheet {
      width: 100%;
      height: min(100%, 85cqh);
      min-height: 0;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      grid-template-rows: repeat(2, minmax(0, 1fr));
      gap: clamp(5px, 1cqw, 10px);
      align-self: center;
    }

    #serviceStage .on-final .on-print {
      position: relative;
      min-height: 0;
      padding: clamp(3px, .55cqw, 6px);
      background: #fffefa;
      overflow: hidden;
      border: 1px solid #d0d3ca;
      transition: opacity .35s;
    }

    #serviceStage .on-print .on-pic {
      height: 100%;
      background: #fffefa;
    }

    #serviceStage .on-print[aria-pressed="true"] {
      outline: 1px solid #382d27;
      outline-offset: 2px;
    }

    #serviceStage .on-print:not(.captured) {
      opacity: .45;
    }

    #serviceStage .on-print.captured {
      opacity: 1;
    }

    #serviceStage .on-print.just-captured {
      animation: onPrint .55s both;
    }

    /* =====================================
       IPHONE HARDWARE
       ===================================== */

    #serviceStage .on-device {
      position: relative;
      aspect-ratio: 9 / 19.5;
      height: 100%;
      max-width: 46%;
      flex-shrink: 0;
      container-type: inline-size;
      border: 1px solid #818181;
      border-radius: clamp(17px, 3.9cqw, 35px);
      padding: 3px;
      background:
        linear-gradient(
          115deg,
          #b8b8b6,
          #777975 25%,
          #d7d8d4 50%,
          #747773 75%,
          #aaa
        );
      box-shadow:
        0 7px 15px #382d2726,
        inset 0 0 0 1px #fff5;
    }

    #serviceStage .on-device::before,
    #serviceStage .on-device::after {
      content: "";
      position: absolute;
      width: 2px;
      background: #6c6d68;
      border-radius: 2px;
    }

    #serviceStage .on-device::before {
      top: 26%;
      left: -3px;
      height: 13%;
    }

    #serviceStage .on-device::after {
      top: 34%;
      right: -3px;
      height: 12%;
    }

    #serviceStage .on-phone-bezel {
      height: 100%;
      width: 100%;
      padding: 2.5cqw;
      border-radius: 15cqw;
      background: #0a0b0a;
      overflow: hidden;
    }

    #serviceStage .on-phone-screen {
      position: relative;
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      overflow: hidden;
      border-radius: 12.8cqw;
      background: #fff;
      isolation: isolate;
    }

    #serviceStage .on-status {
      height: 17cqw;
      flex-shrink: 0;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 2cqw 6cqw;
      font-size: 5.8cqw;
      font-weight: 600;
      color: #111;
      position: relative;
      z-index: 5;
    }

    #serviceStage .on-status-icons {
      display: flex;
      align-items: center;
      gap: .8cqw;
    }

    #serviceStage .on-status-icons svg {
      width: 5.5cqw;
      height: 5.5cqw;
      stroke-width: 2;
    }

    #serviceStage .on-island {
      position: absolute;
      left: 50%;
      top: 3cqw;
      transform: translateX(-50%);
      width: 32%;
      height: 8cqw;
      border-radius: 20px;
      background: #080909;
      z-index: 6;
    }

    #serviceStage .on-island::after {
      content: "";
      position: absolute;
      top: 30%;
      right: 12%;
      width: 3cqw;
      aspect-ratio: 1;
      border-radius: 50%;
      background:
        radial-gradient(
          circle,
          #34445e,
          #11151c 65%,
          #080909
        );
    }

    #serviceStage .on-homebar {
      height: 7cqw;
      flex-shrink: 0;
      display: grid;
      place-items: end center;
      padding-bottom: 2cqw;
    }

    #serviceStage .on-homebar i {
      height: 1.4cqw;
      width: 36%;
      background: #171717;
      border-radius: 4px;
    }

    /* =====================================
       VIDEO
       ===================================== */

    #serviceStage .on-video-device {
      height: min(100%, 89cqw);
      max-width: 43%;
    }

    #serviceStage .on-video-device .on-phone-screen {
      background: #171717;
    }

    #serviceStage .on-video-device .on-status {
      color: white;
      background: #171717;
    }

    #serviceStage .on-reel {
      position: relative;
      flex: 1;
      min-height: 0;
      background: #171717;
      overflow: hidden;
    }

    #serviceStage .on-reel-backdrop {
      position: absolute;
      inset: -12px;
      overflow: hidden;
      filter: blur(12px);
      opacity: .55;
    }

    #serviceStage .on-reel-backdrop .on-pic {
      height: 100%;
    }

    #serviceStage .on-reel-backdrop img {
      object-fit: cover;
    }

    #serviceStage .on-reel-image {
      position: absolute;
      inset: 7% 0 23%;
      overflow: hidden;
    }

    #serviceStage .on-reel-image .on-pic {
      height: 100%;
      background: transparent;
    }

    #serviceStage .on-reel-image img {
      object-fit: contain;
    }

    #serviceStage .on-reel-caption {
      position: absolute;
      inset: auto 7% 5%;
      font-size: clamp(11px, 10cqw, 25px);
      line-height: 1.08;
      letter-spacing: -.035em;
      color: white;
      font-weight: 700;
      text-shadow: 0 1px 5px #0008;
      z-index: 2;
    }

    #serviceStage .on-reel::after {
      content: "";
      position: absolute;
      inset: 67% 0 0;
      background: linear-gradient(transparent, #0009);
      pointer-events: none;
      z-index: 1;
    }

    #serviceStage .on-progress {
      position: absolute;
      top: 2%;
      left: 6%;
      right: 6%;
      height: 2px;
      background: #ffffff50;
      z-index: 4;
    }

    #serviceStage .on-progress i {
      display: block;
      height: 100%;
      background: white;
      animation: onProgress 3s linear both;
    }

    #serviceStage .on-video-device .on-homebar {
      background: #171717;
    }

    #serviceStage .on-video-device .on-homebar i {
      background: white;
    }

    #serviceStage .on-reel-copy {
      width: 44%;
    }

    #serviceStage .on-reel-copy h3 {
      font-size: clamp(24px, 5.5cqw, 48px);
      margin-bottom: 14px;
    }

    /* =====================================
       DESIGN — DESKTOP MONITOR
       ===================================== */

    #serviceStage .on-monitor {
      width: min(96%, 145cqh);
      aspect-ratio: 1.47;
      flex: 0 0 auto;
      display: grid;
      grid-template-rows:
        minmax(0, 85fr)
        minmax(0, 12fr)
        minmax(0, 3fr);
      justify-items: center;
      container-type: inline-size;
    }

    #serviceStage .on-frame {
      position: relative;
      display: grid;
      grid-template-rows: minmax(0, 1fr) 6cqw;
      width: 100%;
      min-height: 0;
      padding: 2.4cqw 1.7cqw 0;
      background: #151716;
      border: 1px solid #929791;
      border-radius: 1.6cqw;
      box-shadow: 0 6px 12px #29332b22;
    }

    #serviceStage .on-monitor-camera {
      position: absolute;
      top: .65cqw;
      left: 49.55%;
      width: .9cqw;
      aspect-ratio: 1;
      background:
        radial-gradient(circle, #394b65, #080a0c 65%);
      border-radius: 50%;
    }

    #serviceStage .on-screen {
      display: flex;
      flex-direction: column;
      height: 100%;
      width: 100%;
      min-height: 0;
      background: #fffefa;
      overflow: hidden;
    }

    #serviceStage .on-bar {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      height: 5cqw;
      flex-shrink: 0;
      background: #eeedeb;
      border-bottom: 1px solid #d9d6d1;
      font-size: 1.8cqw;
      font-weight: 600;
      color: #605e58;
    }

    #serviceStage .on-window-dots {
      position: absolute;
      left: 2cqw;
      display: flex;
      gap: .85cqw;
    }

    #serviceStage .on-window-dots i {
      width: 1.25cqw;
      aspect-ratio: 1;
      border-radius: 50%;
      background: #cd7c6e;
    }

    #serviceStage .on-window-dots i:nth-child(2) {
      background: #dbbe6a;
    }

    #serviceStage .on-window-dots i:nth-child(3) {
      background: #83a680;
    }

    #serviceStage .on-studio {
      flex: 1;
      min-height: 0;
      display: grid;
      grid-template-columns: 8% 65% 27%;
      overflow: hidden;
    }

    #serviceStage .on-tools {
      display: flex;
      align-items: center;
      justify-content: flex-start;
      flex-direction: column;
      gap: 1.8cqw;
      padding-top: 2cqw;
      background: #f7f6f3;
      border-right: 1px solid #d9d6d1;
    }

    #serviceStage .on-tools button {
      width: 4.5cqw;
      height: 4.5cqw;
      flex-shrink: 0;
      display: grid;
      place-items: center;
    }

    #serviceStage .on-tools svg {
      width: 3.2cqw;
      height: 3.2cqw;
    }

    #serviceStage .on-tools button.active {
      background: #dcd5e7;
    }

    #serviceStage .on-canvas {
      display: grid;
      place-items: center;
      grid-template-rows: minmax(0, 1fr);
      grid-template-columns: minmax(0, 1fr);
      background: #d9d6d2;
      padding: 2.4cqw;
      min-height: 0;
      overflow: hidden;
    }

    #serviceStage .on-design {
      position: relative;
      height: 100%;
      max-width: 95%;
      min-height: 0;
      aspect-ratio: 4 / 5;
      display: flex;
      flex-direction: column;
      outline: 1px solid #9276ae;
      outline-offset: 1px;
      background: #fffefa;
    }

    #serviceStage .on-design .on-pic {
      flex: 1 1 0;
      min-height: 0;
      background: #fffefa;
    }

    #serviceStage .on-design img {
      object-fit: contain;
      object-position: center;
    }

    #serviceStage .on-caption {
      font-family: Georgia, serif;
      font-size: 2.35cqw;
      line-height: 1.12;
      letter-spacing: -.035em;
      padding: 1.4cqw;
      flex: 0 0 auto;
    }

    #serviceStage .on-handle-point {
      position: absolute;
      width: .9cqw;
      aspect-ratio: 1;
      background: white;
      border: 1px solid #9276ae;
      pointer-events: none;
    }

    #serviceStage .on-handle-point.tl {
      top: -2px;
      left: -2px;
    }

    #serviceStage .on-handle-point.tr {
      top: -2px;
      right: -2px;
    }

    #serviceStage .on-handle-point.bl {
      bottom: -2px;
      left: -2px;
    }

    #serviceStage .on-handle-point.br {
      bottom: -2px;
      right: -2px;
    }

    #serviceStage .on-layers {
      display: flex;
      flex-direction: column;
      gap: 1.15cqw;
      padding: 1.8cqw 1.6cqw;
      font-size: 1.9cqw;
      line-height: 1.2;
      min-height: 0;
      overflow-y: auto;
      background: #fffefa;
      border-left: 1px solid #d9d6d1;
    }

    #serviceStage .on-layers strong {
      font-size: 2.1cqw;
    }

    #serviceStage .on-layer-button {
      display: flex;
      align-items: center;
      gap: 1.2cqw;
      text-align: left;
      padding: 1.3cqw 0 !important;
      border-bottom: 1px solid #e5e0da !important;
      flex-shrink: 0;
    }

    #serviceStage .on-layer-button svg {
      width: 2.6cqw;
      height: 2.6cqw;
      flex-shrink: 0;
    }

    #serviceStage .on-swatches {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1.2cqw;
      flex-shrink: 0;
    }

    #serviceStage .on-swatches button {
      width: 100%;
      aspect-ratio: 2.15;
      border: 1px solid #382d2710;
    }

    #serviceStage .on-swatches button[aria-pressed="true"] {
      outline: 1px solid #382d27;
      outline-offset: 1px;
    }

    #serviceStage .on-chin {
      min-height: 0;
      margin: 0 -1.7cqw;
      border-radius: 0 0 1.3cqw 1.3cqw;
      background:
        linear-gradient(
          #e0e1df,
          #c4c8c4 45%,
          #adb3ae
        );
    }

    #serviceStage .on-stand {
      width: 18%;
      height: 100%;
      background:
        linear-gradient(
          90deg,
          #a1a8a3,
          #e3e6e3 50%,
          #aab1ac
        );
      clip-path: polygon(
        18% 0,
        82% 0,
        100% 100%,
        0 100%
      );
    }

    #serviceStage .on-base {
      width: 32%;
      height: 62%;
      align-self: start;
      background: linear-gradient(#e0e3df, #959e97);
      border-radius: 1px;
      box-shadow: 0 2px 4px #29332b22;
    }

    /* =====================================
       WRITING
       ===================================== */

    #serviceStage .on-writing {
      width: 100%;
      height: 100%;
      min-height: 0;
      display: grid;
      grid-template-columns: .9fr 1.1fr;
      gap: 5%;
      align-items: center;
    }

    #serviceStage .on-writing-image {
      height: 100%;
      min-height: 0;
      display: grid;
      place-items: center;
      grid-template-rows: minmax(0, 1fr);
    }

    #serviceStage .on-writing-image img {
      display: block;
      width: auto;
      height: auto;
      max-height: 100%;
      max-width: 100%;
      object-fit: contain;
      object-position: center;
    }

    #serviceStage .on-paper {
      background: #fffefa;
      padding: 7%;
      animation: onEnter .6s both;
    }

    #serviceStage .on-paper h3 {
      font-size: clamp(19px, 4.4cqw, 34px);
      margin-bottom: 12px;
    }

    /* =====================================
       SHARE
       ===================================== */

    #serviceStage .on-share-final {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 9%;
      padding: 4% 7%;
    }

    #serviceStage .on-feed {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
      scrollbar-width: none;
      touch-action: pan-y;
      cursor: grab;
      user-select: none;
    }

    #serviceStage .on-feed::-webkit-scrollbar {
      display: none;
    }

    #serviceStage .on-feed:active {
      cursor: grabbing;
    }

    #serviceStage .on-feed article {
      padding: 0;
      margin: 0;
      border-bottom: 1px solid #eee;
    }

    #serviceStage .on-feed .on-pic {
      background: #fff;
      overflow: visible;
      height: auto;
    }

    #serviceStage .on-feed .on-pic img {
      position: static;
      width: 100%;
      height: auto;
      object-fit: contain;
    }

    /* =====================================
       SIMPLIFIED PHONE HEADER
       No wordmark. Heart only.
       ===================================== */

    #serviceStage .on-app-header {
      flex-shrink: 0;
      display: flex;
      justify-content: flex-end;
      align-items: center;
      padding: 3cqw 5cqw;
      border-bottom: 1px solid #ececec;
    }

    #serviceStage .on-app-header .on-icon-heart {
      display: block;
      width: 9cqw;
      height: 9cqw;
      flex-shrink: 0;
      stroke: #171717;
      stroke-width: 1.85;
      fill: none;
    }

    #serviceStage .on-handle {
      display: flex;
      align-items: center;
      gap: 2cqw;
      padding: 4cqw;
      font-size: 5.5cqw;
      font-weight: 600;
    }

    #serviceStage .on-avatar {
      width: 10cqw;
      aspect-ratio: 1;
      display: grid;
      place-items: center;
      border-radius: 50%;
      background: #d0c1e1;
      font-size: 6cqw;
      font-weight: 700;
      flex-shrink: 0;
    }

    /* =====================================
       SOCIAL ACTION ICONS
       ===================================== */

    #serviceStage .on-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 9px 6px 4px;
    }

    #serviceStage .on-actions button {
      display: grid;
      place-items: center;
      line-height: 0;
      flex-shrink: 0;
    }

    #serviceStage .on-actions svg {
      display: block;
      width: clamp(14px, 3.3cqw, 26px);
      height: clamp(14px, 3.3cqw, 26px);
      flex-shrink: 0;
      stroke: #382d27;
      stroke-width: 1.85;
      stroke-linejoin: round;
      stroke-linecap: round;
      fill: none;
    }

    #serviceStage .on-feed .on-actions {
      gap: 4cqw;
      padding: 4cqw 5cqw 2cqw;
    }

    #serviceStage .on-feed .on-actions svg {
      width: 8.5cqw;
      height: 8.5cqw;
      stroke: #171717;
      stroke-width: 1.85;
    }

    #serviceStage .on-actions .on-icon-bookmark {
      stroke-linejoin: round;
    }

    #serviceStage .on-final .on-like[aria-pressed="true"] svg {
      fill: #ed3649;
      stroke: #ed3649;
    }

    #serviceStage .on-save[aria-pressed="true"] svg {
      fill: #382d27;
      stroke: #382d27;
    }

    #serviceStage .on-space {
      flex: 1;
    }

    #serviceStage .on-count {
      font-size: clamp(9px, 1.8cqw, 13px);
      font-weight: 600;
      padding: 4px 7px 8px;
    }

    #serviceStage .on-feed .on-count {
      font-size: 5.5cqw;
      padding: 2cqw 5cqw 4cqw;
    }

    #serviceStage .on-phone-nav {
      display: flex;
      align-items: center;
      justify-content: space-around;
      flex-shrink: 0;
      padding: 4cqw 2cqw;
      border-top: 1px solid #ececec;
    }

    #serviceStage .on-phone-nav svg {
      width: 9cqw;
      height: 9cqw;
      color: #171717;
    }

    #serviceStage .on-publishing {
      width: 47%;
    }

    #serviceStage .on-publishing h3 {
      margin-bottom: 4cqh;
    }

    #serviceStage .on-channel {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 12px;
      font-size: clamp(11px, 2.3cqw, 17px);
    }

    #serviceStage .on-channel svg {
      width: 20px;
      height: 20px;
      color: #80685c;
      flex-shrink: 0;
    }

    #serviceStage .on-publishing p {
      font-size: clamp(10px, 1.9cqw, 14px);
      line-height: 1.7;
      margin-top: 16px;
    }

    /* =====================================
       GROW
       ===================================== */

    #serviceStage .on-grow-final {
      background: #e9e2ef;
      padding: 5% 6%;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 9%;
    }

    #serviceStage .on-social {
      position: relative;
      width: min(43%, 53cqh);
      max-width: 300px;
      max-height: 100%;
      display: flex;
      flex-direction: column;
      gap: 9px;
      flex-shrink: 0;
    }

    #serviceStage .on-post {
      background: #fffefa;
      padding: 7px;
      min-height: 0;
    }

    #serviceStage .on-post .on-pic {
      height: 48cqh;
      background: #fffefa;
    }

    #serviceStage .on-post img {
      object-fit: contain;
    }

    #serviceStage .on-final .on-follow {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      gap: 8px;
      background: #382d27;
      color: #fffefa;
      min-height: 37px;
      padding: 10px;
      font-size: clamp(11px, 2.3cqw, 17px);
      font-weight: 600;
    }

    #serviceStage .on-follow svg,
    #serviceStage .on-notice svg {
      width: 20px;
      height: 20px;
      flex-shrink: 0;
    }

    #serviceStage .on-final .on-follow[aria-pressed="true"] {
      background: #fffefa;
      color: #382d27;
    }

    #serviceStage .on-outcomes {
      flex: 1;
      max-width: 52%;
    }

    #serviceStage .on-outcome {
      padding: 3.5cqh 0;
      border-bottom: 1px solid #cbbdd8;
    }

    #serviceStage .on-outcome:last-child {
      border: 0;
    }

    #serviceStage .on-outcome strong {
      display: block;
      font-size: clamp(19px, 5cqw, 43px);
      line-height: 1.03;
      letter-spacing: -.055em;
      font-weight: 400;
      color: #82758d;
      transition: color .4s;
    }

    #serviceStage .on-outcome.active strong {
      color: #382d27;
      font-weight: 700;
    }

    #serviceStage .on-outcome p {
      font-size: clamp(11px, 2.2cqw, 16px);
      margin: 9px 0 0;
      line-height: 1.5;
    }

    #serviceStage .on-notice {
      position: absolute;
      left: 50%;
      top: 10%;
      z-index: 5;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px;
      background: #fffefa;
      white-space: nowrap;
      font-size: clamp(10px, 2.2cqw, 15px);
      font-weight: 600;
      box-shadow: 0 5px 18px #382d2718;
      pointer-events: none;
      animation: onNotice 2.7s both;
    }

    #serviceStage .on-notice svg {
      color: #79628f;
    }

    #serviceStage .on-pulse svg {
      animation: onPulse .5s both;
    }

    /* =====================================
       DESCRIPTION
       ===================================== */

    #services .service-description {
      min-height: 0;
    }

    #services .service-skills,
    #services .service-experience,
    #services .service-description::after {
      display: none !important;
    }

    /* =====================================
       ANIMATIONS
       ===================================== */

    @keyframes onEnter {
      from {
        opacity: 0;
        transform: translateY(14px);
      }

      to {
        opacity: 1;
        transform: none;
      }
    }

    @keyframes onReveal {
      from {
        opacity: .65;
        clip-path: inset(0 100% 0 0);
      }

      to {
        opacity: 1;
        clip-path: inset(0);
      }
    }

    @keyframes onArrange {
      from {
        opacity: 0;
        transform:
          translate(var(--x), var(--y))
          rotate(var(--r))
          scale(.9);
      }

      to {
        opacity: 1;
        transform: none;
      }
    }

    @keyframes onFocusMark {
      0%, 100% { opacity: 0; }
      25%, 65% { opacity: .9; }
    }

    @keyframes onCameraFlash {
      from { opacity: .9; }
      to { opacity: 0; }
    }

    @keyframes onPrint {
      from {
        opacity: .45;
        transform: scale(.94);
      }

      to {
        opacity: 1;
        transform: none;
      }
    }

    @keyframes onProgress {
      from { width: 0; }
      to { width: 100%; }
    }

    @keyframes onPulse {
      0%, 100% { transform: scale(1); }
      35% { transform: scale(1.3); }
      65% { transform: scale(.95); }
    }

    @keyframes onNotice {
      0% {
        opacity: 0;
        transform: translate(-50%, 12px);
      }

      15%, 80% {
        opacity: 1;
        transform: translate(-50%, 0);
      }

      100% {
        opacity: 0;
        transform: translate(-50%, -9px);
      }
    }

    /* =====================================
       RESPONSIVE
       ===================================== */

    @media (max-width: 700px) {

      #serviceStage .on-connect-final {
        grid-template-columns: 54% 46%;
      }

      #serviceStage .on-invite {
        padding: 7%;
        gap: 4cqh;
      }

      #serviceStage .on-invite h3 {
        font-size: clamp(30px, 12cqw, 70px);
      }

      #serviceStage .on-invite p {
        font-size: clamp(11px, 3.5cqw, 15px);
        line-height: 1.5;
      }

      #serviceStage .on-portrait-area {
        padding: 7%;
      }

      #serviceStage .on-portrait-area .on-pic {
        height: 82%;
      }

      #serviceStage .on-calendar {
        gap: 1cqh 1cqw;
      }

      #serviceStage .on-entry span {
        font-size: clamp(9px, 2.8cqw, 12px);
        padding: 6px 3px;
      }

      #serviceStage .on-task {
        padding: 4px;
      }

      #serviceStage .on-modes button {
        font-size: clamp(11px, 3.7cqw, 17px);
      }

      #serviceStage .on-photography {
        grid-template-columns: 1fr;
        grid-template-rows:
          minmax(0, 1.5fr)
          minmax(0, .8fr);
        gap: 6%;
      }

      #serviceStage .on-digital-camera {
        width: min(90%, 83cqh);
      }

      #serviceStage .on-contact-sheet {
        grid-template-columns: repeat(4, minmax(0, 1fr));
        grid-template-rows: minmax(0, 1fr);
        height: 100%;
        gap: 5px;
      }

      #serviceStage .on-final .on-print {
        padding: 3px;
      }

      #serviceStage .on-device {
        height: min(88%, 91cqw);
        padding: 2px;
        border-radius: 7cqw;
      }

      #serviceStage .on-video-device {
        height: min(98%, 89cqw);
      }

      #serviceStage .on-monitor {
        width: min(100%, 145cqh);
      }

      #serviceStage .on-share-final {
        padding: 5%;
        gap: 7%;
      }

      #serviceStage .on-actions {
        gap: 5px;
        padding: 8px 3px 4px;
      }

      #serviceStage .on-actions svg {
        width: clamp(13px, 4.2cqw, 22px);
        height: clamp(13px, 4.2cqw, 22px);
      }

      #serviceStage .on-grow-final {
        padding: 5%;
        gap: 7%;
      }

      #serviceStage .on-social {
        width: 44%;
      }

      #serviceStage .on-post .on-pic {
        height: 37cqh;
      }

      #serviceStage .on-outcome strong {
        font-size: clamp(19px, 5.8cqw, 32px);
      }

      #serviceStage .on-outcome p {
        font-size: 11px;
      }

      #serviceStage .on-channel {
        gap: 6px;
      }

      #serviceStage .on-channel svg {
        width: 16px;
        height: 16px;
      }
    }

    @media (max-width: 380px) {

      #serviceStage .on-invite h3 {
        font-size: 11.8cqw;
      }

      #serviceStage .on-invite p {
        font-size: 11px;
      }

      #serviceStage .on-actions {
        gap: 4px;
      }

      #serviceStage .on-paper {
        padding: 5%;
      }
    }

    @media (prefers-reduced-motion: reduce) {

      #serviceStage .on-final,
      #serviceStage .on-final * {
        animation: none !important;
        transition: none !important;
      }

      #serviceStage .on-camera-focus,
      #serviceStage .on-camera-flash {
        opacity: 0;
      }

      #serviceStage .on-notice {
        transform: translateX(-50%);
      }
    }

  `;

  document.head.appendChild(style);

  // ========================================
  // EXPERIENCE STATE
  // ========================================

  let active = -1;
  let mode = 0;

  let selectedPhoto = 0;
  let studioPhoto = 0;
  let studioColor = 1;
  let studioText = true;

  let timers = [];
  let raf = 0;

  let feedPosition = 0;
  let shareVisited = false;

  let following = false;
  let saved = false;

  const capturedPhotos = new Set();

  const likes = [false, false, true, false];
  const counts = [48, 32, 67, 24];

  function later(callback, delay) {
    timers.push(setTimeout(callback, delay));
  }

  function stop() {
    timers.forEach(clearTimeout);
    timers = [];
    cancelAnimationFrame(raf);
    raf = 0;
  }

  function pulse(button) {
    if (reducedMotion.matches) return;

    button.classList.remove("on-pulse");
    void button.offsetWidth;
    button.classList.add("on-pulse");
  }

  // ========================================
  // CONNECT
  // ========================================

  function connect() {
    stage.innerHTML = `
      <div class="on-final on-connect-final">

        <div class="on-invite">

          <h3>
            Tell me<br>
            about<br>
            you<b>.</b>
          </h3>

          <p>
            Your story. Your people. Your goals.<br>
            That's where good work begins.
          </p>

        </div>

        <div class="on-portrait-area">

          <div class="on-pic">
            <img
              src="${portrait}"
              alt="Kristen Rohder"
              draggable="false"
            >
          </div>

        </div>

      </div>
    `;
  }

  // ========================================
  // PLAN
  // ========================================

  const entries = [
    ["Photography", 0, 1, 2, "#e8b8a4"],
    ["Write captions", "file", 2, 2, "#e5d9ca"],
    ["Reel", 1, 3, 2, "#d0c1e1"],
    ["Newsletter", "mail", 4, 2, "#dfcb85"],
    ["Community", 3, 5, 2, "#c8d2bd"],
    ["Instagram", "calendar", 1, 3, "#f0e3d9"],
    ["Research", "file", 2, 3, "#dce5d3"],
    ["Stories", "video", 3, 3, "#e2d9eb"],
    ["Schedule", "calendar", 4, 3, "#ebe2d6"],
    ["Facebook", "screen", 5, 3, "#dce5d3"]
  ];

  function plan() {
    stage.innerHTML = `
      <div class="on-final on-plan-final">

        <h3>The week ahead.</h3>

        <div class="on-calendar">

          ${["Mon", "Tue", "Wed", "Thu", "Fri"].map((day, i) => `
            <div
              class="on-day"
              style="grid-column:${i + 1};grid-row:1"
            >
              ${day}
            </div>
          `).join("")}

          ${entries.map((entry, i) => `
            <div
              class="on-entry ${
                typeof entry[1] === "string" ? "on-task" : ""
              }"
              style="
                grid-column:${entry[2]};
                grid-row:${entry[3]};
                --tint:${entry[4]};
                --x:${(i % 3 - 1) * 18}cqw;
                --y:${i % 2 ? 13 : -13}cqh;
                --r:${i % 2 ? 8 : -8}deg;
                animation-delay:${i * .075}s;
              "
            >

              ${
                typeof entry[1] === "number"
                  ? pic(entry[1])
                  : icon(entry[1])
              }

              <span>${entry[0]}</span>

            </div>
          `).join("")}

        </div>

        <p class="on-note">
          Every piece of content has its place.
        </p>

      </div>
    `;
  }

  // ========================================
  // SHARED IPHONE MARKUP
  // ========================================

  function phoneStatus() {
    return `
      <div class="on-status">

        <b>9:41</b>

        <span class="on-status-icons">
          ${icon("signal")}
          ${icon("wifi")}
          ${icon("battery")}
        </span>

      </div>

      <i class="on-island" aria-hidden="true"></i>
    `;
  }

  function homeBar() {
    return `
      <div class="on-homebar" aria-hidden="true">
        <i></i>
      </div>
    `;
  }

  // ========================================
  // CREATE
  // ========================================

  function create() {

    if (mode === 2) studioPhoto = 0;

    stage.innerHTML = `
      <div class="on-final on-create-final">

        <div
          class="on-modes"
          role="group"
          aria-label="Creative services"
        >

          ${["Photography", "Video", "Design", "Writing"]
            .map((label, index) => `
              <button
                type="button"
                data-mode="${index}"
                aria-pressed="${mode === index}"
              >
                ${label}
              </button>
            `).join("")}

        </div>

        <div class="on-work"></div>

        <p class="on-note"></p>

      </div>
    `;

    const work = stage.querySelector(".on-work");
    const note = stage.querySelector(".on-note");

    function restoreFocus(selector) {
      work.querySelector(selector)?.focus({
        preventScroll: true
      });
    }

    // ======================================
    // PHOTOGRAPHY
    // ======================================

    function photography() {
      work.innerHTML = `
        <div class="on-photography">

          <div class="on-camera-area">

            <div class="on-digital-camera">

              <div class="on-camera-top"></div>
              <div class="on-camera-dial"></div>

              <div class="on-camera-body">

                <div class="on-camera-header">

                  <div class="on-camera-eye">
                    <i></i>
                  </div>

                  <span class="on-camera-led"></span>

                </div>

                <div class="on-camera-back">

                  <div class="on-lcd">

                    <div class="on-lcd-picture">
                      ${pic(selectedPhoto)}
                    </div>

                    <div
                      class="on-camera-focus"
                      aria-hidden="true"
                    >

                      <svg viewBox="0 0 40 40">
                        <path d="
                          M2 12V2H12
                          M28 2H38V12
                          M38 28V38H28
                          M12 38H2V28
                          M17 20H23
                          M20 17V23
                        "/>
                      </svg>

                    </div>

                    <div
                      class="on-lcd-data"
                      aria-hidden="true"
                    >
                      <span>1/125</span>
                      <span>F2.8</span>
                      <span>ISO 200</span>
                    </div>

                    <div class="on-camera-flash"></div>

                  </div>

                  <div class="on-camera-controls">

                    <button
                      type="button"
                      class="on-shutter"
                      aria-label="Capture next sample photograph"
                      title="Capture next photograph"
                    >
                      ${icon("shutter")}
                    </button>

                    <span class="on-camera-small"></span>

                    <div class="on-control-wheel">
                      <span>OK</span>
                    </div>

                    <span class="on-camera-small"></span>

                    <span class="on-camera-guide">
                      MENU
                    </span>

                  </div>

                </div>

              </div>

            </div>

          </div>

          <div class="on-contact-sheet">

            ${photos.map((photo, index) => `
              <button
                type="button"
                class="on-print ${
                  capturedPhotos.has(index) ? "captured" : ""
                }"
                data-photo="${index}"
                aria-label="View ${photo.alt}"
                aria-pressed="${selectedPhoto === index}"
              >
                ${pic(index)}
              </button>
            `).join("")}

          </div>

        </div>
      `;

      note.textContent =
        "Original photography that tells your story.";

      const camera = work.querySelector(".on-digital-camera");
      const picture = camera.querySelector(".on-lcd-picture");
      const flash = camera.querySelector(".on-camera-flash");
      const focus = camera.querySelector(".on-camera-focus");

      function preview(index) {
        selectedPhoto = index;
        picture.innerHTML = pic(index);

        work.querySelectorAll("[data-photo]").forEach(button => {
          button.setAttribute(
            "aria-pressed",
            String(Number(button.dataset.photo) === index)
          );
        });
      }

      function capture(index) {
        if (!camera.isConnected) return;

        preview(index);
        capturedPhotos.add(index);

        const print = work.querySelector(
          '[data-photo="' + index + '"]'
        );

        print?.classList.add("captured");

        if (!reducedMotion.matches) {
          flash.classList.remove("is-capturing");
          focus.classList.remove("is-focusing");
          print?.classList.remove("just-captured");

          void flash.offsetWidth;

          flash.classList.add("is-capturing");
          focus.classList.add("is-focusing");
          print?.classList.add("just-captured");
        }
      }

      camera.querySelector(".on-shutter").onclick = () => {
        stop();

        const next =
          (selectedPhoto + 1) % photos.length;

        capture(next);
      };

      work.querySelectorAll("[data-photo]").forEach(button => {
        button.onclick = () => {
          stop();

          const index = Number(button.dataset.photo);

          preview(index);
          capturedPhotos.add(index);

          button.classList.add("captured");
        };
      });

      if (!reducedMotion.matches && !capturedPhotos.size) {

        photos.forEach((photo, index) => {
          later(() => {
            if (
              active !== 2 ||
              mode !== 0 ||
              !camera.isConnected
            ) return;

            capture(index);

          }, 650 + index * 1350);
        });

      } else {

        photos.forEach((photo, index) => {
          capturedPhotos.add(index);
        });

        work.querySelectorAll(".on-print").forEach(button => {
          button.classList.add("captured");
        });
      }
    }

    // ======================================
    // VIDEO
    // ======================================

    function video() {
      const frames = [
        [1, "Good mornings start here."],
        [2, "Made with care."],
        [3, "Something sweet."]
      ];

      work.innerHTML = `
        <div class="on-device on-video-device">

          <div class="on-phone-bezel">

            <div class="on-phone-screen">

              ${phoneStatus()}

              <div
                class="on-reel"
                aria-label="Illustrative short-form video preview"
              >

                <div class="on-reel-backdrop" aria-hidden="true">
                  ${pic(frames[0][0])}
                </div>

                <div class="on-progress">
                  <i></i>
                </div>

                <div class="on-reel-image">
                  ${pic(frames[0][0])}
                </div>

                <div class="on-reel-caption">
                  ${frames[0][1]}
                </div>

              </div>

              ${homeBar()}

            </div>

          </div>

        </div>

        <div class="on-reel-copy">

          <h3>
            Small moments.<br>
            Big stories.
          </h3>

          <p>
            Reels, Stories and creative
            short-form video.
          </p>

        </div>
      `;

      note.textContent =
        "Bringing everyday moments to life.";

      const reel = work.querySelector(".on-reel");

      let frame = 0;

      function nextFrame() {
        if (
          !reel.isConnected ||
          active !== 2 ||
          mode !== 1 ||
          reducedMotion.matches
        ) return;

        frame++;

        if (frame >= frames.length) return;

        reel.querySelector(".on-reel-image").innerHTML =
          pic(frames[frame][0]);

        reel.querySelector(".on-reel-backdrop").innerHTML =
          pic(frames[frame][0]);

        reel.querySelector(".on-reel-caption").textContent =
          frames[frame][1];

        reel.querySelector(".on-progress").innerHTML =
          "<i></i>";

        if (frame < frames.length - 1) {
          later(nextFrame, 3000);
        }
      }

      if (!reducedMotion.matches) {
        later(nextFrame, 3000);
      }
    }

    // ======================================
    // DESIGN STUDIO
    // ======================================

    function design() {
      work.innerHTML = `
        <div class="on-monitor">

          <div class="on-frame">

            <i
              class="on-monitor-camera"
              aria-hidden="true"
            ></i>

            <div class="on-screen">

              <div class="on-bar">

                <div
                  class="on-window-dots"
                  aria-hidden="true"
                >
                  <i></i>
                  <i></i>
                  <i></i>
                </div>

                Content studio

              </div>

              <div class="on-studio">

                <div class="on-tools">

                  <button
                    type="button"
                    class="active"
                    data-studio-tool="select"
                    aria-label="Select artwork"
                  >
                    ${icon("cursor")}
                  </button>

                  <button
                    type="button"
                    data-studio-tool="text"
                    aria-label="Toggle caption"
                  >
                    ${icon("type")}
                  </button>

                  <button
                    type="button"
                    data-studio-tool="photo"
                    aria-label="Change photo"
                  >
                    ${icon("image")}
                  </button>

                  <button
                    type="button"
                    data-studio-tool="color"
                    aria-label="Change caption color"
                  >
                    ${icon("palette")}
                  </button>

                </div>

                <div class="on-canvas">

                  <div class="on-design">

                    ${pic(studioPhoto)}

                    <div
                      class="on-caption"
                      style="background:${colors[studioColor]}"
                      ${studioText ? "" : "hidden"}
                    >
                      Good things grow together.
                    </div>

                    <i class="on-handle-point tl"></i>
                    <i class="on-handle-point tr"></i>
                    <i class="on-handle-point bl"></i>
                    <i class="on-handle-point br"></i>

                  </div>

                </div>

                <div class="on-layers">

                  <strong>Layers</strong>

                  <button
                    type="button"
                    class="on-layer-button on-text"
                    aria-pressed="${studioText}"
                  >
                    ${icon("type")}
                    <span>Text</span>
                  </button>

                  <button
                    type="button"
                    class="on-layer-button on-image"
                  >
                    ${icon("image")}
                    <span>Photo</span>
                  </button>

                  <span>Color</span>

                  <div class="on-swatches">

                    ${colors.map((color, index) => `
                      <button
                        type="button"
                        data-color="${index}"
                        aria-label="${
                          ["Peach", "Lavender", "Sage", "Yellow"][index]
                        }"
                        aria-pressed="${studioColor === index}"
                        style="background:${color}"
                      ></button>
                    `).join("")}

                  </div>

                </div>

              </div>

            </div>

            <div class="on-chin"></div>

          </div>

          <div class="on-stand"></div>
          <div class="on-base"></div>

        </div>
      `;

      note.textContent =
        "Branded graphics and photo editing with Canva and Lightroom.";

      function toggleText(selector) {
        studioText = !studioText;
        render();
        restoreFocus(selector);
      }

      function changePhoto(selector) {
        studioPhoto = (studioPhoto + 1) % photos.length;
        render();
        restoreFocus(selector);
      }

      work.querySelector(".on-text").onclick = () => {
        toggleText(".on-text");
      };

      work.querySelector(".on-image").onclick = () => {
        changePhoto(".on-image");
      };

      work.querySelectorAll("[data-color]").forEach(button => {
        button.onclick = () => {
          studioColor = Number(button.dataset.color);

          render();

          restoreFocus(
            '[data-color="' + studioColor + '"]'
          );
        };
      });

      work.querySelectorAll("[data-studio-tool]").forEach(button => {
        button.onclick = () => {
          const tool = button.dataset.studioTool;

          const selector =
            '[data-studio-tool="' + tool + '"]';

          if (tool === "text") {

            toggleText(selector);

          } else if (tool === "photo") {

            changePhoto(selector);

          } else if (tool === "color") {

            studioColor = (studioColor + 1) % colors.length;

            render();
            restoreFocus(selector);

          } else {

            const artwork = work.querySelector(".on-design");

            if (!reducedMotion.matches) {
              artwork.animate(
                [
                  { outlineColor: "#382d27" },
                  { outlineColor: "#9276ae" }
                ],
                { duration: 450 }
              );
            }
          }
        };
      });
    }

    // ======================================
    // WRITING
    // ======================================

    function writing() {
      work.innerHTML = `
        <div class="on-writing">

          <div class="on-writing-image">

            <img
              src="${photos[3].src}"
              alt="${photos[3].alt}"
              draggable="false"
            >

          </div>

          <div class="on-paper">

            <h3>
              A little something sweet.
            </h3>

            <p>
              Good days deserve good ice cream.
              Stop by, find your favorite flavor
              and enjoy a little moment for yourself.
            </p>

          </div>

        </div>
      `;

      note.textContent =
        "Thoughtful captions that sound like your business.";
    }

    // ======================================
    // CREATIVE MODE NAVIGATION
    // ======================================

    const creativeModes = [
      photography,
      video,
      design,
      writing
    ];

    function render() {
      stop();

      stage.querySelectorAll("[data-mode]").forEach(button => {
        button.setAttribute(
          "aria-pressed",
          String(Number(button.dataset.mode) === mode)
        );
      });

      creativeModes[mode]();
    }

    stage.querySelectorAll("[data-mode]").forEach(button => {
      button.onclick = () => {
        const next = Number(button.dataset.mode);

        if (mode === next) return;

        if (next === 2) studioPhoto = 0;

        mode = next;
        render();
      };
    });

    render();
  }

  // ========================================
  // SHARE — REFINED SOCIAL ICONS
  // ========================================

  function share() {
    stage.innerHTML = `
      <div class="on-final on-share-final">

        <div class="on-device on-share-device">

          <div class="on-phone-bezel">

            <div class="on-phone-screen">

              ${phoneStatus()}

              <div class="on-app-header" aria-hidden="true">

                ${icon("heart")}

              </div>

              <div
                class="on-feed"
                tabindex="0"
                aria-label="Scrollable example social media feed"
              >

                ${photos.map((photo, index) => `
                  <article data-post="${index}">

                    <div class="on-handle">

                      <span class="on-avatar">s.</span>
                      <span>small.business</span>

                    </div>

                    ${pic(index)}

                    <div class="on-actions">

                      <button
                        type="button"
                        class="on-like"
                        data-like="${index}"
                        aria-pressed="${likes[index]}"
                        aria-label="${
                          likes[index] ? "Unlike" : "Like"
                        } post"
                      >
                        ${icon("heart")}
                      </button>

                      ${icon("comment")}

                      ${icon("send")}

                      <span class="on-space"></span>

                      ${icon("bookmark")}

                    </div>

                    <div class="on-count">
                      ${counts[index] + Number(likes[index])} likes
                    </div>

                  </article>
                `).join("")}

              </div>

              <div
                class="on-phone-nav"
                aria-hidden="true"
              >

                ${icon("home")}
                ${icon("search")}
                ${icon("plus")}
                ${icon("video")}
                ${icon("user")}

              </div>

              ${homeBar()}

            </div>

          </div>

        </div>

        <div class="on-publishing">

          <h3>Ready to share.</h3>

          <div class="on-channel">
            ${icon("image")}
            Social media
          </div>

          <div class="on-channel">
            ${icon("mail")}
            Email newsletters
          </div>

          <div class="on-channel">
            ${icon("screen")}
            Website content
          </div>

          <p>
            Instagram · Facebook · LinkedIn ·
            Threads · X · Patreon
          </p>

        </div>

      </div>
    `;

    const feed = stage.querySelector(".on-feed");

    feed.scrollTop = feedPosition;

    function toggleLike(index, force = false) {
      likes[index] = force || !likes[index];

      const article = feed.querySelector(
        '[data-post="' + index + '"]'
      );

      const button = article.querySelector(".on-like");

      button.setAttribute(
        "aria-pressed",
        String(likes[index])
      );

      button.setAttribute(
        "aria-label",
        likes[index] ? "Unlike post" : "Like post"
      );

      article.querySelector(".on-count").textContent =
        counts[index] + Number(likes[index]) + " likes";

      if (likes[index]) pulse(button);
    }

    feed.querySelectorAll("[data-like]").forEach(button => {
      button.onclick = () => {
        toggleLike(Number(button.dataset.like));
      };
    });

    feed.querySelectorAll("article .on-pic")
      .forEach((photo, index) => {
        photo.ondblclick = () => {
          toggleLike(index, true);
        };
      });

    ["pointerdown", "wheel", "touchstart", "keydown"]
      .forEach(event => {
        feed.addEventListener(event, stop, {
          passive: true
        });
      });

    let dragging = false;
    let startY = 0;
    let startScroll = 0;

    feed.addEventListener("pointerdown", event => {
      if (
        event.pointerType !== "mouse" ||
        event.target.closest("button")
      ) return;

      dragging = true;
      startY = event.clientY;
      startScroll = feed.scrollTop;
    });

    feed.addEventListener("pointermove", event => {
      if (dragging && event.buttons === 1) {

        feed.scrollTop =
          startScroll + startY - event.clientY;

      } else {
        dragging = false;
      }
    });

    feed.addEventListener("pointerup", () => {
      dragging = false;
    });

    feed.addEventListener("pointerleave", () => {
      dragging = false;
    });

    if (!shareVisited && !reducedMotion.matches) {

      later(() => {

        let start;

        const initialScroll = feed.scrollTop;

        const distance = Math.max(
          0,
          Math.min(
            feed.scrollHeight -
            feed.clientHeight -
            initialScroll,
            feed.clientHeight * .65
          )
        );

        function tick(time) {
          if (
            !feed.isConnected ||
            reducedMotion.matches
          ) return;

          if (start === undefined) start = time;

          const progress = Math.min(
            1,
            (time - start) / 2200
          );

          feed.scrollTop =
            initialScroll +
            distance *
            (1 - Math.cos(progress * Math.PI)) / 2;

          if (progress < 1) {
            raf = requestAnimationFrame(tick);
          }
        }

        raf = requestAnimationFrame(tick);

      }, 650);
    }

    shareVisited = true;
  }

  // ========================================
  // GROW
  // ========================================

  function grow() {
    let liked = false;

    const outcomes = [
      ["Be recognized.", "Build an authentic presence."],
      ["Be remembered.", "Nurture genuine relationships."],
      ["Be chosen.", "Turn connection into opportunity."]
    ];

    stage.innerHTML = `
      <div class="on-final on-grow-final">

        <div class="on-social">

          <div class="on-post">

            ${pic(0)}

            <div class="on-actions">

              <button
                type="button"
                class="on-like"
                aria-label="Like post"
                aria-pressed="false"
              >
                ${icon("heart")}
              </button>

              ${icon("comment")}

              ${icon("send")}

              <span class="on-space"></span>

              <button
                type="button"
                class="on-save"
                aria-label="${saved ? "Unsave" : "Save"} post"
                aria-pressed="${saved}"
              >
                ${icon("bookmark")}
              </button>

            </div>

            <div class="on-count">
              48 likes
            </div>

          </div>

          <button
            type="button"
            class="on-follow"
            aria-pressed="${following}"
          >

            ${icon(following ? "following" : "follow")}

            <span>
              ${following ? "Following" : "Follow"}
            </span>

          </button>

        </div>

        <div class="on-outcomes">

          ${outcomes.map((outcome, index) => `
            <div
              class="on-outcome ${
                index === 0 ? "active" : ""
              }"
            >

              <strong>${outcome[0]}</strong>

              <p ${index === 0 ? "" : "hidden"}>
                ${outcome[1]}
              </p>

            </div>
          `).join("")}

        </div>

      </div>
    `;

    const social = stage.querySelector(".on-social");
    const heart = social.querySelector(".on-like");
    const follow = social.querySelector(".on-follow");
    const save = social.querySelector(".on-save");

    function showOutcome(index) {
      stage.querySelectorAll(".on-outcome")
        .forEach((element, position) => {

          element.classList.toggle(
            "active",
            position === index
          );

          element.querySelector("p").hidden =
            position !== index;
        });
    }

    function setLike(value) {
      liked = value;

      heart.setAttribute(
        "aria-pressed",
        String(value)
      );

      heart.setAttribute(
        "aria-label",
        value ? "Unlike post" : "Like post"
      );

      social.querySelector(".on-count").textContent =
        48 + Number(value) + " likes";

      showOutcome(0);

      if (value) pulse(heart);
    }

    function showNotice(message, type = "follow") {
      social.querySelectorAll(".on-notice")
        .forEach(element => element.remove());

      const notice = document.createElement("div");

      notice.className = "on-notice";
      notice.setAttribute("role", "status");

      notice.innerHTML = `
        ${icon(type)}
        <span></span>
      `;

      notice.querySelector("span").textContent = message;

      social.appendChild(notice);

      setTimeout(() => notice.remove(), 2700);
    }

    heart.onclick = () => {
      stop();
      setLike(!liked);
    };

    social.querySelector(".on-pic").ondblclick = () => {
      stop();
      setLike(true);
    };

    follow.onclick = () => {
      stop();

      following = !following;

      follow.setAttribute(
        "aria-pressed",
        String(following)
      );

      follow.innerHTML = `
        ${icon(following ? "following" : "follow")}

        <span>
          ${following ? "Following" : "Follow"}
        </span>
      `;

      showOutcome(1);

      if (following) {
        showNotice("New follower");
      }
    };

    save.onclick = () => {
      stop();

      saved = !saved;

      save.setAttribute(
        "aria-pressed",
        String(saved)
      );

      save.setAttribute(
        "aria-label",
        saved ? "Unsave post" : "Save post"
      );

      showOutcome(2);

      if (saved) {
        showNotice("Post saved", "bookmark");
      }
    };

    if (!reducedMotion.matches) {

      later(() => {
        setLike(true);
      }, 650);

      later(() => {
        showNotice("New follower");
        showOutcome(1);
      }, 1650);

    } else {

      setLike(true);
    }
  }

  // ========================================
  // SERVICE NAVIGATION
  // ========================================

  const scenes = [
    connect,
    plan,
    create,
    share,
    grow
  ];

  function selectService(index) {
    if (!scenes[index] || active === index) return;

    if (active === 3) {
      feedPosition =
        stage.querySelector(".on-feed")?.scrollTop || 0;
    }

    stop();

    active = index;

    buttons.forEach((button, position) => {
      const selected = position === index;

      button.classList.toggle("is-active", selected);

      button.setAttribute(
        "aria-pressed",
        String(selected)
      );

      if (button.hasAttribute("aria-selected")) {
        button.setAttribute(
          "aria-selected",
          String(selected)
        );
      }
    });

    stage.dataset.scene = services[index].name;
    stage.dataset.active = String(index);

    scenes[index]();

    headline.textContent = services[index].headline;
    description.textContent = services[index].description;
  }

  buttons.forEach((button, index) => {

    button.addEventListener("click", () => {
      selectService(index);
    });

    button.addEventListener("keydown", event => {

      let next;

      if (["ArrowRight", "ArrowDown"].includes(event.key)) {

        next = (index + 1) % buttons.length;

      } else if (
        ["ArrowLeft", "ArrowUp"].includes(event.key)
      ) {

        next =
          (index + buttons.length - 1) % buttons.length;

      } else if (event.key === "Home") {

        next = 0;

      } else if (event.key === "End") {

        next = buttons.length - 1;

      } else {

        return;
      }

      event.preventDefault();

      buttons[next].focus();
      selectService(next);
    });
  });

  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) {
      stop();

      stage.getAnimations({ subtree: true })
        .forEach(animation => animation.cancel());

      stage.querySelectorAll(".on-print")
        .forEach(button => button.classList.add("captured"));
    }
  });

  // ========================================
  // INITIAL CONNECT ENTRANCE
  // ========================================

  selectService(0);

  if (
    !reducedMotion.matches &&
    "IntersectionObserver" in window
  ) {

    stage.querySelectorAll(
      ".on-invite, .on-portrait-area"
    ).forEach(element => {

      element.getAnimations().forEach(animation => {
        animation.pause();
      });
    });

    const observer = new IntersectionObserver(entries => {

      if (!entries.some(entry => entry.isIntersecting)) {
        return;
      }

      if (active === 0) {
        stage.querySelectorAll(
          ".on-invite, .on-portrait-area"
        ).forEach(element => {

          element.getAnimations().forEach(animation => {
            animation.play();
          });
        });
      }

      observer.disconnect();

    }, {
      threshold: .2
    });

    observer.observe(stage);
  }

})();

// ==========================================
// ABOUT — EDITORIAL REVEAL
// ==========================================

(() => {
  const about = document.getElementById("about");

  if (!about) return;

  if (
    reducedMotion.matches ||
    !("IntersectionObserver" in window)
  ) {
    about.classList.add("about-visible");
    return;
  }

  about.classList.add("about-ready");

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        about.classList.add("about-visible");
        observer.disconnect();
      }
    });
  }, {
    threshold: .15
  });

  observer.observe(about);
})();

// ==========================================
// FOOTER
// ==========================================

(() => {
  const footer = document.getElementById("footer");

  if (!footer) return;

  const LINKEDIN_URL =
    "https://www.linkedin.com/in/kristen-r-91b690185/";

  const EMAIL_ADDRESS = "";

  const linkedin = document.getElementById("footerLinkedIn");
  const email = document.getElementById("footerEmail");
  const year = document.getElementById("footerYear");

  if (linkedin && LINKEDIN_URL) {
    linkedin.href = LINKEDIN_URL;
    linkedin.target = "_blank";
    linkedin.rel = "noopener noreferrer";

    linkedin.removeAttribute("aria-disabled");
    linkedin.setAttribute("aria-label", "LinkedIn");
  }

  if (email && EMAIL_ADDRESS) {
    email.href = `mailto:${EMAIL_ADDRESS}`;

    email.removeAttribute("aria-disabled");
    email.setAttribute("aria-label", "Email Kristen");
  }

  if (year) {
    year.textContent = new Date().getFullYear();
  }
})();
