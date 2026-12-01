"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Star, Trash2 } from "lucide-react";
import { Icon, Notice } from "@/components/ui";
import { IMAGE_TYPES, MAX_PRODUCT_IMAGES, pickImageFiles } from "@/domain/product-images";

/** Una foto del plato. `pending`: elegida en este equipo y todavía sin guardar. */
export type ProductImage = { id: string; url: string; name: string; pending: boolean };

/**
 * Galería de fotos de un plato: elegir o arrastrar archivos, quitarlos y marcar la principal (la
 * primera). Es solo la interfaz: subir y guardar los archivos todavía no está implementado, así que
 * las fotos nuevas viven en el navegador y se avisa que no se guardan.
 */
export function ProductImages({
  images,
  onChange,
}: {
  images: ProductImage[];
  onChange: (images: ProductImage[]) => void;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const created = useRef<string[]>([]);

  // Las vistas previas ocupan memoria hasta que se liberan.
  useEffect(() => {
    const urls = created.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  function add(files: File[]) {
    const picked = pickImageFiles(files, images.length);
    setMessage(picked.message);
    if (picked.accepted.length === 0) return;
    onChange([
      ...images,
      ...picked.accepted.map((file) => {
        const url = URL.createObjectURL(file);
        created.current.push(url);
        return { id: url, url, name: file.name, pending: true };
      }),
    ]);
  }

  const full = images.length >= MAX_PRODUCT_IMAGES;

  return (
    <div className="pasto-gallery">
      {images.length > 0 && (
        <ul className="pasto-gallery__grid">
          {images.map((image, index) => (
            <li key={image.id} className="pasto-gallery__item">
              {/* eslint-disable-next-line @next/next/no-img-element -- link externo o vista previa local */}
              <img src={image.url} alt={`Foto ${index + 1}: ${image.name}`} />
              {(index === 0 || image.pending) && (
                <span className="pasto-gallery__tags">
                  {index === 0 && <span>Principal</span>}
                  {image.pending && <span>Sin guardar</span>}
                </span>
              )}
              <span className="pasto-gallery__actions">
                {index > 0 && (
                  <button
                    type="button"
                    className="pasto-actionbtn"
                    aria-label={`Usar ${image.name} como principal`}
                    title="Usar como principal"
                    onClick={() => onChange([image, ...images.filter((i) => i.id !== image.id)])}
                  >
                    <Icon icon={Star} size={16} />
                  </button>
                )}
                <button
                  type="button"
                  className="pasto-actionbtn"
                  aria-label={`Quitar ${image.name}`}
                  title="Quitar foto"
                  onClick={() => {
                    setMessage(null);
                    onChange(images.filter((i) => i.id !== image.id));
                  }}
                >
                  <Icon icon={Trash2} size={16} />
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}

      {!full && (
        <label
          className={dragging ? "pasto-dropzone is-dragging" : "pasto-dropzone"}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            add(Array.from(e.dataTransfer.files));
          }}
        >
          <input
            type="file"
            className="sr-only"
            accept={IMAGE_TYPES.join(",")}
            multiple
            onChange={(e) => {
              add(Array.from(e.target.files ?? []));
              // Permite volver a elegir el mismo archivo después de quitarlo.
              e.target.value = "";
            }}
          />
          <Icon icon={ImagePlus} size={24} />
          <b>Agregar fotos</b>
          <span className="caption muted">
            Arrastralas o elegilas. JPG, PNG o WebP de hasta 5 MB; máximo {MAX_PRODUCT_IMAGES}.
          </span>
        </label>
      )}

      {message && <Notice role="alert">{message}</Notice>}
      {images.some((i) => i.pending) && (
        <Notice role="status">
          La subida de fotos todavía no está disponible: las marcadas “Sin guardar” se pierden al
          cerrar. Para publicar una foto, usá el link de la imagen.
        </Notice>
      )}
    </div>
  );
}
