/**
 * Antigravity 3D Certification & Training Studio — Interactive Navigation Engine
 * Controls:
 *   WASD + Shift Sprint + Space Jump + Mouse Drag Look
 *   [0] Rotunda | [1]-[7] Certification Wings | [9] Drone Overhead
 *   [ / ] Prev/Next Wing | P Auto-Pan | T Grand Tour | V 1st/3rd Person
 *   L Grand Training Archive | / Quick Search | Esc Close Modal
 */

class CertStudioEngine {
  constructor(studioScene) {
    this.sceneManager = studioScene;
    this.scene = studioScene.scene;
    this.camera = studioScene.camera;
    this.renderer = studioScene.renderer;
    this.avatar = studioScene.avatar;

    this.moveState = { forward: false, backward: false, left: false, right: false, sprint: false };
    this.viewMode = 'director'; // 'director' | '3rd' | '1st'

    this.playerPos = new THREE.Vector3(0, 0, 5.5);
    this.playerRotation = 0;
    this.walkSpeed = 9.5;
    this.sprintSpeed = 16.5;
    this.isGrounded = true;
    this.verticalVelocity = 0;
    this.jumpForce = 7.0;
    this.gravity = 20.0;
    this.walkAnimTime = 0;

    // Director Cam & Auto-Pan
    this.roomTourKeys = [
      'rotunda', 'rhcsa', 'security_plus', 'aws_cloud',
      'containers', 'scripting', 'cyber_ops', 'training_hq', 'drone'
    ];
    this.currentPresetKey = 'rotunda';
    this.isDirectorTransitioning = false;
    this.directorTargetPos = this.sceneManager.cameraPresets.rotunda.pos.clone();
    this.directorLookTarget = this.sceneManager.cameraPresets.rotunda.target.clone();
    this.currentLookAt = this.directorLookTarget.clone();
    this.directorFov = 52;
    this.isAutoPanning = true;
    this.panTime = 0;
    this.manualPanYaw = 0;
    this.manualPanPitch = 0;

    // Tour
    this.isTouring = false;
    this.tourIndex = 0;
    this.tourTimer = 0;

    // Mouse / Raycast
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.isMouseDown = false;
    this.isDragging = false;
    this.lastMouseX = 0;
    this.lastMouseY = 0;

    // Audio
    this.audioCtx = null;
    this.isAudioMuted = false;
    this.lastFootstepTime = 0;

    // Backend API
    this.apiBase = window.location.origin.startsWith('http') ? window.location.origin : 'http://127.0.0.1:8890';

    // DOM Hooks
    this.inspectorCard = document.getElementById('pod-inspector');
    this.inspectorTitle = document.getElementById('inspector-title');
    this.inspectorCategory = document.getElementById('inspector-category');
    this.inspectorDesc = document.getElementById('inspector-desc');
    this.inspectorBadge = document.getElementById('inspector-badge');
    this.inspectorActionsList = document.getElementById('inspector-actions-list');
    this.inspectorOpenFolderBtn = document.getElementById('inspector-open-folder-btn');
    this.toastNotification = document.getElementById('toast-notification');
    this.toastMessage = document.getElementById('toast-message');
    this.panStatusPill = document.getElementById('pan-status-pill');

    this.init();
  }

  init() {
    this.setupKeyboard();
    this.setupMouse();
    this.checkServerHealth();
    this.animate();
  }

  isTypingInInput(e) {
    const t = e && e.target;
    if (!t) return false;
    const tag = (t.tagName || '').toUpperCase();
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t.isContentEditable;
  }

  isModalOpen() {
    const wb = document.getElementById('workbench-modal');
    const arch = document.getElementById('archive-modal');
    const wbOpen = wb && !wb.classList.contains('hidden');
    const archOpen = arch && !arch.classList.contains('hidden');
    return wbOpen || archOpen;
  }

  setupKeyboard() {
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        window.certLabs?.closeWorkbench();
        window.certLabs?.closeArchive();
        this.closeInspector();
        return;
      }

