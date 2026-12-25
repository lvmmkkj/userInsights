# UserInsights

A [Vencord](https://vencord.dev) plugin. Everything about a Discord user in one window.

Right-click a user anywhere (chat, member list, friends list) and pick **User Insights**.

🇧🇷 [Leia em português](#português)

## Features

- **Account**: username, display name, ID, creation date, account age (flagged when under 30 days), bot or person, Nitro, badges
- **In this server**: join date, time as a member, account age when they joined (flagged when under a day), nickname, roles, highest role, key permissions, boosting, timeout, current voice channel
- **You and them**: friendship and since when, friend nickname, mutual servers and friends, your note
- **Right now**: status, devices they're online on, custom status, activities
- **Copy summary** and **Copy ID** buttons

> Nitro and mutual friends only show up after you open the user's profile once.

## Installation

This is a third-party plugin, so Vencord has to be built from source ([official guide](https://docs.vencord.dev/installing/custom-plugins/)).

1. Install [Git](https://git-scm.com), [Node.js](https://nodejs.org) and pnpm (`npm i -g pnpm`).
2. Clone and set up Vencord:
   ```sh
   git clone https://github.com/Vendicated/Vencord
   cd Vencord
   pnpm install
   ```
3. Put this repository's files in `Vencord/src/userplugins/userInsights/`.
4. Run `pnpm build`, then `pnpm inject`.
5. Restart Discord and turn the plugin on under Settings → Vencord → Plugins.

To update, replace the files, run `pnpm build` again and press Ctrl+R in Discord.

---

## Português

Plugin para o [Vencord](https://vencord.dev). Tudo sobre um usuário do Discord em uma janela só.

Clique com o botão direito em um usuário (no chat, na lista de membros ou de amigos) e escolha **User Insights**.

### Instalação

Plugins de terceiros exigem o Vencord compilado a partir do código-fonte ([guia oficial](https://docs.vencord.dev/installing/custom-plugins/)).

1. Instale o [Git](https://git-scm.com), o [Node.js](https://nodejs.org) e o pnpm (`npm i -g pnpm`).
2. Baixe e prepare o Vencord:
   ```sh
   git clone https://github.com/Vendicated/Vencord
   cd Vencord
   pnpm install
   ```
3. Coloque os arquivos deste repositório em `Vencord/src/userplugins/userInsights/`.
4. Rode `pnpm build` e depois `pnpm inject`.
5. Reinicie o Discord e ative o plugin em Configurações → Vencord → Plugins.

---

Part of the Insights series by **lucas.vmm**, with [ServerInsights](https://github.com/lvmmkkj/serverInsights), [ServerHealthCheck](https://github.com/lvmmkkj/serverHealthCheck), [UserInsights](https://github.com/lvmmkkj/userInsights), [ChannelInsights](https://github.com/lvmmkkj/channelInsights) and [ServerTimeline](https://github.com/lvmmkkj/serverTimeline).

Made with help from Claude Code. Licensed under [GPL-3.0](LICENSE).

---

<!-- assinatura -->
Feito por **Lucas Vinicius de Moura Medeiros** ([lvmmkkj](https://github.com/lvmmkkj) · yngs_ · yngskkj · yangss666 · lucas.vmm) · [yngs.dev](https://yngs.dev)
