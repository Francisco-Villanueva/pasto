Galería de fotos de un plato dentro del panel de edición del catálogo.

- Implementación: `src/components/admin/ProductImages.tsx`. Reglas de archivos en `src/domain/product-images.ts` (JPG, PNG o WebP, hasta 5 MB, máximo 6). Clases: `pasto-gallery`, `pasto-dropzone`.
- Se eligen o se arrastran archivos. La primera foto es la principal; la estrella cambia cuál es y el tacho la quita.
- **Pendiente:** subir y guardar los archivos. Hoy las fotos nuevas viven solo en el navegador, se marcan "Sin guardar" y un aviso lo explica. Lo único que se guarda es el link de la imagen (`products.image_url`, una sola).
- Para completarlo: almacenamiento de archivos, varias imágenes por plato en la base (con su orden) y que el servidor revalide tipo y peso.
