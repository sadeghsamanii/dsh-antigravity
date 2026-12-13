# dsh-antigravity

**English** | [Persian](README.fa.md)

Connect Google Antigravity to DSH through a local bridge: sign in, read the real model list, toggle the models in the picker, and sign out.

## Features

| Feature | What it does |
|---|---|
| Dedicated settings section | Antigravity connection in the settings sidebar — the provider is managed only there, and its row is hidden from the generic *Models* tab |
| Sign-in through the bridge | Starts and submits the bridge's login flow; a successful submit enables the provider automatically |
| Real model list | Reads `GET /v1/models` from the bridge and writes the models into the `antigravity` provider definition, with readable display names |
| Model sync button | Re-reads the model list on demand and re-enables the provider |
| Provider toggle | Enables or disables the `antigravity` provider in `llm-pi-ai` live, with a backup of the previous definition |
| Honest status | Reports both the bridge's authentication state and DSH's local state, so a local sign-out is not hidden |
| Sign-out | Calls the bridge's logout endpoint when it exists, disables the provider, and shows the Google permissions page for full revocation |

## Requirements

| | |
|---|---|
| **DSH** | `0.2.x` — `engines.dsh` is `>=0.2.0 <0.3.0` (built and tested against `0.2.2-rc.5`) |
| **Node.js** | 18 or newer (whatever your DSH install already uses) |
| **npm packages** | none — the plugin ships zero dependencies |
| **Build step** | none — `lib/` is committed |
| **External service** | a local **antigravity bridge** exposing `/v1/models` and `/api/antigravity/*` (default `http://172.18.0.1:8085`) |
| **Credential** | a Google account signed in through that bridge |

## Install

### Scripted (recommended)

From the repository root:

```bash
./install.sh --only dsh-antigravity
```

```powershell
powershell -ExecutionPolicy Bypass -File install.ps1 -Only dsh-antigravity
```

Both installers accept the same options:

| `install.sh` | `install.ps1` | Meaning |
|---|---|---|
| `--list` | `-List` | list the bundled plugins and exit |
| `--dry-run` | `-DryRun` | print what would change, change nothing |
| `--only a,b` | `-Only a,b` | install only the named plugin folders |
| `--profile web` | `-Profile web` | target profile (default: `web`, then `desktop`, then the first one found) |
| `--data ~/.dsh` | `-Data <path>` | DSH data directory |

The data directory is auto-detected as `$DSH_HOME` → `$DSH_DATA` → `~/.dsh` → `/home/dsh/.dsh`; on Windows `%USERPROFILE%\.dsh` → `%APPDATA%\dsh`.

Omit `--only` / `-Only` to install all seven plugins. Re-running is safe: a plugin that is already registered is left alone.

For each plugin the installer:

1. copies `packages/<folder>/` to `<dsh>/plugins/<folder>/`
2. links `<dsh>/profiles/<profile>/node_modules/<package-name>` to that folder (a symlink; on Windows it falls back to a junction, then to a plain copy)
3. inserts one block into `<dsh>/profiles/<profile>/cordis.patch.yml`, immediately **before** the `# reload-marker:` line

```yaml
- insert:
 - id: antigravity-studio
 name: dsh-antigravity
```

`<dsh>` is `~/.dsh` on Linux/macOS and `%USERPROFILE%\.dsh` on Windows.

### Manual

1. **Copy** the folder into the DSH data directory:

```bash
cp -a packages/dsh-antigravity ~/.dsh/plugins/
```

2. **Link** it into the profile so DSH resolves the package by name:

```bash
ln -s ~/.dsh/plugins/dsh-antigravity ~/.dsh/profiles/web/node_modules/dsh-antigravity
```

```powershell
New-Item -ItemType SymbolicLink `
 -Path "$env:USERPROFILE\.dsh\profiles\web\node_modules\dsh-antigravity" `
 -Target "$env:USERPROFILE\.dsh\plugins\dsh-antigravity"
```

3. **Register** it in `<dsh>/profiles/<profile>/cordis.patch.yml` — add the block shown above **before** the `# reload-marker:` line. The `id` must be unique: a duplicate `id` replaces the earlier block and breaks the configuration.

4. **Restart DSH.** The host half is loaded at startup.

### After installing

Restart DSH once. After that, **UI changes need no restart**: DSH serves plugin client bundles from disk, so a browser refresh is enough.

## Usage