      if (this.isTypingInInput(e)) return;

      const k = e.key.toLowerCase();

      // Archive shortcut (L) and Quick Search (/)
      if (k === 'l') {
        e.preventDefault();
        window.certLabs?.toggleArchive();
        return;
      }
      if (e.key === '/') {
        const arch = document.getElementById('archive-modal');
        if (arch && !arch.classList.contains('hidden')) {
          e.preventDefault();
          const inp = document.getElementById('archive-search');
          if (inp) inp.focus();
        }
        return;
      }

      if (this.isModalOpen()) return;

      // Movement
      if (k === 'w' || e.key === 'ArrowUp') { this.moveState.forward = true; this.enterWalkMode(); }
      if (k === 's' || e.key === 'ArrowDown') { this.moveState.backward = true; this.enterWalkMode(); }
      if (k === 'a' || e.key === 'ArrowLeft') { this.moveState.left = true; this.enterWalkMode(); }
      if (k === 'd' || e.key === 'ArrowRight') { this.moveState.right = true; this.enterWalkMode(); }
      if (e.key === 'Shift') this.moveState.sprint = true;
      if (e.key === ' ' && this.isGrounded) {
        this.verticalVelocity = this.jumpForce;
        this.isGrounded = false;
        this.playChime(520, 0.08);
      }

      // Director Cam Hotkeys [0]-[9]
      const keyMap = {
        '0': 'rotunda',
        '1': 'rhcsa',
        '2': 'security_plus',
        '3': 'aws_cloud',
        '4': 'containers',
        '5': 'scripting',
        '6': 'cyber_ops',
        '7': 'training_hq',
        '9': 'drone'
      };
      if (keyMap[k]) {
        this.transitionToDirectorCam(keyMap[k]);
        return;
      }

