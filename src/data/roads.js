// Curated real-world road polylines for flagship Spanish cities (Madrid, Palencia, Barcelona)
// plus deterministic road network builder for offline fallback across all 52 capitals.
// Coordinates trace genuine Spanish streets & avenues so traffic follows the real map!

export const FLAGSHIP_ROADS = {
  madrid: [
    // Calle de Alcalá (Puerta del Sol -> Cibeles -> Puerta de Alcalá -> Goya)
    {
      name: 'Calle de Alcalá',
      type: 'road',
      pts: [
        [40.4169, -3.7035],
        [40.4177, -3.6996],
        [40.4184, -3.6962],
        [40.4191, -3.6931],
        [40.4199, -3.6887],
        [40.4216, -3.6836],
        [40.4234, -3.6788],
      ],
    },
    // Gran Vía (Alcalá -> Callao -> Plaza de España)
    {
      name: 'Gran Vía',
      type: 'road',
      pts: [
        [40.4186, -3.6974],
        [40.4197, -3.7003],
        [40.4202, -3.7031],
        [40.4204, -3.7058],
        [40.4216, -3.7082],
        [40.4232, -3.7113],
      ],
    },
    // Paseo del Prado & Recoletos (Atocha -> Neptuno -> Cibeles -> Colón)
    {
      name: 'Paseo del Prado',
      type: 'road',
      pts: [
        [40.4086, -3.6922],
        [40.4126, -3.6934],
        [40.4153, -3.6942],
        [40.4191, -3.6931],
        [40.4234, -3.6915],
        [40.4256, -3.6904],
      ],
    },
    // Calle Mayor (Puerta del Sol -> Plaza Mayor -> Bailén)
    {
      name: 'Calle Mayor',
      type: 'road',
      pts: [
        [40.4167, -3.7042],
        [40.4161, -3.7074],
        [40.4156, -3.7105],
        [40.4151, -3.7136],
      ],
    },
    // Calle de Bailén (Plaza de España -> Palacio Real -> Viaducto)
    {
      name: 'Calle de Bailén',
      type: 'road',
      pts: [
        [40.4232, -3.7126],
        [40.4202, -3.7128],
        [40.4178, -3.7131],
        [40.4148, -3.7137],
        [40.4117, -3.7141],
      ],
    },
    // Calle de Atocha (Plaza Mayor -> Antón Martín -> Atocha)
    {
      name: 'Calle de Atocha',
      type: 'road',
      pts: [
        [40.4148, -3.7058],
        [40.4136, -3.7019],
        [40.4122, -3.6991],
        [40.4104, -3.6957],
        [40.4086, -3.6922],
      ],
    },
    // Carrera de San Jerónimo (Sol -> Cortes -> Neptuno)
    {
      name: 'Carrera de San Jerónimo',
      type: 'road',
      pts: [
        [40.4165, -3.7028],
        [40.4162, -3.6993],
        [40.4158, -3.6964],
        [40.4153, -3.6942],
      ],
    },
    // Calle de Serrano (Puerta de Alcalá -> Salamanca north)
    {
      name: 'Calle de Serrano',
      type: 'road',
      pts: [
        [40.4202, -3.6887],
        [40.4242, -3.6883],
        [40.4288, -3.6879],
        [40.4335, -3.6875],
      ],
    },
    // Calle de Alfonso XII (Puerta de Alcalá -> Retiro west edge -> Atocha)
    {
      name: 'Calle de Alfonso XII',
      type: 'road',
      pts: [
        [40.4196, -3.6888],
        [40.4154, -3.6890],
        [40.4114, -3.6893],
        [40.4079, -3.6899],
      ],
    },
    // Calle de Arenal & Preciados (pedestrian axis around Sol / Ópera)
    {
      name: 'Calle del Arenal',
      type: 'pedestrian',
      pts: [
        [40.4170, -3.7039],
        [40.4175, -3.7067],
        [40.4180, -3.7095],
      ],
    },
    // Calle de Fuencarral (Gran Vía -> Bilbao)
    {
      name: 'Calle de Fuencarral',
      type: 'road',
      pts: [
        [40.4204, -3.7016],
        [40.4238, -3.7012],
        [40.4272, -3.7018],
        [40.4292, -3.7022],
      ],
    },
    // Paseo de la Castellana (Colón -> Nuevos Ministerios -> Bernabéu -> Cuatro Torres)
    {
      name: 'Paseo de la Castellana',
      type: 'road',
      pts: [
        [40.4256, -3.6904],
        [40.4335, -3.6897],
        [40.4430, -3.6906],
        [40.4530, -3.6902],
        [40.4655, -3.6895],
        [40.4718, -3.6886],
        [40.4775, -3.6877],
        [40.4832, -3.6869],
      ],
    },
    // Paseo de la Virgen del Puerto (Palacio Real -> Madrid Río)
    {
      name: 'Paseo de la Virgen del Puerto',
      type: 'road',
      pts: [
        [40.4202, -3.7204],
        [40.4152, -3.7208],
        [40.4106, -3.7192],
        [40.4058, -3.7175],
      ],
    },
    // Carabanchel General Ricardos
    {
      name: 'Calle General Ricardos',
      type: 'road',
      pts: [
        [40.3948, -3.7224],
        [40.3905, -3.7310],
        [40.3865, -3.7392],
        [40.3828, -3.7460],
      ],
    },
  ],

  palencia: [
    // Calle Mayor Principal (heart of Palencia)
    {
      name: 'Calle Mayor',
      type: 'pedestrian',
      pts: [
        [42.0056, -4.5287],
        [42.0080, -4.5292],
        [42.0098, -4.5295],
        [42.0119, -4.5298],
        [42.0144, -4.5300],
      ],
    },
    // Avenida de Casado del Alisal -> Parque del Salón
    {
      name: 'Av. Casado del Alisal',
      type: 'road',
      pts: [
        [42.0063, -4.5276],
        [42.0088, -4.5262],
        [42.0116, -4.5250],
        [42.0145, -4.5245],
      ],
    },
    // Calle Mayor Antigua -> Catedral de San Antolín
    {
      name: 'Calle Mayor Antigua',
      type: 'road',
      pts: [
        [42.0074, -4.5335],
        [42.0094, -4.5350],
        [42.0114, -4.5363],
        [42.0136, -4.5357],
      ],
    },
    // Avenida de Modesto Lafuente (South-East corridor)
    {
      name: 'Av. Modesto Lafuente',
      type: 'road',
      pts: [
        [42.0054, -4.5278],
        [42.0040, -4.5242],
        [42.0028, -4.5204],
      ],
    },
    // Paseo del Salón & Av. de la República Argentina
    {
      name: 'Av. República Argentina',
      type: 'road',
      pts: [
        [42.0057, -4.5326],
        [42.0053, -4.5288],
        [42.0055, -4.5252],
      ],
    },
    // Calle de Burgos & Cristo del Otero road (Calle Venezuela)
    {
      name: 'Camino del Cristo del Otero',
      type: 'road',
      pts: [
        [42.0168, -4.5284],
        [42.0205, -4.5280],
        [42.0242, -4.5286],
        [42.0268, -4.5298],
      ],
    },
  ],

  barcelona: [
    // La Rambla (Catalunya -> Port Vell)
    {
      name: 'La Rambla',
      type: 'pedestrian',
      pts: [
        [41.3868, 2.1700],
        [41.3840, 2.1717],
        [41.3812, 2.1734],
        [41.3775, 2.1757],
      ],
    },
    // Passeig de Gràcia (Catalunya -> Casa Batlló -> Diagonal)
    {
      name: 'Passeig de Gràcia',
      type: 'road',
      pts: [
        [41.3878, 2.1695],
        [41.3917, 2.1649],
        [41.3953, 2.1610],
        [41.3979, 2.1581],
      ],
    },
    // Gran Via de les Corts Catalanes
    {
      name: 'Gran Via',
      type: 'road',
      pts: [
        [41.3806, 2.1558],
        [41.3858, 2.1636],
        [41.3905, 2.1708],
        [41.3956, 2.1782],
      ],
    },
    // Carrer de Mallorca (past Sagrada Familia!)
    {
      name: 'Carrer de Mallorca',
      type: 'road',
      pts: [
        [41.3924, 2.1592],
        [41.3976, 2.1669],
        [41.4026, 2.1744],
        [41.4071, 2.1812],
      ],
    },
    // Carrer de Sardenya (right beside Sagrada Familia)
    {
      name: 'Carrer de Sardenya',
      type: 'road',
      pts: [
        [41.3945, 2.1815],
        [41.3993, 2.1765],
        [41.4044, 2.1710],
        [41.4092, 2.1660],
      ],
    },
    // Avinguda Diagonal (Camp Nou -> Gràcia -> Glòries)
    {
      name: 'Avinguda Diagonal',
      type: 'road',
      pts: [
        [41.3860, 2.1268],
        [41.3908, 2.1422],
        [41.3964, 2.1560],
        [41.4018, 2.1700],
      ],
    },
    // Via Laietana (Catedral de Barcelona)
    {
      name: 'Via Laietana',
      type: 'road',
      pts: [
        [41.3886, 2.1731],
        [41.3852, 2.1761],
        [41.3820, 2.1790],
      ],
    },
  ],
};

