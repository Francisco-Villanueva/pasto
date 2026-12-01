"use client";

import { useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";
import { X } from "lucide-react";
import { Icon } from "./Icon";

type Props = {
  open: boolean;
  /** Se llama al cerrar con la X o con Esc. */
  onClose: () => void;
  title: string;
  /** Acciones fijas al pie: siempre a la vista, aunque el contenido sea largo. */
  footer: ReactNode;
  children: ReactNode;
};

/**
 * Panel lateral derecho sobre <dialog> (foco atrapado y Esc de fábrica), para editar algo largo sin
 * salir de la lista. Cabecera y pie quedan fijos; solo el contenido del medio hace scroll.
 */
export function Sheet({ open, onClose, title, footer, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      if (bodyRef.current) bodyRef.current.scrollTop = 0;
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={ref} className="pasto-sheet" aria-labelledby={titleId} onClose={onClose}>
      <header className="pasto-sheet__head">
        <h2 className="heading" id={titleId}>
          {title}
        </h2>
        <button type="button" className="pasto-actionbtn" aria-label="Cerrar" onClick={onClose}>
          <Icon icon={X} size={22} />
        </button>
      </header>
      <div className="pasto-sheet__body" ref={bodyRef}>
        {children}
      </div>
      <footer className="pasto-sheet__foot">{footer}</footer>
    </dialog>
  );
}
