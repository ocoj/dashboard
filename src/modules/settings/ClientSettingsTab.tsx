import Button from "@components/Button";
import { Callout } from "@components/Callout";
import FancyToggleSwitch from "@components/FancyToggleSwitch";
import HelpText from "@components/HelpText";
import InlineLink from "@components/InlineLink";
import { Input } from "@components/Input";
import { Label } from "@components/Label";
import { notify } from "@components/Notification";
import { PeerGroupSelector } from "@components/PeerGroupSelector";
import {
  SelectDropdown,
  SelectOption,
} from "@components/select/SelectDropdown";
import { SkeletonSettings } from "@components/skeletons/SkeletonSettings";
import { SmallBadge } from "@components/ui/SmallBadge";
import { useHasChanges } from "@hooks/useHasChanges";
import * as Tabs from "@radix-ui/react-tabs";
import { useApiCall } from "@utils/api";
import { cn, validator } from "@utils/helpers";
import {
  AlertTriangle,
  ClockFadingIcon,
  ExternalLinkIcon,
  RefreshCcw,
  ShieldCheck,
  TagIcon,
} from "lucide-react";
import React, { useMemo, useState } from "react";
import { useSWRConfig } from "swr";
import AgentNetworkIcon from "@/assets/icons/AgentNetworkIcon";
import ReverseProxyIcon from "@/assets/icons/ReverseProxyIcon";
import { useGroups } from "@/contexts/GroupsProvider";
import { usePermissions } from "@/contexts/PermissionsProvider";
import { Account, PostQuantumMode } from "@/interfaces/Account";
import { useAgentNetworkMode } from "@/modules/agent-network/useAgentNetworkMode";
import useGroupHelper from "@/modules/groups/useGroupHelper";

import { TransText } from "@/i18n/trans-text";
import zhMap from "@/i18n/zh-map";

type Props = {
  account: Account;
};

const latestOrCustomVersion = [
  {
    label: zhMap["Disabled"] || "Disabled",
    value: "disabled",
  },
  {
    label: zhMap["Latest Version"] || "Latest Version",
    value: "latest",
  },
  {
    label: zhMap["Custom Version"] || "Custom Version",
    value: "custom",
  },
] as SelectOption[];

const postQuantumModes = [
  {
    label: zhMap["Off"] || "Off",
    value: "off",
  },
  {
    label: zhMap["Permissive"] || "Permissive",
    value: "permissive",
  },
  {
    label: zhMap["Strict"] || "Strict",
    value: "strict",
  },
] as SelectOption[];

export default function ClientSettingsTab({ account }: Readonly<Props>) {
  const { isLoading: isGroupsLoading } = useGroups();

  return isGroupsLoading ? (
    <SkeletonSettings />
  ) : (
    <ClientSettingsTabContent account={account} />
  );
}

