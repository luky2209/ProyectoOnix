import {
  BufferGeometry,
  CanvasTexture,
  Float32BufferAttribute,
  RepeatWrapping,
  SRGBColorSpace,
  Vector3,
} from "three";

/*
 * Geometria procedural de la piedra ONIX, modelada a partir de la referencia de marca:
 * un prisma vertical de seccion hexagonal irregular, con un corte superior inclinado
 * que termina en una punta (caras doradas al frente), un cuerpo apenas mas ancho abajo
 * y una base en cuna. Las caras son planas (sin indices compartidos) para que cada
 * faceta refleje la luz por separado, como la obsidiana tallada.
 *
 * Todo es determinista (semilla fija): la piedra es identica en cada carga.
 */

/** Generador pseudoaleatorio con semilla (mulberry32). */
function aleatorio(semilla: number) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LADOS = 6;
// Angulos irregulares de la seccion (radianes): caras de distinto ancho, como la referencia.
const ANGULOS = [0, 0.95, 2.05, 3.05, 4.1, 5.15];
// Radio relativo de cada arista vertical: seccion achatada al frente/atras.
const RADIOS = [1.0, 0.82, 0.95, 1.08, 0.86, 0.93];

type Anillo = { y: number; escala: number; giro: number; inclinacion?: number };

// De abajo hacia arriba. "inclinacion" desplaza la altura segun el angulo: corte oblicuo.
const ANILLOS: Anillo[] = [
  { y: -1.2, escala: 0.5, giro: 0.06, inclinacion: 0.18 },
  { y: -0.4, escala: 0.6, giro: 0.02 },
  { y: 0.55, escala: 0.58, giro: -0.04 },
  { y: 1.02, escala: 0.55, giro: -0.08, inclinacion: 0.26 },
];

const PUNTA_SUPERIOR = new Vector3(0.06, 1.78, 0.05);
const PUNTA_INFERIOR = new Vector3(-0.05, -1.95, 0.02);

/**
 * Direccion desde la que se ve la piedra en reposo (giro inicial de la escena, -0,55 rad).
 * Las tres caras de la punta que mas miran hacia ahi llevan el acento dorado: el oro se
 * ve al cargar y en la imagen estatica, y queda reducido a la punta.
 */
const VISTA_INICIAL = new Vector3(Math.sin(0.55), 0.35, Math.cos(0.55)).normalize();
const CANTIDAD_CARAS_DORADAS = 3;

