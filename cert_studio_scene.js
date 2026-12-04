/**
 * Antigravity 3D Certification & Training Studio — Multi-Wing Three.js Palace
 * Mirrors the architectural grammar of the 3D ROM Studio:
 *   - Central Rotunda Hub with glowing orbital core & brass rings
 *   - 7 Themed Certification & Training Wings (carpets, runner trim, wall exhibits, end-of-hall 3D Lab Podiums)
 *   - Procedural high-DPI CanvasTextures for every exhibit poster & wing marquee
 *   - Walkable 3D Cyber-Scholar Avatar with animated stride
 */

class CertStudioScene {
  constructor(canvasContainer) {
    this.container = canvasContainer;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.clock = new THREE.Clock();

    this.wings = window.CERT_STUDIO_WINGS || [];
    this.interactivePods = [];
    this.exhibits = [];
    this.animatedObjects = [];
    this.particleSystem = null;
    this.avatar = null;

    this.cameraPresets = {
      rotunda:       { pos: new THREE.Vector3(0, 5.2, 10.5),  target: new THREE.Vector3(0, 2.2, 0),    fov: 52 },
      drone:         { pos: new THREE.Vector3(0, 40, 46),     target: new THREE.Vector3(0, 1.5, 0),    fov: 55 },
      rhcsa:         { pos: new THREE.Vector3(0, 2.3, -10),   target: new THREE.Vector3(0, 2.1, -30),  fov: 54 },
      security_plus: { pos: new THREE.Vector3(10, 2.3, 0),    target: new THREE.Vector3(30, 2.1, 0),   fov: 54 },
      aws_cloud:     { pos: new THREE.Vector3(-10, 2.3, 0),   target: new THREE.Vector3(-30, 2.1, 0),  fov: 54 },
      containers:    { pos: new THREE.Vector3(0, 2.3, 10),    target: new THREE.Vector3(0, 2.1, 30),   fov: 54 },
      scripting:     { pos: new THREE.Vector3(-22, 2.3, -10), target: new THREE.Vector3(-22, 2.1, -30), fov: 54 },
      cyber_ops:     { pos: new THREE.Vector3(-22, 2.3, 10),  target: new THREE.Vector3(-22, 2.1, 30), fov: 54 },
      training_hq:   { pos: new THREE.Vector3(22, 2.3, -10),  target: new THREE.Vector3(22, 2.1, -30), fov: 54 }
    };

    this.init();
  }

