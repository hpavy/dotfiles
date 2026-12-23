vim.opt.clipboard = "unnamedplus"

if vim.g.vscode then
    vim.g.clipboard = vim.g.vscode_clipboard
    require "user.vscode_keymaps"
else
end
