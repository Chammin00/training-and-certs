/**
 * Antigravity 3D Certification & Training Studio — Interactive Workbench Engine
 * Provides:
 *   1. Multi-OS Live Terminal Simulator (RHEL 9 Bash, PowerShell 7, OpenShift/Docker, AWS CLI, SOC/SIEM, Azure/Ollama AI)
 *      with stateful command execution, history (Up/Down), Hints, and Real-Time Quest/Lab Grading!
 *   2. Timed Multi-Track Exam Simulator (CompTIA Security+ SY0-701, AWS CLF-C02, RHCSA EX200, OpenShift EX280)
 *   3. Security+ PBQ Hands-On Terminal Labs (from data/pbqData.js)
 *   4. Interactive Drills: Ports & Protocols, Acronyms, 3D Flip Flashcards (Sec+ & AWS)
 *   5. Dual-Shell Command Helper Vault (from data/commands.js) with Send-to-Terminal
 *   6. Live Study Guide / Mock Exam Markdown Reader (/api/doc)
 *   7. Grand Certification Archive Modal ([L] to toggle, [/] to search, [Esc] to close)
 */

class CertStudioLabs {
  constructor() {
    this.apiBase = window.location.origin.startsWith('http') ? window.location.origin : 'http://127.0.0.1:8890';
    this.progress = { xp: 0, completedLabs: [], completedQuests: [], examHistory: [] };

    // Terminal state
    this.activeProfile = 'rhel';
    this.activeQuest = null;
    this.commandHistory = [];
    this.historyIndex = -1;
    this.executedCommands = [];

    // Exam state
    this.examState = null;

    // Flashcard state
    this.fcIndex = 0;
    this.fcFlipped = false;

    this.terminalProfiles = {
      rhel: {
        name: 'RHEL 9.2 RHCSA Terminal (EX200)',
        prompt: '[root@rhel9-node-01 ~]# ',
        banner: 'Red Hat Enterprise Linux 9.2 (Ootpa) — EX200 Practice Node\nType "help" for built-in commands or select a Graded Quest on the left.',
        quests: () => (typeof QUEST_SCENARIOS !== 'undefined' ? QUEST_SCENARIOS : [])
      },
      powershell: {
        name: 'PowerShell 7 & RHEL Bash Dual-Shell Lab',
        prompt: 'PS C:\\Training\\Scripting> ',
        banner: 'PowerShell 7.4 Enterprise Automation Shell (Cross-Platform Scripting Lab)\nPractice Get-Service, Get-Process, Get-WinEvent, Test-NetConnection, or Bash scripts.',
        quests: () => [
          {
            id: 'ps-service-audit',
            title: 'Audit Stopped Automatic Services (PowerShell 7)',
            difficulty: 'Medium',
            category: 'PowerShell Automation',
            description: 'Query all Windows services where StartType is Automatic and Status is Stopped, and export a clean report.',
            objective: 'Use Get-Service with Where-Object to filter stopped services.',
            hints: [
              'Use `Get-Service | Where-Object { $_.Status -eq "Stopped" }`',
              'Or inspect specific service: `Get-Service -Name Spooler`'
            ],
            solutionPattern: [/Get-Service/i, /Where-Object/i],
            xpAwarded: 150
          },
          {
            id: 'ps-event-hunt',
            title: 'Hunt Failed Logons in Security Event Log (Event ID 4625)',
            difficulty: 'Medium',
            category: 'PowerShell SIEM',
            description: 'Use Get-WinEvent to retrieve the last 10 failed logon events (ID 4625) from the Security log.',
            objective: 'Run Get-WinEvent with -FilterHashtable targeting Security log and ID 4625.',
            hints: [
              'Run `Get-WinEvent -FilterHashtable @{LogName="Security"; Id=4625} -MaxEvents 10`'
            ],
            solutionPattern: [/Get-WinEvent/i, /4625/],
            xpAwarded: 180
          },
          {
            id: 'bash-strict-health',
            title: 'RHEL Bash Strict Mode Service Check',
            difficulty: 'Easy',
            category: 'RHEL Bash',
            description: 'Verify sshd is active cleanly using systemctl and inspect its last 20 journal entries without pager.',
            objective: 'Run systemctl is-active --quiet sshd and journalctl -u sshd -n 20 --no-pager.',
            hints: [
              '`systemctl is-active --quiet sshd`',
              '`journalctl -u sshd -n 20 --no-pager`'
            ],
            solutionPattern: [/systemctl\s+is-active/, /journalctl\s+-u\s+sshd/],
            xpAwarded: 140
          }
        ]
      },
      openshift: {
        name: 'OpenShift 4 (oc) & Docker Container Lab (EX280)',
        prompt: '[admin@ocp4-bastion ~]$ ',
        banner: 'Red Hat OpenShift 4.14 + Podman/Docker Cluster Lab\nCluster: https://api.ocp4.lab.local:6443 (Authenticated as kubeadmin)',
        quests: () => [
          {
            id: 'oc-project-rbac',
            title: 'Create OpenShift Project & Bind Admin RBAC (DO280)',
            difficulty: 'Medium',
            category: 'OpenShift RBAC',
            description: 'Create a new project named `apollo`, then grant the `admin` role to user `leader` inside that project.',
            objective: 'Run oc new-project apollo and oc adm policy add-role-to-user admin leader -n apollo.',
            hints: [
              'Create project: `oc new-project apollo`',
              'Grant admin role: `oc adm policy add-role-to-user admin leader -n apollo`'
            ],
            solutionPattern: [/oc\s+new-project\s+apollo/, /oc\s+adm\s+policy\s+add-role-to-user\s+admin\s+leader/],
            xpAwarded: 200
          },
          {
            id: 'oc-scc-anyuid',
            title: 'Fix CrashLoopBackOff with anyuid SCC (EX280)',
            difficulty: 'Hard',
            category: 'OpenShift Security',
            description: 'A legacy NGINX deployment requires root UID inside `apollo`. Create service account `web-sa` and bind the `anyuid` SCC to it.',
            objective: 'Create serviceaccount web-sa and run oc adm policy add-scc-to-user anyuid -z web-sa.',
            hints: [
              '`oc create sa web-sa`',
              '`oc adm policy add-scc-to-user anyuid -z web-sa`'
            ],
            solutionPattern: [/oc\s+create\s+(sa|serviceaccount)\s+web-sa/, /oc\s+adm\s+policy\s+add-scc-to-user\s+anyuid\s+-z\s+web-sa/],
            xpAwarded: 240
          },
          {
            id: 'oc-expose-route',
            title: 'Expose Service via Edge TLS Route & Check Docker Compose',
            difficulty: 'Easy',
            category: 'Networking & Docker',
            description: 'Expose service `web-svc` as an OpenShift Route and verify running containers with `docker compose ps`.',
            objective: 'Run oc expose svc/web-svc and docker compose ps.',
            hints: [
              '`oc expose svc/web-svc`',
              '`docker compose ps`'
            ],
            solutionPattern: [/oc\s+(expose\s+svc|create\s+route)/, /docker\s+(compose\s+ps|ps)/],
            xpAwarded: 150
          }
        ]
      },
      aws: {
        name: 'AWS CLI v2 Cloud Operations Sandbox',
        prompt: 'cloudshell@aws-us-east-1:~$ ',
        banner: 'AWS CloudShell Simulator (aws-cli/2.15.0) — Account: 123456789012 (us-east-1)\nPractice S3, EC2, IAM, VPC, and Lambda operations.',
        quests: () => [
          {
            id: 'aws-s3-encrypt',
            title: 'Create S3 Bucket & Upload Encrypted Artifact',
            difficulty: 'Easy',
            category: 'AWS S3 Storage',
            description: 'Create an S3 bucket named `s3://antigravity-audit-logs` and list buckets to verify.',
            objective: 'Run aws s3 mb s3://antigravity-audit-logs and aws s3 ls.',
            hints: [
              '`aws s3 mb s3://antigravity-audit-logs`',
              '`aws s3 ls`'
            ],
            solutionPattern: [/aws\s+s3\s+mb\s+s3:\/\/antigravity-audit-logs/, /aws\s+s3\s+ls/],
            xpAwarded: 140
          },
          {
            id: 'aws-iam-audit',
            title: 'Verify Caller Identity & Audit IAM Users',
            difficulty: 'Easy',
            category: 'AWS IAM Security',
            description: 'Confirm your active IAM ARN using STS and enumerate all IAM users in the account.',
            objective: 'Run aws sts get-caller-identity and aws iam list-users.',
            hints: [
              '`aws sts get-caller-identity`',
              '`aws iam list-users`'
            ],
            solutionPattern: [/aws\s+sts\s+get-caller-identity/, /aws\s+iam\s+list-users/],
            xpAwarded: 150
          },
          {
            id: 'aws-ec2-describe',
            title: 'Enumerate Running EC2 Instances & VPCs',
            difficulty: 'Medium',
            category: 'AWS Compute & VPC',
            description: 'Inspect active EC2 instances and verify VPC CIDR blocks in us-east-1.',
            objective: 'Run aws ec2 describe-instances and aws ec2 describe-vpcs.',
            hints: [
              '`aws ec2 describe-instances`',
              '`aws ec2 describe-vpcs`'
            ],
            solutionPattern: [/aws\s+ec2\s+describe-instances/, /aws\s+ec2\s+describe-vpcs/],
            xpAwarded: 170
          }
        ]
      },
      secops: {
        name: 'SOC Forensics, VulnGuard & Security+ Terminal',
        prompt: '[soc-analyst@siem-console ~]# ',
        banner: 'Antigravity SOC Forensics & Incident Response Console\nTools available: ss, nmap, ufw, systemctl, chmod, journalctl, cve-scan, tcpdump.',
        quests: () => [
          {
            id: 'soc-harden-telnet',
            title: 'Eliminate Rogue Telnet & Lock /etc/shadow',
            difficulty: 'Medium',
            category: 'Security Operations',
            description: 'Audit open ports with `ss -tulpn`, stop & disable `telnet`, and lock `/etc/shadow` permissions to `600`.',
            objective: 'Run ss -tulpn, systemctl disable --now telnet, and chmod 600 /etc/shadow.',
            hints: [
              '`ss -tulpn`',
              '`systemctl disable --now telnet` (or stop & disable separately)',
              '`chmod 600 /etc/shadow`'
            ],
            solutionPattern: [/ss\s+-tulpn|netstat\s+-tulnp/, /systemctl\s+(stop|disable).*telnet/, /chmod\s+(600|640)\s+\/etc\/shadow/],
            xpAwarded: 200
          },
          {
            id: 'soc-nmap-triage',
            title: 'Network Service Enumeration & CVE Scan',
            difficulty: 'Medium',
            category: 'Vulnerability Management',
            description: 'Scan target `10.0.10.25` for service versions using nmap and run `cve-scan` to list critical CVEs.',
            objective: 'Run nmap -sV 10.0.10.25 and cve-scan.',
            hints: [
              '`nmap -sV 10.0.10.25`',
              '`cve-scan`'
            ],
            solutionPattern: [/nmap\s+.*10\.0\.10\.25/, /cve-scan/],
            xpAwarded: 180
          }
        ]
      },
      azure_ai: {
        name: 'Microsoft Azure CLI (az) & Ollama AI Model Lab',
        prompt: 'engineer@azure-ai-studio:~$ ',
        banner: 'Azure CLI 2.60 + Ollama Local AI Trainer Workbench\nPractice az group/vm/aks commands and ollama list/create/run Modelfile workflows.',
        quests: () => [
          {
            id: 'az-rg-vm',
            title: 'Provision Azure Resource Group & Inspect VMs (AZ-900/104)',
            difficulty: 'Easy',
            category: 'Microsoft Azure',
            description: 'Create resource group `rg-cert-lab` in `eastus` and list virtual machines.',
            objective: 'Run az group create -n rg-cert-lab -l eastus and az vm list.',
            hints: [
              '`az group create -n rg-cert-lab -l eastus`',
              '`az vm list`'
            ],
            solutionPattern: [/az\s+group\s+create\s+.*rg-cert-lab/, /az\s+vm\s+list/],
            xpAwarded: 150
          },
          {
            id: 'ollama-modelfile',
            title: 'Build Custom Local AI Model with Modelfile',
            difficulty: 'Medium',
            category: 'AI Model Training',
            description: 'List installed Ollama models and compile a custom model named `cert-tutor` from `Modelfile.forge`.',
            objective: 'Run ollama list and ollama create cert-tutor -f Modelfile.forge.',
            hints: [
              '`ollama list`',
              '`ollama create cert-tutor -f Modelfile.forge`'
            ],
            solutionPattern: [/ollama\s+list/, /ollama\s+create\s+cert-tutor/],
            xpAwarded: 180
          }
        ]
      }
    };

    this.loadProgress();
  }

