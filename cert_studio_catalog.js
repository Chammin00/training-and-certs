/**
 * Antigravity 3D Certification & Training Studio — Master Project & Lab Catalog
 * Maps all certification & training projects in G:\My Drive\Antigravity\Projects
 * into 7 dedicated 3D architectural wings, complete with terminals, labs, exams, and study docs.
 */

window.CERT_STUDIO_WINGS = [
  {
    id: 'rhcsa',
    key: '1',
    shortName: 'RHCSA EX200',
    title: 'Red Hat RHCSA (EX200) Vault',
    platform: 'RHEL 9 / 10',
    track: 'Enterprise Linux Administration',
    axis: 'Z_NEG',
    origin: [0, 0, -25],
    rotY: 0,
    accentColor: 0xee0000,
    accentHex: '#ee0000',
    carpetColor: 0x240b0e,
    runnerTrim: 0xf59e0b,
    folder: 'RHCSA Exam200',
    podium: { type: 'server_rack', label: 'RHEL 9 LIVE LAB', color: 0xee0000, pos: [0, 0, -42] },
    defaultTerminal: 'rhel',
    exhibits: [
      {
        id: 'rhcsa-terminal-lab',
        title: 'RHCSA EX200 Interactive Terminal & Quests',
        subtitle: '25+ Graded RHEL 9 Hands-On Labs',
        type: 'terminal',
        terminalProfile: 'rhel',
        badge: 'TERMINAL LAB',
        projectFolder: 'RHCSA Exam200',
        wall: 'left',
        offset: -12,
        description: 'Live interactive RHEL 9 Bash terminal wired to all 25+ RHCSA EX200 Quest Scenarios (LVM, SELinux, firewalld, Podman, systemd, autofs, chrony, rd.break, ACLs).'
      },
      {
        id: 'rhcsa-standalone-app',
        title: 'RHCSA Terminal Practice App',
        subtitle: 'Full Project Web Simulator',
        type: 'webapp',
        appPath: 'RHCSA Exam200/RHCSA_Terminal_Practice.html',
        badge: 'WEB APP',
        projectFolder: 'RHCSA Exam200',
        wall: 'right',
        offset: -16,
        description: 'Launch your standalone RHCSA_Terminal_Practice.html web simulator directly inside the browser or new tab.'
      },
      {
        id: 'rhcsa-study-guide',
        title: 'RHCSA EX200 Master Study Guide',
        subtitle: 'RHCSA_EX200_Study_Guide.md',
        type: 'doc',
        docPath: 'RHCSA Exam200/RHCSA_EX200_Study_Guide.md',
        badge: 'STUDY GUIDE',
        projectFolder: 'RHCSA Exam200',
        wall: 'left',
        offset: -22,
        description: 'Complete Red Hat Certified System Administrator EX200 domain breakdown, commands, and exam objectives.'
      },
      {
        id: 'rhcsa-mock-exam',
        title: 'RHCSA v10 & v9 Complete Mock Exams',
        subtitle: 'Timed Lab Tasks & Answer Keys',
        type: 'doc',
        docPath: 'RHCSA Exam200/RHCSA_V10_Complete_Mock_Exam.md',
        extraDocs: [
          { label: 'V10 Solutions', path: 'RHCSA Exam200/RHCSA_V10_Complete_Exam_Solutions.md' },
          { label: 'EX200 Mock Exam', path: 'RHCSA Exam200/RHCSA_Mock_Exam.md' },
          { label: 'EX200 Answer Key', path: 'RHCSA Exam200/RHCSA_Mock_Exam_Answer_Key.md' }
        ],
        badge: 'MOCK EXAM',
        projectFolder: 'RHCSA Exam200',
        wall: 'right',
        offset: -26,
        description: 'Full-length RHCSA mock exams with step-by-step verification and solution keys.'
      },
      {
        id: 'rhcsa-scenarios',
        title: 'RHCSA Practice Scenarios & Lab Setup',
        subtitle: 'Real-World Admin Troubleshooting',
        type: 'doc',
        docPath: 'RHCSA Exam200/RHCSA_Practice_Scenarios.md',
        extraDocs: [
          { label: 'Lab Environment Setup', path: 'RHCSA Exam200/RHCSA_Lab_Setup.md' }
        ],
        badge: 'SCENARIOS',
        projectFolder: 'RHCSA Exam200',
        wall: 'left',
        offset: -32,
        description: 'Deep troubleshooting scenarios covering boot recovery, storage resizing, SELinux booleans, and network teaming.'
      },
      {
        id: 'rhcsa-quiz',
        title: 'RHEL & Linux Quick Exam Drill',
        subtitle: 'Interactive Multiple-Choice Check',
        type: 'exam',
        examTrack: 'rhcsa',
        badge: 'EXAM DRILL',
        projectFolder: 'RHCSA Exam200',
        wall: 'right',
        offset: -36,
        description: 'Rapid-fire RHCSA EX200 conceptual and command-flag verification quiz.'
      }
    ]
  },
  {
    id: 'security_plus',
    key: '2',
    shortName: 'Security+',
    title: 'CompTIA Security+ (SY0-701) Wing',
    platform: 'SY0-701',
    track: 'Cybersecurity & Infrastructure',
    axis: 'X_POS',
    origin: [25, 0, 0],
    rotY: -Math.PI / 2,
    accentColor: 0xd4af37,
    accentHex: '#d4af37',
    carpetColor: 0x241d08,
    runnerTrim: 0x00f3ff,
    folder: 'comptia exam simulator',
    podium: { type: 'shield_core', label: 'SY0-701 SIMULATOR', color: 0xd4af37, pos: [42, 0, 0] },
    defaultTerminal: 'secops',
    exhibits: [
      {
        id: 'secplus-pbq-labs',
        title: 'Security+ PBQ & Hardening Labs',
        subtitle: 'Hands-On Performance-Based Questions',
        type: 'pbq',
        badge: 'PBQ LABS',
        projectFolder: 'comptia exam simulator',
        wall: 'left',
        offset: 13,
        description: 'Interactive SY0-701 PBQs including Linux server hardening terminal lab, UFW firewall configuration, ACL rules, and incident response.'
      },
      {
        id: 'secplus-exam',
        title: 'Security+ SY0-701 Exam Simulator',
        subtitle: 'Timed 5-Domain Practice Exam',
        type: 'exam',
        examTrack: 'secplus',
        badge: 'EXAM SIM',
        projectFolder: 'comptia exam simulator',
        wall: 'right',
        offset: 17,
        description: 'Full timed exam simulation across all 5 CompTIA SY0-701 domains with instant rationales and domain scoring.'
      },
      {
        id: 'secplus-ports-acronyms',
        title: 'Ports, Protocols & Acronyms Trainer',
        subtitle: 'High-Yield SY0-701 Lookup & Drills',
        type: 'drills',
        drillTab: 'ports',
        badge: 'DRILL LAB',
        projectFolder: 'comptia exam simulator',
        wall: 'left',
        offset: 23,
        description: 'Interactive filterable Ports & Protocols reference and complete SY0-701 Acronyms trainer synced with your Security+ dataset.'
      },
      {
        id: 'secplus-flashcards',
        title: 'Security+ 3D Flashcards & Cheatsheet',
        subtitle: 'Active Recall & Rapid Cramming',
        type: 'drills',
        drillTab: 'flashcards',
        badge: 'FLASHCARDS',
        projectFolder: 'comptia exam simulator',
        wall: 'right',
        offset: 28,
        description: 'Flip-card active recall deck covering cryptography, threats, architecture, operations, and governance.'
      },
      {
        id: 'secplus-webapp',
        title: 'Full CompTIA Exam Simulator Suite',
        subtitle: 'comptia exam simulator/index.html',
        type: 'webapp',
        appPath: 'comptia exam simulator/index.html',
        badge: 'WEB APP',
        projectFolder: 'comptia exam simulator',
        wall: 'left',
        offset: 34,
        description: 'Launch your full CompTIA Security+ SY0-701 Simulator web app with all 5 PDF mock exams and diagnostic tools.'
      }
    ]
  },
  {
    id: 'aws_cloud',
    key: '3',
    shortName: 'AWS & Arch',
    title: 'AWS Cloud & Architecture Wing',
    platform: 'CLF-C02 / SAA',
    track: 'Cloud Architecture & Systems',
    axis: 'X_NEG',
    origin: [-25, 0, 0],
    rotY: Math.PI / 2,
    accentColor: 0xff9900,
    accentHex: '#ff9900',
    carpetColor: 0x241706,
    runnerTrim: 0x38bdf8,
    folder: 'aws',
    podium: { type: 'cloud_node', label: 'AWS CLOUD LAB', color: 0xff9900, pos: [-42, 0, 0] },
    defaultTerminal: 'aws',
    exhibits: [
      {
        id: 'aws-cli-terminal',
        title: 'AWS CLI & IAM Sandbox Terminal',
        subtitle: 'aws s3, ec2, iam, vpc, lambda Labs',
        type: 'terminal',
        terminalProfile: 'aws',
        badge: 'AWS CLI LAB',
        projectFolder: 'aws',
        wall: 'left',
        offset: -13,
        description: 'Practice real AWS CLI commands: S3 bucket policies, EC2 instance launch/describe, IAM least-privilege roles, VPC subnets, and CloudFormation.'
      },
      {
        id: 'aws-exam-sim',
        title: 'AWS CLF-C02 Practice Exam Bank',
        subtitle: 'Full 4-Domain Graded Simulator',
        type: 'exam',
        examTrack: 'aws',
        badge: 'EXAM SIM',
        projectFolder: 'aws',
        wall: 'right',
        offset: -17,
        description: 'Interactive AWS Certified Cloud Practitioner (CLF-C02) exam simulator powered by your complete aws_questions.js bank.'
      },
      {
        id: 'aws-flashcards',
        title: 'AWS Services Flashcards & Matching',
        subtitle: 'Active Recall + Matching Game',
        type: 'drills',
        drillTab: 'aws_flashcards',
        badge: 'FLASHCARDS',
        projectFolder: 'aws',
        wall: 'left',
        offset: -23,
        description: 'Master AWS service mappings, pricing models, and the Well-Architected Framework.'
      },
      {
        id: 'aws-domain-guides',
        title: 'AWS 4-Domain Study Guides & SkillBuilder',
        subtitle: 'Cloud Concepts, Security, Tech, Billing',
        type: 'doc',
        docPath: 'aws/skillbuilder-exam-prep-study-guide.md',
        extraDocs: [
          { label: 'Domain 1: Cloud Concepts', path: 'aws/01-domain-1-cloud-concepts.md' },
          { label: 'Domain 2: Security & Compliance', path: 'aws/02-domain-2-security-and-compliance.md' },
          { label: 'Domain 3: Technology & Services', path: 'aws/03-domain-3-technology-and-services.md' },
          { label: 'Domain 4: Billing & Support', path: 'aws/04-domain-4-billing-pricing-support.md' }
        ],
        badge: 'STUDY DOCS',
        projectFolder: 'aws',
        wall: 'right',
        offset: -28,
        description: 'All four AWS CLF-C02 domain guides and the comprehensive SkillBuilder exam prep handbook.'
      },
      {
        id: 'aws-arch-blueprint',
        title: 'Production Cloud & Project Architecture',
        subtitle: 'aws + architect Blueprints',
        type: 'webapp',
        appPath: 'aws/clf-c02-matching-game.html',
        docPath: 'architect/ALL_PROJECTS_ARCHITECTURE.md',
        badge: 'ARCHITECTURE',
        projectFolder: 'architect',
        wall: 'left',
        offset: -34,
        description: 'Launch the CLF-C02 Matching Game, Production Architecture visualizer, and All Projects Architecture blueprint.'
      }
    ]
  },
  {
    id: 'containers',
    key: '4',
    shortName: 'OpenShift/Docker',
    title: 'OpenShift (EX280) & Docker Wing',
    platform: 'DO180 / EX280',
    track: 'Containers & Kubernetes',
    axis: 'Z_POS',
    origin: [0, 0, 25],
    rotY: Math.PI,
    accentColor: 0x0ea5e9,
    accentHex: '#0ea5e9',
    carpetColor: 0x071b2b,
    runnerTrim: 0xef4444,
    folder: 'openshift',
    podium: { type: 'container_cluster', label: 'OC / DOCKER LAB', color: 0x0ea5e9, pos: [0, 0, 42] },
    defaultTerminal: 'openshift',
    exhibits: [
      {
        id: 'oc-docker-terminal',
        title: 'OpenShift (oc) & Docker Terminal Lab',
        subtitle: 'Cluster RBAC, SCCs, Routes, Compose',
        type: 'terminal',
        terminalProfile: 'openshift',
        badge: 'CLUSTER LAB',
        projectFolder: 'openshift',
        wall: 'left',
        offset: 13,
        description: 'Hands-on OpenShift 4 & Docker CLI lab: oc login, oc new-project, oc adm policy, SCC troubleshooting, Routes, PVCs, and docker compose.'
      },
      {
        id: 'ex280-mock',
        title: 'EX280 Mock Exam & Admin Drills',
        subtitle: '04-mock-exams-and-drills/01-ex280-mock-exam.md',
        type: 'doc',
        docPath: 'openshift/04-mock-exams-and-drills/01-ex280-mock-exam.md',
        extraDocs: [
          { label: '01 Projects & Multitenancy', path: 'openshift/02-openshift-admin-do280/01-projects-and-multitenancy.md' },
          { label: '02 Auth & RBAC', path: 'openshift/02-openshift-admin-do280/02-authentication-and-rbac.md' },
          { label: '03 Security Context Constraints', path: 'openshift/02-openshift-admin-do280/03-security-context-constraints.md' },
          { label: '04 Services & Routes', path: 'openshift/02-openshift-admin-do280/04-services-and-routes.md' },
          { label: '05 Persistent Storage', path: 'openshift/02-openshift-admin-do280/05-persistent-storage.md' },
          { label: '06 Troubleshooting', path: 'openshift/02-openshift-admin-do280/06-troubleshooting-and-diagnostics.md' }
        ],
        badge: 'EX280 DOCS',
        projectFolder: 'openshift',
        wall: 'right',
        offset: 18,
        description: 'Full DO280/EX280 Red Hat OpenShift Administration curriculum, RBAC, SCCs, Routes, Storage, and Mock Exam.'
      },
      {
        id: 'do180-containers',
        title: 'DO180 Linux Containers & Docker Compose',
        subtitle: 'Container Architecture & Test Suite',
        type: 'doc',
        docPath: 'openshift/01-linux-containers-do180/01-container-architecture.md',
        extraDocs: [
          { label: 'Docker Project README', path: 'docker/README.md' },
          { label: 'docker-compose.yml', path: 'docker/docker-compose.yml' },
          { label: 'OpenShift Env Setup', path: 'openshift/00-getting-started/01-environment-setup.md' }
        ],
        badge: 'DOCKER / DO180',
        projectFolder: 'docker',
        wall: 'left',
        offset: 25,
        description: 'Container fundamentals, Podman/Docker workflows, compose stacks, and workstation setup scripts.'
      },
      {
        id: 'ex280-exam-drill',
        title: 'OpenShift & Docker Exam Drill',
        subtitle: 'Graded Orchestration Scenarios',
        type: 'exam',
        examTrack: 'openshift',
        badge: 'EXAM DRILL',
        projectFolder: 'openshift',
        wall: 'right',
        offset: 31,
        description: 'Test your OpenShift EX280 & Docker knowledge on RBAC, SCCs, Routes, ConfigMaps, and Kubernetes networking.'
      }
    ]
  },
  {
    id: 'scripting',
    key: '5',
    shortName: 'Scripting/CLI',
    title: 'Enterprise Scripting & Command Vault',
    platform: 'Bash + PS7',
    track: 'Automation & Systems Engineering',
    axis: 'NW_BRANCH',
    origin: [-22, 0, -26],
    rotY: 0,
    accentColor: 0x10b981,
    accentHex: '#10b981',
    carpetColor: 0x062119,
    runnerTrim: 0x38bdf8,
    folder: 'Scripting',
    podium: { type: 'dual_console', label: 'BASH / PS7 LAB', color: 0x10b981, pos: [-22, 0, -42] },
    defaultTerminal: 'powershell',
    exhibits: [
      {
        id: 'dual-shell-lab',
        title: 'Dual-Shell Scripting Lab (Bash & PS7)',
        subtitle: 'RHEL Automation + PowerShell 7 Challenges',
        type: 'terminal',
        terminalProfile: 'powershell',
        badge: 'DUAL SHELL',
        projectFolder: 'Scripting',
        wall: 'left',
        offset: -14,
        description: 'Switch seamlessly between RHEL Bash and PowerShell 7 to solve production automation labs with real-time validation.'
      },
      {
        id: 'command-vault',
        title: 'Enterprise Command Helper Vault',
        subtitle: 'Linux & PowerShell Cross-Reference',
        type: 'commands',
        badge: 'CLI VAULT',
        projectFolder: 'command helper',
        wall: 'right',
        offset: -19,
        description: 'Searchable 51KB dual-shell command library from your command helper project with live parameter substitution and Send-to-Terminal.'
      },
      {
        id: 'scripting-webapp',
        title: 'Scripting Practice Studio GUI',
        subtitle: 'Scripting/webpage/index.html',
        type: 'webapp',
        appPath: 'Scripting/webpage/index.html',
        badge: 'WEB APP',
        projectFolder: 'Scripting',
        wall: 'left',
        offset: -26,
        description: 'Open your standalone Scripting Practice web studio and PowerShell/Bash test runners.'
      },
      {
        id: 'command-helper-app',
        title: 'Command Helper Standalone App',
        subtitle: 'command helper/index.html',
        type: 'webapp',
        appPath: 'command helper/index.html',
        docPath: 'Scripting/README.md',
        badge: 'CLI APP',
        projectFolder: 'command helper',
        wall: 'right',
        offset: -32,
        description: 'Launch the standalone Command Helper web interface or read the Scripting curriculum README.'
      }
    ]
  },
  {
    id: 'cyber_ops',
    key: '6',
    shortName: 'Cyber & SOC',
    title: 'Cyber Defense, VulnGuard & SOC Wing',
    platform: 'SOC / SIEM',
    track: 'Defensive Security & Forensics',
    axis: 'SW_BRANCH',
    origin: [-22, 0, 26],
    rotY: Math.PI,
    accentColor: 0xf43f5e,
    accentHex: '#f43f5e',
    carpetColor: 0x260914,
    runnerTrim: 0xa855f7,
    folder: 'ai defense',
    podium: { type: 'soc_radar', label: 'SOC FORENSICS', color: 0xf43f5e, pos: [-22, 0, 42] },
    defaultTerminal: 'secops',
    exhibits: [
      {
        id: 'soc-terminal-lab',
        title: 'SOC Incident Response & SIEM Terminal',
        subtitle: 'nmap, ss, journalctl, Get-WinEvent, CVE Triage',
        type: 'terminal',
        terminalProfile: 'secops',
        badge: 'SOC LAB',
        projectFolder: 'ai defense',
        wall: 'left',
        offset: 14,
        description: 'Hands-on blue-team forensics terminal: hunt suspicious listeners, audit Windows Event logs, triage CVEs, and contain threats.'
      },
      {
        id: 'ai-defense-app',
        title: 'AI Defense Platform',
        subtitle: 'ai defense/index.html & Threat Docs',
        type: 'webapp',
        appPath: 'ai defense/index.html',
        docPath: 'ai defense/README.md',
        badge: 'AI DEFENSE',
        projectFolder: 'ai defense',
        wall: 'right',
        offset: 19,
        description: 'Explore your AI Defense Platform for prompt-injection defense, LLM security posture, and telemetry monitoring.'
      },
      {
        id: 'vulnguard-project',
        title: 'VulnGuard Vulnerability Management',
        subtitle: 'CVE Scanning, Assets & Remediation',
        type: 'doc',
        docPath: 'vulnerability management/README.md',
        extraDocs: [
          { label: 'MY Security README', path: 'MY Security/README.md' },
          { label: 'Get-SecurityStatus.ps1', path: 'MY Security/Get-SecurityStatus.ps1' }
        ],
        badge: 'VULNGUARD',
        projectFolder: 'vulnerability management',
        wall: 'left',
        offset: 26,
        description: 'Full documentation and scripts for your .NET VulnGuard scanner and MY Security posture dashboard.'
      },
      {
        id: 'my-security-app',
        title: 'MY Security Command Dashboard',
        subtitle: 'MY Security/wwwroot/index.html',
        type: 'webapp',
        appPath: 'MY Security/wwwroot/index.html',
        badge: 'SEC OPS',
        projectFolder: 'MY Security',
        wall: 'right',
        offset: 32,
        description: 'Launch the MY Security web dashboard and inspect Windows Event Viewer & McAfee remediation scripts.'
      }
    ]
  },
  {
    id: 'training_hq',
    key: '7',
    shortName: 'Cert HQ & AI',
    title: 'Cert Training HQ, Azure & AI Lab',
    platform: 'Cram / Azure / AI',
    track: 'Curriculum, Cloud & AI Models',
    axis: 'NE_BRANCH',
    origin: [22, 0, -26],
    rotY: 0,
    accentColor: 0xa855f7,
    accentHex: '#a855f7',
    carpetColor: 0x1b0d2e,
    runnerTrim: 0x10b981,
    folder: 'Cert Training Guide',
    podium: { type: 'ai_monolith', label: 'AI & CERT HQ', color: 0xa855f7, pos: [22, 0, -42] },
    defaultTerminal: 'azure_ai',
    exhibits: [
      {
        id: 'cert-training-guide',
        title: '30-Day Cert Training Guide & Cram Exam',
        subtitle: 'DAILY_TRAINING_GUIDE.md & Live App',
        type: 'doc',
        docPath: 'Cert Training Guide/DAILY_TRAINING_GUIDE.md',
        extraDocs: [
          { label: 'Cram Exam Integration Map', path: 'Cert Training Guide/CRAM_EXAM_INTEGRATION_MAP.md' },
          { label: 'Cert Guide README', path: 'Cert Training Guide/README.md' }
        ],
        badge: '30-DAY PLAN',
        projectFolder: 'Cert Training Guide',
        wall: 'left',
        offset: -14,
        description: 'Your structured 30-day certification roadmap integrating Cram Exam TV, Security+, RHCSA, Scripting, and OpenShift.'
      },
      {
        id: 'cram-exam-app',
        title: 'Cram Exam TV Live Companion App',
        subtitle: 'Cert Training Guide/index.html',
        type: 'webapp',
        appPath: 'Cert Training Guide/index.html',
        badge: 'LIVE COMPANION',
        projectFolder: 'Cert Training Guide',
        wall: 'right',
        offset: -19,
        description: 'Launch the Cram Exam TV Live Companion web environment with scheduled study watch sessions.'
      },
      {
        id: 'azure-ai-terminal',
        title: 'Azure CLI (az) & Ollama AI Model Lab',
        subtitle: 'AZ-900 / AZ-104 + Modelfile Training',
        type: 'terminal',
        terminalProfile: 'azure_ai',
        badge: 'AZURE / AI LAB',
        projectFolder: 'How to train your AI',
        wall: 'left',
        offset: -26,
        description: 'Practice Microsoft Azure CLI (az group, az vm, az aks, az ad) alongside local AI model building (ollama create, Modelfile, dataset eval).'
      },
      {
        id: 'learning-hall-app',
        title: 'Centralized 3D Learning Hall & AI Docs',
        subtitle: 'baselines/learning-hall + How to train your AI',
        type: 'webapp',
        appPath: 'baselines/learning-hall/index.html',
        docPath: 'How to train your AI/README.md',
        badge: 'LEARNING HALL',
        projectFolder: 'baselines/learning-hall',
        wall: 'right',
        offset: -32,
        description: 'Jump directly into the Centralized 3D Learning Hall or inspect your AI training Modelfiles and datasets.'
      }
    ]
  }
];