1. Make sure the antigravity bridge is running and reachable.
2. Open **Settings** and pick Antigravity connection in the sidebar.
3. Sign in through the bridge. When the callback succeeds the provider is enabled automatically.
4. Press Update models to re-read the real model list from the bridge.
5. Turn the provider **on** so its models appear in the chat model picker; turning it off removes them and keeps a backup of the previous definition.
6. Signing out disables the provider and, when the bridge supports it, logs out there too.

### HTTP API

All routes live under `/antigravity/api`. Three of them are handled locally; everything else is forwarded to `<bridge>/api/antigravity<path>`:

| Method | Route | Handled by | Purpose |
|---|---|---|---|
| `POST` | `/toggle` | plugin | `{ enabled }` — enable/disable the provider and refresh the model list on enable |
| `POST` | `/models/sync` | plugin | re-read models from the bridge and enable the provider |
| `POST` | `/logout` | plugin | try the bridge's logout, disable the provider, record the local sign-out |
| `GET` | `/status` | bridge, augmented | bridge status plus the provider's enabled state and the configured model list |
| `POST` | `/login/start`, `/login/submit` | bridge | the bridge's own sign-in flow |

### Where state lives

| What | Where |
|---|---|
| Local sign-out flag | `<dsh>/plugins/dsh-antigravity/data/auth.json` |
| Provider definition and model list | the `llm-pi-ai` row of the profile configuration |
| Backup of a disabled provider | `<dsh>/.disabled-antigravity.json` |

## Configuration

| Variable | Meaning |
|---|---|
| `DSH_HOME` | DSH data directory; defaults to `~/.dsh` (`%USERPROFILE%\.dsh` on Windows) |
| `DSH_PROFILE` | profile folder that owns `cordis.patch.yml` (default: `web`, then `desktop`, then the first one found) |
| `ANTIGRAVITY_BRIDGE_URL` | bridge base URL for the proxied routes; defaults to `http://172.18.0.1:8085` |
| `ANTIGRAVITY_PLUGIN_DIR` | the plugin's own folder, used to locate its `data/` directory; defaults to `<dsh>/plugins/dsh-antigravity` |
| `ANTIGRAVITY_STATE` | path of the local sign-out state file; defaults to `<plugin dir>/data/auth.json` |

The provider is registered with `displayName: "Antigravity (Google)"`, `apiKeyEnv: ANTIGRAVITY_TOKEN`, `api: openai-completions` and `baseURL: http://172.18.0.1:8085/v1`.

## Troubleshooting

1. **The settings section does not appear.** Check the `- insert:` block (`id: antigravity-studio`, `name: dsh-antigravity`), the symlink in `profiles/<profile>/node_modules/`, and that DSH was restarted. DSH only loads a plugin's browser half when its `package.json` declares `dsh.client` with `platform: "web"` — verify that field in `<dsh>/plugins/dsh-antigravity/package.json`.
2. **`cannot reach the Antigravity bridge`.** The bridge is not running or not reachable from the DSH process. Start it, or set `ANTIGRAVITY_BRIDGE_URL` to the right address, then restart DSH.
3. **Enabling the provider reports that no fresh model list was read.** `GET /v1/models` on the bridge failed. Check the bridge log, then press Update models once it responds.
4. **The provider still points at `172.18.0.1:8085` after changing the bridge URL.** The provider `baseURL` is written by the plugin with that fixed value; only the proxied routes use `ANTIGRAVITY_BRIDGE_URL`. Edit the `antigravity` provider entry in the profile configuration if the bridge lives elsewhere.
5. **The panel says signed out although the bridge is authenticated.** DSH keeps its own sign-out flag in `data/auth.json`. Turning the provider on (or pressing the model sync button) clears it.
6. **Signing out did not revoke the Google grant.** The local sign-out only removes the models from DSH; the token stays on the bridge host. Use the Google permissions page the panel links to for full revocation.

## Notes and limitations

- **The UI is currently Persian (RTL).** Strings live in `src/client/index.js`.
- A running **antigravity bridge** is mandatory — this plugin is a thin proxy plus provider management, not a Google client itself.
- The provider `baseURL` is fixed to `http://172.18.0.1:8085/v1` when the plugin writes it; `ANTIGRAVITY_BRIDGE_URL` only affects the proxied API routes.
- Sign-out is a local flag plus a best-effort bridge logout; it cannot revoke a Google grant by itself.
- `data/auth.json` holds only sign-in bookkeeping (a flag and timestamps), never a token.
- `lib/` is committed. If you edit `src/`, run `node build.mjs` (it writes `lib/index.js` and `lib/client.js`) and commit the output.

## License

[MIT](../../LICENSE)
