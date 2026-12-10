<script lang="ts">
  import { onMount, untrack } from "svelte";
  import { fade } from "svelte/transition";
  import { m } from "$lib/i18n";
  import { colorStore } from "$lib/stores/colorStore";
  import { currentGuild } from "$lib/stores/currentGuild";
  import { logger } from "$lib/logger";
  import DiscordSelector from "$lib/components/forms/DiscordSelector.svelte";
  import SettingField from "$lib/components/forms/SettingField.svelte";
  import ToggleRow from "$lib/components/forms/ToggleRow.svelte";
  import NumberField from "$lib/components/plugin/NumberField.svelte";
  import PluginCard from "$lib/components/plugin/PluginCard.svelte";
  import Notification from "$lib/components/ui/Notification.svelte";
  import { createAutoSave } from "$lib/utils/autoSave.svelte";
  import { clientApi, roleRequestsApi, type RoleRequestSettings } from "$lib/api/index.ts";
  import TabToolbar from "./TabToolbar.svelte";
  import RequestKeywords from "./requests/RequestKeywords.svelte";

  type Unit = "minutes" | "hours" | "days";
  const UNIT_MINUTES: Record<Unit, number> = { minutes: 1, hours: 60, days: 1440 };
  const HEX = /^#?([0-9a-f]{6})$/i;
  const SAVE_KEY = "roleRequests";

  interface Form {
    enabled: boolean;
    useSelfAssignable: boolean;
    useRoleMenus: boolean;
    useReactionRoles: boolean;
    useOnboarding: boolean;
    channelIds: string[];
    cooldownSeconds: number;
    channelCapPerMinute: number;
    backoffThreshold: number;
    backoffWindowSeconds: number;
    backoffSeconds: number;
    minAgeValue: number;
    minAgeUnit: Unit;
    replyWhenNotAssignable: boolean;
    deleteAfterSeconds: number;
    embedTitle: string;
    embedDescription: string;
    colorText: string;
    ideaChannelId: string | null;
    useAi: boolean;
    aiAvailable: boolean;
  }

  let form = $state<Form | null>(null);
  let textChannels = $state<Array<{ id: string; name: string }>>([]);
  let scopeVersion = $state(0);
  let showNotification = $state(false);
  let notificationMessage = $state("");
  let loadedFor = "";

  const autoSave = createAutoSave({ onError: () => notify(m.roleRequests.errorSave()) });

  const unitOptions = $derived([
    { id: "minutes", name: m.common.minutes(), label: m.common.minutes() },
    { id: "hours", name: m.common.hours(), label: m.common.hours() },
    { id: "days", name: m.common.days(), label: m.common.days() }
  ]);

  const channelOptions = $derived(textChannels.map((c) => ({ id: String(c.id), name: c.name, type: 0 })));
  const colorValid = $derived(!form || form.colorText.trim() === "" || HEX.test(form.colorText.trim()));
  const swatch = $derived(form && HEX.test(form.colorText.trim()) ? `#${form.colorText.trim().replace("#", "")}` : "#000000");
  const inputStyle = $derived(`background: ${$colorStore.primary}10; border-color: ${$colorStore.primary}30; color: ${$colorStore.text};`);
  const inputClass = "w-full p-3 rounded-lg border focus:ring-2 min-h-[50px]";

  function notify(message: string) {
    notificationMessage = message;
    showNotification = true;
    setTimeout(() => {
      showNotification = false;
    }, 3000);
  }

  function splitMinutes(total: number): { value: number; unit: Unit } {
    if (total > 0 && total % 1440 === 0) return { value: total / 1440, unit: "days" };
    if (total > 0 && total % 60 === 0) return { value: total / 60, unit: "hours" };
    return { value: total, unit: "minutes" };
  }

  function toHex(color: number | null | undefined): string {
    return color == null ? "" : `#${color.toString(16).padStart(6, "0")}`;
  }

  function toForm(s: RoleRequestSettings): Form {
    const age = splitMinutes(s.minMemberAgeMinutes);
    return {
      enabled: s.enabled,
      useSelfAssignable: s.useSelfAssignable,
      useRoleMenus: s.useRoleMenus,
      useReactionRoles: s.useReactionRoles,
      useOnboarding: s.useOnboarding,
      channelIds: (s.channelIds ?? []).map(String),
      cooldownSeconds: s.cooldownSeconds,
      channelCapPerMinute: s.channelCapPerMinute,
      backoffThreshold: s.backoffThreshold,
      backoffWindowSeconds: s.backoffWindowSeconds,
      backoffSeconds: s.backoffSeconds,
      minAgeValue: age.value,
      minAgeUnit: age.unit,
      replyWhenNotAssignable: s.replyWhenNotAssignable,
      deleteAfterSeconds: s.deleteAfterSeconds,
      embedTitle: s.embedTitle ?? "",
      embedDescription: s.embedDescription ?? "",
      colorText: toHex(s.embedColor),
      ideaChannelId: s.ideaChannelId ? String(s.ideaChannelId) : null,
      useAi: s.useAi === true,
      aiAvailable: s.aiAvailable === true
    };
  }

  function toBody(f: Form): RoleRequestSettings {
    const color = HEX.test(f.colorText.trim()) ? parseInt(f.colorText.trim().replace("#", ""), 16) : null;
    return {
      enabled: f.enabled,
      useSelfAssignable: f.useSelfAssignable,
      useRoleMenus: f.useRoleMenus,
      useReactionRoles: f.useReactionRoles,
      useOnboarding: f.useOnboarding,
      channelIds: f.channelIds.map((id) => BigInt(id)),
      cooldownSeconds: f.cooldownSeconds,
      channelCapPerMinute: f.channelCapPerMinute,
      backoffThreshold: f.backoffThreshold,
      backoffWindowSeconds: f.backoffWindowSeconds,
      backoffSeconds: f.backoffSeconds,
      minMemberAgeMinutes: Math.round((Number(f.minAgeValue) || 0) * UNIT_MINUTES[f.minAgeUnit]),
      replyWhenNotAssignable: f.replyWhenNotAssignable,
      deleteAfterSeconds: f.deleteAfterSeconds,
      embedTitle: f.embedTitle.trim() || null,
      embedDescription: f.embedDescription.trim() || null,
      embedColor: color,
      ideaChannelId: f.ideaChannelId ? BigInt(f.ideaChannelId) : null,
      useAi: f.useAi
    };
  }

  async function load() {
    if (!$currentGuild?.id) return;
    try {
      const [channels, settings] = await Promise.all([
        clientApi.getTextChannels($currentGuild.id),
        roleRequestsApi.get($currentGuild.id)
      ]);
      textChannels = channels ?? [];
      form = toForm(settings);
    } catch (err) {
      logger.error("Failed to load role requests", err);
      notify(m.roleRequests.errorLoad());
    }
  }

  async function persist() {
    if (!$currentGuild?.id || !form) return;
    await roleRequestsApi.update($currentGuild.id, toBody(form));
    scopeVersion++;
  }

  function saveNow() {
    autoSave.now(SAVE_KEY, persist);
  }

  function saveSoon() {
    autoSave.schedule(SAVE_KEY, persist);
  }

  function flush() {
    void autoSave.flush(SAVE_KEY);
  }

  function toggle(key: "useSelfAssignable" | "useRoleMenus" | "useReactionRoles" | "useOnboarding" | "replyWhenNotAssignable" | "useAi", value: boolean) {
    if (!form) return;
    form[key] = value;
    saveNow();
  }

  function number(key: "cooldownSeconds" | "channelCapPerMinute" | "backoffThreshold" | "backoffWindowSeconds" | "backoffSeconds" | "minAgeValue" | "deleteAfterSeconds", value: number | null) {
    if (!form) return;
    form[key] = value ?? 0;
    saveSoon();
  }

  function setColor(value: string) {
    if (!form) return;
    form.colorText = value;
    if (value.trim() === "" || HEX.test(value.trim())) saveSoon();
  }

  onMount(() => {
    const id = String($currentGuild?.id ?? "");
    if (id && loadedFor !== id) {
      loadedFor = id;
      void load();
    }
  });

  $effect(() => {
    const id = String($currentGuild?.id ?? "");
    untrack(() => {
      if (id && loadedFor !== id) {
        loadedFor = id;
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

<div class="space-y-4 min-w-0" onfocusout={flush}>
  <TabToolbar {autoSave} />

  {#if form}
    <PluginCard
      title={m.roleRequests.title()}
      enabled={form.enabled}
      onToggle={(value) => {
        if (form) {
          form.enabled = value;
          saveNow();
        }
      }}
    >
      <SettingField label={m.common.channels()} id="rr-channels">
        <DiscordSelector
          id="rr-channels"
          type="channel"
          options={channelOptions}
          bind:selected={form.channelIds}
          multiple={true}
          placeholder={m.roleRequests.channelsPlaceholder()}
          onchange={(d) => {
            if (form) {
              form.channelIds = Array.isArray(d.selected) ? d.selected : [];
              saveNow();
            }
          }}
        />
      </SettingField>

      <div>
        <span class="block text-sm font-medium mb-1" style="color: {$colorStore.text};">{m.roleRequests.sourcesTitle()}</span>
        <ToggleRow checked={form.useSelfAssignable} title={m.roleRequests.sourceSelfAssignable()} colors={$colorStore} onchange={(v) => toggle("useSelfAssignable", v)} />
        <ToggleRow checked={form.useRoleMenus} title={m.roleRequests.sourceRoleMenus()} colors={$colorStore} onchange={(v) => toggle("useRoleMenus", v)} />
        <ToggleRow checked={form.useReactionRoles} title={m.roleRequests.sourceReactionRoles()} colors={$colorStore} onchange={(v) => toggle("useReactionRoles", v)} />
        <ToggleRow checked={form.useOnboarding} title={m.roleRequests.sourceOnboarding()} colors={$colorStore} onchange={(v) => toggle("useOnboarding", v)} />
      </div>
    </PluginCard>

    {#if form.enabled}
      <PluginCard title={m.roleRequests.replyTitle()}>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SettingField label={m.common.title()} id="rr-title">
            <input
              id="rr-title"
              type="text"
              maxlength="256"
              bind:value={form.embedTitle}
              oninput={saveSoon}
              placeholder={m.roleRequests.titlePlaceholder()}
              class={inputClass}
              style={inputStyle}
            >
          </SettingField>

          <SettingField label={m.common.color()} id="rr-color">
            <div class="flex gap-3">
              <input
                type="color"
                value={swatch}
                oninput={(e) => setColor(e.currentTarget.value)}
                aria-label={m.common.color()}
                class="w-[50px] h-[50px] shrink-0 rounded-lg border p-1 cursor-pointer"
                style={inputStyle}
              >
              <input
                id="rr-color"
                type="text"
                value={form.colorText}
                oninput={(e) => setColor(e.currentTarget.value)}
                placeholder="#5865f2"
                aria-invalid={!colorValid}
                class="grow min-w-0 p-3 rounded-lg border focus:ring-2 min-h-[50px]"
                style="background: {$colorStore.primary}10; border-color: {colorValid ? `${$colorStore.primary}30` : '#ef4444'}; color: {$colorStore.text};"
              >
            </div>
          </SettingField>
        </div>

        <SettingField label={m.common.description()} hint={m.roleRequests.descriptionHint()} id="rr-description">
          <textarea
            id="rr-description"
            rows="3"
            maxlength="2000"
            bind:value={form.embedDescription}
            oninput={saveSoon}
            placeholder={m.roleRequests.descriptionPlaceholder()}
            class="{inputClass} resize-y"
            style={inputStyle}
          ></textarea>
        </SettingField>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <NumberField
            id="rr-delete-after"
            label={m.roleRequests.deleteAfterLabel()}
            hint={m.roleRequests.deleteAfterHint()}
            value={form.deleteAfterSeconds}
            min={0}
            max={3600}
            onchange={(v) => number("deleteAfterSeconds", v)}
          />
        </div>

        <ToggleRow
          checked={form.replyWhenNotAssignable}
          title={m.roleRequests.replyNotAssignable()}
          colors={$colorStore}
          onchange={(v) => toggle("replyWhenNotAssignable", v)}
        />

        {#if form.aiAvailable}
          <ToggleRow
            checked={form.useAi}
            title={m.roleRequests.aiLabel()}
            subtitle={m.roleRequests.aiHint()}
            colors={$colorStore}
            onchange={(v) => toggle("useAi", v)}
          />
        {/if}

        <SettingField label={m.roleRequests.ideaChannelLabel()} hint={m.roleRequests.ideaChannelHint()} id="rr-ideas">
          <DiscordSelector
            id="rr-ideas"
            type="channel"
            options={channelOptions}
            selected={form.ideaChannelId}
            placeholder={m.common.noChannel()}
            ariaLabel={m.roleRequests.ideaChannelLabel()}
            onchange={({ selected }) => {
              if (form) {
                form.ideaChannelId = typeof selected === "string" ? selected : null;
                saveNow();
              }
            }}
          />
        </SettingField>
      </PluginCard>

      <PluginCard title={m.roleRequests.limitsTitle()}>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <NumberField id="rr-cooldown" label={m.common.cooldownSeconds()} value={form.cooldownSeconds} min={0} max={3600} onchange={(v) => number("cooldownSeconds", v)} />
          <NumberField id="rr-cap" label={m.roleRequests.channelCapLabel()} hint={m.roleRequests.channelCapHint()} value={form.channelCapPerMinute} min={0} max={60} onchange={(v) => number("channelCapPerMinute", v)} />
          <NumberField id="rr-backoff" label={m.roleRequests.backoffThresholdLabel()} hint={m.roleRequests.backoffThresholdHint()} value={form.backoffThreshold} min={0} max={20} onchange={(v) => number("backoffThreshold", v)} />
          {#if form.backoffThreshold > 0}
            <NumberField id="rr-window" label={m.roleRequests.backoffWindowLabel()} value={form.backoffWindowSeconds} min={10} max={3600} onchange={(v) => number("backoffWindowSeconds", v)} />
            <NumberField id="rr-ignore" label={m.roleRequests.backoffSecondsLabel()} value={form.backoffSeconds} min={30} max={86400} onchange={(v) => number("backoffSeconds", v)} />
          {/if}
          <SettingField label={m.roleRequests.minAgeLabel()} id="rr-min-age">
            <div class="flex gap-2">
              <input
                id="rr-min-age"
                type="number"
                min="0"
                inputmode="numeric"
                value={form.minAgeValue}
                oninput={(e) => number("minAgeValue", Math.max(0, Math.floor(Number(e.currentTarget.value) || 0)))}
                class={inputClass}
                style={inputStyle}
              >
              <div class="w-36 shrink-0">
                <DiscordSelector
                  type="custom"
                  options={unitOptions}
                  bind:selected={form.minAgeUnit}
                  customIcon="fa-clock"
                  clearable={false}
                  multiple={false}
                  searchable={false}
                  ariaLabel={m.roleRequests.minAgeLabel()}
                  onchange={(d) => {
                    if (form && typeof d.selected === "string") {
                      form.minAgeUnit = d.selected as Unit;
                      saveNow();
                    }
                  }}
                />
              </div>
            </div>
          </SettingField>
        </div>
      </PluginCard>

      <RequestKeywords version={scopeVersion} />
    {/if}
  {/if}
</div>
