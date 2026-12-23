# Dotfiles

My personal configuration, managed with [GNU Stow](https://www.gnu.org/software/stow/). Stow creates symlinks from my home directory to this checkout.

For an agent-assisted setup, ask your agent to read [AGENTS.md](AGENTS.md) and set up the laptop. It covers dependencies, backups, verification and rollback.

## Installation

Install GNU Stow with your package manager. The commands below assume `~/dotfiles` and were tested on macOS. On Linux, check application paths and shortcuts before linking, especially VS Code’s `Library/Application Support/Code/User` path.

Preview each Stow command with `-n -v` before running it. If a file conflicts, back it up and compare it with the repository version before replacing it. Don't use `--adopt`.

```sh
cd ~/dotfiles
stow nvim pi
stow --no-folding herdr git shell scripts vscode
mkdir -p ~/.pi/agent
stow --no-folding -d "$HOME/dotfiles/pi/.config" -t "$HOME/.pi/agent" pi
```

The first Pi command links `~/.config/pi`. The second links individual skills and extensions into `~/.pi/agent` without taking over credentials, sessions or local settings.

## Local setup

- **Pi:** `personal/pi/` contains starter files for a personal account. Copy only missing files into `~/.pi/agent/`. Keep work settings separate.
- **VS Code:** [Extension list](personal/vscode-extensions.txt). Build `hugo-pavy.md-preview-vim` from [the local source](vscode/.config/vscode-md-preview-vim/) rather than installing it from the Marketplace.
- **Herdr:** select the `main-right` layout. The active layout is stored locally.
- **Shell and Git:** `shell` manages only `.zshenv`; `git` manages only the global ignore file. The legacy `zsh/` package is not used.
