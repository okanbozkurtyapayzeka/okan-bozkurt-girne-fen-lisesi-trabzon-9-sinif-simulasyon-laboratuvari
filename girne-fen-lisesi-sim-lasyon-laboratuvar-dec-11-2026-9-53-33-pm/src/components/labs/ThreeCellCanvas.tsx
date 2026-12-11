import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type CellModelKind = 'plant' | 'animal' | 'prokaryote';

export interface OrganelleSpec {
  id: string;
  name: string;
  role: string;
  presence: string;
  colorHex: string;
}

export const CELL_ORGANELLES: Record<CellModelKind, OrganelleSpec[]> = {
  plant: [
    {
      id: 'cell-wall',
      name: 'Selüloz Hücre Duvarı',
      role: 'Hücreye köşeli şekil, mekanik dayanıklılık ve yüksek turgor basıncında patlamama direnci sağlar.',
      presence: 'Bitki, Mantar (kitin), Bakteri (peptidoglikan); Hayvan hücresinde YOKTUR.',
      colorHex: '#15803D',
    },
    {
      id: 'nucleus',
      name: 'Çekirdek (Nükleus)',
      role: 'Çift zarlı yönetim merkezidir; kalıtsal bilgi (DNA) burada korunur ve RNA sentezi yönetilir.',
      presence: 'Tüm ökaryotlarda (Bitki, Hayvan, Mantar, Protista) bulunur.',
      colorHex: '#6366F1',
    },
    {
      id: 'chloroplast',
      name: 'Kloroplast',
      role: 'Işık enerjisini kullanarak CO₂ ve H₂O’dan organik besin (glikoz) ve O₂ üretir (Fotosentez). Çift zarlıdır, kendi DNA’sı vardır.',
      presence: 'Fotosentetik bitki ve alg hücrelerinde bulunur; Hayvan hücresinde YOKTUR.',
      colorHex: '#10B981',
    },
    {
      id: 'vacuole',
      name: 'Merkezi Koful',
      role: 'Su, mineral ve atık depolar; hücre içi turgor basıncını düzenleyerek bitkinin dik durmasına katkı sağlar.',
      presence: 'Gelişmiş bitki hücrelerinde büyük ve tekil; hayvan hücrelerinde küçük ve çok sayıdadır.',
      colorHex: '#0EA5E9',
    },
    {
      id: 'mitochondria',
      name: 'Mitokondri',
      role: 'Oksijenli solunumla organik besinlerden hücrenin temel enerji birimi olan ATP’yi üretir. Çift zarlıdır.',
      presence: 'Oksijenli solunum yapan tüm ökaryot hücrelerde bulunur.',
      colorHex: '#F97316',
    },
    {
      id: 'golgi',
      name: 'Golgi Aygıtı & ER',
      role: 'Endoplazmik retikulumun taşıdığı protein ve lipitleri işler, paketler ve salgı kofullarıyla hedeflere yönlendirir.',
      presence: 'Tüm ökaryot hücrelerde bulunur.',
      colorHex: '#EAB308',
    },
  ],
  animal: [
    {
      id: 'membrane',
      name: 'Hücre Zarı (Esnek)',
      role: 'Fosfolipit çift tabaka yapısındadır; seçici geçirgenliği ile madde alışverişini kontrol eder.',
      presence: 'Tüm prokaryot ve ökaryot hücrelerde ortak olarak bulunur.',
      colorHex: '#06B6D4',
    },
    {
      id: 'nucleus',
      name: 'Çekirdek (Nükleus)',
      role: 'DNA’yı barındırır; hücre bölünmesi ve metabolik etkinliklerin kalıtsal yönetim merkezidir.',
      presence: 'Tüm ökaryot hücrelerde bulunur.',
      colorHex: '#6366F1',
    },
    {
      id: 'mitochondria',
      name: 'Mitokondri',
      role: 'ATP sentezinin ana merkezidir; iç zar kıvrımları (krista) yüzey alanını artırarak enerji verimini yükseltir.',
      presence: 'Bitki ve hayvan hücrelerinin her ikisinde de ortaktır.',
      colorHex: '#F97316',
    },
    {
      id: 'centrosome',
      name: 'Sentrozom (Sentriyol Çifti)',
      role: 'Hücre bölünmesi sırasında iğ ipliklerini düzenler ve kromozomların kutuplara ayrılmasını sağlar.',
      presence: 'Hayvan hücrelerinde bulunur; gelişmiş bitki hücrelerinde YOKTUR.',
      colorHex: '#EC4899',
    },
    {
      id: 'lysosome',
      name: 'Lizozom',
      role: 'Sindirim enzimleri taşır; yaşlanmış organelleri ve fagositozla alınan büyük molekülleri hücre içinde sindirir.',
      presence: 'Hayvan hücrelerinde bulunur; gelişmiş bitki hücrelerinde tipik lizozom yoktur.',
      colorHex: '#EF4444',
    },
    {
      id: 'golgi',
      name: 'Golgi Aygıtı & ER',
      role: 'Salgı maddelerini paketler, lizozom oluşumuna katılır ve hücre içi madde iletimini sağlar.',
      presence: 'Tüm ökaryot hücrelerde bulunur.',
      colorHex: '#EAB308',
    },
  ],
  prokaryote: [
    {
      id: 'capsule',
      name: 'Hücre Duvarı & Kapsül',
      role: 'Peptidoglikan hücre duvarı ve dış koruyucu kapsül bakteriyi fiziksel ve bağışıklık stresine karşı korur.',
      presence: 'Prokaryot (Bakteri) hücre yapısına özgüdür.',
      colorHex: '#0D9488',
    },
    {
      id: 'nucleoid',
      name: 'Halkasal DNA (Nükleoit)',
      role: 'Zarlı çekirdek olmadan sitoplazma içinde halkasal olarak yer alan genetik materyaldir.',
      presence: 'Tüm prokaryotlarda çekirdek zarsız nükleoit bölge olarak bulunur.',
      colorHex: '#6366F1',
    },
    {
      id: 'ribosome',
      name: 'Ribozomlar (70S)',
      role: 'Zarsız organeldir ve protein sentezini gerçekleştirir. Tüm canlı hücrelerde bulunan evrensel yapıdır.',
      presence: 'Prokaryot ve ökaryot TÜM canlı hücrelerde ortaktır.',
      colorHex: '#F59E0B',
    },
    {
      id: 'flagellum',
      name: 'Kamçı (Flagella)',
      role: 'Sıvı ortamda bakterinin aktif hareket etmesini sağlayan protein yapılı uzantıdır.',
      presence: 'Hareketli bakteri ve bazı arke türlerinde bulunur.',
      colorHex: '#38BDF8',
    },
  ],
};

