# Crazy Technology: tienda + caja + admin

Tres páginas, un solo repositorio, sin servidor ni Firebase. GitHub guarda los datos.

| Página | Quién la usa | Qué hace |
|---|---|---|
| `index.html` | Clientes | Tienda. Los pedidos salen por WhatsApp. Lee `catalogo.json` + `stock.json`. |
| `venta.html` | Tú o el asesor, en cada local | Caja: buscas por nombre o SKU, cobras y baja el stock. Canal **Presencial** o **Pedido web**. |
| `admin.html` | Solo tú | Productos, precios, stock, costos, ganancias, corte del día y anulaciones. |

## Dónde vive cada dato

| Dato | Dónde | Quién lo ve |
|---|---|---|
| Nombre, foto, descripción | `catalogo.json` + carpeta `img/` (repo público) | Todos |
| Precio, oferta, stock, estado | `stock.json` (repo público) | Todos |
| Ventas | `ventas/AAAA-MM-DD.json` en el repo **privado** | Quien tenga el token |
| **Costos y ganancias** | IndexedDB de tu navegador (el de tu PC) | Solo tú |

Los costos nunca se suben a GitHub. Para llevarlos a otra computadora usa el **Respaldo privado** (pestaña 3 del admin).

## Puesta en marcha (una sola vez)

1. **Repositorio privado de ventas.** En GitHub: New repository → nombre `crazy-technology-ventas` → **Private** → marca *Add a README file* → Create.
2. **Token.** GitHub → Settings → Developer settings → Personal access tokens → *Fine-grained tokens* → Generate new token.
   - Repository access: *Only select repositories* → elige el repo de la web y `crazy-technology-ventas`.
   - Permissions → Repository permissions → **Contents: Read and write**.
   - Crea un token para ti y **uno distinto por cada local o asesor**. Así puedes revocar uno sin afectar a los demás.
3. **Sube el proyecto** al repositorio de la web, reemplazando los archivos (incluye `venta.html`, `stock.json`, `js/github.js` y la carpeta `img/`). Espera 1 o 2 minutos a que GitHub Pages publique.
4. **Admin.** Abre `https://TU-USUARIO.github.io/Crazy-_Technology/admin.html` **en el mismo navegador de tu PC donde lo usabas antes**. Pega el token y conecta. Los costos que ya tenías guardados se recuperan solos.
5. **Caja.** En cada local abre `.../venta.html`, pega el token, elige el local y escribe el nombre del asesor. Queda guardado en ese navegador.

Los nombres de los locales están en `js/github.js` (`CT_LOCALES`).

## Cómo se usa

- **Venta presencial:** escribe el nombre o el SKU. Con el SKU exacto y Enter se agrega directo. Ajusta cantidad y precio si hace falta y pulsa *Cobrar y descontar stock*.
- **Pedido web:** cuando llega el WhatsApp, cambia a *Pedido web*, pega el mensaje y pulsa *Cargar pedido*. El asesor valida con el cliente y cobra. **El stock solo baja en ese momento.**
- **Anular una venta:** solo desde el admin (pestaña 2). La venta queda marcada como anulada y puedes devolver las unidades al stock.
- **Corte del día:** pestaña 2 del admin, con total por canal y local, y CSV.

## Cómo evita errores entre los dos locales

Cada descuento lee la versión más reciente de `stock.json`, resta y guarda. Si el otro local guardó en ese instante, GitHub avisa del conflicto y se repite con el stock actualizado. Si queda 1 unidad y los dos la venden a la vez, uno cobra y al otro le sale *Stock insuficiente*.

## Límites que debes conocer

- La tienda pública ve los cambios cuando GitHub Pages republica: normalmente menos de 1 minuto. La caja y el admin leen directo de GitHub y están al día.
- Cada cambio de stock o venta es un commit. El historial del repo crece; para una tienda es manejable.
- El token es la llave. Guárdalo solo en dispositivos de confianza. `Desconectar` (admin) lo borra del navegador. Si se pierde un celular, revoca ese token en GitHub.
- Quien tenga un token puede modificar los archivos de esos dos repositorios. No es tan seguro como una base de datos con usuarios.
- La ganancia de una venta se calcula con el costo que tengas guardado en tu PC al abrir el corte. Si cambias un costo, el corte de días anteriores se recalcula.
- Si la venta no se pudo guardar en el repo privado (sin internet justo después de cobrar), queda en cola en ese dispositivo y se reenvía sola. No borres los datos del navegador hasta que el aviso desaparezca.

## Probar en local

    python3 -m http.server 8000

Abre http://localhost:8000. En local tendrás que escribir a mano tu usuario y los nombres de los repositorios al conectar.

## Pendiente conocido
- La categoría "Cables y Adaptadores (Cat. #40)" y los textos con "40" siguen sin corregir.
- El libro de reclamaciones se guarda solo en el navegador del cliente.
