<script lang="ts">
  import { m } from "$lib/i18n";
  import { colorStore } from "$lib/stores/colorStore";
  import { currentGuild } from "$lib/stores/currentGuild";
  import { currentInstance } from "$lib/stores/instanceStore";
  import { wizardApi, type WizardChecklistItem } from "$lib/api/index.ts";
  import { logger } from "$lib/logger";

  let items = $state<WizardChecklistItem[]>([]);
  let visible = $state(false);
  let latestGuildId: string | null = null;

  const labels: Record<string, () => string> = {
    welcome: m.features.multigreetsName,
    logging: m.features.loggingName,
    roles: m.features.roleMenusName,
    automod: m.automod.title,
    "xp-notifications": m.dashboard.checklistXpNotifications,
    wizard: m.dashboard.checklistRunWizard
  };

  const pages: Record<string, string> = {
    welcome: "/dashboard/multigreets",
    logging: "/dashboard/logging",
    roles: "/dashboard/role-menus",
    automod: "/dashboard/automod",
    "xp-notifications": "/dashboard/xp"
  };

  function hrefFor(id: string, guildId: string) {
    return id === "wizard" ? `/wizard?guild=${guildId}&type=quick-setup` : (pages[id] ?? "/dashboard");
  }

  async function load(guildId: string | null) {
    latestGuildId = guildId;
    visible = false;
    items = [];
    if (!guildId) return;

    try {
      const response = await wizardApi.getChecklist(guildId);
      if (guildId !== latestGuildId) return;
      items = (response?.items ?? []).filter((item) => item.id in labels);
      visible = !!response?.visible && items.length > 0;
    } catch (err) {
      logger.error("Failed to load the getting started checklist", err);
    }
  }

  async function dismiss() {
    const guildId = latestGuildId;
    if (!guildId) return;

    try {
      await wizardApi.dismissChecklist(guildId);
      if (guildId === latestGuildId) visible = false;
    } catch (err) {
      logger.error("Failed to dismiss the getting started checklist", err);
    }
  }

  $effect(() => {
    void $currentInstance;
    void load($currentGuild?.id?.toString() ?? null);
  });
</script>

{#if visible && $currentGuild}
  <section
    class="rounded-xl border p-4"
    style="background: {$colorStore.primary}08; border-color: {$colorStore.primary}20;"
    aria-labelledby="getting-started-title"
  >
    <div class="flex items-start gap-3">
      <div class="min-w-0 flex-1">
        <h2 id="getting-started-title" class="font-medium" style="color: {$colorStore.text};">
          {m.dashboard.checklistTitle()}
        </h2>
        <p class="text-sm" style="color: {$colorStore.muted};">{m.dashboard.checklistIntro()}</p>
      </div>
      <button
        type="button"
        class="shrink-0 min-h-[44px] rounded-lg px-4 text-sm font-medium border transition-colors"
        style="background: {$colorStore.primary}10; border-color: {$colorStore.primary}20; color: {$colorStore.text};"
        onclick={dismiss}
      >
        {m.common.dismiss()}
      </button>
    </div>

    <ul class="mt-2">
      {#each items as item, index (item.id)}
        <li style={index > 0 ? `border-top: 1px solid ${$colorStore.primary}20;` : ""}>
          <a
            href={hrefFor(item.id, $currentGuild.id.toString())}
            class="flex items-center gap-3 min-h-[44px] py-2"
          >
            <i
              class="{item.done ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle'} shrink-0"
              style="color: {item.done ? $colorStore.primary : $colorStore.muted}; width: 20px; text-align: center;"
              aria-hidden="true"
            ></i>
            <span class="min-w-0 flex-1 text-sm" style="color: {item.done ? $colorStore.muted : $colorStore.text};">
              {labels[item.id]()}
            </span>
            <span class="sr-only">{item.done ? m.common.done() : m.features.statusNotSetUp()}</span>
          </a>
        </li>
      {/each}
    </ul>
  </section>
{/if}
