-- 1. Définition des variables de base
local keymap = vim.keymap.set
local opts = { noremap = true, silent = true }

-- 2. Configuration de la touche Leader (Espace)
keymap("n", "<Space>", "", opts)
vim.g.mapleader = " "
vim.g.maplocalleader = " "

-- 3. Presse-papier (Yank & Paste)
-- Copier vers le presse-papier du Mac (Cmd+C équivalent)
keymap({"n", "v"}, "<leader>y", '"+y', opts)
-- Coller depuis le presse-papier du Mac (Cmd+V équivalent)
keymap({"n", "v"}, "<leader>p", '"+p', opts)
-- Coller en mode visuel sans perdre ce qu'on a copié avant
keymap("v", "p", '"_dP', opts) 

-- 4. Navigation et édition
-- En mode visuel, garde la sélection après avoir indenté avec < ou >
keymap("v", "<", "<gv", opts)
keymap("v", ">", ">gv", opts)
-- Enlève le surlignage après une recherche avec Échap
keymap("n", "<Esc>", "<Esc>:noh<CR>", opts)

-- Passer à l'onglet suivant/précédent
keymap("n", "L", "<cmd>call VSCodeNotify('workbench.action.nextEditor')<cr>", opts)
keymap("n", "H", "<cmd>call VSCodeNotify('workbench.action.previousEditor')<cr>", opts)

-- Scroll fluide et centré
keymap("n", "<C-d>", "<C-d>zz", opts)
keymap("n", "<C-u>", "<C-u>zz", opts)

-- Appeler les actions correctives (Quick Fix)
keymap("n", "<leader>ca", "<cmd>call VSCodeNotify('editor.action.quickFix')<cr>", opts)


-- 5. Commandes spécifiques à VS Code
-- Palette de commandes (Cmd+Shift+P)
keymap("n", "<leader>ff", "<cmd>call VSCodeNotify('workbench.action.showCommands')<cr>", opts)
-- Recherche de fichiers (Cmd+P)
keymap("n", "<leader>p", "<cmd>call VSCodeNotify('workbench.action.quickOpen')<cr>", opts)
-- Toggle du terminal
keymap("n", "<leader>t", "<cmd>call VSCodeNotify('workbench.action.terminal.toggleTerminal')<cr>", opts)
-- Formater le document (Prettier/Black)
keymap("n", "<leader>fd", "<cmd>call VSCodeNotify('editor.action.formatDocument')<cr>", opts)
-- Renommer une variable (Refactoring)
keymap("n", "<leader>rn", "<cmd>call VSCodeNotify('editor.action.rename')<cr>", opts)
-- Ouvrir l'explorateur de fichiers
keymap("n", "<leader>e", "<cmd>call VSCodeNotify('workbench.view.explorer')<cr>", opts)

-- Focus sur la console de debug (pour taper des commandes)
keymap("n", "<leader>dc", "<cmd>call VSCodeNotify('workbench.debug.action.focusRepl')<cr>", opts)

-- Nettoyer la console de debug
keymap("n", "<leader>cl", "<cmd>call VSCodeNotify('workbench.debug.panel.action.clearReplAction')<cr>", opts)

-- Debug
-- -- Lancer le debug sur le fichier actuel (F5)
keymap("n", "<leader>ds", "<cmd>call VSCodeNotify('workbench.action.debug.start')<cr>", opts)
-- 1. Points d'arrêt (Breakpoints)
-- Espace + b : Ajouter ou enlever un point d'arrêt sur la ligne actuelle
keymap("n", "<leader>b", "<cmd>call VSCodeNotify('editor.debug.action.toggleBreakpoint')<cr>", opts)

-- 2. Lancer / Arrêter le débuggage
-- Espace + dc : Continuer (Continue) / Lancer (F5)
keymap("n", "<leader>dk", "<cmd>call VSCodeNotify('workbench.action.debug.continue')<cr>", opts)
-- Espace + dq : Arrêter (Stop) le débugueur
keymap("n", "<leader>dq", "<cmd>call VSCodeNotify('workbench.action.debug.stop')<cr>", opts)
-- Espace + dr : restart le débugueur
keymap("n", "<leader>dr", "<cmd>call VSCodeNotify('workbench.action.debug.restart')<cr>", opts)

-- 3. Navigation "Step by Step"
-- Espace + di : Entrer dans la fonction (Step Into)
keymap("n", "<leader>di", "<cmd>call VSCodeNotify('workbench.action.debug.stepInto')<cr>", opts)
-- Espace + do : Passer à la ligne suivante (Step Over)
keymap("n", "<leader>do", "<cmd>call VSCodeNotify('workbench.action.debug.stepOver')<cr>", opts)

-- 4. Inspection
-- Espace + dh : "Hover" (affiche la valeur de la variable sous le curseur)
keymap("n", "<leader>dh", "<cmd>call VSCodeNotify('editor.debug.action.showDebugHover')<cr>", opts)

-- Naviguer vers le Source Control (Git)
keymap("n", "<leader>gs", "<cmd>call VSCodeNotify('workbench.view.scm')<cr>", opts)

-- Naviguer vers l'onglet des Tests
keymap("n", "<leader>gt", "<cmd>call VSCodeNotify('workbench.view.extension.test')<cr>", opts)

-- Lancer le fichier Python dans le terminal actif
keymap("n", "<leader>rp", "<cmd>call VSCodeNotify('python.execInTerminal')<cr>", opts)

-- Center cursor after half-page scrolls
keymap("n", "<C-d>", "<C-d>zz")
keymap("n", "<C-u>", "<C-u>zz")

-- Center cursor after searching
keymap("n", "n", "nzzzv")
keymap("n", "N", "Nzzzv")


-- Delete without overwriting clipboard
keymap({'n', 'v'}, 'd', '"_d', { noremap = true })
keymap('n', 'dd', '"_dd', { noremap = true })
