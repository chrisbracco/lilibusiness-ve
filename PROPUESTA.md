# Propuesta · Web app para Lili (@lilibusiness.ve)

**Boceto demo.** Esta app muestra cómo se vería digitalizar el trabajo presencial de Lili. No tiene backend: los datos son ficticios y se guardan solo en el navegador de quien la abre.

- **App:** [`/app/`](app/index.html). Desde la landing se entra con "Ver propuesta de la app".
- **Se mantienen sin cambios:** la landing (`index.html`) y los servicios a negociar (`servicios.html`).

## El problema que resuelve

Lili atiende a unas 100 personas en su comercio. Hoy todo vive en papel, pizarras y papelitos:

- La persona llega y anota qué comió.
- Se pesa y anota estatura, peso y medidas.
- Toma potecitos o batidos Herbalife según su tipo de usuario.

La app quita ese papeleo. Lili ve las métricas de cada persona antes de atenderla y usa mejor el tiempo con cada una. También ordena su parte Herbalife.

## Qué se construyó

| Pantalla | Ruta | Qué hace |
|---|---|---|
| Landing de la app | `#/` | Presenta la propuesta de valor, cómo funciona (evaluación, plan, seguimiento) y los tipos de usuario según `config.js`. Tiene el botón "Empieza ya" y enlaces a WhatsApp e Instagram. |
| Registro | `#/registro` | Pide nombre, correo, clave, tipo de usuario y el consentimiento obligatorio de datos de salud. |
| Registro Herbalife (opcional) | `#/registro/herbalife` | Explica los dos caminos: Distribuidor (con el enlace de Lili) y Cliente Preferente (ID para copiar, 3 letras y "verifica el nombre de Lili antes de pagar"). El botón "Ahora no" lleva al panel. |
| Panel de la persona | `#/panel/hoy`, `/progreso`, `/plan` | Ver el detalle en la lista de abajo. |
| Panel de Lili | `#/lili` | Ver el detalle en la lista de abajo. |
| Ficha de persona | `#/lili/p/{id}` | Ver el detalle en la lista de abajo. |
| Herbalife | `#/herbalife` | Perfil de Lili, ID, letras y enlace de Distribuidor (con botón para copiar), y los dos caminos explicados. |
| Vistas imprimibles | `#/imprimir/avance/{id}`, `#/imprimir/certificado/{id}` | Se guardan en PDF con la opción de impresión del navegador. |

**Panel de la persona**
- Check-in de las comidas del día.
- Checklist del consumo del día según su tipo de usuario.
- Registro de peso y medidas, con historial y gráfica de progreso.
- Plan de alimentación asignado.
- Próxima cita.
- PDF de avance y certificado de avance.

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
- CRM: estados prospecto, evaluación, activo, inactivo, cliente preferente y distribuidor. Registra último contacto, próximo seguimiento y próxima cita.
- Medidas: gráfica y registro en el comercio.
- Comidas y consumo de los últimos 7 días.
- Plan de alimentación: Lili carga una plantilla por tipo o escribe uno personalizado.
- Notas internas que la persona no ve.
- PDF de avance.
- Plantillas de mensaje que se copian o se abren en WhatsApp.

**Técnica.** HTML, CSS y JavaScript sin dependencias ni compilación. Las gráficas son SVG propias, la navegación usa rutas con `#` y la persistencia es `localStorage`. Funciona sin conexión; si no hay internet, solo se pierden las tipografías de Google Fonts. Es una sola versión estática: al desplegar, se actualiza en el mismo sitio.

## Qué es demo

- Las **100 personas** del panel de Lili son ficticias y se generan al abrir la app. Ninguna corresponde a una persona real y no tienen teléfono ni Instagram cargados.
- **Persistencia:** todo se guarda en `localStorage`, solo en ese navegador. "Reiniciar demo" lo borra.
- **Acceso:** la clave no se guarda y el panel de Lili no tiene clave real.
- **Funciones simuladas:**
  - La agenda y los recordatorios automáticos ("agenda real por conectar").
  - El envío de WhatsApp: hoy abre WhatsApp con el mensaje listo.
  - El PDF: es la impresión del navegador.
- **Cumplimiento:**
  - No hay promesas de resultados de salud ni de ingresos.
  - El certificado reconoce constancia, no resultados.
  - La app aclara que no es un sitio oficial de Herbalife.

## Configuración editable: `app/js/config.js`

| Campo | Estado |
|---|---|
| `whatsappLili` | Vacío, por confirmar. Sin número, WhatsApp se abre sin destinatario. |
| `instagramLili` | `lilibusiness.ve`, confirmado porque es público. |
| `herbalifeId` | Vacío, por confirmar. El botón de copiar queda desactivado. |
| `herbalifeTresLetras` | Vacío, por confirmar. |
| `herbalifeLinkDistribuidor` | Vacío, por confirmar. El botón queda desactivado. |
| `servicios` | Son 3 tipos de usuario de ejemplo, con nombre, descripción, consumos y plan como placeholders. El precio es `null` y se muestra "Por confirmar con Lili". |
| `medidas`, `comidas` | Peso, cintura, cadera y % de grasa (opcional). Momentos: desayuno, media mañana, almuerzo, merienda y cena. Se ajustan al formato de Lili. |

## Stack de producción propuesto

| Pieza | Propuesta | Costo |
|---|---|---|
| Boceto | Vercel, como ahora | $0 |
| Hosting en producción | **Cloudflare Pages**, que en el plan gratis permite uso comercial. La alternativa es **Vercel Pro**, porque el plan Hobby de Vercel no permite uso comercial. | $0 o $20/mes |
| Base de datos y acceso | **Supabase**, plan gratis. Alcanza para unas 100 personas. | $0 |
| Respaldo | El plan gratis de Supabase **se pausa por inactividad** y **no tiene respaldos automáticos**, así que haría falta un **respaldo semanal exportado**. | $0 |
| Dominio y cuentas | Todo **a nombre de Lili**: dominio, Supabase y hosting. | ~$11/año |
| Meta, fase 1 | Instagram profesional y la app WhatsApp Business. | $0 |
| Meta, fase 2 | API de WhatsApp para recordatorios automáticos, y formularios de leads. | Según el uso que cobre Meta |

Las condiciones y precios de cada proveedor se verifican al contratar, porque pueden cambiar.

## Información pendiente de Lili

1. **Su flujo paso a paso:** qué pasa desde que la persona llega hasta que se va, y en qué orden.
2. **Formatos actuales:** fotos de las hojas, pizarras o papelitos que usa hoy.
3. **Datos exactos por fase:** qué se mide en la evaluación inicial y en cada visita (medidas, unidades, % de grasa, otros datos).
4. **Tipos de usuario y servicios**, con nombre, descripción y **precio**.
5. **Nombres de los consumos** (potecitos, batidos, preparados) por tipo de usuario.
6. **Un plan de alimentación de ejemplo** por tipo de usuario.
7. **Horarios** de atención y cómo agenda las citas.
8. **Su ID de Herbalife**, las 3 letras de verificación y su **enlace de Distribuidor**.
9. **Su número de WhatsApp.**
10. **Fotos y logo** del comercio, y cómo quiere llamarlo en la app.
11. **Plantillas de mensajes** que ya usa y quiere conservar, con su tono.
