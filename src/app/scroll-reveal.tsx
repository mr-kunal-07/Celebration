"use client";

import { useEffect, useRef, type ReactNode } from "react";

export default function ScrollReveal({ children }: { children: ReactNode }) {
  const page = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = page.current;
    if (!root || !("IntersectionObserver" in window)) return;

    const reveal = new IntersectionObserver((entries, observer) => {
      for (const { target, isIntersecting } of entries) {
        const isCard = target.matches('[data-scroll-reveal="card"]');
        if (isCard) {
          target.toggleAttribute("data-revealed", isIntersecting);
        } else if (isIntersecting) {
          target.setAttribute("data-revealed", "");
          observer.unobserve(target);
        }
      }
    }, { rootMargin: "0px 0px -24px" });

    root.querySelectorAll("[data-scroll-reveal]").forEach((element) => {
      if (element.matches('[data-scroll-reveal="card"]') || !element.hasAttribute("data-revealed")) reveal.observe(element);
    });

    const shopGrid = root.querySelector(".shop-grid");
    const catalogChanges = new MutationObserver((changes) => {
      for (const { addedNodes, removedNodes } of changes) {
        removedNodes.forEach((node) => {
          if (node instanceof Element) reveal.unobserve(node);
        });
        addedNodes.forEach((node) => {
          if (node instanceof Element && node.matches('[data-scroll-reveal="card"]')) {
            reveal.observe(node);
          }
        });
      }
    });
    if (shopGrid) catalogChanges.observe(shopGrid, { childList: true });

    return () => {
      catalogChanges.disconnect();
      reveal.disconnect();
    };
  }, []);

  return <div id="top" ref={page}>{children}</div>;
}
