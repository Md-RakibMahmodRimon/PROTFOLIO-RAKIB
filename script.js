const menuButton = document.querySelector("#menu-toggle");
const menu = document.querySelector("#primary-navigation");
const menuIcon = document.querySelector("#menu-icon");
const themeButton = document.querySelector("#theme-toggle");
const themeIcon = document.querySelector("#theme-icon");
const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
const submitButton = document.querySelector("#submit-button");
const profilePhoto = document.querySelector("#profile-photo");
const photoFallback = document.querySelector("#photo-fallback");

document.querySelector("#year").textContent = new Date().getFullYear();

function showPhotoFallback() {
  profilePhoto.hidden = true;
  photoFallback.hidden = false;
}
profilePhoto.addEventListener("error", showPhotoFallback);
if (profilePhoto.complete && profilePhoto.naturalWidth === 0) showPhotoFallback();

menuButton.addEventListener("click", () => {
  const open = menu.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  menuIcon.textContent = open ? "✕" : "☰";
});

menu.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  menu.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open navigation");
  menuIcon.textContent = "☰";
}));

themeButton.addEventListener("click", () => {
  const light = document.body.classList.toggle("light");
  themeIcon.textContent = light ? "☾" : "☀";
  themeButton.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
});

const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const sections = [...document.querySelectorAll("main section[id]")];

if ("IntersectionObserver" in window && !motionPreference.matches) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -45px 0px", threshold: .08 });

  document.querySelectorAll(".reveal").forEach(element => revealObserver.observe(element));
} else {
  document.querySelectorAll(".reveal").forEach(element => element.classList.add("visible"));
}

let scrollTicking = false;

function updateScrollState() {
  const marker = window.scrollY + Math.min(window.innerHeight * .38, 260);
  let current = sections[0];

  for (const section of sections) {
    if (section.offsetTop <= marker) current = section;
  }

  menu.querySelectorAll("a").forEach(link => {
    const active = link.getAttribute("href") === "#" + current.id;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });

  scrollTicking = false;
}

window.addEventListener("scroll", () => {
  if (!scrollTicking) {
    scrollTicking = true;
    requestAnimationFrame(updateScrollState);
  }
}, { passive: true });
window.addEventListener("resize", updateScrollState, { passive: true });
updateScrollState();

function setStatus(message, state = "") {
  formStatus.textContent = message;
  formStatus.className = "form-status" + (state ? " " + state : "");
}

contactForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  submitButton.disabled = true;
  submitButton.textContent = "Sending…";
  setStatus("Sending your message…");

  try {
    const formData = new FormData(contactForm);

    const response = await fetch(contactForm.action, {
      method: "POST",
      body: formData,
      headers: { Accept: "application/json" }
    });

    if (!response.ok) throw new Error("Form submission failed");

    setStatus("Thank you! Your message has been sent.", "success");
    contactForm.reset();
  } catch (error) {
    setStatus("Sorry, your message could not be sent. Please try again or email me directly.", "error");
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = 'Send message <span aria-hidden="true">↗</span>';
  }
});
