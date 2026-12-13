export const CATEGORIAS = [
  'Todas',
  'Dormitorio',
  'Comedor',
  'Sala',
  'Oficina',
  'Almacenamiento',
  'Otros',
  'Puertas y Ventanas',
  'Cocina',
];

export const MADERAS = ['Todas', 'Cedro', 'Tornillo', 'Muena'];

export const MOCK_MUEBLES = [
  {
    id: 'mueble-001',
    categoria: 'Comedor',
    nombre: 'Mesa de comedor para 6 personas en Cedro',
    descripcion_corta:
      'Tablero macizo de 4 cm de espesor con acabado sellado mate resistente a la humedad.',
    madera: 'Cedro',
    color: 'Natural rojizo',
    activo: true,
    fotos: [
      'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1577140917170-285929fb55b7?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1615066390971-03e4e1c36ddf?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    id: 'mueble-002',
    categoria: 'Dormitorio',
    nombre: 'Cama Queen con cabecera maciza en Tornillo',
    descripcion_corta:
      'Bastidor grueso de máxima firmeza, cero crujidos y cabecera entablerada con acabado satinado.',
    madera: 'Tornillo',
    color: 'Nogal oscuro',
    activo: true,
    fotos: [
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    id: 'mueble-003',
    categoria: 'Sala',
    nombre: 'Centro de entretenimiento modular en Cedro',
    descripcion_corta:
      'Mueble bajo para TV hasta 75" con puertas alistonadas, repisas internas y paso de cables oculto.',
    madera: 'Cedro',
    color: 'Natural rojizo',
    activo: true,
    fotos: [
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    id: 'mueble-004',
    categoria: 'Oficina',
    nombre: 'Escritorio ejecutivo a medida en Muena',
    descripcion_corta:
      'Superficie amplia de 1.80 m con cajonera lateral integrada, pasacables y sellado mate.',
    madera: 'Muena',
    color: 'Miel satinado',
    activo: true,
    fotos: [
      'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1593062096033-9a26b09da705?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    id: 'mueble-005',
    categoria: 'Almacenamiento',
    nombre: 'Ropero de 4 puertas con cajonera en Tornillo',
    descripcion_corta:
      'Interior distribuido con colgadores metálicos, maletero superior y 4 cajones profundos.',
    madera: 'Tornillo',
    color: 'Nogal oscuro',
    activo: true,
    fotos: [
      'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1558997519-83ea9252edf8?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    id: 'mueble-006',
    categoria: 'Dormitorio',
    nombre: 'Cómoda de 6 cajones maciza en Muena',
    descripcion_corta:
      'Cajones amplios con rieles telescópicos de cierre suave y tiradores rebajados en madera.',
    madera: 'Muena',
    color: 'Miel cálido',
    activo: true,
    fotos: [
      'https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    id: 'mueble-007',
    categoria: 'Almacenamiento',
    nombre: 'Librero vitrina de piso a techo en Cedro',
    descripcion_corta:
      'Estantes reforzados para libros pesados y compartimento inferior con puertas en acabado mate.',
    madera: 'Cedro',
    color: 'Natural rojizo',
    activo: true,
    fotos: [
      'https://images.unsplash.com/photo-1594026112284-02bb6f3352fe?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    id: 'mueble-008',
    categoria: 'Otros',
    nombre: 'Escalera interior con peldaños macizos en Tornillo',
    descripcion_corta:
      'Peldaños macizos de 4 cm de espesor con pasamanos torneado y barniz poliuretano antideslizante.',
    madera: 'Tornillo',
    color: 'Nogal oscuro',
    activo: true,
    fotos: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    id: 'mueble-009',
    categoria: 'Otros',
    nombre: 'Cielo falso alistonado y revestimiento en Cedro',
    descripcion_corta:
      'Listones de madera seca y curada instalados a medida para techos, terrazas y muros decorativos.',
    madera: 'Cedro',
    color: 'Natural rojizo',
    activo: true,
    fotos: [
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80',
    ],
  },
];
