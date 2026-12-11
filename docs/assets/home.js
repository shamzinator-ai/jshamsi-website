const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const pointer = window.matchMedia("(hover: hover) and (pointer: fine)");

if (pointer.matches) {
  for (const panel of document.querySelectorAll("[data-reactive]")) {
    panel.addEventListener("pointermove", (event) => {
      if (reducedMotion.matches) return;

      const rect = panel.getBoundingClientRect();
      panel.style.setProperty("--pointer-x", `${event.clientX - rect.left}px`);
      panel.style.setProperty("--pointer-y", `${event.clientY - rect.top}px`);
    }, { passive: true });
  }
}

const progress = document.querySelector(".reading-progress");
let animationFrame;

function updateProgress() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const fraction = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
  progress.style.setProperty("--progress", fraction);
  animationFrame = undefined;
}

function scheduleProgress() {
  if (animationFrame === undefined) {
    animationFrame = window.requestAnimationFrame(updateProgress);
  }
}

window.addEventListener("scroll", scheduleProgress, { passive: true });
window.addEventListener("resize", scheduleProgress, { passive: true });
scheduleProgress();
