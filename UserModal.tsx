/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./styles.css";

import { classNameFactory } from "@utils/css";
import { copyWithToast } from "@utils/discord";
import { RenderModalProps, Role, User } from "@vencord/discord-types";
import {
    ChannelStore,
    GuildMemberStore,
    GuildRoleStore,
    GuildStore,
    Modal,
    openModal,
    PermissionsBits,
    PresenceStore,
    RelationshipStore,
    SnowflakeUtils,
    Timestamp,
    UserProfileStore,
    UserStore,
    VoiceStateStore
} from "@webpack/common";
import type { ReactNode } from "react";

const cl = classNameFactory("vc-ui-");

export function openUserInsights(user: User, guildId?: string) {
    openModal(props => <UserModal user={user} guildId={guildId} modalProps={props} />);
}

// ───────────────────────── constants ─────────────────────────

const BADGES: [number, string][] = [
    [1 << 0, "Discord Staff"],
    [1 << 1, "Partnered Server Owner"],
    [1 << 2, "HypeSquad Events"],
    [1 << 3, "Bug Hunter"],
    [1 << 6, "HypeSquad Bravery"],
    [1 << 7, "HypeSquad Brilliance"],
    [1 << 8, "HypeSquad Balance"],
    [1 << 9, "Early Supporter"],
    [1 << 14, "Bug Hunter Gold"],
    [1 << 16, "Verified Bot"],
    [1 << 17, "Early Verified Bot Developer"],
    [1 << 18, "Moderator Programs Alumni"],
    [1 << 22, "Active Developer"]
];

const NITRO = ["None", "Nitro Classic", "Nitro", "Nitro Basic"];
const STATUS: Record<string, string> = { online: "🟢 Online", idle: "🌙 Idle", dnd: "⛔ Do not disturb", offline: "⚫ Offline", invisible: "⚫ Offline", streaming: "🟣 Streaming" };
const PLATFORMS: Record<string, string> = { desktop: "Desktop", mobile: "Mobile", web: "Browser", embedded: "Console" };

// ───────────────────────── helpers ─────────────────────────

const age = (ms: number) => duration(Date.now() - ms);

function duration(diff: number) {
    const days = Math.floor(diff / 86_400_000);
    const years = Math.floor(days / 365);
    const months = Math.min(11, Math.floor((days % 365) / 30.44));
    const parts: string[] = [];
    if (years) parts.push(`${years}y`);
    if (months) parts.push(`${months}mo`);
    if (!years) parts.push(`${days % 30}d`);
    return `${parts.join(" ")} (${days.toLocaleString()} days)`;
}

const ts = (ms: number) => <Timestamp timestamp={new Date(ms)} />;
const has = (perms: bigint, bit: bigint) => (perms & bit) === bit;

function keyPermissions(perms: bigint) {
    const P = PermissionsBits;
    if (has(perms, P.ADMINISTRATOR)) return ["Administrator (everything)"];
    return ([
        ["Manage Server", P.MANAGE_GUILD],
        ["Manage Roles", P.MANAGE_ROLES],
        ["Manage Channels", P.MANAGE_CHANNELS],
        ["Ban", P.BAN_MEMBERS],
        ["Kick", P.KICK_MEMBERS],
        ["Timeout", P.MODERATE_MEMBERS],
        ["Manage Messages", P.MANAGE_MESSAGES],
        ["Manage Webhooks", P.MANAGE_WEBHOOKS],
        ["Mention @everyone", P.MENTION_EVERYONE],
        ["View Audit Log", P.VIEW_AUDIT_LOG]
    ] as const).filter(([, bit]) => has(perms, bit)).map(([name]) => name);
}

// ───────────────────────── UI pieces ─────────────────────────

function Section({ title, children }: { title: string; children: ReactNode; }) {
    return (
        <section className={cl("section")}>
            <h3 className={cl("section-title")}>{title}</h3>
            <div className={cl("grid")}>{children}</div>
        </section>
    );
}

function Field({ label, value, warn }: { label: string; value: ReactNode; warn?: boolean; }) {
    return (
        <div className={cl("field", { warn: !!warn })}>
            <span className={cl("label")}>{label}</span>
            <span className={cl("value")}>{value}</span>
        </div>
    );
}

function Chips({ title, items }: { title: string; items: ReactNode[]; }) {
    if (!items.length) return null;
    return (
        <section className={cl("section")}>
            <h3 className={cl("section-title")}>{title}</h3>
            <div className={cl("chips")}>{items}</div>
        </section>
    );
}

