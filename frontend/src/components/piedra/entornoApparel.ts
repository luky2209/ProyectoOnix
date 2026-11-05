import {
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  PMREMGenerator,
  PlaneGeometry,
  Scene,
  Shape,
  ShapeGeometry,
  type Texture,
  type WebGLRenderer,
} from "three";

/*
 * Entorno de reflejos de la piedra ONIX. Es un estudio oscuro con tres prendas
 * -campera de cuero, buzo con capucha y jean- alrededor del ecuador, mas tres paneles
 * de luz. Todo se genera en el navegador: la piedra no descarga ningun HDRI.
 *
 * Las prendas se construyen con MeshBasicMaterial (luz propia) y un brillo por encima
 * del rango visible (HDR): la escena queda oscura y las siluetas igual se leen en el
 * reflejo de las facetas, sin encender la piedra. Los paneles dan el lustre de estudio.
 *
 * La escena se convierte en mapa de entorno con PMREM una sola vez y se descarta; el
 * resultado se gobierna con scene.environmentIntensity desde la escena principal.
 */

/** Media silueta (lado derecho) en coordenadas locales; el modulo la espeja. */
type Punto = readonly [number, number];

/**
 * Cierra una silueta simetrica a partir de su mitad derecha: recorre la mitad y vuelve
 * espejada. La mitad empieza y termina sobre el eje vertical (x = 0).
 */
function formaSimetrica(medio: readonly Punto[]): Shape {
  const forma = new Shape();
  forma.moveTo(medio[0][0], medio[0][1]);
  for (let i = 1; i < medio.length; i++) forma.lineTo(medio[i][0], medio[i][1]);
  for (let i = medio.length - 1; i >= 0; i--) forma.lineTo(-medio[i][0], medio[i][1]);
  forma.closePath();
  return forma;
}

// Siluetas de ~2 x 3 unidades; el anillo las escala y las ubica.
// Campera: hombros marcados y cuello abierto en V.
const CAMPERA: readonly Punto[] = [
  [0, 0.1], [0.3, 0.72], [0.56, 0.56], [0.9, 0.6], [1.02, 0.02],
  [0.95, -1], [0.7, -1.12], [0.65, -0.6], [0.7, -1.38], [0, -1.4],
];
// Campera: franja vertical clara en el frente (el cierre), para que se lea la prenda.
const CIERRE: readonly Punto[] = [[0, 0.05], [0.055, 0.05], [0.055, -1.3], [0, -1.3]];
// Buzo: capucha por encima de los hombros.
const BUZO: readonly Punto[] = [
  [0, 1.32], [0.34, 1.06], [0.46, 0.72], [0.8, 0.56], [0.99, 0.02],
  [0.93, -0.88], [0.66, -1], [0.62, -0.58], [0.68, -1.3], [0, -1.32],
];
// Jean: cintura, cadera y dos piernas separadas por la horquilla.
const JEAN: readonly Punto[] = [
  [0, 1.02], [0.56, 0.96], [0.68, 0.52], [0.6, -1.32], [0.22, -1.36],
  [0.12, -0.26], [0, -0.12],
];

type Prenda = {
  medio: readonly Punto[];
  color: string;
  /** Multiplicador sobre el color (lineal): lleva la prenda al rango HDR. */
  brillo: number;
  angulo: number;
  y: number;
  escala: number;
  detalles?: { medio: readonly Punto[]; color: string; brillo: number }[];
};

// Angulos repartidos alrededor del anillo para que cada prenda ocupe un rumbo distinto:
// al girar, la piedra va descubriendo una silueta y despues la siguiente.
const PRENDAS: readonly Prenda[] = [
  {
    medio: CAMPERA,
    color: "#3b3e47",
    brillo: 2.4,
    angulo: 1.35,
    y: 0.1,
    escala: 1.05,
    detalles: [{ medio: CIERRE, color: "#c6cbd8", brillo: 3.2 }],
  },
  { medio: BUZO, color: "#7d838f", brillo: 2.6, angulo: 3.95, y: -0.2, escala: 1.15 },
  { medio: JEAN, color: "#4a5a86", brillo: 2.6, angulo: 5.65, y: 0.15, escala: 1.2 },
];

