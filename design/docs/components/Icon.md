Íconos de la app. **Incorporación al sistema**: el manual no define íconos.

- Implementación: `app/src/components/ui/Icon.tsx`, sobre la librería Lucide.
- Trazo redondeado de 2px, grosor parejo, `currentColor` (tomando `ink` u `on-brand` del contexto) y tamaño de 18px por defecto (28px en estados vacíos).
- Siempre acompañan a un texto: van ocultos para lectores de pantalla (`aria-hidden`). Los botones solo con ícono (`pasto-actionbtn`) son la excepción: cerrar un panel y las acciones de las tarjetas del catálogo y de las fotos. Siempre llevan `aria-label` y `title`.
- Usos: imprimir, descargar CSV, copiar mensaje, WhatsApp, editar, avisos y estados vacíos.
