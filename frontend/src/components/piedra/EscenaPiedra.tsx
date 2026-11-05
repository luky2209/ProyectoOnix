import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  AmbientLight,
  DirectionalLight,
  EdgesGeometry,
  Group,
  MeshPhysicalMaterial,
  PointLight,
} from "three";
import { crearEntornoApparel } from "./entornoApparel";
import { crearGeometriaPiedra, crearTexturaVetas } from "./geometriaPiedra";

/*
 * Escena WebGL de la piedra. Se carga con lazy() desde PiedraOnix: three.js y R3F no
 * entran al paquete inicial de la tienda.
 */

export type TemaPiedra = "light" | "dark";

/** Iluminacion por tema. La geometria y los materiales no cambian: solo la luz. */
const LUCES: Record<TemaPiedra, { ambiente: number; clave: number; contorno: number; dorada: number; entorno: number }> = {
  // Oscuro: estudio cinematografico, contorno fuerte para separar la piedra del fondo.
  // "entorno" escala el mapa de reflejos (prendas + paneles) en toda la escena.
  dark: { ambiente: 0.12, clave: 2.0, contorno: 2.4, dorada: 1.6, entorno: 0.5 },
  // Claro: luz mas pareja y reflejos contenidos, para que la piedra siga siendo negra.
  light: { ambiente: 0.32, clave: 1.7, contorno: 1.5, dorada: 1.2, entorno: 0.44 },
};

type Props = {
  tema: TemaPiedra;
  /** false: un solo cuadro quieto (movimiento reducido o fuera de pantalla). */
  animar: boolean;
  onListo?: () => void;
  /** Avisa si el navegador pierde el contexto WebGL: el padre vuelve a la imagen. */
  alPerderContexto?: () => void;
};

export default function EscenaPiedra({ tema, animar, onListo, alPerderContexto }: Props) {
  return (
    <Canvas
      // Fondo transparente: se ve el fondo real del Hero.
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      // Resolucion limitada: nitido en pantallas retina sin pagar 3x de pixeles.
      dpr={[1, 1.75]}
      camera={{ fov: 28, position: [0, 0.05, 8.2], near: 0.1, far: 50 }}
      frameloop={animar ? "always" : "demand"}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        // Un contexto perdido no se recupera solo: avisamos para volver a la imagen
        // estatica en vez de dejar el hueco en negro.
        gl.domElement.addEventListener("webglcontextlost", () => alPerderContexto?.(), {
          once: true,
        });
        onListo?.();
      }}
      // La piedra es decorativa: no captura clics ni foco.
      style={{ pointerEvents: "none" }}
      aria-hidden="true"
      tabIndex={-1}
    >
      <Entorno intensidad={LUCES[tema].entorno} />
      <Luces tema={tema} />
      <Piedra animar={animar} />
    </Canvas>
  );
}

/**
 * Reflejos generados en el navegador: un estudio oscuro con siluetas de prendas
 * (ver entornoApparel). Sin HDRI que descargar y sin pedidos de red.
 */
function Entorno({ intensidad }: { intensidad: number }) {
  // get() lee el estado de R3F al momento: la escena es un objeto de three.js y se
  // configura imperativamente, no es estado de React.
  const get = useThree((s) => s.get);

  useEffect(() => {
    const { gl, scene, invalidate } = get();
    let entorno: ReturnType<typeof crearEntornoApparel> | null = null;
    try {
      entorno = crearEntornoApparel(gl);
      scene.environment = entorno.ambiente;
    } catch {
      // Sin mapa de entorno la piedra queda solo con las luces: se ve igual, sin reflejos.
      entorno = null;
    }
    invalidate();
    return () => {
      scene.environment = null;
      entorno?.desechar();
    };
  }, [get]);

  useEffect(() => {
    const { scene, invalidate } = get();
    scene.environmentIntensity = intensidad;
    invalidate();
  }, [get, intensidad]);

  return null;
}

/**
 * Luz clave suave (volumen), contorno frio por detras (separa las caras negras del
 * fondo) y un acento calido cerca de la punta dorada. Al cambiar de tema las
 * intensidades se interpolan durante ~0,4 s en vez de saltar.
 */
