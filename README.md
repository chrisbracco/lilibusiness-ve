# lilibusiness-ve

**Propuesta boceto** de presencia digital para **Lilibeth Leaño** ([@lilibusiness.ve](https://www.instagram.com/lilibusiness.ve/)), estratega de imagen personal y coach de estética, belleza y bienestar.

**No es su sitio oficial.** Las fotos, los testimonios, las cifras marcadas como *demo* y las personas del panel son de demostración, y se marcan como tales.

## Una sola experiencia

Todo vive en `index.html`, en la raíz. La landing presenta a Lili. "Empieza ya" lleva al registro dentro de la misma página, y de ahí a los paneles, sin pasar a otro sitio. Las vistas de la app se abren con rutas `#/…` y la landing queda con sus anclas normales (`#ofrezco`, `#paquetes`…).

| Vista | Ruta |
|---|---|
| Landing | `/` (anclas `#inicio`, `#ofrezco`, `#seguimiento`, `#comunidad`, `#paquetes`, `#agenda`) |
| Registro | `#/registro` |
| Paso Herbalife (opcional) | `#/registro/herbalife` |
| Panel de la persona | `#/panel/hoy`, `#/panel/progreso`, `#/panel/plan` |
| Perfil demo | `#/demo` (entra como "Ana R.", una persona ficticia) |
| Panel de Lili | `#/lili` |
| Ficha de persona | `#/lili/p/{id}` |
| Herbalife | `#/herbalife` |
| PDF imprimible | `#/imprimir/avance/{id}`, `#/imprimir/certificado/{id}` |

En cuanto al cumplimiento, el sitio no hace promesas de salud ni de ingresos, aclara que no es un sitio oficial de Herbalife y lleva `noindex`.

## Configuración editable

Los datos pendientes de Lili están en **`assets/js/config.js`**:

- WhatsApp.
- ID de Herbalife.
- Las 3 letras.
- El enlace de Distribuidor.
- Los tipos de usuario.
- Las medidas.
- Las comidas.

Mientras un campo esté vacío, su botón se desactiva o abre WhatsApp sin destinatario. Nada de eso se inventó.

## Cómo verla

- **Local:** abre `index.html` en el navegador. Funciona sin servidor.
- **Vercel:** importa el repositorio sin configuración ni compilación. `vercel.json` redirige `/app` y `/app/` a la raíz.
- **GitHub Pages:** en *Settings → Pages*, elige la rama `main` y la carpeta `/ (root)`. `app/index.html` es solo un redirect a la raíz para los enlaces viejos.

## Estructura

```
index.html              Landing + contenedor de las vistas de la app
assets/css/styles.css   Estilos únicos: paleta, tipografía, cristal, app, impresión
assets/js/config.js     Configuración editable (placeholders por confirmar con Lili)
assets/js/site.js       Landing y router (ligero, diferido)
assets/js/app.js        Vistas de la app; se carga solo al entrar a una ruta #/
vercel.json             Redirección /app → / y caché de assets
app/index.html          Redirect a la raíz (compatibilidad)
PROPUESTA.md            Qué se construyó, qué es demo, rendimiento, stack y pendientes
```

## Pendiente (antes de convertirlo en sitio real)

- [ ] **Fotos reales.** El retrato es un placeholder con sus iniciales. Falta:
  - Un retrato en buena resolución.
  - Las fotos de la galería: Spa & Brunch, Xtreme Bike, asesoría y comunidad.
- [ ] **Datos de `config.js`:**
  - WhatsApp.
  - ID de Herbalife.
  - Las 3 letras.
  - El enlace de Distribuidor.
  - Los tipos de usuario.
  - Los consumos.
- [ ] **Precios y alcances** de cada paquete. Hoy ninguno tiene precio.
- [ ] **Textos finales**, el tono y la redacción del aviso legal de Herbalife, validados con ella.
- [ ] **Testimonios y cifras reales**, con autorización. Los ~6.900 seguidores de Instagram son el único dato real.
- [ ] **Fecha** de la próxima Spa & Brunch Experience.
- [ ] Cuando sea oficial:
  - Quitar la barra de "Propuesta boceto" y el `noindex`.
  - Conectar el backend (ver `PROPUESTA.md`).
  - Configurar un dominio propio.
