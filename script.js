document.addEventListener("DOMContentLoaded", () => {
  /* --- 1. Intersection Observer for Scroll Fade-Ups --- */
  const observerOptions = {
    root: null,
    rootMargin: "0px",
    threshold: 0.15, // 15% visible triggers the animation
  };

  const scrollObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        // Unobserve after firing to prevent re-animating
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  const fadeElements = document.querySelectorAll(".fade-up-scroll");
  fadeElements.forEach((el) => scrollObserver.observe(el));

  /* --- 2. Advanced Scroll Parallax (Apple Style via requestAnimationFrame) --- */
  // Elements to track
  const heroSection = document.getElementById("hero");
  const bookParallax = document.getElementById("book-parallax");
  const heroContent = document.querySelector(".hero-content");

  // Author image parallax
  const authorSection = document.getElementById("author");
  const authorImageParallax = document.getElementById("author-image-parallax");

  let lastKnownScrollPosition = 0;
  let ticking = false;

  window.addEventListener("scroll", () => {
    lastKnownScrollPosition = window.scrollY;

    // Use requestAnimationFrame for smooth 60fps repaints instead of firing every pixel
    if (!ticking) {
      window.requestAnimationFrame(() => {
        applyParallaxEffects(lastKnownScrollPosition);
        ticking = false;
      });
      ticking = true;
    }
  });

  function applyParallaxEffects(scrollPos) {
    // --- HERO PARALLAX ---
    // The hero container has 180vh height. We scroll through it.
    if (heroSection && bookParallax) {
      const heroRect = heroSection.getBoundingClientRect();
      // How far we have scrolled into the hero section (0 to height)
      const scrollDistanceInHero = -heroRect.top;
      const heroHeight = heroRect.height;
      const windowHeight = window.innerHeight;

      // Only apply if hero is in viewport
      if (heroRect.top <= 0 && heroRect.bottom >= windowHeight) {
        // Calculate progress from 0 to 1
        const progress = scrollDistanceInHero / (heroHeight - windowHeight);

        // Book Animation: Starts at 0vh and moves up slowly to -15vh
        // This prevents the book from flying up too fast and getting cut off
        const bookTranslateY = progress * -15; // vh units
        const bookScale = 1 + progress * 0.15; // scales from 1x to 1.15x

        bookParallax.style.transform = `translateY(${bookTranslateY}vh) scale(${bookScale})`;

        // Content Animation: Fades out extremely slowly so the next section visually scrolls over it
        const contentOpacity = 1 - progress * 0.4;
        const contentTranslateY = progress * -20; // px

        if (contentOpacity >= 0) {
          heroContent.style.opacity = Math.max(0, contentOpacity);
          heroContent.style.transform = `translateY(calc(-5vh + ${contentTranslateY}px))`; // maintain baseline offset
        } else {
          heroContent.style.opacity = 0;
        }
      }
    }

    // --- AUTHOR IMAGE PARALLAX (Internal Container Scroll) ---
    if (authorSection && authorImageParallax) {
      const authorRect =
        authorImageParallax.parentElement.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // Check if element is in viewport
      if (authorRect.top < windowHeight && authorRect.bottom > 0) {
        // Calculate percentage of element scrolled through viewport
        // 0 means element top is at window bottom, 1 means element bottom is at window top
        const scrollPercent =
          (windowHeight - authorRect.top) / (windowHeight + authorRect.height);

        // Translate the image inversely. Because the image is 130% height,
        // we move it from 0% to -20% of its own height to create the parallax gap.
        const moveY = scrollPercent * -20; // percentage

        authorImageParallax.style.transform = `translateY(${moveY}%)`;
      }
    }
  }

  /* --- 3. Navbar Background Toggle --- */
  const navbar = document.getElementById("navbar");
  window.addEventListener("scroll", () => {
    if (window.scrollY > 20) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  });

  /* --- 4. Smooth Anchor Scrolling --- */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const targetId = this.getAttribute("href");
      if (targetId === "#") return;
      const targetElement = document.querySelector(targetId);

      if (targetElement) {
        e.preventDefault();
        window.scrollTo({
          top: targetElement.offsetTop,
          behavior: "smooth",
        });
      }
    });
  });
});
