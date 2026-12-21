# Sol y Deco · Demo de tienda y punto de venta

Abrí `index.html` en Chrome o Edge. Usá **Tienda web** y **Panel POS** para moverte entre las dos vistas. Se pueden abrir directamente con `#tienda` y `#pos` en el mismo archivo.

Para servirla por HTTP en tu equipo, ejecutá `python -m http.server 8765 --bind 127.0.0.1` desde esta carpeta y abrí [la demo local](http://127.0.0.1:8765).

1. Entrá en **Panel POS** y editá el Sillón Alba rosa.
2. Guardá el stock en cero.
3. Volvé a la tienda y verificá que diga **Sin stock**.
4. Probá **Nuevo producto** para agregar otro artículo o variante.

La demo guarda datos ficticios en el almacenamiento local del navegador. Usa un archivo para el inventario de ejemplo, otro para la interacción de las dos vistas y una hoja de estilos compartida. Las vistas locales usan el mismo inventario, sin conexión con otros dispositivos. El panel es accesible desde la tienda y está diseñado para demostración.

En **Panel POS → Ventas**, elegí un producto y registrá una venta de muestra. El historial conserva la venta y el inventario descuenta las unidades vendidas. Desde la fila podés tocar **Emitir factura** y abrir el comprobante de muestra. La factura se guarda vinculada a la venta y queda disponible en **Ver factura**.

Los módulos Caja, Facturación y Reportes quedan bloqueados. La emisión desde Ventas funciona en modo demo, sin conexión a ARCA ni validez fiscal. El botón de WhatsApp muestra el mensaje que se prepararía, sin destinatario. Los productos nuevos usan un espacio «Sin foto». La tienda usa imágenes de referencia de Unsplash, incluida [la foto del sillón de M R](https://unsplash.com/photos/a-living-room-with-a-pink-couch-and-pillows-Z9WwgohFqc0).
