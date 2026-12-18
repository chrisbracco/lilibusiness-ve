/* ==========================================================================
   CONFIGURACIÓN EDITABLE · Propuesta boceto de Lili (@lilibusiness.ve)
   --------------------------------------------------------------------------
   Todo lo que dice "POR CONFIRMAR" se completa con datos que entregue Lili.
   Mientras un campo esté vacío, la página muestra "Por confirmar con Lili"
   y desactiva el botón que lo usa. No hace falta tocar ningún otro archivo.
   ========================================================================== */

window.LILI_CONFIG = {

  // Nombre visible del comercio. POR CONFIRMAR (por ahora se usa el de Instagram).
  nombreComercio: 'lilibusiness',

  // Nombre de Lili como quiere aparecer.
  nombreLili: 'Lilibeth Leaño',

  // WhatsApp de Lili, formato internacional SIN "+" ni espacios. Ej.: '58412XXXXXXX'.
  // POR CONFIRMAR. Vacío = los botones abren WhatsApp sin destinatario.
  whatsappLili: '',

  // Usuario de Instagram (sin @). Confirmado público: lilibusiness.ve
  instagramLili: 'lilibusiness.ve',

  // ---- Herbalife ------------------------------------------------------------
  // ID de Distribuidor(a) Independiente de Lili. POR CONFIRMAR.
  herbalifeId: '',

  // Las 3 primeras letras que pide el formulario de Herbalife para verificar
  // al patrocinador. POR CONFIRMAR con Lili.
  herbalifeTresLetras: '',

  // Enlace personalizado de Lili para registrarse como Distribuidor(a). POR CONFIRMAR.
  herbalifeLinkDistribuidor: '',

  // ---- Servicios / tipos de usuario ---------------------------------------
  // Placeholders: nombres, descripciones, precios, consumos y planes los define Lili.
  // precio: null = "Por confirmar con Lili". No inventar precios.
  // consumos: lo que la persona toma en el comercio según su tipo (potecitos, batidos...).
  // planPlantilla: plan de alimentación de ejemplo para ese tipo (lo carga Lili).
  servicios: [
    {
      id: 'tipo-1',
      nombre: 'Tipo de usuario 1',
      descripcion: 'Descripción por confirmar con Lili.',
      precio: null,
      consumos: [
        { id: 'batido', nombre: 'Batido (nombre por confirmar)' }
      ],
      planPlantilla: [
        { momento: 'Desayuno', detalle: 'Por confirmar con Lili' },
        { momento: 'Almuerzo', detalle: 'Por confirmar con Lili' },
        { momento: 'Cena', detalle: 'Por confirmar con Lili' }
      ]
    },
    {
      id: 'tipo-2',
      nombre: 'Tipo de usuario 2',
      descripcion: 'Descripción por confirmar con Lili.',
      precio: null,
      consumos: [
        { id: 'batido', nombre: 'Batido (nombre por confirmar)' },
        { id: 'potecito-1', nombre: 'Potecito 1 (nombre por confirmar)' }
      ],
      planPlantilla: [
        { momento: 'Desayuno', detalle: 'Por confirmar con Lili' },
        { momento: 'Media mañana', detalle: 'Por confirmar con Lili' },
        { momento: 'Almuerzo', detalle: 'Por confirmar con Lili' },
        { momento: 'Cena', detalle: 'Por confirmar con Lili' }
      ]
    },
    {
      id: 'tipo-3',
      nombre: 'Tipo de usuario 3',
      descripcion: 'Descripción por confirmar con Lili.',
      precio: null,
      consumos: [
        { id: 'batido', nombre: 'Batido (nombre por confirmar)' },
        { id: 'potecito-1', nombre: 'Potecito 1 (nombre por confirmar)' },
        { id: 'potecito-2', nombre: 'Potecito 2 (nombre por confirmar)' }
      ],
      planPlantilla: [
        { momento: 'Desayuno', detalle: 'Por confirmar con Lili' },
        { momento: 'Media mañana', detalle: 'Por confirmar con Lili' },
        { momento: 'Almuerzo', detalle: 'Por confirmar con Lili' },
        { momento: 'Merienda', detalle: 'Por confirmar con Lili' },
        { momento: 'Cena', detalle: 'Por confirmar con Lili' }
      ]
    }
  ],

  // Medidas que se registran en cada visita (formato por confirmar con Lili).
  medidas: [
    { id: 'peso', nombre: 'Peso', unidad: 'kg', paso: 0.1 },
    { id: 'cintura', nombre: 'Cintura', unidad: 'cm', paso: 0.5 },
    { id: 'cadera', nombre: 'Cadera', unidad: 'cm', paso: 0.5 },
    { id: 'grasa', nombre: '% de grasa', unidad: '%', paso: 0.1, opcional: true }
  ],

  // Momentos del día para el check-in de comidas.
  comidas: ['Desayuno', 'Media mañana', 'Almuerzo', 'Merienda', 'Cena']
};
