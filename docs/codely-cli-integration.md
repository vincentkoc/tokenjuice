# Tuanjie Codely CLI integration

```bash
tokenjuice install codely-cli
tokenjuice doctor codely-cli
```

This beta integration uses Codely CLI's native `BeforeTool` hook to wrap
`run_shell_command` through `tokenjuice wrap --keep-failures`. It preserves the
other tool arguments and leaves permission decisions to Codely. The host
[rechecks its policy after an input rewrite](https://codely-docs.tuanjie.cn/en/features-introduction/Hooks/).

This targets the CLI configuration at `~/.codely-cli/settings.json`. Tuanjie
Cowork desktop uses the same product family, but its hook discovery and
model-visible execution have not been verified. Its `~/.codely/settings.json`
provider configuration is not a substitute for the CLI hook file.

## Configuration and lifecycle

The installer adds one named `tokenjuice-codely-cli` command under
`hooks.BeforeTool`, with an anchored shell-tool matcher and sequential execution.
The installer enables hooks only when the switch is absent and no other hooks
are configured. If you already have dormant hooks, review them before enabling
the global switch. An explicit `false`, disabled mode, or disabled hook name
remains unchanged. Doctor reports disabled hooks as broken. Check Codely's
`/hooks` controls before use. Project and system settings can override the user scope, so check the effective hook state
in Codely as well.

If doctor reports a different Tokenjuice version, check the launcher in
`hooks.BeforeTool`. Earlier packages can lack the `codely-cli-before-tool`
command even when the path exists. Update the package at that path and run
`tokenjuice doctor codely-cli` again.

Existing settings and unrelated hooks are preserved. Settings symlinks and file
permissions are retained. Malformed settings and dangling links are rejected.
Before changing an existing file, install and uninstall save a backup as
`settings.json.bak`, then `settings.json.bak.1` and so on. Reinstalling an
unchanged hook leaves the file and backups alone. Avoid concurrent edits.

```bash
tokenjuice uninstall codely-cli
```

Uninstall removes only the named tokenjuice command, including when it shares a
matcher group with custom commands. It leaves Codely's global hook controls and
other settings unchanged. Restart Codely CLI after configuration changes.

## Runtime requirements

Use macOS, Linux, or WSL with Bash and Node.js available. Native Windows wrapping
is not supported. `TOKENJUICE_CODELY_CLI_SHELL` selects a different POSIX shell;
the default is Bash, independent of the user's login shell.

The automatic wrapper retains failing command output and exit status within the
normal capture limit. For exact full output or troubleshooting, use the explicit
bypass:

```bash
tokenjuice wrap --raw -- <command>
```

Already wrapped commands pass through unchanged. Invalid hook input, other tools,
other events, missing commands, and an unavailable shell return an empty hook
response without changing tool input. The hook does not grant permission.

## Verification boundary

Adapter tests cover custom settings, disable controls, symlinks and preservation
of other tool arguments. `pnpm test:hook-contracts` invokes the installed command
and executes rewritten commands in a disposable home. It checks listing
compaction, exact reads, raw bypass, failure streams, exit status and removal.
CI runs the one-shot fixture on Node.js 26 with `@unity-china/codely-cli@1.0.0-rc.82`.
To repeat it locally, build Tokenjuice and pass the executable from that release.

```bash
node scripts/codely-cli-e2e.mjs /path/to/codely
```

Codely CLI 1.0.0-rc.82 discovers the user settings and runs the installed hook
in `tool invoke run_shell_command`. In one-shot mode, `default` and `auto_edit`
reject the rewritten command during the host's policy recheck. If that happens,
use an explicit `tokenjuice wrap` invocation or uninstall the hook. Keep your
usual approval policy.

Only the disposable fixture uses `yolo` for fixed test commands. It compares
the native tool response before installation and after removal, verifies
compaction, exact reads and raw bypass, and checks all 120 failing output
lines, the stderr marker and exit 7 in the native receipt. Codely combines
output streams and adds a command envelope. This route has no model turn.

### Earlier model probe

A separate probe used the public
[`@unity-china/codely-cli@1.0.0-rc.75`](https://www.npmjs.com/package/@unity-china/codely-cli/v/1.0.0-rc.75)
distribution, an empty temporary home and project, and a loopback HTTP endpoint.
The package tarball was verified against its registry SHA-512 integrity:

```text
sha512-9wOetBtBrQfAt6jDZzO0zBE7fIQTT+GI7IxOwqCouSuEP2qwAIKxiZf2pUV9KRSTpey73s8sCXcQmKtu76mrng==
```

With `CUSTOM_AUTH=1`, a dummy `OPENAI_API_KEY`, and `OPENAI_BASE_URL` pointing to
the loopback endpoint, the native invocation was:

```bash
codely --auth openai --wire-api responses -m fixture \
  -p 'Run pwd with run_shell_command, then finish.' \
  --output-format json
```

It exited with status 1 because Codely OAuth was required first. The loopback
endpoint received zero requests. Custom provider configuration therefore does
not provide credential-free native acceptance for this release. No credentials
or authentication state were fabricated for the probe.

The one-shot test does not establish model delivery on rc.82. Authenticated
sessions and Cowork desktop remain unverified.
