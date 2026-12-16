"""Exercise the exported Python tool and the built CLI in a disposable project."""

if not __debug__:
    raise SystemExit("E2E verification requires Python assertions. Remove -O or -OO and unset PYTHONOPTIMIZE.")

import asyncio
import json
import os
from pathlib import Path
import runpy
import shlex
import shutil
import subprocess
from tempfile import TemporaryDirectory
from unittest.mock import patch

import pydantic


CLI = Path(__file__).resolve().parents[1] / "dist" / "cli" / "main.js"


async def check_tool(project, node):
    original = b"# Project tool\r\n"
    tool_path = project / ".openwebui" / "tools" / "tokenjuice_compact.py"
    tool_path.parent.mkdir(parents=True)
    tool_path.write_bytes(original)

    def run(action):
        result = subprocess.run(
            [node, str(CLI), action, "openwebui", "--format", "json"],
            cwd=project,
            check=True,
            text=True,
            capture_output=True,
            timeout=30,
        )
        return json.loads(result.stdout)

    run("install")
    assert run("doctor")["status"] == "ok"
    assert "backupPath" not in run("install")
    exported = runpy.run_path(str(tool_path))
    tool = exported["Tools"]()
    executable = project / "tokenjuice"
    executable.write_text("#!/bin/sh\nexec " + shlex.join([node, str(CLI)]) + ' "$@"\n', encoding="utf-8")
    executable.chmod(0o700)
    tool.valves.tokenjuice_bin = str(executable)
    assert isinstance(tool.valves, pydantic.BaseModel)

    compact = tool.compact_terminal_output
    listing = "".join(f"fixtures/item-{i}.json\n" for i in range(80))
    summary = await compact("find fixtures -type f", listing)
    assert "filesystem/find" in summary and "80 matches" in summary and len(summary) < len(listing)
    failure = "find: fixtures/private: Permission denied\n"
    assert failure.strip() in await compact("find fixtures -type f", listing + failure, 1)
    exact = "  heading\r\nmiddle\n\nlast  \n"
    assert (await compact("cat sample.txt", exact)).endswith("\n\n" + exact)
    assert "non-empty" in await compact("", listing)
    assert "exceeds max_input_chars" in await compact("git status", "x" * (tool.valves.max_input_chars + 1))
    tool.valves.tokenjuice_bin = str(project / "unavailable")
    assert "executable not found" in await compact("git status", listing)
    assert run("uninstall")["removed"] is True
    assert tool_path.read_bytes() == original


def main():
    node = shutil.which("node")
    if not node or not CLI.is_file():
        raise SystemExit("Install Node and run pnpm build first.")
    assert pydantic.__version__.startswith("2.")
    with TemporaryDirectory(prefix="tokenjuice-openwebui-") as tmp:
        root = Path(tmp).resolve()
        project = root / "project"
        project.mkdir()
        env = {
            "HOME": str(root),
            "TMPDIR": str(root),
            "PATH": os.pathsep.join([str(Path(node).parent), "/usr/bin", "/bin"]),
            "OPENWEBUI_PROJECT_DIR": str(project),
            "TOKENJUICE_STATS": "off",
        }
        previous = Path.cwd()
        with patch.dict(os.environ, env, clear=True):
            try:
                os.chdir(project)
                asyncio.run(check_tool(project, node))
            finally:
                os.chdir(previous)
    print(json.dumps({"ok": True, "tool": "openwebui", "pydantic": pydantic.__version__}))


if __name__ == "__main__":
    main()
