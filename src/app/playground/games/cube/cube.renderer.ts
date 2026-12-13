import {
  AmbientLight,
  BoxGeometry,
  DirectionalLight,
  Group,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CubeState, FACE_AXIS, Face, Move, Vec, applyMove, faceOfNormal, layerMove, quarterOf } from './cube.logic';

/*
 * Camada de visualização do cubo. Não decide nada sobre o estado: recebe
 * movimentos já aplicados ao modelo lógico, anima e, ao final de cada animação,
 * reposiciona as peças exatamente a partir do estado lógico (sem acumular erro).
 * A câmera (OrbitControls) gira só a vista; o estado do cubo não muda.
 */

export const STICKER_COLORS: Record<Face, number> = {
  U: 0xf5f5f0,
  D: 0xf2c80f,
  F: 0x1f9d55,
  B: 0x2563eb,
  R: 0xd63c3c,
  L: 0xf07c1b,
};

export interface CubeRendererOptions {
  /** Movimento pedido arrastando uma camada */
  onMove: (move: Move) => void;
  /** Duração de um quarto de volta (0 = sem animação) */
  duration: () => number;
}

interface QueuedMove {
  move: Move;
  speed: number;
  resolve: () => void;
}

interface Drag {
  pointerId: number;
  start: Vector2;
  point: Vector3;
  normal: Vec;
  cubie: number;
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export class CubeRenderer {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(38, 1, 0.1, 100);
  private readonly controls: OrbitControls;
  private readonly pivot = new Group();
  private readonly cubies: Group[] = [];
  private readonly stickers: Mesh[] = [];
  private readonly geometries: (BoxGeometry | PlaneGeometry)[] = [];
  private readonly materials: MeshStandardMaterial[] = [];
  private readonly raycaster = new Raycaster();
  private readonly resizeObserver: ResizeObserver;
  private queue: QueuedMove[] = [];
  private animating = false;
  private frame = 0;
  private drag: Drag | null = null;
  private disposed = false;

  constructor(
    private readonly host: HTMLElement,
    private state: CubeState,
    private readonly options: CubeRendererOptions,
  ) {
    this.renderer = new WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const canvas = this.renderer.domElement;
    canvas.classList.add('cube-canvas');
    host.appendChild(canvas);

    this.camera.position.set(4.4, 4, 6.4);
    this.camera.lookAt(0, 0, 0);
    this.scene.add(new AmbientLight(0xffffff, 1.6));
    const light = new DirectionalLight(0xffffff, 1.6);
    light.position.set(5, 8, 6);
    this.scene.add(light, this.pivot);
    this.buildCubies();
    this.sync();

    // Registrado antes do OrbitControls: um arrasto que começa numa peça gira a camada, não a câmera
    canvas.addEventListener('pointerdown', this.onPointerDown);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enablePan = false;
    // Sem zoom pela roda do mouse: a rolagem da página continua funcionando sobre o canvas
    this.controls.enableZoom = false;
    this.controls.rotateSpeed = 0.8;
    this.controls.addEventListener('change', this.render);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(host);
    this.resize();
  }

  /** Enfileira a animação de um movimento já aplicado ao estado lógico */
  animate(move: Move, speed = 1): Promise<void> {
    return new Promise((resolve) => {
      this.queue.push({ move, speed, resolve });
      if (!this.animating) this.next();
    });
  }

  /** Descarta animações pendentes e mostra imediatamente o estado informado */
  reset(state: CubeState): void {
    cancelAnimationFrame(this.frame);
    const pending = this.queue;
    this.queue = [];
    this.animating = false;
    this.releasePivot();
    this.state = state;
    this.sync();
    pending.forEach((item) => item.resolve());
  }

  /** Volta a câmera para a posição inicial */
  resetView(): void {
    this.camera.position.set(4.4, 4, 6.4);
    this.controls.target.set(0, 0, 0);
    this.controls.update();
    this.render();
  }

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    this.queue.forEach((item) => item.resolve());
    this.queue = [];
    this.resizeObserver.disconnect();
    const canvas = this.renderer.domElement;
    canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
    this.controls.removeEventListener('change', this.render);
    this.controls.dispose();
    this.geometries.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
    this.renderer.dispose();
    canvas.remove();
  }

