(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Close mobile <details> menu on Escape or outside click
  const mobileNav = document.querySelector(".nav-mobile");
  if (mobileNav) {
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mobileNav.open) mobileNav.open = false;
    });
    document.addEventListener("click", (e) => {
      if (mobileNav.open && !mobileNav.contains(e.target)) mobileNav.open = false;
    });
  }

  // Subtle scroll-linked rotation of the 369-mark radial dial on Home
  const dial = document.querySelector(".coin-dial");
  const lawRing = document.querySelector(".laws-coin-ring");
  if ((dial || lawRing) && !reduced) {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (dial) {
          dial.style.transform = `rotate(${((y * 0.035) % 360).toFixed(2)}deg)`;
        }
        if (lawRing) {
          lawRing.style.transform = `rotate(${((-y * 0.025) % 360).toFixed(2)}deg)`;
        }
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // Progressive scroll-reveal & active Law highlight (never hides content without JS)
  if (!reduced && "IntersectionObserver" in window) {
    const reveals = document.querySelectorAll(".reveal");
    if (reveals.length > 0) {
      document.documentElement.classList.add("js-anim");
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          }
        },
        { rootMargin: "0px 0px -6% 0px", threshold: 0.05 }
      );
      for (const el of reveals) {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.95) {
          el.classList.add("is-visible");
        } else {
          io.observe(el);
        }
      }
    }

    const lawPlates = document.querySelectorAll(".law-plate");
    if (lawPlates.length > 0) {
      const lawIo = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              lawPlates.forEach((p) => p.classList.remove("is-active"));
              entry.target.classList.add("is-active");
            }
          }
        },
        { rootMargin: "-30% 0px -45% 0px", threshold: 0.1 }
      );
      lawPlates.forEach((p) => lawIo.observe(p));
    }
  }
})();
