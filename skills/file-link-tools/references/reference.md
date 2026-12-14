# Reference

## Development

Requires Node.js 22.6+ and BB 0.47+ with Plugin SDK 0.6.54+.

- Install dependencies: `npm ci --include=dev`
- Type check: `npm run check`
- Self-check: `npm test`
- Build: `npm run build`
- Install: `bb plugin install .`
- Reload after building: `bb plugin reload file-link-tools`

[Behavior and operating constraints](../SKILL.md).

Use `npm pack` for a source tarball. Build the installed package as a plugin from its root so BB scans its Tailwind classes. The plugin manifest schema rejects `bb.pluginTailwindContent`, which is reserved for packages imported by a plugin.

File revealing is maintained locally in `reveal-file.ts`, adapted from [`reveal-file` 0.1.2](https://github.com/sindresorhus/reveal-file) under its [MIT license](../../../resources/LICENSE.reveal-file). Linux URI encoding and GVariant argument serialization are corrected locally. Platforms are native macOS, Windows, and Linux with a supported D-Bus file manager; WSL interoperability is not implemented. Windows requires a drive letter. UNC, device paths and nonlocal file URLs are unsupported. POSIX paths must start with a single slash. These are syntax checks. A mapped drive, mount or symlink may still reach network storage. Native Windows and Linux GUI behavior remains unverified.

Folder cards count immediate files, subfolders and other entries (including symbolic links), including hidden entries. This summary does not recurse and is read only when opening a card.

On touchscreens, hold a verified file link for 400 ms to open its card. Moving more than 10 CSS pixels, scrolling, or cancelling the pointer cancels the gesture. A short tap keeps the normal link action; releasing after a hold does not open the file. The card stays open until an outside tap, page scroll, or Escape.

## File actions and custom tools

Open **Settings → File Link Tools** to choose the default action, add extension rules, and configure custom tools. The existing switch enables the configured click actions; disabling it preserves BB’s native click behavior. New installations open common code and text extensions in BB’s side panel; other files use Default App. Saved rules remain unchanged on upgrade. Folders use the file manager. Explicit editor targets, Excel fragments and unknown fragments keep BB’s click handling. BB can disable external opening, including folder reveal and custom tools. Preview and copying remain available.

Agents can read and change the same configuration with `bb file-link-tools`; see `bb file-link-tools --help`.

Built-in actions are **Show in folder**, **Preview in BB**, and **Default application**. The last invokes BB’s host daemon with `targetId: "default-app"`, using the system file association instead of BB’s preferred editor. The daemon must be available; failures stay explicit. This local daemon route is not exposed as a target selector in the Plugin SDK and must be revalidated on BB upgrades. Each extension has one rule, matches without case sensitivity, and overrides the default. Save applies to all clients through BB realtime; unsaved edits stay local. Concurrent saves use the last saved configuration; the editor warns when another client changes it.

Configure only trusted programs that treat file names as data. Use a fixed executable and quote arguments containing spaces. Include `{path}` as an argument or as the value in `--flag={path}`. Either form accepts `:{line}` or `:{line}:{column}`. Separate `{line}` and `{column}` arguments are also supported. Both default to 1. Ranges use the start line.

The plugin splits the command before substitution and launches without a shell. Common shells, script hosts, Windows batch files and placeholders in code execution flags are blocked. Validation cannot determine how an arbitrary program interprets its arguments. Review older tools in Settings before saving. Commands that fail validation remain editable but cannot run.

The plugin launches only saved tools by ID, rechecks the file and local host, and reports process-start errors. It does not wait for a GUI application's eventual exit.

Configuration is validated on the server and stored in BB’s namespaced plugin KV store. There are at most 50 rules and 50 tools. App discovery and the native BB menu remain owned by BB.

## Hover previews

The card offers BB’s built-in viewer through the public file-preview navigation API, preserving line and range locations. Small raster images (up to 1 MiB) and text files (up to 64 KiB, first eight lines and at most 2,000 characters) also have an inline preview. Content comes from `useSdk().files.read`; text uses BB’s SourceCode viewer. Binary, oversized and unsupported content has no inline preview. Pending reads are cancelled when the card closes; read and image-decoding failures remain visible.

## Translation

Plugin-owned UI strings live in `messages.ts`. The document’s `lang` takes precedence over `navigator.language`. Changes to either update the UI. Hosts can pass partial catalog overrides to `getMessages` and `settingsMessages`. Supported languages match Orca's built-in set (English, Simplified Chinese, Korean, Japanese, Spanish), plus the plugin's existing Russian. Regional tags select their base language. Unsupported languages and Traditional Chinese locales use English, matching Orca's locale policy. Numbers use the selected locale; RPC requests carry that locale for expected file-operation errors. Unexpected system errors retain their original diagnostic text.

BB owns its menus and their translations. Its native plugin-setting label remains English because the installed SDK accepts only a static server-defined label. The proposed shared locale API in [BB issue #3721](https://github.com/get-bb/bb/issues/3721) is not part of the installed SDK; the plugin does not add a separate locale setting.

## BB UI components

Button and Tooltip source is vendored from the [BB 0.47.1 registry](https://github.com/get-bb/bb/tree/desktop-v0.47.1/packages/plugin-registry/r), under [BB’s license](../../../resources/LICENSE.BB). BB supplies the tooltip runtime. The button bundles Radix Slot. Unused helpers are omitted; tooltip focus detection uses native `:focus-visible` to avoid persistent document listeners.
