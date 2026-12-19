(() => {
  "use strict";

  const byId = (id) => document.getElementById(id);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Scroll progress at the very top of the page.
  const progressBar = byId("scrollProgress");
  let ticking = false;
  const updateProgress = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(updateProgress);
      ticking = true;
    }
  }, { passive: true });
  updateProgress();

  // Small rotating role line — the main headline stays calm and readable.
  const role = byId("rotatingRole");
  const roles = ["Aspiring DevOps Engineer", "Cloud & Automation Learner", "BCA Student & Builder"];
  let roleIndex = 0;
  if (role && !reducedMotion) {
    window.setInterval(() => {
      role.classList.add("is-changing");
      window.setTimeout(() => {
        roleIndex = (roleIndex + 1) % roles.length;
        role.textContent = roles[roleIndex];
        role.classList.remove("is-changing");
      }, 190);
    }, 3200);
  }

  // Reveal elements as they enter the viewport.
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    revealItems.forEach((item, index) => {
      item.style.transitionDelay = `${Math.min(index % 4, 3) * 65}ms`;
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  // Filter the tool cards without reloading the page.
  const filterButtons = document.querySelectorAll(".filter-button");
  const toolCards = document.querySelectorAll(".tool-card");
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selected = button.dataset.filter;
      filterButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
      });
      toolCards.forEach((card) => {
        const show = selected === "all" || card.dataset.category === selected;
        card.classList.toggle("is-hidden", !show);
      });
    });
  });

  // Compact mobile navigation.
  const menuToggle = byId("menuToggle");
  const primaryNav = byId("primaryNav");
  const closeMenu = () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    primaryNav.classList.remove("is-open");
  };
  menuToggle.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    primaryNav.classList.toggle("is-open", open);
  });
  primaryNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  // Change the laptop screen when a project card becomes the active scroll section.
  const projectItems = [...document.querySelectorAll(".project-item")];
  const screenContent = byId("screenContent");
  const screenTitle = byId("screenTitle");
  const screenDescription = byId("screenDescription");
  const screenVisual = byId("screenVisual");
  const screenStack = byId("screenStack");
  const screenNumber = byId("screenNumber");
  const screenType = document.querySelector(".screen-index span");

  const visualTemplates = [
    `<div class="metric-card"><span>CPU LOAD</span><strong>24<span>%</span></strong><div class="metric-bars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div>
     <div class="metric-card"><span>UPTIME</span><strong>99<span>.9%</span></strong><div class="uptime-line"></div></div>`,
    `<div class="metric-card pipeline-card"><span>BUILD STAGE</span><strong>PASS<span> ✓</span></strong><div class="uptime-line"></div></div>
     <div class="metric-card pipeline-card"><span>DELIVERY FLOW</span><strong>04<span> steps</span></strong><div class="metric-bars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div>`,
    `<div class="metric-card"><span>DESIRED STATE</span><strong>SYNC<span> ✓</span></strong><div class="uptime-line"></div></div>
     <div class="metric-card"><span>DEPLOY FLOW</span><strong>GIT<span> →</span></strong><div class="metric-bars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div>`
  ];

  const setActiveProject = (item, index) => {
    projectItems.forEach((project) => project.classList.toggle("is-current", project === item));
    const title = (item.dataset.title || "Project preview.").split(" ");
    const firstWord = title.shift() || "Project";
    screenTitle.replaceChildren(document.createTextNode(`${firstWord} `));
    const accent = document.createElement("em");
    accent.textContent = title.join(" ");
    screenTitle.appendChild(document.createElement("br"));
    screenTitle.appendChild(accent);
    screenDescription.textContent = item.dataset.description || "A small build, one useful lesson at a time.";
    screenType.textContent = item.dataset.type || "PROJECT";
    screenNumber.textContent = `${String(index + 1).padStart(2, "0")} — 03`;
    screenStack.replaceChildren();
    (item.dataset.tools || "").split("|").filter(Boolean).forEach((tool) => {
      const chip = document.createElement("span");
      chip.textContent = tool;
      screenStack.appendChild(chip);
    });
    screenVisual.innerHTML = visualTemplates[index] || visualTemplates[0];
    screenContent.style.animation = "none";
    // Force a reflow so the screen content gets a fresh entrance each time.
    void screenContent.offsetWidth;
    screenContent.style.animation = "";
  };

  if (projectItems.length && "IntersectionObserver" in window) {
    const projectObserver = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) {
        const index = projectItems.indexOf(visible.target);
        if (index >= 0) setActiveProject(visible.target, index);
      }
    }, { threshold: [0.25, 0.45, 0.65], rootMargin: "-28% 0px -36% 0px" });
    projectItems.forEach((item) => projectObserver.observe(item));
  }

  // Keep the footer year current.
  byId("currentYear").textContent = String(new Date().getFullYear());
})();