// Paneles de estudio: frio arriba, calido al costado y relleno bajo. El brillo tambien
// es HDR, para que las facetas tengan brillos contenidos en vez de un blanco plano.
const PANELES: readonly {
  color: string;
  brillo: number;
  ancho: number;
  alto: number;
  angulo: number;
  y: number;
}[] = [
  { color: "#cfd8ea", brillo: 5.2, ancho: 9, alto: 5.5, angulo: 0.35, y: 2.4 },
  { color: "#ffd8a4", brillo: 3, ancho: 5.5, alto: 3.6, angulo: 3.2, y: 0.7 },
  { color: "#9aa6bd", brillo: 1.5, ancho: 8, alto: 4.5, angulo: 5.1, y: -1.6 },
];

/** Radio del anillo donde se apoyan paneles y prendas. */
const RADIO = 4.8;

export type EntornoApparel = {
  /** Mapa de entorno listo para asignar a scene.environment. */
  ambiente: Texture;
  /** Libera la textura del entorno (las geometrias ya se descartaron al generarlo). */
  desechar: () => void;
};

/** Escena de estudio: cada prenda y panel en su rumbo, mirando al centro. */
export function crearEscenaEntorno(): { escena: Scene; desechar: () => void } {
  const escena = new Scene();
  // Base casi negra: el brillo de las facetas lo aportan las siluetas y los paneles.
  escena.background = new Color("#05060a");

  const geometrias: BufferGeometry[] = [];
  const materiales: MeshBasicMaterial[] = [];

  function silueta(medio: readonly Punto[], color: string, brillo: number): Mesh {
    const geometria = new ShapeGeometry(formaSimetrica(medio));
    const material = new MeshBasicMaterial({ color, side: DoubleSide });
    material.color.multiplyScalar(brillo);
    geometrias.push(geometria);
    materiales.push(material);
    return new Mesh(geometria, material);
  }

  function ubicar(objeto: Mesh | Group, angulo: number, y: number) {
    objeto.position.set(Math.sin(angulo) * RADIO, y, Math.cos(angulo) * RADIO);
    objeto.lookAt(0, y, 0);
  }

  for (const panel of PANELES) {
    const geometria = new PlaneGeometry(panel.ancho, panel.alto);
    const material = new MeshBasicMaterial({ color: panel.color, side: DoubleSide });
    material.color.multiplyScalar(panel.brillo);
    geometrias.push(geometria);
    materiales.push(material);
    const malla = new Mesh(geometria, material);
    ubicar(malla, panel.angulo, panel.y);
    escena.add(malla);
  }

  for (const prenda of PRENDAS) {
    const grupo = new Group();
    grupo.add(silueta(prenda.medio, prenda.color, prenda.brillo));
    for (const detalle of prenda.detalles ?? []) {
      grupo.add(silueta(detalle.medio, detalle.color, detalle.brillo));
    }
    grupo.scale.setScalar(prenda.escala);
    ubicar(grupo, prenda.angulo, prenda.y);
    escena.add(grupo);
  }

  return {
    escena,
    desechar: () => {
      geometrias.forEach((geometria) => geometria.dispose());
      materiales.forEach((material) => material.dispose());
    },
  };
}

/**
 * Genera el mapa de entorno con PMREM. Se llama una sola vez por canvas; si falla,
 * la excepcion sube al componente, que deja la piedra iluminada solo por las luces.
 */
export function crearEntornoApparel(gl: WebGLRenderer, sigma = 0.05): EntornoApparel {
  const { escena, desechar } = crearEscenaEntorno();
  const pmrem = new PMREMGenerator(gl);
  let ambiente: Texture;
  try {
    ambiente = pmrem.fromScene(escena, sigma).texture;
  } finally {
    // La escena de trabajo ya cumplio: se libera su memoria (CPU y GPU).
    pmrem.dispose();
    desechar();
  }

  return { ambiente, desechar: () => ambiente.dispose() };
}
