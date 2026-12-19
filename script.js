// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// Mobile navigation
const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");

menuToggle.addEventListener("click", () => {
  navMenu.classList.toggle("open");
  menuToggle.textContent = navMenu.classList.contains("open") ? "✕" : "☰";
});

navMenu.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navMenu.classList.remove("open");
    menuToggle.textContent = "☰";
  });
});

// Typing animation
const typedText = document.getElementById("typedText");
const phrases = [
  "Automating deployments.",
  "Exploring cloud technology.",
  "Learning. Building. Improving."
];

let phraseIndex = 0;
let letterIndex = 0;
let deleting = false;

function typeEffect() {
  const currentPhrase = phrases[phraseIndex];

  typedText.textContent = currentPhrase.substring(0, letterIndex);

  if (!deleting && letterIndex < currentPhrase.length) {
    letterIndex++;
    setTimeout(typeEffect, 75);
  } else if (deleting && letterIndex > 0) {
    letterIndex--;
    setTimeout(typeEffect, 35);
  } else {
    deleting = !deleting;

    if (!deleting) {
      phraseIndex = (phraseIndex + 1) % phrases.length;
    }

    setTimeout(typeEffect, deleting ? 1400 : 350);
  }
}

typeEffect();

// Scroll reveal animation
const revealElements = document.querySelectorAll(".reveal");

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.12
});

revealElements.forEach(element => revealObserver.observe(element));

// Small animated stars in the background
const starsContainer = document.getElementById("stars");

for (let i = 0; i < 45; i++) {
  const star = document.createElement("span");
  star.className = "star";
  star.style.left = Math.random() * 100 + "%";
  star.style.top = Math.random() * 100 + "%";
  star.style.animationDelay = Math.random() * 4 + "s";
  star.style.animationDuration = (2 + Math.random() * 4) + "s";
  starsContainer.appendChild(star);
}
