# Propuesta · Experiencia digital para Lili (@lilibusiness.ve)

**Boceto demo.** Es una sola experiencia en la raíz del sitio, que reúne en `index.html` la landing de Lili y las herramientas para digitalizar su trabajo presencial. No tiene backend: los datos son ficticios y se guardan solo en el navegador de quien la abre.

## El problema que resuelve

Lili atiende a unas 100 personas en su comercio. Hoy todo vive en papel, pizarras y papelitos:

- La persona llega y anota qué comió.
- Se pesa y anota sus medidas.
- Toma potecitos o batidos según su tipo de usuario.

La experiencia quita ese papeleo. Lili ve las métricas de cada persona antes de atenderla y usa mejor el tiempo con cada una. También ordena su parte Herbalife.

## Recorrido

1. **La landing presenta.** Incluye opening, qué ofrece, la nueva sección "Tu seguimiento" (cómo funciona el registro digital, con una vista previa demo), comunidad, paquetes sin precio y la pre-agenda por WhatsApp.
2. **"Empieza ya"** (en el hero, la cabecera, el botón flotante y el cierre) lleva a `#/registro` dentro de la misma página.
3. **Registro.** Pide nombre, correo, clave, tipo de usuario y el consentimiento obligatorio de datos de salud.
4. **Paso Herbalife (opcional).** Ofrece dos caminos, más el botón "Ahora no", que lleva al panel:
   - Distribuidor, con el enlace de Lili.
   - Cliente Preferente, con el ID para copiar, las 3 letras y "verifica que aparezca el nombre de Lili antes de pagar".
5. **Panel de la persona.** Ver "Qué hace cada vista" más abajo.
6. **Panel de Lili.** Ver "Qué hace cada vista" más abajo.
7. **Ficha de persona.** Ver "Qué hace cada vista" más abajo.
8. **Herbalife.** Perfil de Lili, ID, letras y enlace con botones para copiar, y los dos caminos explicados.

Desde cualquier vista, la barra inferior en móvil (o la superior en PC) lleva a Inicio, Mi panel, Lili y Herbalife. "Inicio" y las anclas devuelven a la landing sin recargar.

| Vista | Ruta |
|---|---|
| Landing | `/` y anclas `#ofrezco`, `#seguimiento`, `#comunidad`, `#paquetes`, `#agenda` |
| Registro | `#/registro` |
| Paso Herbalife | `#/registro/herbalife` |
| Panel de la persona | `#/panel/hoy`, `#/panel/progreso`, `#/panel/plan` |
| Perfil demo | `#/demo` |
| Panel de Lili | `#/lili` |
| Ficha | `#/lili/p/{id}` |
| Herbalife | `#/herbalife` |
| Vistas imprimibles | `#/imprimir/avance/{id}`, `#/imprimir/certificado/{id}` |

## Qué hace cada vista

**Panel de la persona**
- Checklist de lo que le toca tomar hoy, según su tipo de usuario.
- Check-in de las comidas del día.
- Registro de peso y medidas, con historial y gráfica de progreso.
- Plan de alimentación asignado.
- Próxima cita.
- PDF de avance y certificado de constancia.

**Panel de Lili**
- Vista general:
  - Total de personas.
  - Activas e inactivas.
  - Personas por tipo y por estado.
  - Quién no hizo check-in hoy.
  - Seguimientos de hoy.
- Lista de personas con búsqueda, filtros y paginación.
- Exportación de un resumen **anonimizado** (JSON o texto) para analizar con IA. No incluye nombres, correos, teléfonos ni notas.
- El acceso es demo y no pide clave.

**Ficha de persona**
- Resumen para leer antes de atender.
- CRM con estados prospecto, evaluación, activo, inactivo, cliente preferente y distribuidor.
- Último contacto, próximo seguimiento y próxima cita.
- Medidas con gráfica.
- Comidas y consumo de los últimos 7 días.
- Plan de alimentación: Lili carga una plantilla por tipo o escribe uno personalizado.
- Notas internas que la persona no ve.
- PDF de avance.
- Plantillas de mensaje que se copian o se abren en WhatsApp.

## Diseño

- **Colores y tipografía:** son los de la landing original (Cormorant Garamond y Manrope), sobre fondo blanco. El acento es el rosa vino `#9C4B55` y lo acompañan tonos marfil, arena y moca.
- **Sin rosa nude:** se quitó de la paleta.
- **Verde:** se usa solo para estados de "consumo completado".
- **Cristal tipo Apple:** se aplica a la cabecera, la barra inferior, el botón flotante, las tarjetas y los planes, con superficies translúcidas, bordes luminosos y sombras suaves.

## Rendimiento y compatibilidad