function ClientSettingsTabContent({ account }: Readonly<Props>) {
  const { permission } = usePermissions();
  const { enabled: agentNetworkEnabled } = useAgentNetworkMode();

  const { mutate } = useSWRConfig();
  const saveRequest = useApiCall<Account>("/accounts/" + account.id, true);

  const [lazyConnection, setLazyConnection] = useState(
    account.settings?.lazy_connection_enabled ?? false,
  );

  const [agentNetworkOnly, setAgentNetworkOnly] = useState(
    account.settings?.agent_network_only ?? false,
  );

  const [hostnameCollisionRejected, setHostnameCollisionRejected] = useState(
    account.settings?.peer_hostname_collision_rejected ?? false,
  );

  const autoUpdateSetting = account.settings?.auto_update_version;
  const isAutoUpdateEnabled =
    !!autoUpdateSetting && autoUpdateSetting !== "disabled";
  const isCustomVersion = validator.isValidVersion(autoUpdateSetting);
  const [autoUpdateMethod, setAutoUpdateMethod] = useState(
    isAutoUpdateEnabled ? (isCustomVersion ? "custom" : "latest") : "disabled",
  );

  const [autoUpdateCustomVersion, setAutoUpdateCustomVersion] = useState(
    isCustomVersion ? autoUpdateSetting : "",
  );

  const [autoUpdateAlways, setAutoUpdateAlways] = useState(
    account.settings?.auto_update_always ?? false,
  );

  const [postQuantumMode, setPostQuantumMode] = useState<PostQuantumMode>(
    account.settings?.pq_mlkem_mode ?? "off",
  );

  const [peerExposeEnabled, setPeerExposeEnabled] = useState<boolean>(
    account?.settings?.peer_expose_enabled ?? false,
  );
  const [peerExposeGroups, setPeerExposeGroups, { save: saveGroups }] =
    useGroupHelper({
      initial: account.settings?.peer_expose_groups,
    });
  const peerExposeGroupNames = useMemo(
    () => peerExposeGroups.map((g) => g.name).sort(),
    [peerExposeGroups],
  );

  const { hasChanges, updateRef } = useHasChanges([
    autoUpdateMethod,
    autoUpdateCustomVersion,
    autoUpdateAlways,
    postQuantumMode,
    peerExposeEnabled,
    peerExposeGroupNames,
  ]);

  const handleUpdateMethodChange = (value: string) => {
    setAutoUpdateMethod(value);
    if (value === "disabled" || value === "latest") {
      setAutoUpdateCustomVersion("");
    }
  };

  const versionError = useMemo(() => {
    const msg = "Please enter a valid version, e.g., 0.2, 0.2.0, 0.2.0-alpha.1";
    if (autoUpdateCustomVersion == "") return "";
    if (autoUpdateCustomVersion == "-") return "";
    const validSemver = validator.isValidVersion(autoUpdateCustomVersion);
    if (!validSemver) return msg;
    return "";
  }, [autoUpdateCustomVersion]);

  const canSaveCustomVersion =
    autoUpdateCustomVersion !== "" &&
    autoUpdateMethod === "custom" &&
    versionError === "";

  const isSaveButtonDisabled = useMemo(() => {
    return (
      !hasChanges ||
      !permission.settings.update ||
      (autoUpdateMethod === "custom" && !canSaveCustomVersion) ||
      (peerExposeEnabled && peerExposeGroups.length === 0)
    );
  }, [
    hasChanges,
    permission.settings.update,
    autoUpdateMethod,
    canSaveCustomVersion,
    peerExposeEnabled,
    peerExposeGroups,
  ]);

  const saveChanges = async () => {
    const groups = await saveGroups();
    const peerExposeGroupIds = groups
      .map((group) => group.id)
      .filter(Boolean) as string[];

    notify({
      title: "Client Settings",
      description: `Client settings successfully updated.`,
      promise: saveRequest
        .put({
          id: account.id,
          settings: {
            ...account.settings,
            auto_update_version: autoUpdateCustomVersion || autoUpdateMethod,
            auto_update_always: autoUpdateAlways,
            pq_mlkem_mode: postQuantumMode,
            peer_expose_enabled: peerExposeEnabled,
            peer_expose_groups: peerExposeGroupIds,
            lazy_connection_enabled: lazyConnection,
            agent_network_only: agentNetworkOnly,
            peer_hostname_collision_rejected: hostnameCollisionRejected,
          },
        })
        .then(() => {
          mutate("/accounts");
          updateRef([
            autoUpdateMethod,
            autoUpdateCustomVersion,
            autoUpdateAlways,
            postQuantumMode,
            peerExposeEnabled,
            peerExposeGroupNames,
          ]);
        }),
      loadingMessage: "Updating client settings...",
    });
  };

  const toggleLazyConnection = async (toggle: boolean) => {
    notify({
      title: "Lazy Connections",
      description: `Lazy Connections successfully ${
        toggle ? "enabled" : "disabled"
      }.`,
      promise: saveRequest
        .put({
          id: account.id,
          settings: {
            ...account.settings,
            lazy_connection_enabled: toggle,
          },
        })
        .then(() => {
          setLazyConnection(toggle);
          mutate("/accounts");
        }),
      loadingMessage: "Updating Lazy Connections setting...",
    });
  };

  const toggleHostnameCollisionRejected = async (toggle: boolean) => {
    notify({
      title: "Unique Peer Hostnames",
      description: `Unique peer hostnames successfully ${
        toggle ? "enabled" : "disabled"
      }.`,
      promise: saveRequest
        .put({
          id: account.id,
          settings: {
            ...account.settings,
            peer_hostname_collision_rejected: toggle,
          },
        })
        .then(() => {
          setHostnameCollisionRejected(toggle);
          mutate("/accounts");
        }),
      loadingMessage: "Updating unique peer hostnames setting...",
    });
  };

  const toggleAgentNetworkOnly = async (toggle: boolean) => {
    notify({
      title: "Agent Network Focused View",
      description: `Agent Network focused view successfully ${
        toggle ? "enabled" : "disabled"
      }.`,
      promise: saveRequest
        .put({
          id: account.id,
          settings: {
            ...account.settings,
            agent_network_only: toggle,
          },
        })
        .then(() => {
          setAgentNetworkOnly(toggle);
          mutate("/accounts");
        }),
      loadingMessage: "Updating Agent Network focused view setting...",
    });
  };

  return (
    <Tabs.Content value={"clients"}>
      <div className={"p-default py-6 max-w-2xl"}>
        <div className={"flex items-start justify-between -mt-1"}>
          <h1><TransText>Clients</TransText></h1>
          <Button
            variant={"primary"}
            disabled={isSaveButtonDisabled}
            onClick={saveChanges}
            data-testid={"save-clients-settings"}
          >
            <TransText>Save Changes</TransText>
          </Button>
        </div>

        <div className={"flex flex-col gap-10 w-full mt-8"}>
          <div className={"flex flex-col relative"}>
            <Label>
              <RefreshCcw size={15} />
              <TransText>Automatic Updates</TransText>
              <SmallBadge
                text={zhMap["Beta"]}
                variant={"sky"}
                className={"text-[9px] leading-none py-[3px] px-[5px]"}
                textClassName={"top-0"}
              />
            </Label>
            <HelpText>
              <TransText>Configure how NetBird clients receive update notifications. When enabled, users will be prompted to install the selected version. This requires at least NetBird</TransText>{" "}
              <span className={"text-nb-gray-100 dark:text-white font-medium"}>v0.61.0</span>.{" "}
              <InlineLink
                href={"https://docs.netbird.io/manage/peers/auto-update"}
                target={"_blank"}
              >
                <TransText>Learn more</TransText>
                <ExternalLinkIcon size={12} />
              </InlineLink>
            </HelpText>
            <div className={"gap-4 items-center grid grid-cols-2"}>
              <SelectDropdown
                value={autoUpdateMethod}
                onChange={handleUpdateMethodChange}
                options={latestOrCustomVersion}
                data-testid="auto-update-method"
              />
              <Input
                value={autoUpdateCustomVersion}
                customPrefix={zhMap["Version"] || "Version"}
                placeholder={zhMap["e.g., 0.52.2"] || "e.g., 0.52.2"}
                error={versionError}
                errorTooltip={true}
                disabled={autoUpdateMethod !== "custom"}
                data-testid="auto-update-version-input"
                onChange={(v) => {
                  setAutoUpdateCustomVersion(v.target.value);
                }}
              />
            </div>
            <FancyToggleSwitch
              className={"mt-4"}
              value={autoUpdateAlways}
              onChange={setAutoUpdateAlways}
              data-testid="force-auto-updates"
              label={
                <>
                  <AlertTriangle size={15} className={"text-yellow-400"} />
                  <TransText>Force Automatic Updates</TransText>
                </>
              }
              helpText={<TransText>When enabled, updates are installed automatically in the background without user interaction.</TransText>}
              disabled={
                !permission.settings.update || autoUpdateMethod === "disabled"
              }
            />
            {autoUpdateAlways && autoUpdateMethod !== "disabled" && (
              <Callout
                className={"mt-3"}
                variant={"warning"}
                icon={
                  <AlertTriangle
                    size={14}
                    className={"shrink-0 relative top-[3px]"}
                  />
                }
              >
                <TransText>Enabling automatic updates will restart the NetBird client during updates, which can temporarily disrupt active connections. Use with caution in production environments.</TransText>
              </Callout>
            )}
          </div>

          <div className={"flex flex-col relative"}>
            <Label>
              <ShieldCheck size={15} />
              <TransText>Post-Quantum Key Exchange</TransText>
              <SmallBadge
                text={(zhMap["Beta"] || "Beta")}
                variant={"sky"}
                className={"text-[9px] leading-none py-[3px] px-[5px]"}
                textClassName={"top-0"}
              />
            </Label>
            <HelpText>
              <TransText>Set the minimum ML-KEM mode for peer connections. Clients run the stricter of this and their local setting. Permissive uses ML-KEM where both peers support it; Strict requires it for every connection, so peers without ML-KEM can&apos;t connect. Requires NetBird</TransText>{" "}
              <span className={"text-nb-gray-100 dark:text-white font-medium"}>v0.85.0</span> <TransText>or later.</TransText>{" "}
              <InlineLink
                href={
                  "https://docs.netbird.io/client/post-quantum-cryptography#set-a-minimum-mode-for-the-account"
                }
                target={"_blank"}
              >
                <TransText>Learn more</TransText>
                <ExternalLinkIcon size={12} />
              </InlineLink>
            </HelpText>
            <div className={"grid grid-cols-2"}>
              <SelectDropdown
                value={postQuantumMode}
                onChange={(v) => setPostQuantumMode(v as PostQuantumMode)}
                options={postQuantumModes}
                disabled={!permission.settings.update}
                data-testid="pq-mlkem-mode"
              />
            </div>
            {postQuantumMode === "strict" && (
              <Callout
                className={"mt-3"}
                variant={"warning"}
                icon={
                  <AlertTriangle
                    size={14}
                    className={"shrink-0 relative top-[3px]"}
                  />
                }
              >
                <TransText>In strict mode, peers cannot reach peers that do not run ML-KEM, including clients that do not support it yet. Make sure all clients support ML-KEM before enabling strict mode.</TransText>
              </Callout>
            )}
          </div>

          <div>
            <div>
              <Label>
                <ReverseProxyIcon size={15} className={"text-nb-gray-300"} />
                <TransText>Expose Services from CLI</TransText>
              </Label>
              <HelpText><TransText>Allow peers to expose local services through the NetBird reverse proxy using the CLI.</TransText><br /> <TransText>This requires at least NetBird</TransText>{" "}
                <span className={"text-nb-gray-100 dark:text-white font-medium"}>v0.66.0</span>.{" "}
                <InlineLink
                  href={
                    "https://docs.netbird.io/manage/reverse-proxy/expose-from-cli"
                  }
                  target={"_blank"}
                >
                  <TransText>Learn more</TransText>
                  <ExternalLinkIcon size={12} />
                </InlineLink>
              </HelpText>
            </div>

            <FancyToggleSwitch
              className={"mt-2"}
              value={peerExposeEnabled}
              onChange={setPeerExposeEnabled}
              data-testid="peer-expose"
              label={<TransText>Enable Peer Expose</TransText>}
              helpText={<TransText>When enabled, peers can expose local HTTP services accessible via a public URL.</TransText>}
              disabled={!permission.settings.update}
            />

            <div
              className={cn(
                "border border-nb-gray-900 border-t-0 rounded-b-md bg-nb-gray-940 px-[1.28rem] pt-3 pb-5 flex flex-col gap-4 mx-[0.25rem]",
                !peerExposeEnabled
                  ? "opacity-50 pointer-events-none"
                  : "bg-nb-gray-930/80",
              )}
            >
              <div className={"mt-2"}>
                <Label><TransText>Allowed peer groups</TransText></Label>
                <HelpText>
                  <TransText>Select which peer groups are allowed to expose services. At least one group is required.</TransText>
                </HelpText>
                <PeerGroupSelector
                  values={peerExposeGroups}
                  onChange={setPeerExposeGroups}
                  placeholder={zhMap["Select peer groups..."]}
                  data-testid="peer-expose-groups-selector"
                />
              </div>
            </div>
          </div>

          <div>
            <Label>
              <ClockFadingIcon size={15} />
              <TransText>Lazy Connections</TransText>
            </Label>

            <HelpText>
              <TransText>Instead of maintaining always-on connections, NetBird activates them on-demand based on activity or signaling. This requires NetBird client v0.50.1 or higher.</TransText>{" "}
              <InlineLink
                href={"https://docs.netbird.io/how-to/lazy-connection"}
                target={"_blank"}
              >
                <TransText>Learn more</TransText>
                <ExternalLinkIcon size={12} />
              </InlineLink>
            </HelpText>
            <FancyToggleSwitch
              className={"mt-2"}
              value={lazyConnection}
              onChange={toggleLazyConnection}
              data-testid="lazy-connections"
              label={<TransText>Enable Lazy Connections</TransText>}
              helpText={
                <TransText>Allow to establish connections between peers only when required. Changes will take effect after restarting the clients.</TransText>
              }
              disabled={!permission.settings.update}
            />
          </div>

          <div>
            <Label>
              <TagIcon size={15} />
              <TransText>Unique Peer Hostnames</TransText>
            </Label>
            <HelpText>
              <TransText>By default, a peer registering or being renamed with a hostname that is already in use receives an IP-based suffix on its DNS label.</TransText>
            </HelpText>
            <FancyToggleSwitch
              className={"mt-2"}
              value={hostnameCollisionRejected}
              onChange={toggleHostnameCollisionRejected}
              data-testid="peer-hostname-collision-rejected"
              label={zhMap["Reject Hostname Collisions"] || "Reject Hostname Collisions"}
              helpText={
                zhMap["When enabled, registering or renaming a peer to a hostname that is already in use fails instead of receiving a suffix. This applies to ephemeral peers as well."] ||
                "When enabled, registering or renaming a peer to a hostname that is already in use fails instead of receiving a suffix. This applies to ephemeral peers as well."
              }
              disabled={!permission.settings.update}
            />
          </div>

          {agentNetworkEnabled && (
            <div>
              <Label>
                <AgentNetworkIcon size={15} />
                <TransText>Agent Network</TransText>
              </Label>
              <HelpText>
                <TransText>Focus the dashboard on the Agent Network surface and hide sections that are not relevant for it, such as Networks, DNS and Reverse Proxy.</TransText>
              </HelpText>
              <FancyToggleSwitch
                className={"mt-2"}
                value={agentNetworkOnly}
                onChange={toggleAgentNetworkOnly}
                data-testid="agent-network-only"
                label={<TransText>Agent Network focused view</TransText>}
                helpText={<TransText>When enabled, the dashboard shows only the Agent Network related sections. Disable it to bring back the full dashboard.</TransText>}
                disabled={!permission.settings.update}
              />
            </div>
          )}
        </div>
      </div>
    </Tabs.Content>
  );
}
