# --- CONFIGURATION DE PYENV (Gestionnaire de versions Python) ---

export PYENV_ROOT="$HOME/.pyenv"
[[ -d $PYENV_ROOT/bin ]] && export PATH="$PYENV_ROOT/bin:$PATH"
eval "$(pyenv init - zsh)"

# --- Configuration de mes shortcuts dans le terminal -----
source ~/.aliases

# ---- afficher un texte au lancement ------
figlet "PICHE" 

# using vim motion in the terminal ---------------------
bindkey -v

# le grisée qui propose des choses dans le terminal
source $(brew --prefix)/share/zsh-autosuggestions/zsh-autosuggestions.zsh

# ajouter le chemin de poetry au terminal
export PATH="$HOME/.local/bin:$PATH"

# # ajoute pixi dans le terminal
# # 1. Gestion du cache compinit
autoload -Uz compinit
if [ $(date +'%j') != $(stat -f '%Sm' -t '%j' ~/.zcompdump 2>/dev/null) ]; then
  compinit
else
  compinit -C
fi

# 2. Chargement statique de Pixi (super rapide)
[[ -f ~/.pixi_completion ]] && source ~/.pixi_completion
