<script lang="ts">
  import { m } from "$lib/i18n";
  import { colorStore } from "$lib/stores/colorStore";
  import PreviewCard from "$lib/components/specialized/PreviewCard.svelte";
  import type { DiscordUser } from "$lib/types/discord";
  import {
    buildDefaultEmbed,
    buildPreviewRows,
    DEFAULT_NAME,
    hasMessageContent,
    messageParts,
    type PreviewOption
  } from "../../roleMenuDefaults";

  /** Inputs for the live preview of a role menu's message. */
  interface Props {
    /** The embed builder value, empty for the default message */
    message: unknown;
    /** The menu name */
    name: string;
    /** Dropdown or buttons */
    style: number;
    /** Dropdown hint text, blank for the default */
    placeholder: string;
    /** Pick any or pick one */
    mode: number;
    /** Options in display order */
    options: PreviewOption[];
    /** Whether the menu is paused */
    paused?: boolean;
    /** The signed in user, for placeholder previews */
    user?: DiscordUser | null;
    /** The guild ID, for placeholder previews */
    guildId?: bigint | string | null;
  }

  let { message, name, style, placeholder, mode, options, paused = false, user = null, guildId = null }: Props =
    $props();

  function formatOptionsLines(list: PreviewOption[]): string {
    return list
      .map((o) => `${o.emoji ? `${o.emoji} ` : ""}**${o.label}**${o.description ? `: ${o.description}` : ""}`)
      .join("\n");
  }

  function replaceOptionsPlaceholder(text: string | undefined, list: PreviewOption[]): string {
    if (!text) return "";
    if (!/%rolemenu\.options%/i.test(text)) return text;
    return text.replace(/%rolemenu\.options%/gi, formatOptionsLines(list));
  }

  let parts = $derived.by(() => {
    if (hasMessageContent(message)) {
      const parsed = messageParts(message);
      return {
        content: replaceOptionsPlaceholder(parsed.content, options),
        embeds: parsed.embeds.map((embed: any) => ({
          ...embed,
          description: embed.description ? replaceOptionsPlaceholder(embed.description, options) : embed.description,
          fields: Array.isArray(embed.fields)
            ? embed.fields.map((field: any) => ({
                ...field,
                value: field.value ? replaceOptionsPlaceholder(field.value, options) : field.value
              }))
            : embed.fields
        }))
      };
    }
    return { content: "", embeds: [buildDefaultEmbed(name || DEFAULT_NAME, options)] };
  });

  /** The mock dropdown or button rows. */
  let rows = $derived(buildPreviewRows(style, placeholder, mode, options));
</script>

<div class:opacity-60={paused}>
  <PreviewCard
    content={parts.content}
    embeds={parts.embeds}
    componentRows={rows}
    {user}
    {guildId}
    emptyMessage={m.roleMenus.previewEmpty()}
  />
</div>

{#if paused}
  <p class="text-xs mt-3" style="color: {$colorStore.muted}">
    {m.roleMenus.previewPaused()}
  </p>
{/if}
