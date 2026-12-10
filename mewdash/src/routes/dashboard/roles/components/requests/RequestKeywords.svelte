<script lang="ts">
  import { untrack } from "svelte";
  import { fade } from "svelte/transition";
  import { m } from "$lib/i18n";
  import { colorStore } from "$lib/stores/colorStore";
  import { currentGuild } from "$lib/stores/currentGuild";
  import { logger } from "$lib/logger";
  import { safeLocalStorage } from "$lib/safeStorage";
  import PluginCard from "$lib/components/plugin/PluginCard.svelte";
  import Notification from "$lib/components/ui/Notification.svelte";
  import { roleRequestsApi, type RoleRequestRole, type RoleRequestSource } from "$lib/api/index.ts";

  interface Props {
    /** Changes whenever the settings are saved, so the list follows the source toggles. */
    version: number;
  }

  let { version }: Props = $props();

  const PAGE_SIZE = 20;

  let roles = $state<RoleRequestRole[]>([]);
  let loading = $state(false);
  let refreshing = $state(false);
  let shown = $state(PAGE_SIZE);
  let drafts = $state<Record<string, string>>({});
  let dismissed = $state<Record<string, string[]>>({});
  let showNotification = $state(false);
  let notificationMessage = $state("");
  let loadedKey = "";

  const visible = $derived(roles.slice(0, shown));
  const inputStyle = $derived(`background: ${$colorStore.primary}10; border-color: ${$colorStore.primary}30; color: ${$colorStore.text};`);
  const chipStyle = $derived(`background: ${$colorStore.primary}15; color: ${$colorStore.text};`);

  function storageKey(guildId: bigint | string) {
    return `roleRequests.dismissed.${guildId}`;
  }

  function readDismissed(guildId: bigint | string): Record<string, string[]> {
    try {
      const raw = safeLocalStorage.getItem(storageKey(guildId));
      return raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
    } catch {
      return {};
    }
  }

  function notify(message: string) {
    notificationMessage = message;
    showNotification = true;
    setTimeout(() => {
      showNotification = false;
    }, 3000);
  }

  function sourceLabel(source: RoleRequestSource): string {
    switch (source) {
      case "selfAssignable":
        return m.roleRequests.sourceSelfAssignable();
      case "roleMenu":
        return m.roleRequests.sourceRoleMenus();
      case "reactionRole":
        return m.roleRequests.sourceReactionRoles();
      default:
        return m.roleRequests.sourceOnboarding();
    }
  }

  function pending(role: RoleRequestRole): string[] {
    const hidden = dismissed[String(role.roleId)] ?? [];
    return role.suggestions.filter((s) => !hidden.includes(s) && !role.keywords.includes(s));
  }

  async function load(refresh = false) {
    if (!$currentGuild?.id) return;
    if (refresh) refreshing = true;
    else loading = true;
    try {
      roles = (await roleRequestsApi.roles($currentGuild.id, refresh)) ?? [];
      dismissed = readDismissed($currentGuild.id);
    } catch (err) {
      logger.error("Failed to load role request roles", err);
      notify(m.roleRequests.errorLoad());
    } finally {
      loading = false;
      refreshing = false;
    }
  }

  async function save(role: RoleRequestRole, next: string[]) {
    if (!$currentGuild?.id) return;
    const previous = [...role.keywords];
    setKeywords(role.roleId, next);
    try {
      const saved = await roleRequestsApi.setKeywords($currentGuild.id, role.roleId, next);
      setKeywords(role.roleId, [...saved.keywords]);
    } catch (err) {
      logger.error("Failed to save role request keywords", err);
      setKeywords(role.roleId, previous);
      notify(m.roleRequests.errorKeywords());
    }
  }

  function setKeywords(roleId: bigint, keywords: string[]) {
    roles = roles.map((r) => (String(r.roleId) === String(roleId) ? { ...r, keywords } : r));
  }

  function addDraft(role: RoleRequestRole) {
    const id = String(role.roleId);
    const text = (drafts[id] ?? "").trim();
    if (!text) return;
    drafts[id] = "";
    if (!role.keywords.includes(text.toLowerCase())) void save(role, [...role.keywords, text]);
  }

  function dismiss(role: RoleRequestRole, suggestion: string) {
    if (!$currentGuild?.id) return;
    const id = String(role.roleId);
    dismissed[id] = [...(dismissed[id] ?? []), suggestion];
    safeLocalStorage.setItem(storageKey($currentGuild.id), JSON.stringify(dismissed));
  }

  $effect(() => {
    const key = `${$currentGuild?.id ?? ""}:${version}`;
    untrack(() => {
      if ($currentGuild?.id && loadedKey !== key) {
        loadedKey = key;
        void load();
      }
    });
  });
</script>

