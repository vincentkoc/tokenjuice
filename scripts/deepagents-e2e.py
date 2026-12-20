"""Exercise Deep Agents Code's CLI agent graph with an in-memory model transport."""
if not __debug__:
    raise SystemExit("E2E verification requires Python assertions. Remove -O or -OO and unset PYTHONOPTIMIZE.")

import asyncio
from importlib.metadata import version
import json
import os
from pathlib import Path
import shlex
import shutil
import subprocess
import tempfile

cli = Path(__file__).resolve().parents[1] / "dist/cli/main.js"
node = shutil.which("node")
assert node and cli.is_file(), "build TokenJuice and install Node first"
assert version("deepagents-code") == "0.2.27"
assert version("deepagents") == "0.7.53"

listing = "find fixtures -type f"
commands = [
    "tokenjuice --version",
    listing,
    "tokenjuice wrap -- " + listing,
    "cat exact.txt",
    "tokenjuice wrap --raw -- " + listing,
    "cat absent.txt",
    "tokenjuice wrap --keep-failures -- cat absent.txt",
]


def tj(*args):
    return subprocess.check_output([node, cli, *args], text=True)


async def session(installed):
    import httpx
    from deepagents_code.agent import create_cli_agent
    from langchain_openai import ChatOpenAI

    results = []
    calls = 0

    def reply(request):
        nonlocal calls
        payload = json.loads(request.content)
        assert request.url.path == "/v1/chat/completions"
        messages = payload["messages"]
        if calls == 0:
            context = json.dumps(messages)
            assert "project-reminder" in context
            assert ("tokenjuice wrap -- <command>" in context) == installed
            assert ("tokenjuice wrap --raw -- <command>" in context) == installed
            assert any(tool["function"]["name"] == "execute" for tool in payload["tools"])
        else:
            last = messages[-1]
            assert last["role"] == "tool" and last["tool_call_id"] == f"call_{calls}"
            results.append(last["content"])
        use_tool = installed and calls < len(commands)
        message = {"role": "assistant", "content": "done"}
        if use_tool:
            message["content"] = None
            message["tool_calls"] = [{
                "type": "function",
                "id": f"call_{calls + 1}",
                "function": {"name": "execute", "arguments": json.dumps({"command": commands[calls]})},
            }]
        calls += 1
        return httpx.Response(200, json={
            "id": f"chatcmpl-{calls}", "model": "gpt-4o", "object": "chat.completion", "created": 1,
            "choices": [{"index": 0, "message": message, "finish_reason": "tool_calls" if use_tool else "stop"}],
            "usage": {"prompt_tokens": 50, "completion_tokens": 3, "total_tokens": 53},
        })

    async with httpx.AsyncClient(transport=httpx.MockTransport(reply)) as transport:
        model = ChatOpenAI(
            model="gpt-4o", api_key="fixture-only", base_url="http://127.0.0.1:1/v1",
            http_async_client=transport, max_retries=0,
        )
        graph, _ = create_cli_agent(
            model, "fixture", cwd=Path.cwd(), interactive=False, enable_ask_user=False,
            enable_skills=False, memory_auto_save=False, interrupt_shell_only=True,
            enable_shell=True, shell_allow_list=["cat", "find", "tokenjuice"],
        )
        await graph.ainvoke(
            {"messages": [{"role": "user", "content": "Read the synthetic examples."}]},
            config={"configurable": {"thread_id": f"fixture-{installed}"}, "recursion_limit": 128},
        )
    assert calls == (len(commands) + 1 if installed else 1)
    return results


async def check():
    subprocess.run(["git", "init", "--quiet", "--template="], check=True)
    Path("AGENTS.md").write_text("project-reminder\n")
    Path("exact.txt").write_bytes(b"first\r\nsecond\n")
    Path("fixtures").mkdir()
    for i in range(80):
        Path(f"fixtures/example-{i:02d}.ts").touch()
    tj("install", "deepagents")
    tj("doctor", "deepagents")
    tool_version, direct, compact, exact, raw, failure, wrapped_failure = await session(True)
    success = "\n[Command succeeded with exit code 0]"
    assert tool_version == tj("--version") + success
    assert direct.endswith(success)
    assert set(direct.removesuffix(success).splitlines()) == {f"fixtures/example-{i:02d}.ts" for i in range(80)}
    assert len(compact) < len(direct) and compact.endswith(success)
    assert "80 matches" in compact and "[tokenjuice] Compacted output" in compact
    assert direct == raw
    assert exact == "first\nsecond\n" + success
    assert failure == wrapped_failure
    assert "absent.txt" in failure and "Exit code: 1" in failure and "[stderr]" in failure
    tj("uninstall", "deepagents")
    assert Path("AGENTS.md").read_text() == "project-reminder\n"
    await session(False)
    print(json.dumps({"ok": True, "listing": [len(direct), len(compact)], "failure": 1}))


with tempfile.TemporaryDirectory(prefix="tokenjuice-deepagents-") as tmp:
    root = Path(tmp).resolve()
    home = root / "home"
    work = root / "project"
    bin_dir = root / "bin"
    for directory in (home, work, bin_dir):
        directory.mkdir()
    launcher = bin_dir / "tokenjuice"
    launcher.write_text(f'#!/bin/sh\nexec {shlex.quote(node)} {shlex.quote(str(cli))} "$@"\n')
    launcher.chmod(0o755)
    os.environ.clear()
    os.environ.update(
        HOME=str(home), DEEPAGENTS_HOME=str(home / ".deepagents"),
        PATH=os.pathsep.join([str(bin_dir), str(Path(node).parent), "/usr/bin", "/bin"]),
        LANG="en_US.UTF-8", SHELL="/bin/bash", TOKENJUICE_STATS="0",
        DO_NOT_TRACK="1", LANGSMITH_TRACING="false", GIT_CONFIG_NOSYSTEM="1",
    )
    origin = Path.cwd()
    try:
        os.chdir(work)
        asyncio.run(check())
    finally:
        os.chdir(origin)
