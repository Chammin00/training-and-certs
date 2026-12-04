#!/usr/bin/env python3
"""
Antigravity 3D Certification & Training Studio — Local Backend Server
Serves the 3D Studio on http://127.0.0.1:8890 and provides live REST APIs for:
  - /api/health         : Server telemetry & workspace discovery
  - /api/projects       : Live scan of certification & training project folders
  - /api/doc?path=...   : Read real Markdown/text study guides & mock exams from Projects
  - /api/open-folder    : Open any training project folder in Windows Explorer
  - /api/launch-app     : Open a local project HTML app or script
  - /api/progress       : GET/POST persistent XP, completed labs, and exam scores
  - /api/exec-safe      : Execute safe, read-only local diagnostic/practice checks
"""

import argparse
import http.server
import json
import os
import socketserver
import subprocess
import sys
import urllib.parse
import webbrowser
from datetime import datetime
from pathlib import Path

STUDIO_DIR = Path(__file__).resolve().parent
PROJECTS_ROOT = STUDIO_DIR.parent
PROGRESS_FILE = STUDIO_DIR / "studio_progress.json"

ALLOWED_DOC_EXTS = {".md", ".txt", ".yml", ".yaml", ".ps1", ".sh", ".json", ".dockerfile"}
ALLOWED_LAUNCH_EXTS = {".html", ".htm", ".pdf", ".md"}

DEFAULT_PROGRESS = {
    "xp": 0,
    "completedLabs": [],
    "completedQuests": [],
    "examHistory": [],
    "lastUpdated": None,
}


def load_progress():
    if PROGRESS_FILE.exists():
        try:
            return json.loads(PROGRESS_FILE.read_text(encoding="utf-8"))
        except Exception:
            pass
    return dict(DEFAULT_PROGRESS)


def save_progress(data):
    data["lastUpdated"] = datetime.now().isoformat(timespec="seconds")
    PROGRESS_FILE.write_text(json.dumps(data, indent=2), encoding="utf-8")
    return data


def is_within_projects(target: Path) -> bool:
    try:
        resolved = target.resolve()
        root_resolved = PROJECTS_ROOT.resolve()
        return resolved == root_resolved or root_resolved in resolved.parents
    except Exception:
        return False


def scan_training_projects():
    tracked = [
        ("RHCSA Exam200", "rhcsa", "Red Hat RHCSA EX200"),
        ("comptia exam simulator", "security_plus", "CompTIA Security+ SY0-701"),
        ("aws", "aws_cloud", "AWS Cloud & Architecture"),
        ("architect", "aws_cloud", "Systems Architecture"),
        ("openshift", "containers", "Red Hat OpenShift EX280"),
        ("docker", "containers", "Docker Containers"),
        ("Scripting", "scripting", "RHEL Bash & PowerShell 7"),
        ("command helper", "scripting", "Dual-Shell Command Helper"),
        ("ai defense", "cyber_ops", "AI Defense Platform"),
        ("vulnerability management", "cyber_ops", "VulnGuard Manager"),
        ("MY Security", "cyber_ops", "MY Security Command"),
        ("windows event viewer", "cyber_ops", "Windows SIEM Forensics"),
        ("reverse engineer applications", "cyber_ops", "Reverse Engineering"),
        ("Cert Training Guide", "training_hq", "Cert Training Guide & Cram Exam"),
        ("How to train your AI", "training_hq", "AI Model Training Lab"),
        ("azure", "training_hq", "Microsoft Azure Lab"),
        ("baselines/learning-hall", "training_hq", "Centralized Learning Hall"),
    ]
    results = []
    for rel, wing, label in tracked:
        p = PROJECTS_ROOT / rel
        if p.exists():
            files = []
            try:
                for item in sorted(p.iterdir()):
                    if item.is_file() and not item.name.startswith("."):
                        files.append({
                            "name": item.name,
                            "relPath": f"{rel}/{item.name}".replace("\\", "/"),
                            "ext": item.suffix.lower(),
                            "size": item.stat().st_size,
                        })
            except Exception:
                pass
            results.append({
                "id": rel.lower().replace(" ", "_").replace("/", "_"),
                "name": label,
                "folder": rel,
                "absPath": str(p),
                "wing": wing,
                "exists": True,
                "fileCount": len(files),
                "files": files[:40],
            })
    return results


class CertStudioHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(STUDIO_DIR), **kwargs)

    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def send_json(self, payload, status=200):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        qs = urllib.parse.parse_qs(parsed.query)

        if path == "/api/health":
            self.send_json({
                "status": "online",
                "studio": "Antigravity 3D Certification & Training Studio",
                "projectsRoot": str(PROJECTS_ROOT),
                "time": datetime.now().isoformat(timespec="seconds"),
            })
            return

        if path == "/api/projects":
            self.send_json({"projects": scan_training_projects()})
            return

        if path == "/api/progress":
            self.send_json(load_progress())
            return

        if path == "/api/doc":
            rel = qs.get("path", [""])[0].strip()
            if not rel:
                self.send_json({"error": "Missing path parameter"}, 400)
                return
            target = (PROJECTS_ROOT / rel).resolve()
            if not is_within_projects(target) or not target.is_file():
                self.send_json({"error": "Document not found or outside workspace"}, 404)
                return
            if target.suffix.lower() not in ALLOWED_DOC_EXTS:
                self.send_json({"error": f"Unsupported doc type: {target.suffix}"}, 400)
                return
            try:
                content = target.read_text(encoding="utf-8", errors="replace")
                if len(content) > 120_000:
                    content = content[:120_000] + "\n\n... [truncated for viewer performance]"
                self.send_json({
                    "path": rel,
                    "name": target.name,
                    "content": content,
                    "size": target.stat().st_size,
                })
            except Exception as e:
                self.send_json({"error": str(e)}, 500)
            return

        # Serve local project HTML apps via /projects/<relpath>
        if path.startswith("/projects/"):
            rel = urllib.parse.unquote(path[len("/projects/"):])
            target = (PROJECTS_ROOT / rel).resolve()
            if is_within_projects(target) and target.is_file():
                ctype = self.guess_type(str(target))
                try:
                    data = target.read_bytes()
                    self.send_response(200)
                    self.send_header("Content-Type", ctype)
                    self.send_header("Content-Length", str(len(data)))
                    self.end_headers()
                    self.wfile.write(data)
                    return
                except Exception as e:
                    self.send_json({"error": str(e)}, 500)
                    return
            self.send_json({"error": "Project asset not found"}, 404)
            return

        super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        length = int(self.headers.get("Content-Length", "0") or 0)
        raw = self.rfile.read(length) if length > 0 else b"{}"
        try:
            body = json.loads(raw.decode("utf-8"))
        except Exception:
            body = {}

        if parsed.path == "/api/progress":
            current = load_progress()
            if "xp" in body:
                current["xp"] = int(body["xp"])
            if "completedLabs" in body and isinstance(body["completedLabs"], list):
                current["completedLabs"] = body["completedLabs"]
            if "completedQuests" in body and isinstance(body["completedQuests"], list):
                current["completedQuests"] = body["completedQuests"]
            if "examHistory" in body and isinstance(body["examHistory"], list):
                current["examHistory"] = body["examHistory"][-30:]
            self.send_json(save_progress(current))
            return

        if parsed.path == "/api/open-folder":
            rel = body.get("path", "").strip()
            target = (PROJECTS_ROOT / rel) if rel and not os.path.isabs(rel) else Path(rel or PROJECTS_ROOT)
            if not is_within_projects(target) or not target.exists():
                self.send_json({"error": "Folder not found or outside workspace"}, 404)
                return
            try:
                if sys.platform == "win32":
                    os.startfile(str(target))
                self.send_json({"ok": True, "opened": str(target)})
            except Exception as e:
                self.send_json({"error": str(e)}, 500)
            return

        if parsed.path == "/api/launch-app":
            rel = body.get("path", "").strip()
            target = (PROJECTS_ROOT / rel).resolve() if rel else None
            if not target or not is_within_projects(target) or not target.is_file():
                self.send_json({"error": "Target file not found"}, 404)
                return
            if target.suffix.lower() not in ALLOWED_LAUNCH_EXTS:
                self.send_json({"error": "File type not allowed for direct launch"}, 400)
                return
            try:
                if sys.platform == "win32":
                    os.startfile(str(target))
                self.send_json({"ok": True, "launched": str(target)})
            except Exception as e:
                self.send_json({"error": str(e)}, 500)
            return

        self.send_json({"error": "Unknown API endpoint"}, 404)

    def log_message(self, format, *args):
        # Quiet clean logging
        pass


class ThreadedTCPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True
    daemon_threads = True


def main():
    parser = argparse.ArgumentParser(description="Antigravity 3D Certification & Training Studio Server")
    parser.add_argument("--port", type=int, default=8890, help="HTTP port (default: 8890)")
    parser.add_argument("--host", default="127.0.0.1", help="Bind host (default: 127.0.0.1)")
    parser.add_argument("--no-browser", action="store_true", help="Do not auto-open browser")
    args = parser.parse_args()

    url = f"http://{args.host}:{args.port}/index.html"
    print(f"[CertStudio] Serving 3D Certification & Training Studio at {url}")
    print(f"[CertStudio] Projects root: {PROJECTS_ROOT}")

    with ThreadedTCPServer((args.host, args.port), CertStudioHandler) as httpd:
        if not args.no_browser:
            webbrowser.open(url)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n[CertStudio] Shutting down.")


if __name__ == "__main__":
    main()
