"use client";

import { useEffect } from "react";

/**
 * En la portada, la cabecera arranca oculta y aparece apenas se hace scroll
 * (marca `data-revealed` en la cabecera). Los estilos viven en globals.css (`.v-header--home`).
 */
export function HeaderReveal() {
  useEffect(() => {
    const header = document.querySelector<HTMLElement>(".v-header--home");
    if (!header) return;
    const update = () => header.toggleAttribute("data-revealed", window.scrollY > 16);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return null;
}
