Galería de fotos de un plato dentro del panel de edición del catálogo.

- Implementación: `src/components/admin/ProductImages.tsx`. Reglas de archivos en `src/domain/product-images.ts` (JPG, PNG o WebP, hasta 5 MB, máximo 6). Clases: `pasto-gallery`, `pasto-dropzone`.
- Se eligen o se arrastran archivos. La primera foto es la principal; la estrella cambia cuál es y el tacho la quita.
- Las fotos nuevas se marcan "Sin guardar" y se suben al guardar el plato, reducidas a 1600 px de lado mayor. El orden de la galería es el que se guarda.
- En la tienda: la principal es la miniatura (`pasto-photo--sm`) del armado de packs y el detalle las muestra todas (`pasto-photos`, deslizando). Sin fotos queda el bloque de color.
