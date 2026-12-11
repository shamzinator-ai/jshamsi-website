if ("IntersectionObserver" in window) {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const entrance = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entrance.unobserve(entry.target);
      if (motion.matches || entry.boundingClientRect.top < 150) continue;
      entry.target.animate(
        [{ opacity: .64, transform: "translateY(12px)" }, { opacity: 1, transform: "translateY(0)" }],
        { duration: 410, easing: "cubic-bezier(.17,.8,.3,1)" }
      );
    }
  }, { threshold: .06 });
  document.querySelectorAll(".studio-section, .studio-pr, .studio-callout").forEach((section) => entrance.observe(section));
}
