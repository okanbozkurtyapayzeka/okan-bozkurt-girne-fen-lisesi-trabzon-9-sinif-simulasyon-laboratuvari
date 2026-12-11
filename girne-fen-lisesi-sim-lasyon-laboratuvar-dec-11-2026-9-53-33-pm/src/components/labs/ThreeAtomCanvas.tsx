import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface ThreeAtomCanvasProps {
  mode: 'atom' | 'orbital';
  protons: number;
  neutrons: number;
  shells: number[];
  orbitalType?: '1s' | '2s' | '2px' | '2py' | '2pz' | 'all-p';
}

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function ThreeAtomCanvas({
  mode,
  protons,
  neutrons,
  shells,
  orbitalType = '2px',
}: ThreeAtomCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ mode, protons, neutrons, shells, orbitalType });
  const rebuildRef = useRef<(() => void) | null>(null);

  stateRef.current = { mode, protons, neutrons, shells, orbitalType };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = Math.max(300, container.clientWidth || 540);
    const height = Math.max(280, container.clientHeight || 360);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0B1F3A');
    scene.fog = new THREE.FogExp2('#0B1F3A', 0.035);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 4.2, 10.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = !isSoftwareGl;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const hemi = new THREE.HemisphereLight('#E0F2FE', '#0B1F3A', 0.9);
    scene.add(hemi);
    const key = new THREE.DirectionalLight('#FFFBEB', 1.8);
    key.position.set(6, 9, 7);
    scene.add(key);
    const rim = new THREE.DirectionalLight('#38BDF8', 0.9);
    rim.position.set(-7, -4, -6);
    scene.add(rim);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4.5;
    controls.maxDistance = 18;

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const protonMat = new THREE.MeshStandardMaterial({ color: '#EF4444', roughness: 0.25, metalness: 0.2 });
    const neutronMat = new THREE.MeshStandardMaterial({ color: '#94A3B8', roughness: 0.55, metalness: 0.15 });
    const electronMat = new THREE.MeshStandardMaterial({
      color: '#38BDF8',
      emissive: '#0284C7',
      emissiveIntensity: 0.7,
      roughness: 0.15,
      metalness: 0.3,
    });
    const ringMat = new THREE.MeshBasicMaterial({ color: '#38BDF8', transparent: true, opacity: 0.32 });

    const sphereGeo = new THREE.SphereGeometry(0.24, 18, 16);
    const elecGeo = new THREE.SphereGeometry(0.14, 14, 12);

    const electronNodes: Array<{ mesh: THREE.Mesh; radius: number; angle: number; speed: number; tiltX: number; tiltZ: number }> = [];

    const clearGroup = () => {
      electronNodes.length = 0;
      while (rootGroup.children.length > 0) {
        const child = rootGroup.children[0];
        rootGroup.remove(child);
      }
    };

    const rebuildScene = () => {
      clearGroup();
      const s = stateRef.current;

      if (s.mode === 'atom') {
        const nucleus = new THREE.Group();
        const totalNucleons = s.protons + s.neutrons;
        // Golden-angle Fibonacci packing for realistic 3D nucleus cluster
        for (let i = 0; i < totalNucleons; i++) {
          const isProton = i % 2 === 0 ? i / 2 < s.protons : totalNucleons - 1 - Math.floor(i / 2) < s.protons;
          const mesh = new THREE.Mesh(sphereGeo, isProton ? protonMat : neutronMat);
          const phi = Math.acos(1 - (2 * (i + 0.5)) / Math.max(1, totalNucleons));
          const theta = Math.PI * (1 + Math.sqrt(5)) * i;
          const r = totalNucleons === 1 ? 0 : 0.22 * Math.cbrt(i + 1);
          mesh.position.set(r * Math.sin(phi) * Math.cos(theta), r * Math.sin(phi) * Math.sin(theta), r * Math.cos(phi));
          nucleus.add(mesh);
        }
        rootGroup.add(nucleus);

        s.shells.forEach((eCount, shellIdx) => {
          const radius = 1.9 + shellIdx * 1.15;
          const tiltX = shellIdx % 2 === 0 ? 0.28 : -0.35;
          const tiltZ = shellIdx * 0.22;

          const ringGeo = new THREE.TorusGeometry(radius, 0.02, 8, 64);
          const ring = new THREE.Mesh(ringGeo, ringMat);
          ring.rotation.set(Math.PI / 2 + tiltX, 0, tiltZ);
          rootGroup.add(ring);

          for (let j = 0; j < eCount; j++) {
            const angle = (j / Math.max(1, eCount)) * Math.PI * 2;
            const eMesh = new THREE.Mesh(elecGeo, electronMat);
            eMesh.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
            const pivot = new THREE.Group();
            pivot.rotation.set(tiltX, 0, tiltZ);
            pivot.add(eMesh);
            rootGroup.add(pivot);
            electronNodes.push({
              mesh: eMesh,
              radius,
              angle,
              speed: 1.4 / (shellIdx + 1),
              tiltX,
              tiltZ,
            });
          }
        });
      } else {
        // 3D Orbital Visualizer (s and px, py, pz lobes)
        const axes = new THREE.AxesHelper(4.2);
        rootGroup.add(axes);

        const lobeMatPos = new THREE.MeshPhysicalMaterial({
          color: '#06B6D4',
          roughness: 0.2,
          metalness: 0.1,
          transparent: true,
          opacity: 0.78,
          clearcoat: 0.7,
        });
        const lobeMatNeg = new THREE.MeshPhysicalMaterial({
          color: '#3B82F6',
          roughness: 0.2,
          metalness: 0.1,
          transparent: true,
          opacity: 0.78,
          clearcoat: 0.7,
        });
        const nucleusDot = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 16, 16),
          new THREE.MeshStandardMaterial({ color: '#F59E0B', emissive: '#D97706', emissiveIntensity: 0.5 }),
        );
        rootGroup.add(nucleusDot);

        const addPLobes = (axis: 'x' | 'y' | 'z') => {
          const g = new THREE.Group();
          const lobeGeo = new THREE.SphereGeometry(1.15, 24, 20);
          lobeGeo.scale(0.75, 1.35, 0.75);
          const pos = new THREE.Mesh(lobeGeo, lobeMatPos);
          pos.position.y = 1.45;
          const neg = new THREE.Mesh(lobeGeo, lobeMatNeg);
          neg.position.y = -1.45;
          g.add(pos, neg);
          if (axis === 'x') g.rotation.z = Math.PI / 2;
          if (axis === 'z') g.rotation.x = Math.PI / 2;
          rootGroup.add(g);
        };

        const oType = s.orbitalType ?? '2px';
        if (oType === '1s' || oType === '2s') {
          const r = oType === '1s' ? 1.5 : 2.5;
          const sMesh = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 24), lobeMatPos);
          rootGroup.add(sMesh);
        } else if (oType === '2px') {
          addPLobes('x');
        } else if (oType === '2py') {
          addPLobes('y');
        } else if (oType === '2pz') {
          addPLobes('z');
        } else {
          addPLobes('x');
          addPLobes('y');
          addPLobes('z');
        }
      }
    };

    rebuildRef.current = rebuildScene;
    rebuildScene();

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      for (const node of electronNodes) {
        node.angle += dt * node.speed;
        node.mesh.position.set(Math.cos(node.angle) * node.radius, 0, Math.sin(node.angle) * node.radius);
      }
      if (stateRef.current.mode === 'orbital') {
        rootGroup.rotation.y += dt * 0.35;
      }
      controls.update();
      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    const onResize = () => {
      if (!container) return;
      const w = Math.max(300, container.clientWidth || 540);
      const h = Math.max(280, container.clientHeight || 360);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    rebuildRef.current?.();
  }, [mode, protons, neutrons, shells, orbitalType]);

  return (
    <div className="relative w-full h-[340px] rounded-xl overflow-hidden border border-slate-700 bg-[#0B1F3A]">
      <div ref={mountRef} data-testid="three-atom-canvas" className="w-full h-full" />
      <div className="absolute bottom-2.5 left-3 px-2.5 py-1 rounded bg-[#0B1F3A]/85 border border-white/15 text-[11px] text-slate-200 pointer-events-none">
        Sürükle: 3D Döndür · Tekerlek: Yakınlaştır
      </div>
    </div>
  );
}