  async loadProgress() {
    try {
      const res = await fetch(`${this.apiBase}/api/progress`);
      if (res.ok) {
        this.progress = await res.json();
        this.updateXpBadge();
      }
    } catch {}
  }

  async awardXp(amount, labId) {
    if (labId && !this.progress.completedLabs.includes(labId)) {
      this.progress.completedLabs.push(labId);
      this.progress.xp = (this.progress.xp || 0) + amount;
      this.updateXpBadge();
      window.studioEngine?.playChime(880, 0.14);
      window.studioEngine?.showToast(`+${amount} XP Earned! Lab Verified.`);
      try {
        await fetch(`${this.apiBase}/api/progress`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(this.progress)
        });
      } catch {}
    }
  }

  updateXpBadge() {
    const el = document.getElementById('xp-telemetry-badge');
    if (el) {
      el.textContent = `${this.progress.xp || 0} XP · ${(this.progress.completedLabs || []).length} LABS`;
    }
  }

  // =========================================================================
  // ROUTING ENTRYPOINT FROM 3D EXHIBITS OR ARCHIVE
  // =========================================================================
  openExhibit(exhibit, wing) {
    this.closeArchive();
    if (exhibit.type === 'terminal') {
      this.openTerminal(exhibit.terminalProfile || wing?.defaultTerminal || 'rhel');
    } else if (exhibit.type === 'exam') {
      this.openExam(exhibit.examTrack || 'secplus');
    } else if (exhibit.type === 'pbq') {
      this.openPbqLabs();
    } else if (exhibit.type === 'drills') {
      this.openDrills(exhibit.drillTab || 'ports');
    } else if (exhibit.type === 'commands') {
      this.openCommandVault();
    } else if (exhibit.type === 'doc') {
      this.openDoc(exhibit.docPath, exhibit.title, exhibit.extraDocs);
    } else if (exhibit.type === 'webapp') {
      this.openWebAppLauncher(exhibit, wing);
    }
  }

  showWorkbench(title, subtitle, bodyHtml) {
    const modal = document.getElementById('workbench-modal');
    if (!modal) return;
    document.getElementById('wb-title').textContent = title;
    document.getElementById('wb-subtitle').textContent = subtitle;
    document.getElementById('wb-body').innerHTML = bodyHtml;
    modal.classList.remove('hidden');
  }

  closeWorkbench() {
    const modal = document.getElementById('workbench-modal');
    if (modal) modal.classList.add('hidden');
  }

  // =========================================================================
  // 1. MULTI-OS INTERACTIVE TERMINAL & GRADED QUESTS
  // =========================================================================
  openTerminal(profileKey = 'rhel') {
    this.activeProfile = this.terminalProfiles[profileKey] ? profileKey : 'rhel';
    const prof = this.terminalProfiles[this.activeProfile];
    const quests = prof.quests();
    this.activeQuest = quests[0] || null;
    this.executedCommands = [];

    const profileTabs = Object.entries(this.terminalProfiles).map(([k, v]) => `
      <button onclick="window.certLabs.openTerminal('${k}')"
        class="px-2.5 py-1 text-[11px] font-mono rounded border transition-colors ${k === this.activeProfile ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 font-bold' : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'}">
        ${k.toUpperCase()}
      </button>
    `).join('');

    const html = `
      <div class="flex flex-col h-full gap-3">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-[10px] font-mono text-slate-400 mr-1">SHELL:</span>
            ${profileTabs}
          </div>
          <div class="flex items-center gap-2">
            <button onclick="window.certLabs.showQuestHint()" class="px-2.5 py-1 text-xs font-mono rounded bg-amber-500/15 border border-amber-500/40 text-amber-300 hover:bg-amber-500/25">Hint</button>
            <button onclick="window.certLabs.clearTerminal()" class="px-2.5 py-1 text-xs font-mono rounded bg-slate-900 border border-slate-700 text-slate-300 hover:text-white">Clear</button>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 min-h-0">
          <!-- Quest List Sidebar -->
          <div class="lg:col-span-4 flex flex-col bg-slate-950/80 border border-slate-800 rounded-xl overflow-hidden">
            <div class="px-3 py-2 border-b border-slate-800 bg-slate-900/70 flex items-center justify-between">
              <span class="text-xs font-mono font-bold text-amber-300">LAB QUESTS (${quests.length})</span>
              <span class="text-[10px] font-mono text-slate-400">AUTO-GRADED</span>
            </div>
            <div id="term-quest-list" class="flex-1 overflow-y-auto p-2 space-y-1.5"></div>
            <div id="term-quest-brief" class="p-3 border-t border-slate-800 bg-slate-900/50 text-xs space-y-1.5 max-h-56 overflow-y-auto"></div>
          </div>

          <!-- Live Interactive Terminal -->
          <div class="lg:col-span-8 flex flex-col bg-[#04070d] border border-emerald-500/30 rounded-xl overflow-hidden shadow-inner">
            <div class="px-3 py-1.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between text-[11px] font-mono">
              <div class="flex items-center gap-2">
                <span class="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                <span class="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                <span class="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                <span class="text-slate-300 ml-2">${prof.name}</span>
              </div>
              <span id="term-grade-pill" class="px-2 py-0.5 rounded bg-slate-800 text-slate-400 text-[10px]">READY</span>
            </div>
            <div id="term-output" class="flex-1 overflow-y-auto p-4 font-mono text-xs text-emerald-300 whitespace-pre-wrap leading-relaxed select-text"></div>
            <div class="p-2.5 border-t border-slate-800 bg-slate-950 flex items-center gap-2">
              <span class="font-mono text-xs text-cyan-400 shrink-0">${this.escapeHtml(prof.prompt)}</span>
              <input id="term-input" type="text" autocomplete="off" spellcheck="false"
                placeholder="Type command and press Enter (e.g. help, lsblk, systemctl status, oc get pods, aws s3 ls)..."
                class="flex-1 bg-transparent text-xs font-mono text-white focus:outline-none">
              <button onclick="window.certLabs.submitTerminalCommand()" class="px-3 py-1 text-xs font-mono font-bold rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/30">RUN</button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.showWorkbench(prof.name, 'Interactive Certification Terminal & Auto-Graded Labs', html);
    this.renderQuestList();
    this.selectQuest(0);

    const inp = document.getElementById('term-input');
    if (inp) {
      inp.focus();
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          this.submitTerminalCommand();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (this.commandHistory.length > 0) {
            this.historyIndex = Math.max(0, this.historyIndex - 1);
            inp.value = this.commandHistory[this.historyIndex] || '';
          }
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (this.commandHistory.length > 0) {
            this.historyIndex = Math.min(this.commandHistory.length, this.historyIndex + 1);
            inp.value = this.commandHistory[this.historyIndex] || '';
          }
        }
      });
    }
  }

  renderQuestList() {
    const listEl = document.getElementById('term-quest-list');
    if (!listEl) return;
    const quests = this.terminalProfiles[this.activeProfile].quests();
    listEl.innerHTML = quests.map((q, i) => {
      const done = this.progress.completedLabs.includes(q.id);
      const selected = this.activeQuest && this.activeQuest.id === q.id;
      return `
        <button onclick="window.certLabs.selectQuest(${i})"
          class="w-full p-2 rounded-lg text-left border transition-all ${selected ? 'bg-amber-500/15 border-amber-500/50' : 'bg-slate-900/60 border-slate-800 hover:border-slate-600'}">
          <div class="flex items-center justify-between text-[10px] font-mono">
            <span class="${done ? 'text-emerald-400 font-bold' : 'text-slate-400'}">${done ? '[PASSED]' : (q.difficulty || 'LAB').toUpperCase()}</span>
            <span class="text-amber-400">+${q.xpAwarded || 150} XP</span>
          </div>
          <div class="text-xs font-semibold text-slate-100 truncate mt-0.5">${this.escapeHtml(q.title)}</div>
        </button>
      `;
    }).join('');
  }

  selectQuest(index) {
    const prof = this.terminalProfiles[this.activeProfile];
    const quests = prof.quests();
    this.activeQuest = quests[index] || null;
    this.executedCommands = [];
    this.renderQuestList();

    const brief = document.getElementById('term-quest-brief');
    const out = document.getElementById('term-output');
    const pill = document.getElementById('term-grade-pill');

    if (this.activeQuest && brief) {
      brief.innerHTML = `
        <div class="font-mono text-[10px] text-cyan-400 uppercase">${this.escapeHtml(this.activeQuest.category || 'LAB OBJECTIVE')}</div>
        <div class="font-bold text-slate-100">${this.escapeHtml(this.activeQuest.title)}</div>
        <p class="text-slate-300 leading-relaxed">${this.escapeHtml(this.activeQuest.description)}</p>
        <div class="p-2 rounded bg-slate-950 border border-slate-800 text-[11px] font-mono text-amber-300">
          Objective: ${this.escapeHtml(this.activeQuest.objective || '')}
        </div>
      `;
    }

    if (out) {
      const initLogs = (this.activeQuest && Array.isArray(this.activeQuest.initialTerminalLogs))
        ? this.activeQuest.initialTerminalLogs.join('\n')
        : prof.banner;
      out.textContent = initLogs + '\n';
      out.scrollTop = out.scrollHeight;
    }

    if (pill) {
      const done = this.activeQuest && this.progress.completedLabs.includes(this.activeQuest.id);
      pill.textContent = done ? 'COMPLETED' : 'IN PROGRESS';
      pill.className = done
        ? 'px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold'
        : 'px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px]';
    }
  }

  showQuestHint() {
    if (!this.activeQuest || !this.activeQuest.hints) return;
    const out = document.getElementById('term-output');
    if (!out) return;
    out.textContent += `\n[HINT] ${this.activeQuest.hints.join('\n[HINT] ')}\n`;
    out.scrollTop = out.scrollHeight;
  }

  clearTerminal() {
    const out = document.getElementById('term-output');
    if (out) out.textContent = '';
  }

  submitTerminalCommand() {
    const inp = document.getElementById('term-input');
    const out = document.getElementById('term-output');
    if (!inp || !out) return;
    const cmd = inp.value.trim();
    if (!cmd) return;

    this.commandHistory.push(cmd);
    this.historyIndex = this.commandHistory.length;
    this.executedCommands.push(cmd);
    inp.value = '';

    const prof = this.terminalProfiles[this.activeProfile];
    out.textContent += `\n${prof.prompt}${cmd}\n`;

    if (cmd === 'clear' || cmd === 'cls') {
      out.textContent = '';
      return;
    }

    const response = this.simulateCommandOutput(cmd);
    if (response) out.textContent += response + '\n';

    // Check Quest Pattern Validation
    if (this.activeQuest && Array.isArray(this.activeQuest.solutionPattern) && this.activeQuest.solutionPattern.length > 0) {
      const matched = this.activeQuest.solutionPattern.filter((rx) =>
        this.executedCommands.some((c) => rx.test(c))
      ).length;
      const total = this.activeQuest.solutionPattern.length;
      const pill = document.getElementById('term-grade-pill');

      if (matched >= total) {
        out.textContent += `\n[LAB PASSED] All ${total}/${total} verification checks succeeded! (+${this.activeQuest.xpAwarded || 150} XP)\n`;
        if (this.activeQuest.solutionExplanation) {
          out.textContent += `[EXPLANATION] ${this.activeQuest.solutionExplanation}\n`;
        }
        if (pill) {
          pill.textContent = 'PASSED';
          pill.className = 'px-2 py-0.5 rounded bg-emerald-500/25 text-emerald-300 text-[10px] font-bold';
        }
        this.awardXp(this.activeQuest.xpAwarded || 150, this.activeQuest.id);
        this.renderQuestList();
      } else if (pill) {
        pill.textContent = `STEP ${matched}/${total}`;
      }
    }

    out.scrollTop = out.scrollHeight;
  }

  simulateCommandOutput(cmd) {
    const c = cmd.trim();
    if (c === 'help') {
      return [
        'Available Simulated Utilities:',
        '  Linux/RHEL : lsblk, pvcreate, vgcreate, lvcreate, lvextend, mkfs.xfs, mkfs.ext4, semanage, firewall-cmd, systemctl, podman, crontab, useradd, setfacl, getfacl, nmcli, tuned-adm, tar, sysctl, journalctl, ss, chmod',
        '  OpenShift  : oc new-project, oc get pods, oc create sa, oc adm policy, oc expose, docker ps, docker compose ps',
        '  AWS / Azure: aws sts get-caller-identity, aws s3 mb/ls, aws iam list-users, aws ec2 describe-instances/vpcs, az group create, az vm list',
        '  PowerShell : Get-Service, Get-Process, Get-WinEvent, Test-NetConnection',
        '  SOC / AI   : nmap, cve-scan, ufw, ollama list, ollama create'
      ].join('\n');
    }
    if (/^lsblk/.test(c)) return 'NAME        MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS\nsda           8:0    0   20G  0 disk\n├─sda1        8:1    0    1G  0 part /boot\n└─sda2        8:2    0   19G  0 part /\nsdb           8:16   0    5G  0 disk\nsdc           8:32   0   10G  0 disk';
    if (/^pvcreate/.test(c)) return '  Physical volume successfully created.';
    if (/^vgcreate/.test(c)) return '  Volume group successfully created.';
    if (/^lvcreate/.test(c)) return '  Logical volume created successfully.';
    if (/^lvextend/.test(c)) return '  Size of logical volume successfully changed.\n  Filesystem resized online.';
    if (/^mkfs\.(xfs|ext4)/.test(c)) return 'meta-data initialized. Filesystem created cleanly.';
    if (/^semanage/.test(c)) return 'SELinux policy port/context updated persistently.';
    if (/^firewall-cmd/.test(c)) return 'success';
    if (/^systemctl/.test(c)) return 'Unit operation completed cleanly. Active: active (running).';
    if (/^podman\s+ps/.test(c)) return 'CONTAINER ID  IMAGE                           STATUS        PORTS                 NAMES\n9f2a41c8b1d0  docker.io/library/nginx:latest  Up 2 minutes  0.0.0.0:8080->80/tcp  web1';
    if (/^podman/.test(c)) return 'Podman operation executed cleanly.';
    if (/^dnf/.test(c)) return 'Complete! Metadata/packages synchronized.';
    if (/^nmcli/.test(c)) return 'Connection successfully updated and activated.';
    if (/^tuned-adm\s+recommend/.test(c)) return 'virtual-guest';
    if (/^tuned-adm\s+active/.test(c)) return 'Current active profile: virtual-guest';
    if (/^ss\s+-tulpn|^netstat/.test(c)) return 'Netid State  Recv-Q Send-Q Local Address:Port  Process\ntcp   LISTEN 0      128    0.0.0.0:22          users:(("sshd",pid=912))\ntcp   LISTEN 0      128    0.0.0.0:23          users:(("telnetd",pid=1402))\ntcp   LISTEN 0      128    0.0.0.0:443         users:(("nginx",pid=1104))';
    if (/^nmap/.test(c)) return 'Starting Nmap 7.94\nPORT    STATE SERVICE VERSION\n22/tcp  open  ssh     OpenSSH 8.7\n80/tcp  open  http    nginx 1.24.0\n443/tcp open  ssl/http nginx 1.24.0';
    if (/^cve-scan/.test(c)) return '[VulnGuard] Scan Complete:\n  CVE-2024-6387 (HIGH)   OpenSSH regreSSHion — Patch available\n  CVE-2023-44487 (HIGH)  HTTP/2 Rapid Reset — Mitigated';
    if (/^oc\s+new-project/.test(c)) return 'Now using project "apollo" on server "https://api.ocp4.lab.local:6443".';
    if (/^oc\s+adm\s+policy/.test(c)) return 'clusterrole/scc policy updated successfully.';
    if (/^oc\s+create/.test(c)) return 'resource created.';
    if (/^oc\s+expose/.test(c)) return 'route.route.openshift.io/web-svc exposed';
    if (/^oc\s+get\s+pods/.test(c)) return 'NAME                      READY   STATUS    RESTARTS   AGE\nweb-app-6b9d4c7f9-xk2p9   1/1     Running   0          4m';
    if (/^docker\s+(compose\s+)?ps/.test(c)) return 'NAME            IMAGE            STATUS          PORTS\nlab-web-1       nginx:alpine     Up 12 minutes   0.0.0.0:8080->80/tcp\nlab-db-1        postgres:16      Up 12 minutes   5432/tcp';
    if (/^aws\s+sts/.test(c)) return '{\n  "UserId": "AIDAEXAMPLECERTLAB",\n  "Account": "123456789012",\n  "Arn": "arn:aws:iam::123456789012:user/cloud-architect"\n}';
    if (/^aws\s+s3\s+mb/.test(c)) return 'make_bucket: antigravity-audit-logs';
    if (/^aws\s+s3\s+ls/.test(c)) return '2026-12-02 22:00:00 antigravity-audit-logs\n2026-11-18 14:15:00 prod-cloudtrail-archive';
    if (/^aws\s+iam\s+list-users/.test(c)) return 'Users:\n  - cloud-architect (MFA: Enabled)\n  - ci-deployer (AccessKey: Active)';
    if (/^aws\s+ec2\s+describe-instances/.test(c)) return 'Instances:\n  i-0a91f4c82d11b3e01  t3.medium  running  10.0.1.42  prod-web-01';
    if (/^aws\s+ec2\s+describe-vpcs/.test(c)) return 'Vpcs:\n  vpc-0842a91c  10.0.0.0/16  available  default=false';
    if (/^Get-Service/i.test(c)) return 'Status   Name               DisplayName\n------   ----               -----------\nStopped  Spooler            Print Spooler\nRunning  WinDefend          Microsoft Defender Antivirus\nRunning  EventLog           Windows Event Log';
    if (/^Get-WinEvent/i.test(c)) return 'TimeCreated           Id LevelDisplayName Message\n-----------           -- ---------------- -------\n12/02/2026 22:14:02 4625 Information      An account failed to log on (Source: 192.168.1.99)';
    if (/^az\s+group\s+create/.test(c)) return '{\n  "location": "eastus",\n  "name": "rg-cert-lab",\n  "properties": { "provisioningState": "Succeeded" }\n}';
    if (/^az\s+vm\s+list/.test(c)) return '[\n  { "name": "vm-az104-web", "resourceGroup": "rg-cert-lab", "powerState": "VM running" }\n]';
    if (/^ollama\s+list/.test(c)) return 'NAME                  ID            SIZE    MODIFIED\ndeepseek-coder:6.7b   ce298d984115  3.8 GB  2 days ago\nllama3.1:8b           42182419e950  4.7 GB  5 days ago';
    if (/^ollama\s+create/.test(c)) return 'transferring model data\nusing existing layer sha256:42182419e950\ncreating new layer\nwriting manifest\nsuccess';
    return `[ok] Executed: ${c}`;
  }

  // =========================================================================
  // 2. MULTI-TRACK TIMED EXAM SIMULATOR
  // =========================================================================
  getExamBank(track) {
    if (track === 'aws' && Array.isArray(window.examQuestions)) {
      return window.examQuestions.slice(0, 25).map((q) => ({
        domain: q.domain || 'AWS Cloud',
        question: q.question,
        options: q.options,
        answer: Array.isArray(q.answer) ? q.answer[0] : q.answer,
        explanation: q.explanation
      }));
    }
    if (track === 'rhcsa') {
      return [
        { domain: 'Storage & LVM', question: 'Which lvextend flag automatically resizes an XFS or EXT4 filesystem online during LV expansion?', options: ['-f', '-r', '-m', '-u'], answer: 1, explanation: '-r (--resizefs) invokes fsadm/xfs_growfs automatically after extending the logical volume.' },
        { domain: 'SELinux', question: 'Which command persistently allows HTTP services to bind to non-standard TCP port 8282?', options: ['setsebool -P http_port 8282', 'semanage port -a -t http_port_t -p tcp 8282', 'chcon -t http_port_t 8282', 'restorecon -R 8282'], answer: 1, explanation: 'semanage port -a -t http_port_t -p tcp 8282 updates the SELinux policy store persistently.' },
        { domain: 'Boot Recovery', question: 'After changing root password in rd.break chroot /sysroot, what file must be created so SELinux relabels /etc/shadow on reboot?', options: ['/etc/selinux.relabel', '/.autorelabel', '/var/run/relabel', '/boot/.selinux'], answer: 1, explanation: 'touch /.autorelabel forces an SELinux filesystem relabel on the next boot.' },
        { domain: 'Containers', question: 'Which volume mount suffix in podman run relabels a host directory exclusively for a single container under SELinux?', options: [':ro', ':rw', ':Z', ':shared'], answer: 2, explanation: ':Z applies a private unshared SELinux label (container_file_t) to the bind-mounted host directory.' },
        { domain: 'Services', question: 'Which systemctl command sets the default boot target to non-graphical multi-user CLI mode?', options: ['systemctl set-default multi-user.target', 'systemctl isolate cli.target', 'systemctl enable runlevel3', 'systemctl default multi-user'], answer: 0, explanation: 'systemctl set-default multi-user.target updates the default.target symlink persistently.' }
      ];
    }
    if (track === 'openshift') {
      return [
        { domain: 'RBAC', question: 'Which OpenShift CLI command grants the edit role to user dev1 in namespace payments?', options: ['oc adm policy add-role-to-user edit dev1 -n payments', 'oc grant edit dev1 -n payments', 'oc set role dev1 edit', 'oc policy bind dev1 edit'], answer: 0, explanation: 'oc adm policy add-role-to-user binds a local RoleBinding inside the specified project.' },
        { domain: 'Security', question: 'Why does an unmodified upstream NGINX image often fail to start in OpenShift by default?', options: ['OpenShift blocks port 80', 'Restricted SCC runs containers with a random non-root UID', 'OpenShift requires Dockerfiles', 'NGINX needs etcd access'], answer: 1, explanation: 'The restricted-v2 SCC enforces arbitrary non-root UIDs; images expecting root UID 0 fail unless adjusted or bound to anyuid.' },
        { domain: 'Networking', question: 'Which OpenShift resource provides external HTTP/HTTPS ingress hostname routing to a ClusterIP Service?', options: ['NodePort', 'Route', 'DaemonSet', 'ConfigMap'], answer: 1, explanation: 'OpenShift Routes configure the HAProxy ingress router to expose Services externally.' },
        { domain: 'Storage', question: 'Which object does a developer create inside a project to request persistent storage from a StorageClass?', options: ['PersistentVolume (PV)', 'PersistentVolumeClaim (PVC)', 'VolumeSnapshotClass', 'StoragePool'], answer: 1, explanation: 'Developers create a namespaced PersistentVolumeClaim (PVC), which dynamically provisions or binds a PV.' }
      ];
    }
    // Default: CompTIA Security+ SY0-701
    return [
      { domain: 'Domain 1: General Security', question: 'Which AAA protocol is Cisco-proprietary, uses TCP port 49, and encrypts the entire packet payload?', options: ['RADIUS', 'TACACS+', 'Kerberos', 'LDAP'], answer: 1, explanation: 'TACACS+ runs on TCP 49 and encrypts the entire payload, whereas RADIUS (UDP 1812/1813) only encrypts the password.' },
      { domain: 'Domain 2: Threats & Mitigations', question: 'An attacker intercepts traffic between a user and a web server by spoofing ARP replies on a local subnet. What attack is occurring?', options: ['DNS Poisoning', 'On-Path (MITM) via ARP Spoofing', 'SQL Injection', 'Smurf Attack'], answer: 1, explanation: 'ARP spoofing redirects LAN frames through the attacker host, enabling an On-Path (Man-in-the-Middle) attack.' },
      { domain: 'Domain 3: Security Architecture', question: 'Which security control enforces Zero Trust by validating device posture and identity before granting access to each internal application?', options: ['Perimeter Firewall', 'Policy Enforcement Point (PEP) & Policy Engine', 'DMZ NAT', 'Split-Horizon DNS'], answer: 1, explanation: 'Zero Trust Architecture separates the Control Plane (Policy Engine/Admin) from the Data Plane (Policy Enforcement Point).' },
      { domain: 'Domain 4: Security Operations', question: 'Which Linux command displays all active listening TCP/UDP sockets along with owning process names?', options: ['ss -tulpn', 'ip route show', 'ufw status', 'chmod 600'], answer: 0, explanation: 'ss -tulpn lists TCP (-t), UDP (-u), Listening (-l), Processes (-p), and Numeric ports (-n).' },
      { domain: 'Domain 5: Governance & Risk', question: 'What metric represents the maximum acceptable amount of data loss measured in time during a disaster?', options: ['RTO', 'RPO', 'MTTR', 'ALE'], answer: 1, explanation: 'Recovery Point Objective (RPO) defines maximum tolerable data loss; RTO defines maximum tolerable downtime.' }
    ];
  }

  openExam(track = 'secplus') {
    const questions = this.getExamBank(track);
    this.examState = { track, questions, index: 0, answers: {}, submitted: false };
    this.renderExam();
  }

  renderExam() {
    const st = this.examState;
    if (!st) return;
    const q = st.questions[st.index];
    const chosen = st.answers[st.index];

    const trackTabs = [
      ['secplus', 'Security+ SY0-701'],
      ['aws', 'AWS CLF-C02'],
      ['rhcsa', 'RHCSA EX200'],
      ['openshift', 'OpenShift EX280']
    ].map(([k, label]) => `
      <button onclick="window.certLabs.openExam('${k}')"
        class="px-2.5 py-1 text-xs font-mono rounded border ${st.track === k ? 'bg-amber-500/20 border-amber-400 text-amber-300 font-bold' : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'}">
        ${label}
      </button>
    `).join('');

    let body = '';
    if (st.submitted) {
      let correct = 0;
      st.questions.forEach((item, idx) => {
        if (st.answers[idx] === item.answer) correct++;
      });
      const pct = Math.round((correct / st.questions.length) * 100);
      const passed = pct >= 75;
      if (passed) this.awardXp(200, `exam_${st.track}`);

      body = `
        <div class="space-y-4">
          <div class="flex flex-wrap gap-2">${trackTabs}</div>
          <div class="p-6 rounded-xl bg-slate-950/80 border ${passed ? 'border-emerald-500/50' : 'border-rose-500/50'} text-center">
            <div class="text-xs font-mono text-slate-400 uppercase">SIMULATION SCORE</div>
            <div class="text-4xl font-black font-mono mt-1 ${passed ? 'text-emerald-400' : 'text-rose-400'}">${pct}% (${correct}/${st.questions.length})</div>
            <div class="text-xs font-mono mt-2 ${passed ? 'text-emerald-300' : 'text-rose-300'}">${passed ? 'EXAM PASSING THRESHOLD MET' : 'REVIEW RATIONALES & RETRY'}</div>
            <button onclick="window.certLabs.openExam('${st.track}')" class="mt-4 px-4 py-2 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 font-mono text-xs font-bold">Restart Exam</button>
          </div>
          <div class="space-y-2 max-h-80 overflow-y-auto pr-1">
            ${st.questions.map((item, idx) => {
              const ok = st.answers[idx] === item.answer;
              return `
                <div class="p-3 rounded-lg bg-slate-900/70 border ${ok ? 'border-emerald-500/30' : 'border-rose-500/30'} text-xs">
                  <div class="font-bold text-slate-100">${idx + 1}. ${this.escapeHtml(item.question)}</div>
                  <div class="font-mono text-[11px] mt-1 ${ok ? 'text-emerald-400' : 'text-rose-400'}">
                    Your Answer: ${item.options[st.answers[idx]] || 'Unanswered'} | Correct: ${item.options[item.answer]}
                  </div>
                  <div class="text-slate-400 mt-1">${this.escapeHtml(item.explanation || '')}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    } else {
      body = `
        <div class="flex flex-col h-full gap-4">
          <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
            <div class="flex flex-wrap gap-1.5">${trackTabs}</div>
            <div class="text-xs font-mono text-cyan-400">Question ${st.index + 1} / ${st.questions.length}</div>
          </div>

          <div class="p-5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-4 flex-1 overflow-y-auto">
            <div class="text-[11px] font-mono text-amber-400 uppercase">${this.escapeHtml(q.domain)}</div>
            <div class="text-base font-semibold text-white leading-relaxed">${this.escapeHtml(q.question)}</div>
            <div class="space-y-2 pt-2">
              ${q.options.map((opt, idx) => {
                const isSel = chosen === idx;
                return `
                  <button onclick="window.certLabs.selectExamOption(${idx})"
                    class="w-full p-3 rounded-lg text-left text-xs font-mono border transition-all flex items-center gap-3 ${isSel ? 'bg-cyan-500/20 border-cyan-400 text-white' : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-600'}">
                    <span class="w-6 h-6 rounded flex items-center justify-center border ${isSel ? 'border-cyan-400 text-cyan-300' : 'border-slate-700 text-slate-400'}">${String.fromCharCode(65 + idx)}</span>
                    <span>${this.escapeHtml(opt)}</span>
                  </button>
                `;
              }).join('')}
            </div>
            ${chosen !== undefined ? `
              <div class="p-3 rounded-lg bg-slate-900/90 border border-amber-500/30 text-xs text-slate-300">
                <strong class="text-amber-300 font-mono">Rationale:</strong> ${this.escapeHtml(q.explanation || '')}
              </div>
            ` : ''}
          </div>

          <div class="flex items-center justify-between pt-2 border-t border-slate-800">
            <button onclick="window.certLabs.navExam(-1)" class="px-4 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-slate-300 hover:text-white">Prev</button>
            <div class="flex gap-2">
              <button onclick="window.certLabs.navExam(1)" class="px-4 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-slate-300 hover:text-white">Next</button>
              <button onclick="window.certLabs.submitExam()" class="px-4 py-2 rounded-lg bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 font-mono text-xs font-bold hover:bg-emerald-500/30">Grade Exam</button>
            </div>
          </div>
        </div>
      `;
    }

    this.showWorkbench('Certification Exam Simulator', `Track: ${st.track.toUpperCase()} · Instant Rationales`, body);
  }

  selectExamOption(optIdx) {
    if (!this.examState) return;
    this.examState.answers[this.examState.index] = optIdx;
    this.renderExam();
  }

  navExam(dir) {
    if (!this.examState) return;
    this.examState.index = Math.max(0, Math.min(this.examState.questions.length - 1, this.examState.index + dir));
    this.renderExam();
  }

  submitExam() {
    if (!this.examState) return;
    this.examState.submitted = true;
    this.renderExam();
  }

  // =========================================================================
  // 3. SECURITY+ PBQ LABS (data/pbqData.js)
  // =========================================================================
  openPbqLabs() {
    const labs = typeof PBQ_DATA !== 'undefined' ? PBQ_DATA : [];
    const html = `
      <div class="space-y-3 h-full overflow-y-auto pr-1">
        <div class="flex items-center justify-between p-3 rounded-xl bg-amber-500/10 border border-amber-500/30">
          <div class="text-xs text-amber-200 font-mono">Loaded ${labs.length} CompTIA Security+ SY0-701 Performance-Based Questions (PBQs)</div>
          <button onclick="window.certLabs.openTerminal('secops')" class="px-3 py-1 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-mono text-xs font-bold">Open SOC Terminal</button>
        </div>
        ${labs.map((lab) => `
          <div class="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-amber-500/40 text-amber-300">${this.escapeHtml(lab.domain || 'PBQ')}</span>
              <span class="text-[10px] font-mono text-cyan-400">${this.escapeHtml(lab.difficulty || 'Medium')}</span>
            </div>
            <h3 class="text-sm font-bold text-white">${this.escapeHtml(lab.title)}</h3>
            <p class="text-xs text-slate-300 whitespace-pre-line leading-relaxed">${this.escapeHtml(lab.scenario || '')}</p>
            ${Array.isArray(lab.tasks) ? `
              <ul class="space-y-1 pt-2 border-t border-slate-800">
                ${lab.tasks.map((t) => `<li class="text-xs font-mono text-emerald-300">&bull; ${this.escapeHtml(t.desc || '')}</li>`).join('')}
              </ul>
            ` : ''}
          </div>
        `).join('')}
      </div>
    `;
    this.showWorkbench('CompTIA Security+ PBQ Labs', 'Hands-On Performance-Based Scenarios', html);
  }

  // =========================================================================
  // 4. DRILLS: PORTS, ACRONYMS, FLASHCARDS (Sec+ & AWS)
  // =========================================================================
  openDrills(tab = 'ports') {
    const tabs = [
      ['ports', 'Ports & Protocols'],
      ['acronyms', 'SY0-701 Acronyms'],
      ['flashcards', 'Security+ Flashcards'],
      ['aws_flashcards', 'AWS Flashcards']
    ].map(([k, lbl]) => `
      <button onclick="window.certLabs.openDrills('${k}')"
        class="px-3 py-1.5 text-xs font-mono rounded border ${tab === k ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 font-bold' : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'}">
        ${lbl}
      </button>
    `).join('');

    let content = '';
    if (tab === 'ports') {
      const ports = typeof SECURITY_PORTS !== 'undefined' ? SECURITY_PORTS : [];
      content = `
        <input id="drill-filter" oninput="window.certLabs.filterDrillRows(this.value)" placeholder="Filter by port number, protocol, or name..."
          class="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono text-white">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-2 overflow-y-auto flex-1 pr-1">
          ${ports.map((p) => `
            <div data-drill-row class="p-3 rounded-lg bg-slate-950/80 border border-slate-800 text-xs">
              <div class="flex items-center justify-between font-mono">
                <span class="font-bold text-amber-400">${p.port} / ${p.protocol}</span>
                <span class="px-1.5 py-0.5 rounded text-[10px] ${p.secure ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'}">${p.secure ? 'SECURE' : 'PLAINTEXT'}</span>
              </div>
              <div class="font-bold text-white mt-1">${this.escapeHtml(p.name)}</div>
              <div class="text-slate-400 mt-0.5">${this.escapeHtml(p.description)}</div>
            </div>
          `).join('')}
        </div>
      `;
    } else if (tab === 'acronyms') {
      const list = typeof SECURITY_ACRONYMS !== 'undefined' ? SECURITY_ACRONYMS : [];
      content = `
        <input id="drill-filter" oninput="window.certLabs.filterDrillRows(this.value)" placeholder="Search ${list.length} Security+ acronyms (e.g. AAA, SIEM, SAML, PKI)..."
          class="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono text-white">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-2 overflow-y-auto flex-1 pr-1">
          ${list.slice(0, 120).map((a) => `
            <div data-drill-row class="p-3 rounded-lg bg-slate-950/80 border border-slate-800 text-xs">
              <div class="font-mono font-bold text-cyan-300">${this.escapeHtml(a.acronym)} <span class="text-slate-400 font-normal">— ${this.escapeHtml(a.term)}</span></div>
              <div class="text-slate-300 mt-1">${this.escapeHtml(a.definition || '')}</div>
            </div>
          `).join('')}
        </div>
      `;
    } else {
      const deck = tab === 'aws_flashcards'
        ? (Array.isArray(window.flashcards) ? window.flashcards : [])
        : (typeof SECURITY_FLASHCARDS !== 'undefined' ? SECURITY_FLASHCARDS : []);
      if (this.fcIndex >= deck.length) this.fcIndex = 0;
      const card = deck[this.fcIndex] || { front: 'No flashcards loaded', back: '' };
      content = `
        <div class="flex flex-col items-center justify-center flex-1 gap-4">
          <div class="text-xs font-mono text-slate-400">Card ${this.fcIndex + 1} of ${deck.length} · Click card to flip</div>
          <div onclick="window.certLabs.flipFlashcard('${tab}')"
            class="w-full max-w-2xl min-h-[240px] p-6 rounded-2xl bg-slate-950 border border-amber-500/40 cursor-pointer flex flex-col justify-center items-center text-center shadow-2xl hover:border-cyan-400 transition-all">
            <div class="text-[10px] font-mono uppercase text-amber-400 mb-3">${this.fcFlipped ? 'ANSWER / EXPLANATION' : 'PROMPT'}</div>
            <div class="text-sm md:text-base text-white whitespace-pre-line leading-relaxed">${this.escapeHtml(this.fcFlipped ? card.back : card.front)}</div>
          </div>
          <div class="flex items-center gap-3">
            <button onclick="window.certLabs.stepFlashcard(-1, '${tab}')" class="px-4 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-slate-200">Prev</button>
            <button onclick="window.certLabs.flipFlashcard('${tab}')" class="px-4 py-2 rounded-lg bg-amber-500/20 border border-amber-500/40 text-xs font-mono text-amber-300 font-bold">Flip Card</button>
            <button onclick="window.certLabs.stepFlashcard(1, '${tab}')" class="px-4 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-slate-200">Next</button>
          </div>
        </div>
      `;
    }

    this.showWorkbench('Active Recall & High-Yield Drills', 'Synced with Security+ & AWS Training Datasets', `
      <div class="flex flex-col h-full gap-3">
        <div class="flex flex-wrap gap-2 pb-2 border-b border-slate-800">${tabs}</div>
        ${content}
      </div>
    `);
  }

  filterDrillRows(query) {
    const q = (query || '').toLowerCase();
    document.querySelectorAll('[data-drill-row]').forEach((el) => {
      el.style.display = el.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
  }

  flipFlashcard(tab) {
    this.fcFlipped = !this.fcFlipped;
    this.openDrills(tab);
  }

  stepFlashcard(delta, tab) {
    this.fcFlipped = false;
    this.fcIndex = Math.max(0, this.fcIndex + delta);
    this.openDrills(tab);
  }

  // =========================================================================
  // 5. DUAL-SHELL COMMAND VAULT (data/commands.js)
  // =========================================================================
  openCommandVault() {
    const cmds = Array.isArray(window.DEFAULT_COMMANDS) ? window.DEFAULT_COMMANDS : [];
    const html = `
      <div class="flex flex-col h-full gap-3">
        <input oninput="window.certLabs.filterDrillRows(this.value)" placeholder="Search ${cmds.length} Linux Bash & PowerShell commands..."
          class="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono text-white">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 overflow-y-auto flex-1 pr-1">
          ${cmds.map((cmd) => `
            <div data-drill-row class="p-3.5 rounded-xl bg-slate-950/85 border border-slate-800 space-y-2 text-xs">
              <div class="flex items-center justify-between">
                <span class="font-bold text-white">${this.escapeHtml(cmd.title)}</span>
                <span class="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-slate-900 text-cyan-400">${this.escapeHtml(cmd.category || 'cli')}</span>
              </div>
              <p class="text-slate-400 text-[11px]">${this.escapeHtml(cmd.description || '')}</p>
              ${cmd.linux?.template ? `<div class="p-2 rounded bg-black/60 border border-emerald-500/20 font-mono text-[11px] text-emerald-300 overflow-x-auto"><span class="text-slate-500">BASH: </span>${this.escapeHtml(cmd.linux.template)}</div>` : ''}
              ${cmd.powershell?.template ? `<div class="p-2 rounded bg-black/60 border border-sky-500/20 font-mono text-[11px] text-sky-300 overflow-x-auto"><span class="text-slate-500">PS7:  </span>${this.escapeHtml(cmd.powershell.template)}</div>` : ''}
            </div>
          `).join('')}
        </div>
      </div>
    `;
    this.showWorkbench('Dual-Shell Command Vault', `${cmds.length} Curated RHEL Bash & PowerShell 7 Commands`, html);
  }

  // =========================================================================
  // 6. LIVE MARKDOWN STUDY GUIDE & MOCK EXAM READER (/api/doc)
  // =========================================================================
  async openDoc(docPath, title = 'Study Document', extraDocs = []) {
    const switcher = Array.isArray(extraDocs) && extraDocs.length > 0 ? `
      <div class="flex flex-wrap gap-1.5 pb-2 border-b border-slate-800">
        <button onclick="window.certLabs.openDoc('${docPath}', '${this.escapeHtml(title)}', [])"
          class="px-2.5 py-1 text-[11px] font-mono rounded bg-amber-500/20 border border-amber-500/40 text-amber-300">Primary Doc</button>
        ${extraDocs.map((d) => `
          <button onclick="window.certLabs.openDoc('${d.path}', '${this.escapeHtml(d.label)}', [])"
            class="px-2.5 py-1 text-[11px] font-mono rounded bg-slate-900 border border-slate-700 text-slate-300 hover:border-cyan-400">${this.escapeHtml(d.label)}</button>
        `).join('')}
      </div>
    ` : '';

    this.showWorkbench(title, docPath, `${switcher}<div id="doc-viewer-box" class="flex-1 overflow-y-auto p-4 rounded-xl bg-slate-950/90 border border-slate-800 font-mono text-xs text-slate-200 whitespace-pre-wrap leading-relaxed select-text">Loading ${this.escapeHtml(docPath)}...</div>`);

    try {
      const res = await fetch(`${this.apiBase}/api/doc?path=${encodeURIComponent(docPath)}`);
      const data = await res.json();
      const box = document.getElementById('doc-viewer-box');
      if (box) {
        box.textContent = data.content || data.error || 'Document empty.';
      }
    } catch {
      const box = document.getElementById('doc-viewer-box');
      if (box) box.textContent = 'Start cert_studio_server.py (port 8890) to stream live project study guides.';
    }
  }

  openWebAppLauncher(exhibit, wing) {
    const appUrl = `${this.apiBase}/projects/${encodeURI(exhibit.appPath)}`;
    const html = `
      <div class="flex flex-col h-full gap-3">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
          <div class="text-xs font-mono text-slate-400">Embedded Live Project: <span class="text-cyan-300">${this.escapeHtml(exhibit.appPath)}</span></div>
          <div class="flex gap-2">
            ${exhibit.docPath ? `<button onclick="window.certLabs.openDoc('${exhibit.docPath}', '${this.escapeHtml(exhibit.title)}')" class="px-3 py-1 text-xs font-mono rounded bg-slate-900 border border-slate-700 text-slate-300 hover:text-white">Read Docs</button>` : ''}
            <a href="${appUrl}" target="_blank" class="px-3 py-1 text-xs font-mono font-bold rounded bg-amber-500/20 border border-amber-500/40 text-amber-300 hover:bg-amber-500 hover:text-black">Open Full Tab</a>
          </div>
        </div>
        <iframe src="${appUrl}" class="w-full flex-1 rounded-xl border border-slate-800 bg-slate-950"></iframe>
      </div>
    `;
    this.showWorkbench(exhibit.title, wing?.title || 'Project Web App', html);
  }

  // =========================================================================
  // 7. GRAND CERTIFICATION ARCHIVE MODAL ([L] to toggle, [/] to search)
  // =========================================================================
  toggleArchive() {
    const modal = document.getElementById('archive-modal');
    if (!modal) return;
    if (modal.classList.contains('hidden')) {
      this.openArchive();
    } else {
      this.closeArchive();
    }
  }

  openArchive() {
    const modal = document.getElementById('archive-modal');
    if (!modal) return;
    modal.classList.remove('hidden');
    const search = document.getElementById('archive-search');
    if (search) search.value = '';
    this.renderArchiveGrid('');
  }

  closeArchive() {
    const modal = document.getElementById('archive-modal');
    if (modal) modal.classList.add('hidden');
  }

  renderArchiveGrid(query = '') {
    const grid = document.getElementById('archive-grid');
    if (!grid) return;
    const q = (query || '').trim().toLowerCase();
    const wings = window.CERT_STUDIO_WINGS || [];
    const cards = [];

    wings.forEach((wing) => {
      wing.exhibits.forEach((ex) => {
        const hay = `${wing.title} ${wing.platform} ${ex.title} ${ex.subtitle} ${ex.badge} ${ex.projectFolder}`.toLowerCase();
        if (!q || hay.includes(q)) {
          cards.push({ ex, wing });
        }
      });
    });

    const countEl = document.getElementById('archive-count-label');
    if (countEl) countEl.textContent = `${cards.length} Modules Across ${wings.length} Wings · L to toggle · / to search · Esc to close`;

    grid.innerHTML = cards.map(({ ex, wing }) => `
      <div class="p-3.5 rounded-xl matte-card flex flex-col justify-between gap-2.5">
        <div>
          <div class="flex items-center justify-between text-[10px] font-mono">
            <span style="color:${wing.accentHex}" class="font-bold">${this.escapeHtml(wing.shortName)}</span>
            <span class="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-amber-300">${this.escapeHtml(ex.badge)}</span>
          </div>
          <div class="text-sm font-bold text-white mt-1.5">${this.escapeHtml(ex.title)}</div>
          <div class="text-[11px] font-mono text-slate-400 mt-0.5">${this.escapeHtml(ex.subtitle)}</div>
        </div>
        <div class="flex items-center gap-2 pt-2 border-t border-slate-800/80">
          <button onclick="window.certLabs.launchArchiveItem('${wing.id}', '${ex.id}')"
            class="flex-1 py-1.5 px-2.5 rounded bg-amber-500/20 border border-amber-500/40 text-amber-300 hover:bg-amber-500 hover:text-black font-mono text-[11px] font-bold transition-colors">
            Launch Lab
          </button>
          <button onclick="window.certLabs.closeArchive(); window.studioEngine?.transitionToDirectorCam('${wing.id}')"
            class="py-1.5 px-2.5 rounded bg-slate-900 border border-slate-700 text-slate-300 hover:text-white font-mono text-[11px]">
            Visit Wing
          </button>
        </div>
      </div>
    `).join('');
  }

  launchArchiveItem(wingId, exhibitId) {
    const wing = (window.CERT_STUDIO_WINGS || []).find((w) => w.id === wingId);
    const ex = wing?.exhibits.find((e) => e.id === exhibitId);
    if (ex && wing) this.openExhibit(ex, wing);
  }

  escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}

window.CertStudioLabs = CertStudioLabs;