function Luces({ tema }: { tema: TemaPiedra }) {
  const ambiente = useRef<AmbientLight>(null);
  const clave = useRef<DirectionalLight>(null);
  const contorno = useRef<DirectionalLight>(null);
  const contorno2 = useRef<DirectionalLight>(null);
  const dorada = useRef<PointLight>(null);
  const invalidate = useThree((s) => s.invalidate);
  const objetivo = LUCES[tema];

  useEffect(() => {
    invalidate();
  }, [tema, invalidate]);

  useFrame((_, delta) => {
    const k = 1 - Math.exp(-delta * 9);
    let pendiente = false;
    const acercar = (luz: { intensity: number } | null, meta: number) => {
      if (!luz) return;
      luz.intensity += (meta - luz.intensity) * k;
      if (Math.abs(meta - luz.intensity) > 0.01) pendiente = true;
    };
    acercar(ambiente.current, objetivo.ambiente);
    acercar(clave.current, objetivo.clave);
    acercar(contorno.current, objetivo.contorno);
    acercar(contorno2.current, objetivo.contorno * 0.55);
    acercar(dorada.current, objetivo.dorada);
    // En modo "demand" seguimos pidiendo cuadros solo mientras dura la transicion.
    if (pendiente) invalidate();
  });

  return (
    <>
      <ambientLight ref={ambiente} intensity={objetivo.ambiente} />
      <directionalLight ref={clave} position={[-3.5, 4, 5]} intensity={objetivo.clave} color="#f4f2ee" />
      <directionalLight ref={contorno} position={[4.5, 2.5, -4]} intensity={objetivo.contorno} color="#dfe6ff" />
      <directionalLight ref={contorno2} position={[-4.5, -1.5, -3]} intensity={objetivo.contorno * 0.55} color="#ffffff" />
      <pointLight ref={dorada} position={[0.6, 2.9, 1.6]} intensity={objetivo.dorada} distance={6} decay={2} color="#ffcf8f" />
    </>
  );
}

function Piedra({ animar }: { animar: boolean }) {
  const grupo = useRef<Group>(null);

  // Geometria, aristas, textura y materiales se crean UNA vez (no por cuadro).
  const recursos = useMemo(() => {
    const geometria = crearGeometriaPiedra();
    // Umbral de 24 grados: solo los filos reales, no las diagonales casi planas.
    const aristas = new EdgesGeometry(geometria, 24);
    const vetas = crearTexturaVetas();

    // Obsidiana: casi negra, con una capa de laca (clearcoat) que refleja el entorno
    // -prendas y paneles- y deja las vetas apenas visibles en el color.
    const obsidiana = new MeshPhysicalMaterial({
      color: "#ffffff",
      map: vetas,
      roughness: 0.55,
      metalness: 0.02,
      clearcoat: 1,
      clearcoatRoughness: 0.28,
      reflectivity: 0.35,
      // La intensidad efectiva sale de scene.environmentIntensity (ver LUCES).
      envMapIntensity: 1,
      flatShading: true,
      // Empuja las caras hacia atras en profundidad: las aristas se dibujan limpias encima.
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });

    // Oro cepillado: metalico, apenas rugoso, para que no parezca amarillo plano. El
    // metal refleja el entorno entero (por eso no necesita mas intensidad que la laca).
    const oro = new MeshPhysicalMaterial({
      color: "#d6ab62",
      metalness: 1,
      roughness: 0.2,
      envMapIntensity: 1,
      clearcoat: 0.4,
      flatShading: true,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });

    return { geometria, aristas, vetas, materiales: [obsidiana, oro] };
  }, []);

  useEffect(
    () => () => {
      recursos.geometria.dispose();
      recursos.aristas.dispose();
      recursos.vetas.dispose();
      recursos.materiales.forEach((m) => m.dispose());
    },
    [recursos]
  );

  // Puntero: inclinacion leve hacia el mouse, escuchada en window (el canvas no
  // recibe eventos). Solo con animacion activa y en dispositivos con mouse.
  const puntero = useRef({ x: 0, y: 0 });
  useEffect(() => {
    if (!animar || !window.matchMedia("(pointer: fine)").matches) return;
    function mover(evento: PointerEvent) {
      puntero.current.x = (evento.clientX / window.innerWidth) * 2 - 1;
      puntero.current.y = (evento.clientY / window.innerHeight) * 2 - 1;
    }
    window.addEventListener("pointermove", mover, { passive: true });
    return () => window.removeEventListener("pointermove", mover);
  }, [animar]);

  useFrame((estado, delta) => {
    const g = grupo.current;
    if (!g || !animar) return;
    const t = estado.clock.elapsedTime;
    // Giro lento (una vuelta cada ~25 s) y levitacion minima.
    g.rotation.y += delta * 0.25;
    g.position.y = Math.sin(t * 0.8) * 0.06;
    const k = 1 - Math.exp(-delta * 2.5);
    g.rotation.x += (puntero.current.y * 0.08 - g.rotation.x) * k;
    g.rotation.z += (0.05 - puntero.current.x * 0.06 - g.rotation.z) * k;
  });

  return (
    // Posicion inicial de 3/4: con animacion quieta, se ve la punta dorada y dos caras.
    <group ref={grupo} rotation={[0, -0.55, 0.05]}>
      <mesh geometry={recursos.geometria} material={recursos.materiales} />
      {/* Aristas plateadas finas, como los filos pulidos de la referencia. */}
      <lineSegments geometry={recursos.aristas}>
        <lineBasicMaterial color="#8d8a84" transparent opacity={0.2} depthWrite={false} />
      </lineSegments>
    </group>
  );
}
