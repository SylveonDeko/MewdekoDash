<script lang="ts">
  import { untrack } from "svelte";
  import { m } from "$lib/i18n";
  import { colorStore } from "$lib/stores/colorStore";
  import DiscordSelector from "$lib/components/forms/DiscordSelector.svelte";
  import PluginCard from "$lib/components/plugin/PluginCard.svelte";
  import type { Named, SourceRoute } from "./loggingModel";

  interface Props {
    sources: Named[];
    channels: Named[];
    routes: SourceRoute[];
    onroutes: (routes: SourceRoute[]) => void;
  }

  interface Row {
    key: number;
    sourceId: string | null;
    logChannelId: string | null;
  }

  let { sources, channels, routes, onroutes }: Props = $props();

  let nextKey = 0;
  let rows: Row[] = $state([]);
  let seeded = "";

  const complete = (list: Row[]): SourceRoute[] => {
    const seen = new Set<string>();
    const result: SourceRoute[] = [];
    for (const row of list) {
      if (!row.sourceId || !row.logChannelId || seen.has(row.sourceId)) continue;
      seen.add(row.sourceId);
      result.push({ sourceId: row.sourceId, logChannelId: row.logChannelId });
    }
    return result;
  };

  $effect(() => {
    const incoming = JSON.stringify(routes);
    if (incoming === seeded) return;
    seeded = incoming;
    const drafts = untrack(() => rows).filter(row => !row.sourceId || !row.logChannelId);
    rows = [...routes.map(route => ({ key: nextKey++, ...route })), ...drafts];
  });

  function commit(next: Row[]) {
    rows = next;
    const saved = complete(next);
    const outgoing = JSON.stringify(saved);
    if (outgoing === seeded) return;
    seeded = outgoing;
    onroutes(saved);
  }

  function pick(detail: { selected: string | string[] | null }): string | null {
    const selected = Array.isArray(detail.selected) ? (detail.selected[0] ?? null) : detail.selected;
    return selected || null;
  }

  function sourcesFor(row: Row): Named[] {
    const taken = new Set(rows.filter(other => other.key !== row.key).map(other => other.sourceId));
    return sources.filter(source => !taken.has(source.id));
  }
</script>

<PluginCard title={m.logging.routeTitle()} alwaysOpen>
  <p class="text-sm" style="color: {$colorStore.muted};">{m.logging.routeHint()}</p>

  {#each rows as row (row.key)}
    <div class="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-2 min-w-0">
      <div class="min-w-0">
        <DiscordSelector
          type="channel"
          options={sourcesFor(row)}
          selected={row.sourceId}
          placeholder={m.logging.routeSourcePlaceholder()}
          ariaLabel={m.logging.routeSourcePlaceholder()}
          onchange={(detail) => commit(rows.map(other => (other.key === row.key ? { ...other, sourceId: pick(detail) } : other)))}
        />
      </div>
      <div class="min-w-0">
        <DiscordSelector
          type="channel"
          options={channels}
          selected={row.logChannelId}
          placeholder={m.logging.routeTargetPlaceholder()}
          ariaLabel={m.logging.routeTargetPlaceholder()}
          onchange={(detail) => commit(rows.map(other => (other.key === row.key ? { ...other, logChannelId: pick(detail) } : other)))}
        />
      </div>
      <button
        type="button"
        class="px-4 rounded-xl min-h-[50px] font-medium"
        style="background: {$colorStore.primary}20; color: {$colorStore.text}; border: 1px solid {$colorStore.primary}30;"
        onclick={() => commit(rows.filter(other => other.key !== row.key))}
      >
        {m.common.remove()}
      </button>
    </div>
  {/each}

  <button
    type="button"
    class="px-5 rounded-xl min-h-[50px] font-medium"
    style="background: {$colorStore.primary}20; color: {$colorStore.text}; border: 1px solid {$colorStore.primary}30;"
    onclick={() => (rows = [...rows, { key: nextKey++, sourceId: null, logChannelId: null }])}
  >
    {m.logging.routeAdd()}
  </button>
</PluginCard>