  init() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x050811);
    this.scene.fog = new THREE.FogExp2(0x050811, 0.011);

    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(52, w / h, 0.1, 220);
    this.camera.position.copy(this.cameraPresets.rotunda.pos);
    this.camera.lookAt(this.cameraPresets.rotunda.target);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.container.appendChild(this.renderer.domElement);

    this.setupLighting();
    this.buildCentralRotunda();
    this.buildAllWings();
    this.buildAvatar();
    this.buildAmbientParticles();

    window.addEventListener('resize', () => this.onResize());
  }

  setupLighting() {
    const hemi = new THREE.HemisphereLight(0xcbd5e1, 0x0b1020, 0.75);
    this.scene.add(hemi);

    const dir = new THREE.DirectionalLight(0xfff3d6, 0.85);
    dir.position.set(18, 36, 18);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    this.scene.add(dir);

    const rotundaGlow = new THREE.PointLight(0xd4af37, 2.2, 34);
    rotundaGlow.position.set(0, 7.5, 0);
    this.scene.add(rotundaGlow);
  }

  createFloorTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0a0f1d';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = 'rgba(212, 175, 55, 0.16)';
    ctx.lineWidth = 2;
    const step = 64;
    for (let i = 0; i <= 512; i += step) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(18, 18);
    return tex;
  }

  buildCentralRotunda() {
    const floorGeo = new THREE.PlaneGeometry(140, 140);
    const floorMat = new THREE.MeshStandardMaterial({
      map: this.createFloorTexture(),
      roughness: 0.35,
      metalness: 0.45
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Rotunda Marble Medallion
    const medGeo = new THREE.CylinderGeometry(8.8, 9.2, 0.18, 48);
    const medMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2, metalness: 0.7 });
    const med = new THREE.Mesh(medGeo, medMat);
    med.position.y = 0.09;
    this.scene.add(med);

    // Brass Ring
    const ringGeo = new THREE.TorusGeometry(8.9, 0.14, 16, 64);
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      emissive: 0x5c4608,
      roughness: 0.25,
      metalness: 0.9
    });
    const ring = new THREE.Mesh(ringGeo, brassMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.2;
    this.scene.add(ring);

    // Central Holographic Certification Core (Clickable)
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(1.4, 1.8, 1.2, 24),
      new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.3, metalness: 0.8 })
    );
    pedestal.position.set(0, 0.6, 0);
    this.scene.add(pedestal);

    const coreGroup = new THREE.Group();
    coreGroup.position.set(0, 2.8, 0);

    const oct = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.95, 0),
      new THREE.MeshStandardMaterial({
        color: 0x00f3ff,
        emissive: 0x0088aa,
        emissiveIntensity: 0.9,
        roughness: 0.15,
        metalness: 0.6,
        wireframe: false
      })
    );
    oct.userData = {
      type: 'hub_core',
      title: 'Certification Command Core',
      subtitle: '7 Wings · Terminals, Labs & Exams'
    };
    this.interactivePods.push(oct);
    coreGroup.add(oct);

    const orbit1 = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.04, 12, 48), brassMat);
    const orbit2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.9, 0.03, 12, 48),
      new THREE.MeshBasicMaterial({ color: 0x00f3ff })
    );
    orbit2.rotation.x = Math.PI / 3;
    coreGroup.add(orbit1, orbit2);

    this.scene.add(coreGroup);
    this.animatedObjects.push({
      mesh: coreGroup,
      update: (t) => {
        oct.rotation.y = t * 0.7;
        oct.rotation.x = Math.sin(t * 0.5) * 0.25;
        orbit1.rotation.z = t * 0.5;
        orbit1.rotation.x = Math.PI / 4 + Math.sin(t * 0.4) * 0.2;
        orbit2.rotation.y = -t * 0.65;
        coreGroup.position.y = 2.8 + Math.sin(t * 1.4) * 0.16;
      }
    });

    // 8 Rotunda Columns around perimeter
    const colGeo = new THREE.CylinderGeometry(0.38, 0.44, 8.2, 16);
    const colMat = new THREE.MeshStandardMaterial({ color: 0x162033, roughness: 0.35, metalness: 0.65 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const col = new THREE.Mesh(colGeo, colMat);
      col.position.set(Math.cos(a) * 9.8, 4.1, Math.sin(a) * 9.8);
      this.scene.add(col);

      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.22, 16), brassMat);
      cap.position.set(Math.cos(a) * 9.8, 8.2, Math.sin(a) * 9.8);
      this.scene.add(cap);
    }

    // Overhead Rotunda Crown Ring
    const crown = new THREE.Mesh(new THREE.TorusGeometry(9.8, 0.22, 16, 64), brassMat);
    crown.rotation.x = Math.PI / 2;
    crown.position.y = 8.3;
    this.scene.add(crown);
  }

  createExhibitPosterTexture(exhibit, wing) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 360;
    const ctx = canvas.getContext('2d');

    // Deep obsidian gradient backdrop
    const grad = ctx.createLinearGradient(0, 0, 512, 360);
    grad.addColorStop(0, '#090e1c');
    grad.addColorStop(1, '#111a2e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 360);

    // Subtle tech grid
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    for (let x = 0; x < 512; x += 32) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 360); ctx.stroke();
    }
    for (let y = 0; y < 360; y += 32) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
    }

    // Top accent bar
    ctx.fillStyle = wing.accentHex || '#d4af37';
    ctx.fillRect(0, 0, 512, 10);

    // Badge pill
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(28, 30, 175, 34);
    ctx.strokeStyle = wing.accentHex || '#d4af37';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 30, 175, 34);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(exhibit.badge || 'TRAINING LAB', 42, 53);

    // Wing platform tag
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(wing.platform || '', 484, 53);
    ctx.textAlign = 'left';

    // Title (word-wrapped)
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px sans-serif';
    const words = exhibit.title.split(' ');
    let line = '';
    let y = 120;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > 452) {
        ctx.fillText(line, 28, y);
        line = w;
        y += 38;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, 28, y);

    // Subtitle
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '19px monospace';
    ctx.fillText((exhibit.subtitle || '').slice(0, 44), 28, y + 40);

    // Mini Terminal / Action Footer
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(28, 280, 456, 52);
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.strokeRect(28, 280, 456, 52);

    ctx.fillStyle = wing.accentHex || '#00f3ff';
    ctx.font = 'bold 17px monospace';
    const cta = exhibit.type === 'terminal' ? '> CLICK TO LAUNCH LIVE TERMINAL'
      : exhibit.type === 'exam' ? '> CLICK TO START TIMED EXAM'
      : exhibit.type === 'pbq' ? '> CLICK TO OPEN PBQ LABS'
      : exhibit.type === 'commands' ? '> CLICK TO OPEN CLI VAULT'
      : '> CLICK TO INSPECT & LAUNCH';
    ctx.fillText(cta, 46, 312);

    return new THREE.CanvasTexture(canvas);
  }

  createSignTexture(title, subtitle, accentHex) {
    const c = document.createElement('canvas');
    c.width = 640;
    c.height = 140;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#070b15';
    ctx.fillRect(0, 0, 640, 140);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 628, 128);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 320, 66);

    ctx.fillStyle = accentHex;
    ctx.font = 'bold 20px monospace';
    ctx.fillText(subtitle, 320, 108);

    return new THREE.CanvasTexture(c);
  }

  buildAllWings() {
    this.wings.forEach((wing) => this.buildWing(wing));
  }

  buildWing(wing) {
    const group = new THREE.Group();
    const isXAxis = wing.axis === 'X_POS' || wing.axis === 'X_NEG';
    const corridorLen = 34;
    const corridorW = 9.2;

    // Carpet runner
    const carpetGeo = isXAxis
      ? new THREE.PlaneGeometry(corridorLen, 4.4)
      : new THREE.PlaneGeometry(4.4, corridorLen);
    const carpetMat = new THREE.MeshStandardMaterial({
      color: wing.carpetColor,
      roughness: 0.75,
      metalness: 0.15
    });
    const carpet = new THREE.Mesh(carpetGeo, carpetMat);
    carpet.rotation.x = -Math.PI / 2;
    carpet.position.set(wing.origin[0], 0.02, wing.origin[2]);
    group.add(carpet);

    // Glowing runner trim strips
    const trimMat = new THREE.MeshBasicMaterial({ color: wing.runnerTrim });
    [-2.25, 2.25].forEach((offset) => {
      const stripGeo = isXAxis
        ? new THREE.BoxGeometry(corridorLen, 0.05, 0.1)
        : new THREE.BoxGeometry(0.1, 0.05, corridorLen);
      const strip = new THREE.Mesh(stripGeo, trimMat);
      strip.position.set(
        isXAxis ? wing.origin[0] : wing.origin[0] + offset,
        0.04,
        isXAxis ? wing.origin[2] + offset : wing.origin[2]
      );
      group.add(strip);
    });

    // Side Walls
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x0c1322, roughness: 0.65, metalness: 0.25 });
    const accentMat = new THREE.MeshBasicMaterial({ color: wing.accentColor });

    [-corridorW / 2, corridorW / 2].forEach((sideOffset) => {
      const wallGeo = isXAxis
        ? new THREE.BoxGeometry(corridorLen, 5.2, 0.3)
        : new THREE.BoxGeometry(0.3, 5.2, corridorLen);
      const wall = new THREE.Mesh(wallGeo, wallMat);
      wall.position.set(
        isXAxis ? wing.origin[0] : wing.origin[0] + sideOffset,
        2.6,
        isXAxis ? wing.origin[2] + sideOffset : wing.origin[2]
      );
      group.add(wall);

      // Neon crown rail on wall
      const railGeo = isXAxis
        ? new THREE.BoxGeometry(corridorLen, 0.1, 0.36)
        : new THREE.BoxGeometry(0.36, 0.1, corridorLen);
      const rail = new THREE.Mesh(railGeo, accentMat);
      rail.position.set(
        wall.position.x,
        5.05,
        wall.position.z
      );
      group.add(rail);
    });

    // Overhead Entrance Marquee Sign
    const signTex = this.createSignTexture(wing.title, `${wing.platform}  •  ${wing.track}`, wing.accentHex);
    const signMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(6.8, 1.5),
      new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide })
    );
    let signPos = [wing.origin[0], 4.6, wing.origin[2]];
    if (wing.axis === 'Z_NEG' || wing.axis === 'NW_BRANCH' || wing.axis === 'NE_BRANCH') {
      signPos[2] = wing.origin[2] + 15;
    } else if (wing.axis === 'Z_POS' || wing.axis === 'SW_BRANCH') {
      signPos[2] = wing.origin[2] - 15;
    } else if (wing.axis === 'X_POS') {
      signPos[0] = wing.origin[0] - 15;
    } else if (wing.axis === 'X_NEG') {
      signPos[0] = wing.origin[0] + 15;
    }
    signMesh.position.set(signPos[0], signPos[1], signPos[2]);
    signMesh.rotation.y = wing.rotY;
    group.add(signMesh);

    // Wing Light
    const wingLight = new THREE.PointLight(wing.accentColor, 1.35, 32);
    wingLight.position.set(wing.origin[0], 4.4, wing.origin[2]);
    group.add(wingLight);

    // Framed Wall Exhibits (Clickable)
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      roughness: 0.3,
      metalness: 0.85
    });

    (wing.exhibits || []).forEach((ex) => {
      const posterTex = this.createExhibitPosterTexture(ex, wing);
      const posterGeo = new THREE.PlaneGeometry(3.2, 2.25);
      const posterMat = new THREE.MeshStandardMaterial({
        map: posterTex,
        emissiveMap: posterTex,
        emissive: 0xffffff,
        emissiveIntensity: 0.42,
        roughness: 0.25
      });

      const exhibitGroup = new THREE.Group();
      const poster = new THREE.Mesh(posterGeo, posterMat);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(3.38, 2.42, 0.1), frameMat);
      frame.position.z = -0.06;
      exhibitGroup.add(frame, poster);

      const isLeft = ex.wall === 'left';
      if (isXAxis) {
        const zSide = isLeft ? -(corridorW / 2 - 0.25) : (corridorW / 2 - 0.25);
        exhibitGroup.position.set(ex.offset, 2.35, wing.origin[2] + zSide);
        exhibitGroup.rotation.y = isLeft ? 0 : Math.PI;
      } else {
        const xSide = isLeft ? -(corridorW / 2 - 0.25) : (corridorW / 2 - 0.25);
        exhibitGroup.position.set(wing.origin[0] + xSide, 2.35, ex.offset);
        exhibitGroup.rotation.y = isLeft ? Math.PI / 2 : -Math.PI / 2;
      }

      poster.userData = { type: 'exhibit', exhibit: ex, wing };
      this.exhibits.push({ mesh: poster, group: exhibitGroup, exhibit: ex, wing });
      group.add(exhibitGroup);
    });

    // End-of-Hall 3D Lab Workstation / Podium (Clickable)
    if (wing.podium) {
      const [px, py, pz] = wing.podium.pos;
      const daisGroup = new THREE.Group();
      daisGroup.position.set(px, py, pz);

      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(2.1, 2.5, 0.45, 24),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.7 })
      );
      base.position.y = 0.22;
      daisGroup.add(base);

      const neonRing = new THREE.Mesh(
        new THREE.TorusGeometry(2.15, 0.06, 12, 48),
        new THREE.MeshBasicMaterial({ color: wing.accentColor })
      );
      neonRing.rotation.x = Math.PI / 2;
      neonRing.position.y = 0.46;
      daisGroup.add(neonRing);

      // 3D Terminal/Server Sculpture on Podium
      const monolith = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 2.1, 1.0),
        new THREE.MeshStandardMaterial({
          color: 0x111827,
          emissive: wing.accentColor,
          emissiveIntensity: 0.25,
          roughness: 0.25,
          metalness: 0.8
        })
      );
      monolith.position.y = 1.65;
      monolith.userData = { type: 'dais', wing };
      this.interactivePods.push(monolith);
      daisGroup.add(monolith);

      // Floating Holo Cube above workstation
      const holo = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.45, 0),
        new THREE.MeshStandardMaterial({
          color: wing.accentColor,
          emissive: wing.accentColor,
          emissiveIntensity: 0.8,
          wireframe: true
        })
      );
      holo.position.y = 3.35;
      daisGroup.add(holo);

      this.animatedObjects.push({
        mesh: holo,
        update: (t) => {
          holo.rotation.y = t * 1.1;
          holo.rotation.x = t * 0.6;
          holo.position.y = 3.35 + Math.sin(t * 2.0 + px) * 0.14;
        }
      });

      group.add(daisGroup);
    }

    this.scene.add(group);
  }

  buildAvatar() {
    const avatar = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.6 });
    const glowMat = new THREE.MeshBasicMaterial({ color: 0x00f3ff });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.8, 0.32), bodyMat);
    torso.position.y = 1.15;
    avatar.add(torso);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), bodyMat);
    head.position.y = 1.78;
    avatar.add(head);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.11, 0.06), glowMat);
    visor.position.set(0, 1.8, -0.2);
    avatar.add(visor);

    const legGeo = new THREE.BoxGeometry(0.2, 0.72, 0.22);
    const leftLeg = new THREE.Mesh(legGeo, bodyMat);
    leftLeg.position.set(-0.15, 0.36, 0);
    const rightLeg = new THREE.Mesh(legGeo, bodyMat);
    rightLeg.position.set(0.15, 0.36, 0);
    avatar.add(leftLeg, rightLeg);

    avatar.userData = { leftLeg, rightLeg };
    avatar.position.set(0, 0, 5.5);
    this.avatar = avatar;
    this.scene.add(avatar);
  }

  buildAmbientParticles() {
    const count = 420;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 95;
      positions[i * 3 + 1] = Math.random() * 14 + 0.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 95;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xd4af37,
      size: 0.14,
      transparent: true,
      opacity: 0.45
    });
    this.particleSystem = new THREE.Points(geo, mat);
    this.scene.add(this.particleSystem);
  }

  updateAnimations(elapsed) {
    for (const item of this.animatedObjects) {
      if (item.update) item.update(elapsed);
    }
    if (this.particleSystem) {
      this.particleSystem.rotation.y = elapsed * 0.015;
    }
  }

  onResize() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }
}

window.CertStudioScene = CertStudioScene;