// Generates a realistic connected road grid + landmark avenues for any city offline
export function buildFallbackRoads(city, landmarks = []) {
  const cosLat = Math.cos((city.lat * Math.PI) / 180);
  const dLat = (m) => m / 111319.49;
  const dLng = (m) => m / (111319.49 * cosLat);
  const span = Math.min(1400, (city.radiusKm || 2.5) * 420);

  const roads = [];
  // Clean arterial avenues forming a Spanish city boulevard network (N-S, E-W, and ring avenues)
  const offsets = [-360, -180, 0, 180, 360];
  for (const off of offsets) {
    roads.push({
      name: `Av. Norte-Sur ${off}`,
      type: off === 0 ? 'road' : 'road',
      pts: [
        [city.lat - dLat(span), city.lng + dLng(off)],
        [city.lat, city.lng + dLng(off)],
        [city.lat + dLat(span), city.lng + dLng(off)],
      ],
    });
    roads.push({
      name: `Calle Este-Oeste ${off}`,
      type: 'road',
      pts: [
        [city.lat + dLat(off), city.lng - dLng(span)],
        [city.lat + dLat(off), city.lng],
        [city.lat + dLat(off), city.lng + dLng(span)],
      ],
    });
  }

  // Connect nearby landmarks gently to center so traffic flows near iconic sights
  for (const lm of landmarks.slice(0, 4)) {
    roads.push({
      name: `Paseo ${lm.name}`,
      type: 'pedestrian',
      pts: [
        [city.lat, city.lng],
        [lm.lat, lm.lng],
      ],
    });
  }

  return roads;
}
