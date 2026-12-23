# Hugo’s dotfiles

When asked to set up a laptop, do the installation, wiring and checks below. Reading this file alone is not permission to change a machine. For a config edit, work only on the requested behavior.

## Before committing or pushing

This repository is public. In Hugo's checkout of `hpavy/dotfiles`, use his personal Git identity, never his work identity. On a fresh clone, set `user.name` and `user.email` with `git config --local` using Hugo's confirmed personal details. Never change global Git settings or signing policy. Verify both `git var GIT_AUTHOR_IDENT` and `git var GIT_COMMITTER_IDENT` before committing. Stop if either is unexpected.

Stage only intended paths. Review `git diff --cached` and scan the staged snapshot for secrets, private endpoints and work data, including hidden files. Check `git ls-files -s` for symlinks (mode `120000`): links should point **from home into this checkout**, never out to private files. Never link an entire credentials or agent directory into a package. Before pushing, verify the remote and review every outgoing commit, not just the final tree. If anything looks sensitive, stop and report only the path and reason, not the value.

## Keep the configuration understandable

- Give each behavior one owner. Prefer an app setting over a keybinding, a keybinding over a script, and a small script over a plugin when each solves the same problem. Don't implement the same shortcut in VS Code and Neovim.
- Before fixing a bug, reproduce it and trace the event or setting to its owner. Fix it there. Don't add sleeps, repeated focus calls, blanket error suppression or a second override to counter the first. If an upstream limitation forces a workaround, explain the limitation, how to test it and when to remove it.
- Edit the source in this checkout, not an installed copy. Use the app's extension points; never patch vendor files. Keep one responsibility per file. Prefer direct, readable code and native formats over generators or a shared framework.
- Keep paths portable. No usernames, machine IDs, credentials, employer data, generated bundles, caches or session state in Git. Keep host-specific choices local. Never copy an entire live config directory into the repo.
- For a new integration, document its dependency, owner, install step and one observable smoke test. Keep the Stow commands in `README.md` as the single source of truth. Review the diff for unrelated changes and test the behavior, not just syntax.

## Set up a laptop

### 1. Inspect before changing anything

- Detect the OS and check application paths, shortcuts and available tools before linking. Adapt only what the current machine needs; don't create separate platform trees. Confirm the checkout path, `git status --short` and whether this is a personal or managed work laptop. Ask if unclear. Don't discard existing edits, move the checkout or assume a clean home directory.
- Read `README.md`. Inspect the package trees, existing destinations **and their parent symlinks**. Use the actual checkout path and explicit `-t "$HOME"` for home packages if not cloned at `~/dotfiles`. Keep the second Pi target at `~/.pi/agent`.
- Check Git, GNU Stow, Neovim, VS Code (`code`), Node/npm, Pi (`pi`), Herdr (`hc`, `herdr-app`), and Volta if using the Node setup in `shell/.zshenv`. Check `~/.local/bin` is on PATH in the shell Herdr launches. Don't assume `.zshenv` configures Bash.
- Reuse installed tools. Install missing prerequisites through approved sources, using Homebrew where available. Verify the current official distribution before installing Pi or Herdr; on work machines prefer managed versions. Don't override device policies or change login shell, global identity or signing settings. Ask before privileged changes.

### 2. Protect existing files

1. Preview each README Stow command with `-n -v` before applying it. Create missing target directories as needed. Never use `--adopt`, `--override`, wildcard package selection or a blanket unstow. `zsh/` is historical; `personal/` is not a Stow package.
2. Skip links already resolving to the intended source. Treat broken links, links elsewhere and real files as existing data. Stop on unexpected parent links or directory replacements. Never replace a shared directory to resolve a file conflict.
3. For conflicts, show the paths and proposed resolution, not secret contents. Ask before displacing differing files. Preserve both versions; never silently merge local settings into Git.
4. Before replacing anything, make a **copy** outside the checkout in a new private `~/.dotfiles-rollback-<timestamp>/` (mode `0700`). Mirror paths relative to home. Preserve metadata and symlinks without following them. Record original types, link targets, checksums and planned new paths in a local manifest. Compare regular files byte for byte and links by their literal targets. Stop on any mismatch.
5. Recheck the originals immediately before switching. If changed, stop. Move verified originals to a separate `originals/` tree in the rollback folder rather than deleting them. Apply one package at a time and verify before proceeding. Keep backups after success. Never use recursive deletion to clear a target.

### 3. Wire the applications

- **Stow:** follow `README.md`. `nvim` owns Neovim, `git` only the global ignore file, `shell` only `.zshenv`, and `scripts` the executable `herdr-helper`. Do not import the old `.zshrc` or `.aliases`. Check whether Git already uses a different global ignore path; don't replace it silently.
- **Pi:** both `~/.config/pi` and the individual skills and extensions under `~/.pi/agent` must resolve to `pi/.config/pi/`. Never link the whole agent directory. On a personal laptop, copy missing `personal/pi/{AGENTS.md,settings.json}` into `~/.pi/agent/` as local files. Review existing files instead of overwriting them. On work laptops leave managed instructions, packages, providers and MCP configuration intact. Never import auth, knowledge or history from another machine.
- **VS Code:** install missing IDs from `personal/vscode-extensions.txt` using `code --install-extension`, except `hugo-pavy.md-preview-vim`. For that local extension, inspect `vscode/.config/vscode-md-preview-vim/package.json`, package the source with the official VS Code `vsce` CLI in a disposable build directory, then install the resulting VSIX with `code`. Skip an identical installation. Keep build products outside the checkout.
- **Herdr:** read the installed `~/.config/herdr-app/AGENTS.md` and the repo's `herdr/.config/herdr-app/AGENTS.local.md`. Select `main-right` through the supported interface. Don't sync `shared.json`, window state or shipped mods. Confirm Herdr can find `pi`, `hc` and `herdr-helper`.

### 4. Verify and report

- Resolve every managed file to its intended source, including both Pi paths. Re-run the Stow previews: no new operations or conflicts. Check `git status` against the starting state. A second setup should not rewrite files, reinstall unchanged extensions or create another backup.
- Check `nvim --headless +qa`, compare `code --list-extensions` with the manifest, and test Neovim editing and Markdown preview navigation in VS Code. Headless Neovim alone does not exercise the VS Code keymaps.
- Check Pi discovers the linked skills and extensions without startup errors. In Herdr, verify the right sidebar, Cmd-E for agents and Cmd-Shift-E for spaces. Don't start a paid task to test wiring.
- Report what changed, backup location, checks passed, and any blocked or untested steps, including login or GUI actions. Never claim an unobserved check passed. Don't commit or push unless asked.

### Roll back a failed setup

Stop at the first failed change. Reverse only this run's operations in reverse order using the manifest. Remove a new link only if it still points to the recorded source. Preserve any changed local file and ask before replacing it. Restore displaced originals to vacant paths, verify against the backup, and leave the backup intact. Report any outstanding app installs or local state changes separately.
