/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { NavContextMenuPatchCallback } from "@api/ContextMenu";
import definePlugin from "@utils/types";
import { User } from "@vencord/discord-types";
import { Menu } from "@webpack/common";

import { openUserInsights } from "./UserModal";

export const AUTHOR = { name: "lucas.vmm", id: 418195992605884427n };

const patch: NavContextMenuPatchCallback = (children, { user, guildId }: { user?: User; guildId?: string; }) => {
    if (!user) return;

    children.push(
        <Menu.MenuItem
            id="vc-user-insights"
            label="User Insights"
            action={() => openUserInsights(user, guildId)}
        />
    );
};

export default definePlugin({
    name: "UserInsights",
    description: "Everything about a user in one window: account age, badges, server roles and permissions, mutual servers, friendship and status.",
    tags: ["Friends", "Utility"],
    authors: [AUTHOR],
    searchTerms: ["user", "info", "profile", "member", "account age"],

    contextMenus: {
        "user-context": patch
    }
});