/** Grupo 0: obsidiana. Grupo 1: oro (caras frontales de la punta). */
export function crearGeometriaPiedra(): BufferGeometry {
  const azar = aleatorio(20261015);
  const anillos: Vector3[][] = ANILLOS.map((anillo) =>
    ANGULOS.map((angulo, i) => {
      const a = angulo + anillo.giro + (azar() - 0.5) * 0.06;
      const r = anillo.escala * RADIOS[i] * (1 + (azar() - 0.5) * 0.06);
      const y = anillo.y + (anillo.inclinacion ? Math.cos(angulo - 0.6) * anillo.inclinacion : 0);
      // Seccion apenas achatada (0,9): de canto la piedra no se vuelve una linea.
      return new Vector3(Math.cos(a) * r, y, Math.sin(a) * r * 0.9);
    })
  );

  const posiciones: number[] = [];
  const uvs: number[] = [];
  const grupos: { inicio: number; cantidad: number; material: number }[] = [];

  // UV cilindrica simple: alcanza para orientar las vetas a lo largo de la piedra.
  const uv = (v: Vector3) => [Math.atan2(v.z, v.x) / (2 * Math.PI) + 0.5, (v.y + 2) / 4];

  function triangulo(a: Vector3, b: Vector3, c: Vector3, material: number) {
    const inicio = posiciones.length / 3;
    for (const v of [a, b, c]) {
      posiciones.push(v.x, v.y, v.z);
      uvs.push(...uv(v));
    }
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.material === material && ultimo.inicio + ultimo.cantidad === inicio) {
      ultimo.cantidad += 3;
    } else {
      grupos.push({ inicio, cantidad: 3, material });
    }
  }

  // Base en cuna: abanico hacia la punta inferior.
  for (let i = 0; i < LADOS; i++) {
    const j = (i + 1) % LADOS;
    triangulo(PUNTA_INFERIOR, anillos[0][j], anillos[0][i], 0);
  }

  // Cuerpo: cuadrilateros partidos en diagonales alternadas -> facetas cruzadas.
  for (let k = 0; k < anillos.length - 1; k++) {
    const abajo = anillos[k];
    const arriba = anillos[k + 1];
    for (let i = 0; i < LADOS; i++) {
      const j = (i + 1) % LADOS;
      if ((i + k) % 2 === 0) {
        triangulo(abajo[i], abajo[j], arriba[j], 0);
        triangulo(abajo[i], arriba[j], arriba[i], 0);
      } else {
        triangulo(abajo[i], abajo[j], arriba[i], 0);
        triangulo(abajo[j], arriba[j], arriba[i], 0);
      }
    }
  }

  // Punta superior: piramide; las caras que miran al frente llevan el acento dorado.
  const ultimo = anillos[anillos.length - 1];
  const puntaje = ultimo.map((v, i) => {
    const w = ultimo[(i + 1) % LADOS];
    const normal = new Vector3()
      .subVectors(w, v)
      .cross(new Vector3().subVectors(PUNTA_SUPERIOR, v))
      .normalize();
    return { i, valor: normal.dot(VISTA_INICIAL) };
  });
  const doradas = new Set(
    [...puntaje].sort((a, b) => b.valor - a.valor).slice(0, CANTIDAD_CARAS_DORADAS).map((p) => p.i)
  );
  for (let i = 0; i < LADOS; i++) {
    const j = (i + 1) % LADOS;
    triangulo(ultimo[i], ultimo[j], PUNTA_SUPERIOR, doradas.has(i) ? 1 : 0);
  }

  const geometria = new BufferGeometry();
  geometria.setAttribute("position", new Float32BufferAttribute(posiciones, 3));
  geometria.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  for (const g of grupos) geometria.addGroup(g.inicio, g.cantidad, g.material);
  // Sin indices: cada triangulo tiene su propia normal -> facetas planas nitidas.
  geometria.computeVertexNormals();
  geometria.computeBoundingSphere();
  return geometria;
}

/**
 * Vetas minerales: lineas finas y ramificadas, casi negras sobre negro, dibujadas una
 * vez en un canvas de 512 px (sin descargar texturas). Se usan como mapa de color.
 */
export function crearTexturaVetas(): CanvasTexture {
  const azar = aleatorio(7);
  const lado = 512;
  const canvas = document.createElement("canvas");
  canvas.width = lado;
  canvas.height = lado;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#0b0b0d";
  ctx.fillRect(0, 0, lado, lado);

  ctx.lineCap = "round";
  for (let n = 0; n < 9; n++) {
    let x = azar() * lado;
    let y = -20;
    ctx.strokeStyle = `rgba(200, 200, 206, ${0.14 + azar() * 0.14})`;
    ctx.lineWidth = 0.6 + azar() * 0.9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    while (y < lado + 20) {
      const dx = (azar() - 0.5) * 70;
      const dy = 20 + azar() * 45;
      ctx.quadraticCurveTo(x + dx * 0.5, y + dy * 0.5, x + dx, y + dy);
      x += dx;
      y += dy;
      // Ramificaciones cortas, como las grietas de la referencia.
      if (azar() < 0.25) {
        ctx.moveTo(x, y);
        ctx.lineTo(x + (azar() - 0.5) * 90, y + azar() * 50);
        ctx.moveTo(x, y);
      }
    }
    ctx.stroke();
  }

  const textura = new CanvasTexture(canvas);
  textura.colorSpace = SRGBColorSpace;
  textura.wrapS = RepeatWrapping;
  textura.wrapT = RepeatWrapping;
  textura.anisotropy = 4;
  return textura;
}