function RoleChip({ role }: { role: Role; }) {
    return (
        <span className={cl("chip", "role")} title={role.id}>
            <span className={cl("role-dot")} style={{ background: role.colorString ?? "var(--text-muted)" }} />
            {role.name}
        </span>
    );
}

// ───────────────────────── sections ─────────────────────────

function AccountSection({ user }: { user: User; }) {
    const created = SnowflakeUtils.extractTimestamp(user.id);
    const profile = UserProfileStore.getUserProfile(user.id);
    const premiumType = profile?.premiumType ?? user.premiumType;
    const isNew = Date.now() - created < 30 * 86_400_000;

    return (
        <Section title="Account">
            <Field label="Username" value={user.username + (user.discriminator && user.discriminator !== "0" ? `#${user.discriminator}` : "")} />
            <Field label="Display name" value={user.globalName || "-"} />
            <Field label="User ID" value={user.id} />
            <Field label="Created" value={ts(created)} />
            <Field label="Account age" value={age(created)} warn={isNew} />
            <Field label="Type" value={user.system ? "Discord system" : user.bot ? "Bot" : "Person"} />
            <Field label="Nitro" value={premiumType != null ? NITRO[premiumType] ?? "?" : "Unknown (open their profile once)"} />
            {profile?.premiumSince && <Field label="Nitro since" value={ts(new Date(profile.premiumSince).getTime())} />}
        </Section>
    );
}

