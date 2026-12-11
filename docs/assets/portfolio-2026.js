const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");

if (finePointer.matches) {
  document.querySelectorAll("[data-reactive]").forEach((panel) => {
    panel.addEventListener("pointermove", (event) => {
      if (reducedMotion.matches) return;
      const bounds = panel.getBoundingClientRect();
      panel.style.setProperty("--px", `${event.clientX - bounds.left}px`);
      panel.style.setProperty("--py", `${event.clientY - bounds.top}px`);
    }, { passive: true });
  });
}

const progress = document.querySelector(".reading-progress");
let pending = false;

function renderProgress() {
  const range = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.setProperty("--progress", range > 0 ? Math.min(1, Math.max(0, scrollY / range)) : 0);
  pending = false;
}

function requestProgress() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(renderProgress);
}

addEventListener("scroll", requestProgress, { passive: true });
addEventListener("resize", requestProgress, { passive: true });
requestProgress();

if (window.IntersectionObserver) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (!reducedMotion.matches && entry.boundingClientRect.top > 120) {
        entry.target.animate(
          [{ opacity: .65, transform: "translateY(13px)" }, { opacity: 1, transform: "translateY(0)" }],
          { duration: 360, easing: "cubic-bezier(.2,.7,.25,1)" }
        );
      }
    }
  }, { threshold: .08 });
  document.querySelectorAll(".section, .feature-band, .related").forEach((section) => observer.observe(section));
}
