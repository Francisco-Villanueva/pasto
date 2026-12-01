Panel lateral derecho para editar algo largo sin salir de la lista (hoy: crear y editar un plato).

- Implementación: `src/components/ui/Sheet.tsx`. Clases: `pasto-sheet`.
- Props: `open`, `onClose` (X y Esc), `title`, `footer` y el contenido.
- Ocupa un cuarto del ancho de la pantalla, con un mínimo de 360px; hasta 720px de ancho de pantalla ocupa todo.
- Cabecera con título y X arriba a la derecha, y pie con las acciones: los dos quedan fijos y solo el medio hace scroll.
- Las acciones van en `pasto-sheet__actions`: Cancelar (`ghost`) y la principal (`primary`). Los errores generales van en el pie, arriba de las acciones.
- Usa `<dialog>` nativo, igual que `Modal`. Para decisiones cortas seguí usando `Modal`.