function ServerSection({ user, guildId }: { user: User; guildId: string; }) {
    const guild = GuildStore.getGuild(guildId);
    const member = GuildMemberStore.getMember(guildId, user.id);
    if (!guild) return null;
    if (!member) return <p className={cl("note")}>{user.username} is not a member of {guild.name} (or Discord hasn't loaded them yet).</p>;

    const allRoles = GuildRoleStore.getSortedRoles(guildId);
    const memberRoles = allRoles.filter(r => member.roles.includes(r.id));
    const everyone = allRoles.find(r => r.id === guildId);
    const perms = memberRoles.reduce((acc, r) => acc | r.permissions, everyone?.permissions ?? 0n);
    const isOwner = guild.ownerId === user.id;
    const keyPerms = isOwner ? ["Owner (everything)"] : keyPermissions(perms);
    const joined = member.joinedAt ? new Date(member.joinedAt).getTime() : null;
    const timeout = member.communicationDisabledUntil ? new Date(member.communicationDisabledUntil).getTime() : 0;
    const voiceChannelId = VoiceStateStore.getUserVoiceChannelId(guildId, user.id);

    return (
        <>
            <Section title={`In ${guild.name}`}>
                <Field label="Joined" value={joined ? ts(joined) : "-"} />
                <Field label="Member for" value={joined ? age(joined) : "-"} />
                <Field label="Account age when joining" value={joined ? duration(joined - SnowflakeUtils.extractTimestamp(user.id)) : "-"} warn={!!joined && joined - SnowflakeUtils.extractTimestamp(user.id) < 86_400_000} />
                <Field label="Server nickname" value={member.nick || "-"} />
                <Field label="Roles" value={memberRoles.length.toLocaleString()} />
                <Field label="Highest role" value={memberRoles[0] ? <RoleChip role={memberRoles[0]} /> : "@everyone"} />
                <Field label="Owner" value={isOwner ? "Yes 👑" : "No"} />
                <Field label="Boosting since" value={member.premiumSince ? ts(new Date(member.premiumSince).getTime()) : "Not boosting"} />
                <Field label="Timed out" value={timeout > Date.now() ? <>until {ts(timeout)}</> : "No"} warn={timeout > Date.now()} />
                <Field label="In voice" value={voiceChannelId ? `🔊 ${ChannelStore.getChannel(voiceChannelId)?.name ?? "unknown"}` : "No"} />
            </Section>
            <Chips title="Key permissions" items={keyPerms.map(p => <span key={p} className={cl("chip")}>{p}</span>)} />
            <Chips title="Roles" items={memberRoles.map(r => <RoleChip key={r.id} role={r} />)} />
        </>
    );
}

function SocialSection({ user }: { user: User; }) {
    const me = UserStore.getCurrentUser();
    if (user.id === me.id) return null;

    const isFriend = RelationshipStore.isFriend(user.id);
    const since = RelationshipStore.getSince(user.id);
    const mutualGuilds = UserProfileStore.getMutualGuilds(user.id);
    const mutualFriends = UserProfileStore.getMutualFriendsCount(user.id);
    // fallback when the profile was never opened: check the members Discord has loaded
    const cachedMutual = mutualGuilds ? null : GuildStore.getGuildsArray().filter(g => GuildMemberStore.getMember(g.id, user.id)).length;

    return (
        <Section title="You and them">
            <Field label="Relationship" value={isFriend ? "Friends" : RelationshipStore.isBlocked(user.id) ? "Blocked" : RelationshipStore.isIgnored(user.id) ? "Ignored" : "Not friends"} />
            {isFriend && since && <Field label="Friends since" value={ts(new Date(since).getTime())} />}
            {isFriend && since && <Field label="Friends for" value={age(new Date(since).getTime())} />}
            <Field label="Friend nickname" value={RelationshipStore.getNickname(user.id) || "-"} />
            <Field label="Mutual servers" value={mutualGuilds ? mutualGuilds.length.toLocaleString() : `${cachedMutual} or more`} />
            <Field label="Mutual friends" value={mutualFriends != null ? mutualFriends.toLocaleString() : "Open their profile to load"} />
            <Field label="Your note" value={RelationshipStore.getNote(user.id) || "-"} />
        </Section>
    );
}

function PresenceSection({ user }: { user: User; }) {
    const status = PresenceStore.getStatus(user.id);
    const clients = Object.keys(PresenceStore.getClientStatus(user.id) ?? {}).map(p => PLATFORMS[p] ?? p);
    const activities = PresenceStore.getActivities(user.id).filter(a => a.type !== 4); // 4 = custom status
    const custom = PresenceStore.getActivities(user.id).find(a => a.type === 4);

    return (
        <Section title="Right now">
            <Field label="Status" value={STATUS[status] ?? status} />
            <Field label="Online on" value={clients.length ? clients.join(", ") : "-"} />
            <Field label="Custom status" value={custom?.state || "-"} />
            <Field label="Activities" value={activities.length ? activities.map(a => a.name).join(", ") : "-"} />
        </Section>
    );
}

// ───────────────────────── modal ─────────────────────────

function buildSummary(user: User, guildId?: string) {
    const created = SnowflakeUtils.extractTimestamp(user.id);
    const member = guildId ? GuildMemberStore.getMember(guildId, user.id) : null;
    const badges = BADGES.filter(([bit]) => (user.publicFlags & bit) === bit).map(([, n]) => n);
    return [
        `**${user.globalName || user.username}** (@${user.username} · ${user.id})`,
        `Account created <t:${Math.floor(created / 1000)}:D> (<t:${Math.floor(created / 1000)}:R>)`,
        member?.joinedAt ? `Joined this server <t:${Math.floor(new Date(member.joinedAt).getTime() / 1000)}:D>` : null,
        badges.length ? `Badges: ${badges.join(", ")}` : null,
        user.bot ? "🤖 Bot account" : null
    ].filter(Boolean).join("\n");
}

function UserModal({ user, guildId, modalProps }: { user: User; guildId?: string; modalProps: RenderModalProps; }) {
    const badges = BADGES.filter(([bit]) => (user.publicFlags & bit) === bit).map(([, name]) => name);

    return (
        <Modal
            {...modalProps}
            size="lg"
            title={
                <div className={cl("header")}>
                    <img className={cl("avatar")} src={user.getAvatarURL(guildId, 128, true)} alt="" />
                    <span>{user.globalName || user.username}</span>
                </div>
            }
            actions={[
                { text: "Copy summary", variant: "secondary", onClick: () => copyWithToast(buildSummary(user, guildId), "Summary copied!") },
                { text: "Copy ID", variant: "secondary", onClick: () => copyWithToast(user.id, "User ID copied!") },
                { text: "Close", variant: "primary", onClick: modalProps.onClose }
            ]}
        >
            <div className={cl("content")}>
                <AccountSection user={user} />
                <Chips title="Badges" items={badges.map(b => <span key={b} className={cl("chip")}>{b}</span>)} />
                {guildId && <ServerSection user={user} guildId={guildId} />}
                <SocialSection user={user} />
                <PresenceSection user={user} />
                <p className={cl("note")}>Some info (Nitro, mutual friends) only shows up after you open the user's profile once.</p>
            </div>
        </Modal>
    );
}