      if (e.key === '[') this.panPrevRoom();
      if (e.key === ']') this.panNextRoom();
      if (k === 'p') this.toggleAutoPan();
      if (k === 't') this.toggleGrandTour();
      if (k === 'v') this.toggleViewMode();
    });

    window.addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') this.moveState.forward = false;
      if (k === 's' || e.key === 'ArrowDown') this.moveState.backward = false;
      if (k === 'a' || e.key === 'ArrowLeft') this.moveState.left = false;
      if (k === 'd' || e.key === 'ArrowRight') this.moveState.right = false;
      if (e.key === 'Shift') this.moveState.sprint = false;
    });
  }

  enterWalkMode() {
    if (this.viewMode === 'director') {
      this.viewMode = '3rd';
      this.isDirectorTransitioning = false;
      this.isTouring = false;
    }
  }

  setupMouse() {
    const dom = this.renderer.domElement;

    dom.addEventListener('mousedown', (e) => {
      if (this.isModalOpen()) return;
      this.isMouseDown = true;
      this.isDragging = false;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.isMouseDown) return;
      const dx = e.clientX - this.lastMouseX;
      const dy = e.clientY - this.lastMouseY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) this.isDragging = true;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;

      if (this.viewMode === 'director') {
        this.manualPanYaw -= dx * 0.004;
        this.manualPanPitch = Math.max(-0.45, Math.min(0.45, this.manualPanPitch - dy * 0.003));
      } else {
        this.playerRotation -= dx * 0.005;
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (!this.isMouseDown) return;
      this.isMouseDown = false;
      if (!this.isDragging && !this.isModalOpen()) {
        this.handleCanvasClick(e);
      }
    });

    dom.addEventListener('mousemove', (e) => {
      if (this.isModalOpen() || this.isMouseDown) return;
      const rect = dom.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.mouse, this.camera);
      const targets = [
        ...this.sceneManager.exhibits.map((ex) => ex.mesh),
        ...this.sceneManager.interactivePods
      ];
      const hits = this.raycaster.intersectObjects(targets, false);
      dom.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    });
  }

  handleCanvasClick(e) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.mouse, this.camera);

    const targets = [
      ...this.sceneManager.exhibits.map((ex) => ex.mesh),
      ...this.sceneManager.interactivePods
    ];
    const hits = this.raycaster.intersectObjects(targets, false);
    if (hits.length === 0) return;

    const u = hits[0].object.userData;
    this.playChime(660, 0.09);

    if (u.type === 'exhibit' && u.exhibit && u.wing) {
      this.inspectExhibit(u.exhibit, u.wing);
    } else if (u.type === 'dais' && u.wing) {
      this.inspectWing(u.wing);
    } else if (u.type === 'hub_core') {
      window.certLabs?.openArchive();
    }
  }

  transitionToDirectorCam(key) {
    const preset = this.sceneManager.cameraPresets[key];
    if (!preset) return;
    this.currentPresetKey = key;
    this.viewMode = 'director';
    this.isDirectorTransitioning = true;
    this.directorTargetPos = preset.pos.clone();
    this.directorLookTarget = preset.target.clone();
    this.directorFov = preset.fov || 54;
    this.manualPanYaw = 0;
    this.manualPanPitch = 0;

    // Move avatar cleanly to room entrance
    if (key !== 'drone') {
      this.playerPos.set(preset.pos.x, 0, preset.pos.z);
    }

    const wing = this.sceneManager.wings.find((w) => w.id === key);
    if (wing) {
      this.showToast(`Entered ${wing.title}`);
      this.inspectWing(wing);
    } else if (key === 'rotunda') {
      this.showToast('Central Certification Rotunda');
      this.closeInspector();
    } else if (key === 'drone') {
      this.showToast('Overhead Drone Blueprint View');
    }

    // Highlight active nav pill
    document.querySelectorAll('[data-cam-pill]').forEach((btn) => {
      const active = btn.getAttribute('data-cam-pill') === key;
      btn.classList.toggle('bg-amber-500/20', active);
      btn.classList.toggle('text-amber-300', active);
      btn.classList.toggle('border-amber-500/40', active);
    });
  }

  panPrevRoom() {
    const idx = this.roomTourKeys.indexOf(this.currentPresetKey);
    const prev = (idx - 1 + this.roomTourKeys.length) % this.roomTourKeys.length;
    this.transitionToDirectorCam(this.roomTourKeys[prev]);
  }

  panNextRoom() {
    const idx = this.roomTourKeys.indexOf(this.currentPresetKey);
    const next = (idx + 1) % this.roomTourKeys.length;
    this.transitionToDirectorCam(this.roomTourKeys[next]);
  }

  toggleAutoPan() {
    this.isAutoPanning = !this.isAutoPanning;
    if (this.panStatusPill) {
      this.panStatusPill.innerHTML = this.isAutoPanning
        ? '<span class="w-2 h-2 rounded-full bg-amber-400 mr-2"></span>Pan: Active [P]'
        : '<span class="w-2 h-2 rounded-full bg-slate-500 mr-2"></span>Pan: Paused [P]';
    }
    this.showToast(this.isAutoPanning ? 'Cinematic Auto-Pan Active' : 'Auto-Pan Paused');
  }

  toggleGrandTour() {
    this.isTouring = !this.isTouring;
    this.tourTimer = 0;
    const btn = document.getElementById('tour-btn');
    if (btn) {
      btn.classList.toggle('bg-cyan-500/30', this.isTouring);
      btn.innerHTML = this.isTouring ? '<span>Touring [T]</span>' : '<span>Tour [T]</span>';
    }
    this.showToast(this.isTouring ? 'Grand Certification Tour Started' : 'Tour Stopped');
  }

  toggleViewMode() {
    if (this.viewMode === '1st') {
      this.viewMode = '3rd';
      if (this.avatar) this.avatar.visible = true;
      this.showToast('3rd Person Walk Mode (WASD)');
    } else {
      this.viewMode = '1st';
      if (this.avatar) this.avatar.visible = false;
      this.showToast('1st Person Walk Mode (WASD)');
    }
  }

  inspectWing(wing) {
    if (!this.inspectorCard) return;
    this.inspectorBadge.textContent = wing.platform;
    this.inspectorCategory.textContent = wing.track;
    this.inspectorTitle.textContent = wing.title;
    this.inspectorDesc.textContent =
      `Source Folder: G:\\My Drive\\Antigravity\\Projects\\${wing.folder}\n` +
      `Default Lab Shell: ${wing.defaultTerminal.toUpperCase()}  |  Exhibits: ${wing.exhibits.length}`;

    this.inspectorActionsList.innerHTML = '';

    // 1. Primary Live Terminal Launch button for this wing
    const termBtn = document.createElement('button');
    termBtn.className = 'w-full p-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 hover:bg-emerald-500/25 text-left transition-all flex items-center justify-between';
    termBtn.innerHTML = `
      <div>
        <div class="text-xs font-bold text-emerald-300 font-mono">LAUNCH WING TERMINAL LAB</div>
        <div class="text-[10px] text-slate-400">Interactive ${wing.defaultTerminal.toUpperCase()} shell & graded quests</div>
      </div>
      <span class="text-xs font-mono text-emerald-300 font-bold">&gt;_</span>
    `;
    termBtn.onclick = () => window.certLabs?.openTerminal(wing.defaultTerminal);
    this.inspectorActionsList.appendChild(termBtn);

    // 2. Each exhibit in this wing
    wing.exhibits.forEach((ex) => {
      const card = document.createElement('button');
      card.className = 'w-full p-2.5 rounded-lg matte-card text-left flex items-center justify-between group';
      card.innerHTML = `
        <div class="min-w-0 pr-2">
          <div class="text-[10px] font-mono text-amber-400">${ex.badge}</div>
          <div class="text-xs font-semibold text-slate-100 truncate">${ex.title}</div>
          <div class="text-[10px] text-slate-400 truncate">${ex.subtitle}</div>
        </div>
        <span class="px-2 py-1 text-[10px] font-mono rounded bg-slate-900 border border-slate-700 text-cyan-300 group-hover:border-cyan-400 shrink-0">OPEN</span>
      `;
      card.onclick = () => window.certLabs?.openExhibit(ex, wing);
      this.inspectorActionsList.appendChild(card);
    });

    if (this.inspectorOpenFolderBtn) {
      this.inspectorOpenFolderBtn.onclick = () => this.openFolder(wing.folder);
    }

    this.inspectorCard.classList.remove('translate-x-full', 'opacity-0');
  }

  inspectExhibit(exhibit, wing) {
    if (!this.inspectorCard) return;
    this.inspectorBadge.textContent = exhibit.badge;
    this.inspectorCategory.textContent = wing.title;
    this.inspectorTitle.textContent = exhibit.title;
    this.inspectorDesc.textContent = exhibit.description || exhibit.subtitle;

    this.inspectorActionsList.innerHTML = '';

    const primary = document.createElement('button');
    primary.className = 'w-full p-3 rounded-lg bg-amber-500/20 border border-amber-500/50 hover:bg-amber-500/30 text-amber-200 font-mono text-xs font-bold flex items-center justify-between';
    primary.innerHTML = `<span>LAUNCH ${exhibit.badge} WORKBENCH</span><span>&rarr;</span>`;
    primary.onclick = () => window.certLabs?.openExhibit(exhibit, wing);
    this.inspectorActionsList.appendChild(primary);

    if (exhibit.appPath) {
      const appBtn = document.createElement('button');
      appBtn.className = 'w-full p-2.5 rounded-lg matte-card text-left flex items-center justify-between';
      appBtn.innerHTML = `
        <div>
          <div class="text-xs font-semibold text-cyan-300">Open Project Web App</div>
          <div class="text-[10px] font-mono text-slate-400">${exhibit.appPath}</div>
        </div>
        <span class="text-xs text-cyan-400 font-mono">TAB</span>
      `;
      appBtn.onclick = () => window.open(`${this.apiBase}/projects/${encodeURI(exhibit.appPath)}`, '_blank');
      this.inspectorActionsList.appendChild(appBtn);
    }

    if (exhibit.docPath) {
      const docBtn = document.createElement('button');
      docBtn.className = 'w-full p-2.5 rounded-lg matte-card text-left flex items-center justify-between';
      docBtn.innerHTML = `
        <div>
          <div class="text-xs font-semibold text-slate-100">Read Study Guide / Doc</div>
          <div class="text-[10px] font-mono text-slate-400">${exhibit.docPath}</div>
        </div>
        <span class="text-xs text-amber-400 font-mono">MD</span>
      `;
      docBtn.onclick = () => window.certLabs?.openDoc(exhibit.docPath, exhibit.title, exhibit.extraDocs);
      this.inspectorActionsList.appendChild(docBtn);
    }

    const backBtn = document.createElement('button');
    backBtn.className = 'w-full py-2 text-[11px] font-mono text-slate-400 hover:text-white border border-slate-800 rounded-lg';
    backBtn.textContent = `View All ${wing.shortName} Wing Exhibits`;
    backBtn.onclick = () => this.inspectWing(wing);
    this.inspectorActionsList.appendChild(backBtn);

    if (this.inspectorOpenFolderBtn) {
      this.inspectorOpenFolderBtn.onclick = () => this.openFolder(exhibit.projectFolder || wing.folder);
    }

    this.inspectorCard.classList.remove('translate-x-full', 'opacity-0');
  }

  closeInspector() {
    if (this.inspectorCard) {
      this.inspectorCard.classList.add('translate-x-full', 'opacity-0');
    }
  }

  async openFolder(relPath) {
    try {
      const res = await fetch(`${this.apiBase}/api/open-folder`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: relPath || '' })
      });
      if (res.ok) {
        this.showToast(`Opened folder: ${relPath || 'Projects'}`);
      } else {
        this.showToast('Start cert_studio_server.py to open Explorer folders');
      }
    } catch {
      this.showToast('Local server offline — run Start-CertStudio.ps1');
    }
  }

  async checkServerHealth() {
    const pill = document.getElementById('daemon-status-pill');
    try {
      const res = await fetch(`${this.apiBase}/api/health`);
      if (res.ok && pill) {
        pill.innerHTML = '<span class="w-2 h-2 rounded-full bg-emerald-400 mr-1.5"></span>:8890 LIVE';
      }
    } catch {
      if (pill) {
        pill.className = 'hidden sm:flex px-2.5 py-1 text-xs font-mono rounded border border-amber-500/40 bg-amber-950/40 text-amber-300 items-center';
        pill.innerHTML = '<span class="w-2 h-2 rounded-full bg-amber-400 mr-1.5"></span>LOCAL';
      }
    }
  }

  playChime(freq = 540, dur = 0.08) {
    if (this.isAudioMuted) return;
    try {
      if (!this.audioCtx) this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.06, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start();
      osc.stop(this.audioCtx.currentTime + dur);
    } catch {}
  }

  showToast(msg) {
    if (!this.toastNotification || !this.toastMessage) return;
    this.toastMessage.textContent = msg;
    this.toastNotification.classList.remove('opacity-0', 'translate-y-4');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      this.toastNotification.classList.add('opacity-0', 'translate-y-4');
    }, 2600);
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    const delta = Math.min(this.sceneManager.clock.getDelta(), 0.05);
    const elapsed = this.sceneManager.clock.elapsedTime;

    this.sceneManager.updateAnimations(elapsed);

    // Grand Tour cycling
    if (this.isTouring) {
      this.tourTimer += delta;
      if (this.tourTimer > 6.5) {
        this.tourTimer = 0;
        this.tourIndex = (this.tourIndex + 1) % this.roomTourKeys.length;
        this.transitionToDirectorCam(this.roomTourKeys[this.tourIndex]);
      }
    }

    if (this.viewMode === 'director') {
      const preset = this.sceneManager.cameraPresets[this.currentPresetKey] || this.sceneManager.cameraPresets.rotunda;
      this.panTime += delta * (this.isAutoPanning ? 0.45 : 0);
      const swayX = Math.sin(this.panTime) * (this.currentPresetKey === 'rotunda' ? 1.8 : 0.7);
      const swayY = Math.cos(this.panTime * 0.7) * 0.15;

      const targetPos = preset.pos.clone().add(new THREE.Vector3(swayX, swayY, 0));
      this.camera.position.lerp(targetPos, 0.06);

      const lookOffset = new THREE.Vector3(
        Math.sin(this.manualPanYaw) * 8,
        this.manualPanPitch * 6,
        0
      );
      const lookDest = preset.target.clone().add(lookOffset);
      this.currentLookAt.lerp(lookDest, 0.08);
      this.camera.lookAt(this.currentLookAt);

      if (Math.abs(this.camera.fov - this.directorFov) > 0.05) {
        this.camera.fov += (this.directorFov - this.camera.fov) * 0.08;
        this.camera.updateProjectionMatrix();
      }
    } else {
      // Walkable 3rd / 1st Person Physics
      const speed = this.moveState.sprint ? this.sprintSpeed : this.walkSpeed;
      const forward = new THREE.Vector3(-Math.sin(this.playerRotation), 0, -Math.cos(this.playerRotation));
      const right = new THREE.Vector3(Math.cos(this.playerRotation), 0, -Math.sin(this.playerRotation));
      const move = new THREE.Vector3();

      if (this.moveState.forward) move.add(forward);
      if (this.moveState.backward) move.sub(forward);
      if (this.moveState.right) move.add(right);
      if (this.moveState.left) move.sub(right);

      if (move.lengthSq() > 0) {
        move.normalize().multiplyScalar(speed * delta);
        this.playerPos.add(move);
        this.playerPos.x = Math.max(-46, Math.min(46, this.playerPos.x));
        this.playerPos.z = Math.max(-46, Math.min(46, this.playerPos.z));
        this.walkAnimTime += delta * (this.moveState.sprint ? 14 : 9);
      }

      if (!this.isGrounded) {
        this.playerPos.y += this.verticalVelocity * delta;
        this.verticalVelocity -= this.gravity * delta;
        if (this.playerPos.y <= 0) {
          this.playerPos.y = 0;
          this.verticalVelocity = 0;
          this.isGrounded = true;
        }
      }

      if (this.avatar) {
        this.avatar.position.copy(this.playerPos);
        this.avatar.rotation.y = this.playerRotation;
        const { leftLeg, rightLeg } = this.avatar.userData;
        if (leftLeg && rightLeg) {
          const swing = move.lengthSq() > 0 ? Math.sin(this.walkAnimTime) * 0.5 : 0;
          leftLeg.rotation.x = swing;
          rightLeg.rotation.x = -swing;
        }
      }

      if (this.viewMode === '1st') {
        this.camera.position.set(this.playerPos.x, this.playerPos.y + 1.85, this.playerPos.z);
        this.camera.lookAt(
          this.playerPos.x + forward.x * 8,
          this.playerPos.y + 1.75,
          this.playerPos.z + forward.z * 8
        );
      } else {
        const camOffset = new THREE.Vector3(
          Math.sin(this.playerRotation) * 5.2,
          3.2,
          Math.cos(this.playerRotation) * 5.2
        );
        this.camera.position.lerp(this.playerPos.clone().add(camOffset), 0.14);
        this.camera.lookAt(this.playerPos.x, this.playerPos.y + 1.5, this.playerPos.z);
      }
    }

    this.renderer.render(this.scene, this.camera);
  }
}

window.CertStudioEngine = CertStudioEngine;
