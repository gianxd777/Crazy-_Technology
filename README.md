# Crazy Technology: estructura del proyecto

- `index.html`: tienda pública para clientes. Lee `catalogo.json`. No tiene enlaces ni accesos al admin.
- `admin.html`: panel privado. Los costos y ventas viven solo en el IndexedDB del navegador del dueño. Sube esta página solo si la necesitas; no aparece en la tienda.
- `catalogo.json`: catálogo público que lee la tienda. Se genera con "Exportar catalogo.json Público" en el admin y se sube a la raíz del repositorio. El archivo incluido está vacío.
- `css/styles.css`: estilos compartidos.
- `js/core.js`: taxonomía, estado y avisos compartidos.
- `js/store.js`: lógica de la tienda.
- `js/admin.js`: lógica del admin, base de datos local y importación/exportación.

## Probar en local
La tienda usa `fetch` para leer `catalogo.json`, así que no funciona abriendo el archivo con doble clic. Usa un servidor local:

    cd crazy-technology
    python3 -m http.server 8000

Luego abre http://localhost:8000 (tienda) y http://localhost:8000/admin.html (admin).

## Flujo de publicación
1. En admin.html, registra o edita productos.
2. Descarga "catalogo.json público" (no incluye costos).
3. Reemplaza `catalogo.json` en el repositorio y sube los cambios a GitHub Pages.
4. Guarda el "Respaldo privado" (con costos) fuera del repositorio.

## Pendiente conocido
- El acceso al admin todavía acepta cualquier clave.
- Las fotos siguen en base64 dentro del JSON.
- La categoría "Cables y Adaptadores (Cat. #40)" y los textos con "40" siguen sin corregir.
- El libro de reclamaciones se guarda solo en el navegador del cliente.