{#if showNotification}
  <div class="fixed top-4 right-4 z-50" transition:fade>
    <Notification message={notificationMessage} type="error" />
  </div>
{/if}

{#snippet refreshButton()}
  <button
    type="button"
    class="flex items-center justify-center gap-2 px-4 rounded-xl min-h-[44px] text-sm font-medium focus:outline-hidden focus:ring-2"
    style="background: {$colorStore.primary}20; color: {$colorStore.primary}; border: 1px solid {$colorStore.primary}30;"
    disabled={refreshing}
    aria-busy={refreshing}
    onclick={() => load(true)}
  >
    <i class="fa-solid fa-rotate {refreshing ? 'fa-spin' : ''}" aria-hidden="true"></i>
    <span>{m.roleRequests.tabRefreshOnboarding()}</span>
  </button>
{/snippet}

<PluginCard title={m.roleRequests.keywordsTitle()} actions={refreshButton}>
  {#if !loading && roles.length === 0}
    <p class="text-sm" style="color: {$colorStore.muted};">{m.roleRequests.keywordsEmpty()}</p>
  {/if}

  {#each visible as role, i (String(role.roleId))}
    {@const id = String(role.roleId)}
    {@const suggestions = pending(role)}
    <div class="space-y-2 {i > 0 ? 'pt-4 border-t' : ''}" style="border-color: {$colorStore.primary}20;">
      <div>
        <div class="font-medium break-words" style="color: {$colorStore.text};">{role.name}</div>
        <div class="text-xs" style="color: {$colorStore.muted};">{role.sources.map(sourceLabel).join(", ")}</div>
      </div>

      {#if role.keywords.length > 0}
        <div class="flex flex-wrap gap-2">
          {#each role.keywords as keyword (keyword)}
            <span class="inline-flex items-center pl-3 rounded-full text-sm" style={chipStyle}>
              <span class="break-all">{keyword}</span>
              <button
                type="button"
                class="min-w-[44px] min-h-[44px] flex items-center justify-center"
                aria-label={m.roleRequests.keywordRemove({ keyword })}
                onclick={() => save(role, role.keywords.filter((k) => k !== keyword))}
              >
                <i class="fa-solid fa-xmark" aria-hidden="true"></i>
              </button>
            </span>
          {/each}
        </div>
      {/if}

      <form
        class="flex gap-2"
        onsubmit={(e) => {
          e.preventDefault();
          addDraft(role);
        }}
      >
        <input
          type="text"
          maxlength="40"
          bind:value={drafts[id]}
          placeholder={m.roleRequests.keywordPlaceholder()}
          aria-label={m.roleRequests.keywordPlaceholder()}
          class="grow min-w-0 p-3 rounded-lg border focus:ring-2 min-h-[50px]"
          style={inputStyle}
        >
        <button
          type="submit"
          class="min-w-[50px] min-h-[50px] shrink-0 rounded-lg flex items-center justify-center focus:outline-hidden focus:ring-2"
          style="background: {$colorStore.primary}20; color: {$colorStore.primary}; border: 1px solid {$colorStore.primary}30;"
          aria-label={m.roleRequests.keywordAdd()}
        >
          <i class="fa-solid fa-plus" aria-hidden="true"></i>
        </button>
      </form>

      {#if suggestions.length > 0}
        <div class="text-xs" style="color: {$colorStore.muted};">{m.roleRequests.suggestionsLabel()}</div>
        <div class="flex flex-wrap gap-2">
          {#each suggestions as suggestion (suggestion)}
            <span class="inline-flex items-center pl-3 rounded-full text-sm" style={chipStyle}>
              <span class="break-all">{suggestion}</span>
              <button
                type="button"
                class="min-w-[44px] min-h-[44px] flex items-center justify-center"
                aria-label={m.roleRequests.suggestionAccept({ keyword: suggestion })}
                onclick={() => save(role, [...role.keywords, suggestion])}
              >
                <i class="fa-solid fa-check" aria-hidden="true"></i>
              </button>
              <button
                type="button"
                class="min-w-[44px] min-h-[44px] flex items-center justify-center"
                aria-label={m.roleRequests.suggestionDismiss({ keyword: suggestion })}
                onclick={() => dismiss(role, suggestion)}
              >
                <i class="fa-solid fa-xmark" aria-hidden="true"></i>
              </button>
            </span>
          {/each}
        </div>
      {/if}
    </div>
  {/each}

  {#if roles.length > shown}
    <button
      type="button"
      class="w-full min-h-[44px] rounded-xl text-sm font-medium focus:outline-hidden focus:ring-2"
      style="background: {$colorStore.primary}20; color: {$colorStore.primary}; border: 1px solid {$colorStore.primary}30;"
      onclick={() => (shown += PAGE_SIZE)}
    >
      {m.roleRequests.showMore()}
    </button>
  {/if}
</PluginCard>
