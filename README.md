# lilibusiness-ve

**Propuesta boceto**: una landing de referencia para **Lilibeth Leaño** ([@lilibusiness.ve](https://www.instagram.com/lilibusiness.ve/)), estratega de imagen personal y coach de estética, belleza y bienestar.

Esta página muestra cómo podría verse su presencia digital. **No es su sitio oficial.** Las fotos, los testimonios, las cifras marcadas como *demo* y los precios son de demostración, y en la página se marcan como tales.

## Qué incluye

Es una página estática que se diseñó primero para móvil y se adapta a PC. Tiene cinco secciones:

1. **Opening**: imagen con propósito y bienestar con método, su nombre, la propuesta de valor y el llamado a agendar la evaluación.
2. **Qué ofrezco y cómo trabajo**: tres áreas (imagen y estilo; estética, belleza y bienestar; Xtreme Bike) y un proceso de cuatro pasos que empieza por la evaluación de bienestar.
3. **Resultados y comunidad**: cifras, testimonios demo, una galería y el formato *Spa & Brunch Experience*.
4. **Paquetes en boceto**: evaluación de bienestar, acompañamiento de imagen y bienestar, y experiencias o eventos. Ninguno tiene precio cerrado.
5. **Cierre**: una pre-agenda que arma el mensaje y lo abre en WhatsApp.

En cuanto al cumplimiento, la página no hace promesas de salud ni de ingresos. Incluye un aviso legal de Herbalife en el pie y lleva `noindex` para que los buscadores no la tomen como su sitio oficial.

## Servicios a negociar (`servicios.html`)

Es una segunda página, separada de la landing: un **boceto de negociación** con los servicios que se pueden construir para su negocio. Se enlaza discretamente desde el pie de la landing y tiene enlaces de vuelta a ella. Incluye:

- El catálogo por fases: inicial (01–04), fase 2 (05–06) y fase 3 (07–08).
- Cómo trabajo y el costo del tiempo: $13,5/h, bloques de ~2 h diarias, cobro por fase cerrada y una parte negociable como intercambio. Trae una calculadora de referencia.
- La ventaja de trabajar con IA más revisión humana.
- Los costos que corren por cuenta de ella.
- El cierre con la fase inicial como piloto medible.

Nada de lo que propone es definitivo hasta acordarlo por escrito.

## Propuesta de la app (`app/`)

Es una web app boceto, aparte de la landing, para digitalizar el trabajo presencial de Lili:

- Check-in de comidas.
- Peso y medidas, con su gráfica.
- Consumo del día según el tipo de usuario.
- Panel de gestión con CRM.
- Registro Herbalife con Lili como patrocinadora.

Se abre desde la landing con "Ver propuesta de la app". Los datos son demo y se guardan en `localStorage`. Lo editable está en `app/js/config.js`. El detalle, el stack de producción y lo que falta pedirle a Lili están en [`PROPUESTA.md`](PROPUESTA.md).

## Cómo verla

- **Local**: abre `index.html`, `servicios.html` o `app/index.html` en el navegador. Funcionan sin servidor.
- **Vercel**: importa el repositorio sin configuración ni compilación; es un sitio estático. La app queda en `/app/`.
- **GitHub Pages**: en *Settings → Pages*, elige la rama `main` y la carpeta `/ (root)`. Quedan publicadas en `https://chrisbracco.github.io/lilibusiness-ve/` y `https://chrisbracco.github.io/lilibusiness-ve/servicios.html`.

Las tipografías (Cormorant Garamond y Manrope) y las animaciones (GSAP, ScrollTrigger y Lenis) se cargan desde CDN. Si no cargan, la página se ve completa, solo que sin animación. Lo mismo pasa si el visitante tiene activado "reducir movimiento".

## Estructura

```
index.html               Landing
servicios.html           Servicios a negociar (boceto de negociación)
assets/css/styles.css    Estilos base compartidos (paleta, tipografía, responsive)
assets/css/servicios.css Estilos propios de servicios.html
assets/js/main.js        Landing: animaciones, scroll suave y enlaces de WhatsApp
assets/js/servicios.js   Servicios: animaciones y calculadora de referencia
app/index.html           Web app boceto (vistas por hash)
app/css/app.css          Estilos de la app
app/js/config.js         Configuración editable (WhatsApp, Instagram, Herbalife, servicios)
app/js/store.js          Datos demo + persistencia en localStorage
app/js/charts.js         Gráficas SVG propias
app/js/app.js            Router, vistas y acciones
PROPUESTA.md             Qué se construyó, qué es demo, stack y pendientes
```

## Pendiente (antes de convertirla en sitio real)

- [ ] **Fotos reales**: el retrato del opening es un placeholder con sus iniciales. No se pudo obtener aquí su foto pública de perfil, así que falta que Lilibeth comparta un retrato, idealmente en buena resolución y con fondo liso para recortarlo. También faltan las fotos de la galería: Spa & Brunch, Xtreme Bike, asesoría, evaluación y comunidad.
- [ ] **Número de WhatsApp**: hay que completarlo en `WHATSAPP_NUMBER` dentro de `assets/js/main.js`, en formato internacional sin `+`, por ejemplo `58412XXXXXXX`. Mientras esté vacío, los botones abren WhatsApp con el mensaje listo, pero sin destinatario.
- [ ] **Precios y alcances** de cada paquete, incluida la duración del acompañamiento.
- [ ] **Textos finales**: validar con ella la descripción de sus servicios, el tono y la redacción del aviso legal de Herbalife.
- [ ] **Testimonios reales**, con autorización de cada clienta, para reemplazar los demo.
- [ ] **Cifras reales** para reemplazar las marcadas como *Cifra demo*. Los ~6.900 seguidores de Instagram son el único dato real.
- [ ] **Fecha** de la próxima Spa & Brunch Experience.
- [ ] Cuando sea oficial: quitar la barra de "Propuesta boceto" y el `noindex`, y configurar un dominio propio.