  private buildCubies(): void {
    const body = new BoxGeometry(0.96, 0.96, 0.96);
    const sticker = new PlaneGeometry(0.8, 0.8);
    const bodyMaterial = new MeshStandardMaterial({ color: 0x16161a, roughness: 0.6 });
    const faceMaterials = Object.fromEntries(
      (Object.keys(STICKER_COLORS) as Face[]).map((face) => [face, new MeshStandardMaterial({ color: STICKER_COLORS[face], roughness: 0.35 })]),
    ) as Record<Face, MeshStandardMaterial>;
    this.geometries.push(body, sticker);
    this.materials.push(bodyMaterial, ...Object.values(faceMaterials));

    this.state.forEach((cubie, index) => {
      const group = new Group();
      group.add(new Mesh(body, bodyMaterial));
      // Etiquetas no referencial da peça resolvida: a orientação do grupo faz o resto
      cubie.home.forEach((value, axis) => {
        if (value === 0) return;
        const normal: Vec = [axis === 0 ? value : 0, axis === 1 ? value : 0, axis === 2 ? value : 0];
        const mesh = new Mesh(sticker, faceMaterials[faceOfNormal(normal)]);
        const n = new Vector3(...normal);
        mesh.position.copy(n).multiplyScalar(0.485);
        mesh.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), n);
        mesh.userData = { cubie: index };
        group.add(mesh);
        this.stickers.push(mesh);
      });
      this.cubies.push(group);
      this.scene.add(group);
    });
  }

  // #region snippet:sync-meshes
  /** Posição e orientação de cada peça saem direto do estado lógico (matriz inteira → quatérnio) */
  private sync(): void {
    const matrix = new Matrix4();
    this.state.forEach((cubie, index) => {
      const group = this.cubies[index];
      const r = cubie.rot;
      matrix.set(r[0], r[1], r[2], 0, r[3], r[4], r[5], 0, r[6], r[7], r[8], 0, 0, 0, 0, 1);
      group.position.set(cubie.pos[0], cubie.pos[1], cubie.pos[2]);
      group.quaternion.setFromRotationMatrix(matrix);
    });
    this.render();
  }
  // #endregion

  // #region snippet:animate-layer
  /** Anima um movimento por vez: as peças da camada são presas a um pivô que gira com easing */
  private next(): void {
    const item = this.queue.shift();
    if (!item || this.disposed) {
      this.animating = false;
      return;
    }
    this.animating = true;
    const { axis, layer } = FACE_AXIS[item.move.face];
    const angle = (quarterOf(item.move) * Math.PI) / 2 * (item.move.turns === 2 ? 2 : 1);
    const rotationAxis = new Vector3(axis === 0 ? 1 : 0, axis === 1 ? 1 : 0, axis === 2 ? 1 : 0);
    const finish = () => {
      this.releasePivot();
      this.state = applyMove(this.state, item.move);
      this.sync();
      item.resolve();
      this.next();
    };

    const duration = (this.options.duration() * (item.move.turns === 2 ? 1.5 : 1)) / item.speed;
    if (duration <= 0) {
      finish();
      return;
    }
    this.pivot.quaternion.identity();
    this.state.forEach((cubie, index) => {
      if (cubie.pos[axis] === layer) this.pivot.attach(this.cubies[index]);
    });
    const target = new Quaternion();
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      target.setFromAxisAngle(rotationAxis, angle * ease(t));
      this.pivot.quaternion.copy(target);
      this.render();
      if (t < 1) this.frame = requestAnimationFrame(step);
      else finish();
    };
    this.frame = requestAnimationFrame(step);
  }
  // #endregion

  private releasePivot(): void {
    [...this.pivot.children].forEach((child: Object3D) => this.scene.attach(child));
    this.pivot.quaternion.identity();
  }

  private readonly render = () => {
    if (!this.disposed) this.renderer.render(this.scene, this.camera);
  };

  private resize(): void {
    const { clientWidth: width, clientHeight: height } = this.host;
    if (!width || !height) return;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.render();
  }

  private pointer(event: PointerEvent): Vector2 {
    const rect = this.renderer.domElement.getBoundingClientRect();
    return new Vector2(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
  }

  private readonly onPointerDown = (event: PointerEvent) => {
    if (this.drag || (event.pointerType === 'mouse' && event.button !== 0)) return;
    this.raycaster.setFromCamera(this.pointer(event), this.camera);
    const hit = this.raycaster.intersectObjects(this.stickers, false)[0];
    if (!hit) return;
    // Normal da face externa tocada (as coordenadas do cubo vão de −1,5 a 1,5)
    const p = hit.point;
    const coords = [p.x, p.y, p.z];
    const axis = coords.reduce((best, value, i) => (Math.abs(value) > Math.abs(coords[best]) ? i : best), 0);
    const normal: Vec = [0, 0, 0].map((_, i) => (i === axis ? Math.sign(coords[i]) : 0)) as unknown as Vec;
    this.drag = { pointerId: event.pointerId, start: new Vector2(event.clientX, event.clientY), point: p.clone(), normal, cubie: hit.object.userData['cubie'] };
    this.controls.enabled = false;
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
  };

  // #region snippet:drag-to-move
  /** Converte o arrasto na tela em giro de camada: eixo = normal × direção do arrasto */
  private readonly onPointerMove = (event: PointerEvent) => {
    const drag = this.drag;
    if (!drag || event.pointerId !== drag.pointerId) return;
    const delta = new Vector2(event.clientX, event.clientY).sub(drag.start);
    if (delta.length() < 14) return;

    // Projeta as duas direções tangentes à face e escolhe a mais alinhada com o arrasto
    const origin = this.toScreen(drag.point);
    let best: { dir: Vec; score: number } | null = null;
    for (let axis = 0; axis < 3; axis++) {
      if (drag.normal[axis] !== 0) continue;
      const dir: Vec = [axis === 0 ? 1 : 0, axis === 1 ? 1 : 0, axis === 2 ? 1 : 0];
      const screen = this.toScreen(drag.point.clone().add(new Vector3(...dir))).sub(origin).normalize();
      const score = screen.dot(delta.clone().normalize());
      if (!best || Math.abs(score) > Math.abs(best.score)) best = { dir: score >= 0 ? dir : (dir.map((v) => -v) as unknown as Vec), score };
    }
    this.endDrag();
    if (!best) return;

    const n = new Vector3(...drag.normal);
    const rotation = n.cross(new Vector3(...best.dir)); // giro de +90° em torno deste eixo
    const coords = [rotation.x, rotation.y, rotation.z];
    const axis = coords.findIndex((v) => Math.round(v) !== 0) as 0 | 1 | 2;
    const sign = Math.round(coords[axis]) as 1 | -1;
    // Camada da peça tocada: face externa (U D L R F B) ou camada do meio (M E S)
    const layer = this.state[drag.cubie].pos[axis] as 1 | 0 | -1;
    this.options.onMove(layerMove(axis, layer, sign));
  };
  // #endregion

  private readonly onPointerUp = (event: PointerEvent) => {
    if (this.drag && event.pointerId === this.drag.pointerId) this.endDrag();
  };

  private endDrag(): void {
    this.drag = null;
    this.controls.enabled = true;
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
  }

  private toScreen(point: Vector3): Vector2 {
    const projected = point.clone().project(this.camera);
    const rect = this.renderer.domElement.getBoundingClientRect();
    return new Vector2(((projected.x + 1) / 2) * rect.width, ((1 - projected.y) / 2) * rect.height);
  }
}
