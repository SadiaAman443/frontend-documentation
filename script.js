(() => {
  "use strict";

  const root = document.documentElement;
  const body = document.body;
  const header = document.querySelector(".site-header");
  const courseMap = document.querySelector(".course-map");
  const courseMapButton = document.querySelector(".course-map-button");
  const menuToggle = document.querySelector(".menu-toggle");
  const themeToggle = document.querySelector(".theme-toggle");
  const backToTop = document.querySelector(".back-to-top");
  const progressBar = document.querySelector(".scroll-progress span");
  const navLinks = [...document.querySelectorAll(".course-map-links a, .nav-shortcuts a")];
  const internalLinks = [...document.querySelectorAll('a[href^="#"]')];
  const sections = [...document.querySelectorAll("main section[id], footer[id]")];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let scrollTicking = false;

  const setMenuState = (open) => {
    header.classList.toggle("map-open", open);
    body.classList.toggle("menu-open", open && window.innerWidth <= 900);
    courseMap.setAttribute("aria-hidden", String(!open));
    courseMapButton?.setAttribute("aria-expanded", String(open));
    menuToggle?.setAttribute("aria-expanded", String(open));
    menuToggle?.setAttribute("aria-label", open ? "Close course navigation" : "Open course navigation");
  };

  const toggleMenu = () => setMenuState(!header.classList.contains("map-open"));

  courseMapButton?.addEventListener("click", toggleMenu);
  menuToggle?.addEventListener("click", toggleMenu);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && header.classList.contains("map-open")) {
      setMenuState(false);
      (window.innerWidth <= 900 ? menuToggle : courseMapButton)?.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (!header.classList.contains("map-open")) return;
    if (!header.contains(event.target)) setMenuState(false);
  });

  internalLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const id = link.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;

      event.preventDefault();
      setMenuState(false);
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      history.replaceState(null, "", id);
    });
  });

  const storage = {
    get(key) {
      try {
        return window.localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    set(key, value) {
      try {
        window.localStorage.setItem(key, value);
      } catch {
        // Theme persistence is a progressive enhancement.
      }
    }
  };

  const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)");
  const savedTheme = storage.get("frontend-course-theme");
  const initialTheme = savedTheme || (systemPrefersDark.matches ? "dark" : "light");

  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    themeToggle?.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#07111f" : "#2563eb");
  };

  applyTheme(initialTheme);

  themeToggle?.addEventListener("click", () => {
    const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    storage.set("frontend-course-theme", nextTheme);
  });

  systemPrefersDark.addEventListener?.("change", (event) => {
    if (!storage.get("frontend-course-theme")) applyTheme(event.matches ? "dark" : "light");
  });

  const activateNav = () => {
    const marker = window.scrollY + window.innerHeight * 0.28;
    let current = sections[0]?.id || "hero";

    for (const section of sections) {
      if (section.offsetTop <= marker) current = section.id;
    }

    navLinks.forEach((link) => {
      const active = link.getAttribute("href") === `#${current}`;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };

  const updateScrollUI = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.min((scrollTop / scrollable) * 100, 100) : 0;

    header.classList.toggle("scrolled", scrollTop > 16);
    backToTop?.classList.toggle("visible", scrollTop > 700);
    if (progressBar) progressBar.style.width = `${progress}%`;
    activateNav();
    scrollTicking = false;
  };

  window.addEventListener("scroll", () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(updateScrollUI);
      scrollTicking = true;
    }
  }, { passive: true });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) body.classList.remove("menu-open");
    updateScrollUI();
  });

  backToTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });

  const animateCounter = (element) => {
    if (element.dataset.counted === "true") return;
    element.dataset.counted = "true";

    const target = Number(element.dataset.counter || 0);
    const suffix = element.dataset.suffix || "";
    const duration = reduceMotion ? 0 : 1300;
    const start = performance.now();

    const frame = (now) => {
      const elapsed = Math.min((now - start) / Math.max(duration, 1), 1);
      const eased = 1 - Math.pow(1 - elapsed, 4);
      element.textContent = `${Math.round(target * eased)}${suffix}`;
      if (elapsed < 1) window.requestAnimationFrame(frame);
    };

    if (duration === 0) element.textContent = `${target}${suffix}`;
    else window.requestAnimationFrame(frame);
  };

  const revealItems = document.querySelectorAll(".reveal");
  const animatedContainers = document.querySelectorAll(".timeline, .evaluation-table");
  const counters = document.querySelectorAll("[data-counter]");

  if ("IntersectionObserver" in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    const animationObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.2 });

    const counterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.65 });

    revealItems.forEach((item) => revealObserver.observe(item));
    animatedContainers.forEach((item) => animationObserver.observe(item));
    counters.forEach((counter) => counterObserver.observe(counter));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    animatedContainers.forEach((item) => item.classList.add("is-visible"));
    counters.forEach(animateCounter);
  }

  document.querySelectorAll(".role-accordion details").forEach((details) => {
    details.addEventListener("toggle", () => {
      if (!details.open || window.innerWidth <= 640) return;
      document.querySelectorAll(".role-accordion details").forEach((other) => {
        if (other !== details) other.open = false;
      });
    });
  });

  updateScrollUI();
})();
