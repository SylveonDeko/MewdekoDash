// lib/config/dashboardAccessSections.ts
import { allDashboardFeatures, type NavigationItem } from "./navigationItems";

/**
 * Maps each dashboard nav item's href to the bot API controller name(s) (the "section" the
 * DashboardAccessEnforcementFilter checks) that back it. Used to present restricted access grants
 * grouped by dashboard feature instead of raw controller names.
 *
 * Items with no entry here (e.g. "Performance", which is global bot infrastructure rather than
 * per-guild data) are not grantable through the access picker.
 */
const sectionsByHref: Record<string, string[]> = {
  "/dashboard/administration": ["Administration", "ChannelTools", "ChannelActions", "Lockdown"],
  "/dashboard/afk": ["Afk"],
  "/dashboard/achievements": ["Achievements"],
  "/dashboard/auditlog": ["AuditLog"],
  "/dashboard/automations": ["Automations"],
  "/dashboard/globallist": ["GlobalList"],
  "/dashboard/birthday": ["Birthday"],
  "/dashboard/wordoftheday": ["WordOfTheDay"],
  "/dashboard/chatsaver": ["Chat"],
  "/dashboard/confessions": ["Confessions"],
  "/dashboard/counting": ["Counting"],
  "/dashboard/currency": ["Currency"],
  "/dashboard/minecraft": ["Minecraft"],
  "/dashboard/statchannels": ["StatChannel"],
  "/dashboard/customvoice": ["CustomVoice"],
  "/dashboard/embedbuilder": ["Embeds"],
  "/dashboard/alerts": ["Feeds", "StreamNotifications", "Twitch", "FreeGames"],
  "/dashboard/forms": ["Forms"],
  "/dashboard/giveaways": ["Giveaways"],
  "/dashboard/multigreets": ["MultiGreet"],
  "/dashboard/highlights": ["Highlights"],
  "/dashboard/invites": ["InviteTracking"],
  "/dashboard/logging": ["Logging"],
  "/dashboard/messagestats": ["MessageCount"],
  "/dashboard/serverstats": ["ServerStats"],
  "/dashboard/roles": ["RoleMenus", "RoleStates", "StatusRoles", "StatRoles", "RoleGreet", "Protection"],
  "/dashboard/liveboards": ["LiveBoards"],
  "/dashboard/linkfix": ["LinkFix"],
  "/dashboard/bridges": ["Bridge"],
  "/dashboard/moderation": ["Moderation", "Protection"],
  "/dashboard/automod": ["Protection", "Filter", "AutoMod"],
  "/dashboard/polls": ["Poll"],
  "/dashboard/utility": ["Utility", "Guild"],
  "/dashboard/ai": ["Utility", "Guild"],
  "/dashboard/music": ["Music"],
  "/dashboard/patreon": ["Patreon"],
  "/dashboard/channel-messages": ["Repeaters", "Stickies", "AutoReactions"],
  "/dashboard/reputation": ["Reputation"],
  "/dashboard/settings": ["Guild"],
  "/dashboard/starboard": ["Starboard"],
  "/dashboard/suggestions": ["Suggestions"],
  "/dashboard/tickets": ["Ticket"],
  "/dashboard/channel-access": ["ChannelAccess"],
  "/dashboard/todo": ["Todo"],
  "/dashboard/chat-triggers": ["ChatTriggers"],
  "/dashboard/votes": ["Votes"],
  "/dashboard/xp": ["Xp"],
};

export interface DashboardAccessSectionGroup {
  label: () => string;
  icon: string;
  category: string;
  /** Bot API controller name(s) this dashboard feature depends on. */
  sections: string[];
}

/**
 * The grantable dashboard sections, one entry per nav feature that maps to at least one bot API
 * controller. Grouped/ordered the same way the sidebar is.
 */
export const dashboardAccessSectionGroups: DashboardAccessSectionGroup[] = allDashboardFeatures
  .filter((item: NavigationItem) => !item.ownerOnly && sectionsByHref[item.href]?.length)
  .map((item: NavigationItem) => ({
    label: item.label,
    icon: item.icon,
    category: item.category,
    sections: sectionsByHref[item.href],
  }));
