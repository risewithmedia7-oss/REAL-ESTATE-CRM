// WonderMotion - Scroll animation observer
// Applies fade-up animation to .fade-up elements when they enter viewport

import { useEffect } from "react";

const WonderMotion = () => {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }
    );

    document.querySelectorAll(".fade-up").forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return null;
};

export default WonderMotion;