interface ThreeCellCanvasProps {
  cellKind: CellModelKind;
  selectedOrganelleId: string;
  onSelectOrganelle: (id: string) => void;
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

export function ThreeCellCanvas({
  cellKind,
  selectedOrganelleId,
  onSelectOrganelle,
}: ThreeCellCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ cellKind, selectedOrganelleId });
  const callbackRef = useRef(onSelectOrganelle);
  const rebuildRef = useRef<(() => void) | null>(null);
  const highlightRef = useRef<(() => void) | null>(null);

  stateRef.current = { cellKind, selectedOrganelleId };
  callbackRef.current = onSelectOrganelle;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = Math.max(300, container.clientWidth || 540);
    const height = Math.max(300, container.clientHeight || 370);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#09192F');
    scene.fog = new THREE.FogExp2('#09192F', 0.025);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(0, 4.4, 7.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    scene.add(new THREE.HemisphereLight('#E0F2FE', '#0B1F3A', 1.0));
    const keyLight = new THREE.DirectionalLight('#FFFBEB', 1.7);
    keyLight.position.set(6, 9, 6);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight('#22D3EE', 0.8);
    rimLight.position.set(-6, 3, -6);
    scene.add(rimLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.25, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4;
    controls.maxDistance = 15;

    const cellGroup = new THREE.Group();
    scene.add(cellGroup);

    let clickables: THREE.Object3D[] = [];
    const organelleMeshes = new Map<string, THREE.Mesh[]>();

    const registerMesh = (orgId: string, mesh: THREE.Mesh) => {
      mesh.userData.organelleId = orgId;
      clickables.push(mesh);
      const arr = organelleMeshes.get(orgId) ?? [];
      arr.push(mesh);
      organelleMeshes.set(orgId, arr);
    };

    const applyHighlight = () => {
      const sel = stateRef.current.selectedOrganelleId;
      for (const [orgId, meshes] of organelleMeshes.entries()) {
        for (const m of meshes) {
          const mat = m.material as THREE.MeshStandardMaterial;
          if (mat && 'emissive' in mat) {
            if (orgId === sel) {
              mat.emissive.set('#38BDF8');
              mat.emissiveIntensity = 0.48;
            } else {
              mat.emissive.set('#000000');
              mat.emissiveIntensity = 0;
            }
          }
        }
      }
      requestRender();
    };

    const buildCell = () => {
      clickables = [];
      organelleMeshes.clear();
      while (cellGroup.children.length > 0) {
        cellGroup.remove(cellGroup.children[0]);
      }

      const kind = stateRef.current.cellKind;

      if (kind === 'plant') {
        // Hexagonal prism cell wall + semi-transparent cytoplasm base
        const wallMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(3.4, 3.4, 1.5, 6),
          new THREE.MeshStandardMaterial({ color: '#15803D', roughness: 0.72, metalness: 0.05 }),
        );
        wallMesh.position.y = -0.35;
        registerMesh('cell-wall', wallMesh);
        cellGroup.add(wallMesh);

        const cyto = new THREE.Mesh(
          new THREE.CylinderGeometry(3.1, 3.1, 1.55, 6),
          new THREE.MeshStandardMaterial({ color: '#DCFCE7', roughness: 0.45, metalness: 0.02 }),
        );
        cyto.position.y = -0.3;
        cellGroup.add(cyto);

        // Large central vacuole
        const vac = new THREE.Mesh(
          new THREE.SphereGeometry(1.35, 22, 18),
          new THREE.MeshStandardMaterial({ color: '#38BDF8', roughness: 0.18, transparent: true, opacity: 0.82 }),
        );
        vac.scale.set(1.25, 0.72, 0.95);
        vac.position.set(0.45, 0.55, 0.15);
        registerMesh('vacuole', vac);
        cellGroup.add(vac);

        // Nucleus + nucleolus
        const nuc = new THREE.Mesh(
          new THREE.SphereGeometry(0.85, 22, 18),
          new THREE.MeshStandardMaterial({ color: '#6366F1', roughness: 0.32 }),
        );
        nuc.position.set(-1.35, 0.65, -0.5);
        registerMesh('nucleus', nuc);
        cellGroup.add(nuc);

        // Chloroplasts (3 composite discs)
        [
          [-1.5, 0.52, 1.3],
          [1.6, 0.52, -1.2],
          [1.9, 0.52, 1.1],
        ].forEach(([x, y, z]) => {
          const chl = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.32, 0.55, 8, 14),
            new THREE.MeshStandardMaterial({ color: '#10B981', roughness: 0.25 }),
          );
          chl.rotation.z = Math.PI / 2;
          chl.position.set(x, y, z);
          registerMesh('chloroplast', chl);
          cellGroup.add(chl);
        });

        // Mitochondria (2)
        [
          [-0.2, 0.52, 1.75],
          [0.15, 0.52, -1.75],
        ].forEach(([x, y, z]) => {
          const mito = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.24, 0.5, 8, 12),
            new THREE.MeshStandardMaterial({ color: '#F97316', roughness: 0.35 }),
          );
          mito.rotation.set(0, 0.5, Math.PI / 2);
          mito.position.set(x, y, z);
          registerMesh('mitochondria', mito);
          cellGroup.add(mito);
        });

        // Golgi stacks
        for (let i = 0; i < 3; i++) {
          const gLayer = new THREE.Mesh(
            new THREE.TorusGeometry(0.45 - i * 0.06, 0.08, 8, 18, Math.PI),
            new THREE.MeshStandardMaterial({ color: '#EAB308', roughness: 0.4 }),
          );
          gLayer.position.set(-1.6, 0.48 + i * 0.14, 0.35);
          registerMesh('golgi', gLayer);
          cellGroup.add(gLayer);
        }
      } else if (kind === 'animal') {
        // Flexible spherical dome cutaway
        const mem = new THREE.Mesh(
          new THREE.SphereGeometry(3.25, 28, 20, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58),
          new THREE.MeshStandardMaterial({ color: '#06B6D4', roughness: 0.3, side: THREE.DoubleSide }),
        );
        registerMesh('membrane', mem);
        cellGroup.add(mem);

        const cytoDisc = new THREE.Mesh(
          new THREE.CylinderGeometry(3.12, 3.12, 0.25, 32),
          new THREE.MeshStandardMaterial({ color: '#E0F2FE', roughness: 0.5 }),
        );
        cytoDisc.position.y = 0.2;
        cellGroup.add(cytoDisc);

        // Central nucleus
        const nuc = new THREE.Mesh(
          new THREE.SphereGeometry(0.95, 24, 20),
          new THREE.MeshStandardMaterial({ color: '#6366F1', roughness: 0.28 }),
        );
        nuc.position.set(0, 0.72, 0);
        registerMesh('nucleus', nuc);
        cellGroup.add(nuc);

        // Mitochondria
        [
          [1.7, 0.52, 0.9],
          [-1.6, 0.52, -1.0],
        ].forEach(([x, y, z]) => {
          const mito = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.25, 0.55, 8, 14),
            new THREE.MeshStandardMaterial({ color: '#F97316', roughness: 0.35 }),
          );
          mito.rotation.z = Math.PI / 2;
          mito.position.set(x, y, z);
          registerMesh('mitochondria', mito);
          cellGroup.add(mito);
        });

        // Centrosome (orthogonal cylinders)
        const c1 = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.14, 0.55, 12),
          new THREE.MeshStandardMaterial({ color: '#EC4899', roughness: 0.25 }),
        );
        c1.position.set(1.35, 0.55, -0.95);
        const c2 = c1.clone();
        c2.rotation.z = Math.PI / 2;
        c2.position.set(1.55, 0.55, -0.95);
        registerMesh('centrosome', c1);
        registerMesh('centrosome', c2);
        cellGroup.add(c1, c2);

        // Lysosomes
        [
          [-1.7, 0.52, 1.05],
          [-0.7, 0.52, 1.85],
        ].forEach(([x, y, z]) => {
          const lyso = new THREE.Mesh(
            new THREE.SphereGeometry(0.32, 16, 14),
            new THREE.MeshStandardMaterial({ color: '#EF4444', roughness: 0.3 }),
          );
          lyso.position.set(x, y, z);
          registerMesh('lysosome', lyso);
          cellGroup.add(lyso);
        });

        // Golgi
        for (let i = 0; i < 3; i++) {
          const gLayer = new THREE.Mesh(
            new THREE.TorusGeometry(0.45 - i * 0.06, 0.08, 8, 18, Math.PI),
            new THREE.MeshStandardMaterial({ color: '#EAB308', roughness: 0.4 }),
          );
          gLayer.position.set(0.2, 0.48 + i * 0.14, 1.65);
          registerMesh('golgi', gLayer);
          cellGroup.add(gLayer);
        }
      } else {
        // Prokaryote rod bacterium
        const capsule = new THREE.Mesh(
          new THREE.CapsuleGeometry(1.35, 3.2, 14, 24),
          new THREE.MeshStandardMaterial({ color: '#0D9488', roughness: 0.4, transparent: true, opacity: 0.48 }),
        );
        capsule.rotation.z = Math.PI / 2;
        registerMesh('capsule', capsule);
        cellGroup.add(capsule);

        // Circular nucleoid DNA coil
        const dna = new THREE.Mesh(
          new THREE.TorusKnotGeometry(0.65, 0.12, 48, 8),
          new THREE.MeshStandardMaterial({ color: '#6366F1', roughness: 0.3 }),
        );
        registerMesh('nucleoid', dna);
        cellGroup.add(dna);

        // Ribosomes (small 70S dots)
        [
          [-1.3, 0.3, 0.4],
          [-1.0, -0.4, -0.3],
          [1.2, 0.35, -0.45],
          [1.4, -0.25, 0.35],
        ].forEach(([x, y, z]) => {
          const ribo = new THREE.Mesh(
            new THREE.SphereGeometry(0.16, 12, 10),
            new THREE.MeshStandardMaterial({ color: '#F59E0B', roughness: 0.3 }),
          );
          ribo.position.set(x, y, z);
          registerMesh('ribosome', ribo);
          cellGroup.add(ribo);
        });

        // Flagellum tail
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-2.9, 0, 0),
          new THREE.Vector3(-3.8, 0.45, 0.3),
          new THREE.Vector3(-4.6, -0.35, -0.3),
          new THREE.Vector3(-5.4, 0.25, 0.1),
        ]);
        const flagellum = new THREE.Mesh(
          new THREE.TubeGeometry(curve, 24, 0.08, 8, false),
          new THREE.MeshStandardMaterial({ color: '#38BDF8', roughness: 0.25 }),
        );
        registerMesh('flagellum', flagellum);
        cellGroup.add(flagellum);
      }

      applyHighlight();
    };

    let renderBusy = false;
    let renderDirty = false;
    let frameId = 0;
    let disposed = false;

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

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    rebuildRef.current = buildCell;
    highlightRef.current = applyHighlight;

    controls.addEventListener('change', requestRender);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickables, false);
      if (hits.length > 0 && hits[0].object.userData.organelleId) {
        callbackRef.current(hits[0].object.userData.organelleId);
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    const onResize = () => {
      if (!container) return;
      const w = Math.max(300, container.clientWidth || 540);
      const h = Math.max(300, container.clientHeight || 370);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    buildCell();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      controls.dispose();
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    rebuildRef.current?.();
  }, [cellKind]);

  useEffect(() => {
    highlightRef.current?.();
  }, [selectedOrganelleId]);

  return (
    <div className="relative w-full h-[350px] rounded-xl overflow-hidden border border-slate-700 bg-[#09192F]">
      <div ref={mountRef} data-testid="three-cell-canvas" className="w-full h-full" />
      <div className="absolute bottom-2.5 left-3 px-2.5 py-1 rounded bg-[#09192F]/85 border border-white/15 text-[11px] text-slate-200 pointer-events-none">
        Sürükle: 3D Döndür · Tekerlek: Yakınlaştır · Tıkla: Organel Seç
      </div>
    </div>
  );
}