- **Desenfoque:** `backdrop-filter` va solo dentro de `@supports` y solo en superficies pequeñas: la cabecera, la barra inferior, el botón flotante y dos tarjetas del hero. Sin soporte, el fondo es blanco sólido al 96 %. Las tarjetas grandes usan cristal sin blur (degradado y borde luminoso), que cuesta casi nada pintar.
- **Animaciones:** solo usan `transform` y `opacity`. Las apariciones, los contadores, el estado de la cabecera y el botón flotante usan `IntersectionObserver`, sin escuchar el scroll. No queda ningún filtro de grano ni orbes con blur, y el carrusel se pausa cuando está fuera de pantalla.
- **Sin librerías:** se quitaron GSAP, ScrollTrigger y Lenis. No hay fuentes extra ni imágenes: el retrato es un monograma y las gráficas son SVG propias.
- **JavaScript diferido:** `site.js` pesa 6,6 KB. `app.js` pesa 73 KB (20 KB en gzip) y **se carga solo al entrar a una ruta `#/`**. Se precarga cuando el dedo o el puntero se acercan a un enlace de la app.
- **Accesibilidad:** se respetan `prefers-reduced-motion`, que quita las animaciones, y `prefers-reduced-transparency`, que vuelve sólidas las superficies.
- **Impresión:** el PDF se genera con la impresión del navegador y oculta la cabecera, la landing y el pie.

**Medición (servidor local, sin compresión):**

| | Peticiones | Transferido |
|---|---|---|
| Carga inicial de la landing | 8 (HTML, CSS, `config.js`, `site.js`, CSS de Google Fonts y 3 woff2) | 200,5 KB |
| Archivos propios de la carga inicial | 4 | 99,8 KB sin comprimir / ~23,8 KB en gzip |
| Fuentes de Google (CSS + 3 woff2) | 4 | ~105 KB |
| Al entrar a la app (`app.js`) | +1 | +71,3 KB / ~20 KB en gzip |

En Vercel o Cloudflare los archivos salen comprimidos, así que la carga inicial real queda alrededor de **~130 KB**, la mayor parte en fuentes.

## Qué es demo

- Las **100 personas** del panel de Lili son ficticias y se generan al abrir. Ninguna corresponde a una persona real.
- **Persistencia:** todo se guarda en `localStorage`, solo en ese navegador. "Reiniciar datos demo", en el pie, lo borra.
- **Acceso:** la clave no se guarda y el panel de Lili no tiene clave real.
- **Funciones simuladas:**
  - La agenda y los recordatorios ("agenda real por conectar").
  - El envío de WhatsApp: hoy abre WhatsApp con el mensaje listo.
  - El PDF: es la impresión del navegador.
- **Cumplimiento:**
  - No hay promesas de resultados de salud ni de ingresos.
  - El certificado reconoce constancia, no resultados.
  - Se aclara que no es un sitio oficial de Herbalife.
  - Acompañar el registro no tiene costo para la persona. Las condiciones y cualquier costo de inscripción los define Herbalife.

## Configuración editable: `assets/js/config.js`

| Campo | Estado |
|---|---|
| `whatsappLili` | Vacío, por confirmar. Sin número, WhatsApp se abre sin destinatario. |
| `instagramLili` | `lilibusiness.ve`, que es público. |
| `herbalifeId` | Vacío, por confirmar. El botón de copiar queda desactivado. |
| `herbalifeTresLetras` | Vacío, por confirmar. |
| `herbalifeLinkDistribuidor` | Vacío, por confirmar. El botón queda desactivado. |
| `servicios` | Son 3 tipos de usuario de ejemplo. Nombre, descripción, consumos y plan son placeholders. El precio es `null` y se muestra "Por confirmar con Lili". |
| `medidas`, `comidas` | Peso, cintura, cadera y % de grasa (opcional). Desayuno, media mañana, almuerzo, merienda y cena. Se ajustan a su formato. |

## Stack de producción propuesto

| Pieza | Propuesta | Costo |
|---|---|---|
| Boceto | Vercel, como ahora, en una sola versión estática | $0 |
| Hosting en producción | **Cloudflare Pages**, que en el plan gratis permite uso comercial. La alternativa es **Vercel Pro**, porque el plan Hobby no permite uso comercial. | $0 o $20/mes |
| Base de datos y acceso | **Supabase**, plan gratis. Alcanza para unas 100 personas. | $0 |
| Respaldo | El plan gratis de Supabase **se pausa por inactividad** y **no tiene respaldos automáticos**, así que haría falta un **respaldo semanal exportado**. | $0 |
| Dominio y cuentas | Todo **a nombre de Lili**: dominio, Supabase y hosting. | ~$11/año |
| Meta, fase 1 | Instagram profesional y la app WhatsApp Business. | $0 |
| Meta, fase 2 | API de WhatsApp para recordatorios automáticos, y formularios de leads. | Según el uso que cobre Meta |

Las condiciones y precios de cada proveedor se verifican al contratar, porque pueden cambiar.

## Información pendiente de Lili

1. **Su flujo paso a paso:** qué pasa desde que la persona llega hasta que se va.
2. **Formatos actuales:** fotos de las hojas, pizarras o papelitos que usa hoy.
3. **Datos exactos por fase:** qué se mide en la evaluación inicial y en cada visita.
4. **Tipos de usuario**, con nombre, descripción y **precio**.
5. **Nombres de los consumos** (potecitos, batidos, preparados) por tipo de usuario.
6. **Un plan de alimentación de ejemplo** por tipo de usuario.
7. **Horarios** de atención y cómo agenda las citas.
8. **Su ID de Herbalife**, las 3 letras de verificación y su **enlace de Distribuidor**.
9. **Su número de WhatsApp.**
10. **Fotos y logo** del comercio.
11. **Plantillas de mensajes** que ya usa, con su tono.
