"use client";

import Button from "@components/Button";
import { Callout } from "@components/Callout";
import FancyToggleSwitch from "@components/FancyToggleSwitch";
import HelpText from "@components/HelpText";
import { HelpTooltip } from "@components/HelpTooltip";
import InlineLink from "@components/InlineLink";
import { Input } from "@components/Input";
import { Label } from "@components/Label";
import {
  Modal,
  ModalClose,
  ModalContent,
  ModalFooter,
  ModalTrigger,
} from "@components/modal/Modal";
import ModalHeader from "@components/modal/ModalHeader";
import Paragraph from "@components/Paragraph";
import { PeerGroupSelector } from "@components/PeerGroupSelector";
import { PortSelector } from "@components/PortSelector";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@components/Select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@components/Tabs";
import { Textarea } from "@components/Textarea";
import PolicyDirection from "@components/ui/PolicyDirection";
import { cn } from "@utils/helpers";
import {
  AlertCircleIcon,
  ArrowRightLeft,
  ExternalLinkIcon,
  FolderDown,
  FolderInput,
  PlusCircle,
  Power,
  Share2,
  Shield,
  SquareTerminalIcon,
  Text,
} from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import AccessControlIcon from "@/assets/icons/AccessControlIcon";
import { usePermissions } from "@/contexts/PermissionsProvider";
import { useUsers } from "@/contexts/UsersProvider";
import { ExitNode } from "@/interfaces/ExitNode";
import { Group } from "@/interfaces/Group";
import { NetworkResource } from "@/interfaces/Network";
import { Peer } from "@/interfaces/Peer";
import { Policy, PolicyRuleResource, Protocol } from "@/interfaces/Policy";
import { PostureCheck } from "@/interfaces/PostureCheck";
import { SSHAccessType } from "@/modules/access-control/ssh/SSHAccessType";
import { SSHAuthorizedGroups } from "@/modules/access-control/ssh/SSHAuthorizedGroups";
import { useAccessControl } from "@/modules/access-control/useAccessControl";
import { PostureCheckTab } from "@/modules/posture-checks/ui/PostureCheckTab";
import { PostureCheckTabTrigger } from "@/modules/posture-checks/ui/PostureCheckTabTrigger";

import { TransText } from "@/i18n/trans-text";
import zhMap from "@/i18n/zh-map";

type Props = {
  children?: React.ReactNode;
};

type UpdateModalProps = {
  policy: Policy;
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  cell?: string;
  postureCheckTemplates?: PostureCheck[];
  onSuccess?: (policy: Policy) => void;
  useSave?: boolean;
  onBeforeSave?: () => Promise<boolean> | boolean;
  allowEditPeers?: boolean;
  additionalPeers?: Peer[];
  additionalResources?: NetworkResource[];
};

export default function AccessControlModal({ children }: Readonly<Props>) {
  const [modal, setModal] = useState(false);

  return (
    <Modal open={modal} onOpenChange={setModal} key={modal ? 1 : 0}>
      {children && <ModalTrigger asChild>{children}</ModalTrigger>}
      {modal && <AccessControlModalContent onSuccess={() => setModal(false)} />}
    </Modal>
  );
}

export function AccessControlUpdateModal({
  policy,
  open,
  onOpenChange,
  cell,
  postureCheckTemplates,
  onSuccess,
  useSave = true,
  onBeforeSave,
  allowEditPeers,
  additionalPeers,
  additionalResources,
}: Readonly<UpdateModalProps>) {
  return (
    <Modal open={open} onOpenChange={onOpenChange} key={open ? 1 : 0}>
      {open && (
        <AccessControlModalContent
          onSuccess={(p) => {
            onOpenChange && onOpenChange(false);
            onSuccess && onSuccess(p);
          }}
          policy={policy}
          cell={cell}
          postureCheckTemplates={postureCheckTemplates}
          useSave={useSave}
          onBeforeSave={onBeforeSave}
          allowEditPeers={allowEditPeers}
          additionalPeers={additionalPeers}
          additionalResources={additionalResources}
        />
      )}
    </Modal>
  );
}

type ModalProps = {
  onSuccess?: (p: Policy) => void;
  policy?: Policy;
  initialSourceGroups?: Group[] | string[];
  initialDestinationGroups?: Group[] | string[];
  initialName?: string;
  initialDescription?: string;
  cell?: string;
  postureCheckTemplates?: PostureCheck[];
  useSave?: boolean;
  // Return false to abort the save (useSave mode only).
  onBeforeSave?: () => Promise<boolean> | boolean;
  allowEditPeers?: boolean;
  initialProtocol?: Protocol;
  initialPorts?: number[];
  initialSourceResource?: PolicyRuleResource;
  initialDestinationResource?: PolicyRuleResource;
  initialTab?: string;
  disableDestinationSelector?: boolean;
  additionalResources?: NetworkResource[];
  // Draft-only placeholder peers, not installed yet.
  additionalPeers?: Peer[];
  // Set when the policy is drawn onto a network in the draft canvas: the
  // destination is that network's resources only, and the policy is one-way.
  destinationScope?: PolicyDestinationScope;
  // The policy is an unsaved duplicate: show the create wizard, seeded from it.
  isDuplicate?: boolean;
  // Exit nodes that don't exist yet, e.g. the one a draft policy is for.
  additionalExitNodes?: Pick<ExitNode, "id" | "name">[];
};

export type PolicyDestinationScope = {
  resourceIds: string[];
  groupIds: string[];
};

export function AccessControlModalContent({
  onSuccess,
  policy,
  cell,
  postureCheckTemplates,
  useSave = true,
  onBeforeSave,
  allowEditPeers = false,
  initialSourceGroups,
  initialDestinationGroups,
  initialName,
  initialDescription,
  initialProtocol,
  initialPorts,
  initialSourceResource,
  initialDestinationResource,
  initialTab,
  disableDestinationSelector = false,
  additionalResources,
  additionalPeers,
  destinationScope,
  isDuplicate = false,
  additionalExitNodes,
}: Readonly<ModalProps>) {
  const { permission } = usePermissions();
  const { users } = useUsers();

  const {
    portDisabled,
    destinationGroups,
    direction,
    ports,
    sourceGroups,
    destinationHasResources,
    destinationOnlyResources,
    setSourceGroups,
    setDestinationGroups,
    setPorts,
    setDirection,
    setProtocol,
    enabled,
    setEnabled,
    setName,
    setDescription,
    setPostureChecks,
    name,
    protocol,
    description,
    postureChecks,
    submit,
    isPostureChecksLoading,
    getPolicyData,
    sourceResource,
    setSourceResource,
    destinationResource,
    setDestinationResource,
    portRanges,
    setPortRanges,
    hasPortSupport,
    sshAccessType,
    setSshAccessType,
    sshAuthorizedGroups,
    setSshAuthorizedGroups,
  } = useAccessControl({
    policy,
    postureCheckTemplates,
    onSuccess,
    initialSourceGroups,
    initialDestinationGroups,
    initialName,
    initialDescription,
    initialPorts,
    initialProtocol,
    initialSourceResource,
    initialDestinationResource,
  });

  // A duplicate carries a policy to seed the form but is saved as a new one.
  const isCreate = !policy || isDuplicate;

  const [tab, setTab] = useState(() => {
    if (initialTab && initialTab !== "") return initialTab;
    if (!cell) return "policy";
    if (cell == "posture_checks") return "posture_checks";
    return "policy";
  });

  const canContinueToPostureChecks = useMemo(() => {
    const hasSource = sourceGroups.length > 0 || !!sourceResource;
    const hasDestination =
      destinationGroups.length > 0 || !!destinationResource;
    return hasSource && hasDestination;
  }, [sourceGroups, destinationGroups, destinationResource, sourceResource]);

  const submitDisabled = useMemo(() => {
    if (name.length == 0) return true;
    if (!canContinueToPostureChecks) return true;
  }, [name, canContinueToPostureChecks]);

  const handleProtocolChange = (p: Protocol) => {
    setProtocol(p);
    // NetBird SSH can't target an exit node; its picker hides the tab.
    if (p === "netbird-ssh" && destinationResource?.type === "exit_node")
      setDestinationResource(undefined);
    if (!hasPortSupport(p)) {
      setPorts([]);
      setPortRanges([]);
    }
  };

  const close = () => {
    const data = getPolicyData();
    onSuccess && onSuccess(data);
  };

  const [isSaving, setIsSaving] = useState(false);
  const saveOrClose = async () => {
    if (!useSave) return close();
    if (isSaving) return;
    setIsSaving(true);
    try {
      if (onBeforeSave && !(await onBeforeSave())) return;
      submit();
    } finally {
      setIsSaving(false);
    }
  };

  // Resource access is never bidirectional.
  useEffect(() => {
    if (destinationScope && direction !== "in") setDirection("in");
  }, [destinationScope, direction, setDirection]);

  return (
    <ModalContent
      flow={useSave ? "policy" : undefined}
      maxWidthClass={"max-w-3xl"}
    >
      <ModalHeader
        icon={<AccessControlIcon className={"fill-current"} />}
        title={
          <span
            data-testid={
              isCreate ? "create-policy-title" : "update-policy-title"
            }
          >
            {isCreate
              ? (zhMap["Create New Access Control Policy"] || "Create New Access Control Policy")
              : (zhMap["Update Access Control Policy"] || "Update Access Control Policy")}
          </span>
        }
        description={
          <TransText>Use this policy to restrict access to groups of resources.</TransText>
        }
        color={"netbird"}
      />

      <Tabs defaultValue={tab} onValueChange={(v) => setTab(v)} value={tab}>
        <TabsList justify={"start"} className={"px-8"}>
          <TabsTrigger value={"policy"}>
            <ArrowRightLeft size={16} />
            <TransText>Policy</TransText>
          </TabsTrigger>
          <PostureCheckTabTrigger disabled={!canContinueToPostureChecks} />
          <TabsTrigger value={"general"} disabled={!canContinueToPostureChecks}>
            <Text
              size={16}
              className={
                "text-nb-gray-500 group-data-[state=active]/trigger:text-netbird transition-all"
              }
            />
            <TransText>Name &amp; Description</TransText>
          </TabsTrigger>
        </TabsList>

        <TabsContent value={"policy"} className={"pb-8"}>
          <div className={"px-8 flex-col flex gap-6"}>
            <div
              className={"flex justify-between items-center gap-10"}
              data-testid={"protocol-wrapper"}
            >
              <div className={"w-full"}>
                <Label><TransText>Protocol</TransText></Label>
                <HelpText className={"max-w-sm"}>
                  <TransText>Allow only specified network protocols. To change traffic direction and ports, select</TransText>{" "}
                  <b className={"text-nb-gray-100 dark:text-white"}><TransText>TCP</TransText></b> <TransText>or</TransText>{" "}
                  <b className={"text-nb-gray-100 dark:text-white"}><TransText>UDP</TransText></b> protocol.
                </HelpText>
              </div>
              <Select
                value={protocol}
                onValueChange={(v) => handleProtocolChange(v as Protocol)}
                disabled={
                  !permission.policies.update || !permission.policies.create
                }
              >
                <SelectTrigger className="w-[280px]">
                  <div
                    className={"flex items-center gap-3"}
                    data-testid={"protocol-select-button"}
                  >
                    <Share2 size={15} className={"text-nb-gray-300"} />
                    <SelectValue placeholder={zhMap["Select protocol..."]} />
                  </div>
                </SelectTrigger>
                <SelectContent data-testid={"protocol-selection"}>
                  <SelectItem value="all"><TransText>ALL</TransText></SelectItem>
                  <SelectItem value="tcp"><TransText>TCP</TransText></SelectItem>
                  <SelectItem value="udp"><TransText>UDP</TransText></SelectItem>
                  <SelectItem value="icmp"><TransText>ICMP</TransText></SelectItem>
                  <SelectItem
                    value="netbird-ssh"
                    extra={
                      <HelpTooltip
                        triggerClassName={"ml-[0.01rem]"}
                        align={"center"}
                        side={"right"}
                        content={
                          <TransText>Select NetBird SSH for SSH-specific policies with fine-grained access control, or use TCP with port 22 for basic network-level SSH access</TransText>
                        }
                      />
                    }
                  >
                    <TransText>NetBird SSH</TransText>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className={"flex gap-6 items-center"}>
              <div className={"w-full self-start"}>
                <Label className={"mb-2"}>
                  <FolderDown size={15} />
                  <TransText>Source</TransText>
                  <HelpTooltip
                    content={
                      <TransText>Typically a group of user devices (e.g., Developers, Marketing) or individual devices in peer-to-peer connections that will access the destination.</TransText>
                    }
                  />
                </Label>
                <PeerGroupSelector
                  data-testid={"source-group-selector"}
                  popoverWidth={500}
                  placeholder={zhMap["Select source(s)..."] || "Select source(s)..."}
                  showRoutes={protocol !== "netbird-ssh"}
                  showResources={false}
                  showPeers={protocol !== "netbird-ssh"}
                  showResourceCounter={false}
                  showPeerCount={allowEditPeers}
                  disableInlineRemoveGroup={false}
                  values={sourceGroups}
                  onChange={setSourceGroups}
                  users={protocol === "netbird-ssh" ? users : undefined}
                  resource={sourceResource}
                  onResourceChange={setSourceResource}
                  additionalPeers={additionalPeers}
                  saveGroupAssignments={useSave}
                  disabled={
                    !permission.policies.update || !permission.policies.create
                  }
                />
              </div>
              <PolicyDirection
                value={direction}
                onChange={setDirection}
                disabled={destinationOnlyResources || !!destinationScope}
                protocol={protocol}
                destinationResource={destinationResource}
              />

              <div className={"w-full self-start"}>
                <Label className={"mb-2"}>
                  <FolderInput size={15} />
                  <TransText>Destination</TransText>
                  <HelpTooltip
                    content={
                      <TransText>Typically a group of peers or resources (e.g., Servers, Databases, Internal Services) that will be accessed by the source. Can also be an individual peer or resource.</TransText>
                    }
                  />
                </Label>
                <PeerGroupSelector
                  data-testid={"destination-group-selector"}
                  popoverWidth={500}
                  placeholder={zhMap["Select destination(s)..."] || "Select destination(s)..."}
                  showRoutes={true}
                  showResources={protocol !== "netbird-ssh"}
                  showPeers={!destinationScope}
                  showExitNodes={
                    protocol !== "netbird-ssh" && !destinationScope
                  }
                  additionalExitNodes={additionalExitNodes}
                  resourceIds={destinationScope?.resourceIds}
                  groupIds={destinationScope?.groupIds}
                  hideAllGroup={!!destinationScope}
                  showResourceCounter={true}
                  showPeerCount={allowEditPeers}
                  disableInlineRemoveGroup={false}
                  values={destinationGroups}
                  onChange={setDestinationGroups}
                  resource={destinationResource}
                  onResourceChange={setDestinationResource}
                  additionalPeers={additionalPeers}
                  saveGroupAssignments={useSave}
                  additionalResources={additionalResources}
                  disabled={
                    disableDestinationSelector ||
                    !permission.policies.update ||
                    !permission.policies.create
                  }
                />
              </div>
            </div>

            {destinationHasResources &&
              !destinationOnlyResources &&
              direction === "bi" && (
                <Callout
                  variant={"warning"}
                  icon={
                    <AlertCircleIcon
                      size={14}
                      className={"shrink-0 relative top-[3px] text-netbird"}
                    />
                  }
                  className="mb-4"
                >
                  <TransText>Some destination groups contain resources. Resources only support incoming traffic and cannot initiate connections.</TransText>
                </Callout>
              )}

            {protocol === "netbird-ssh" ? (
              <div>
                {destinationHasResources && (
                  <Callout
                    variant={"warning"}
                    icon={
                      <AlertCircleIcon
                        size={14}
                        className={"shrink-0 relative top-[3px] text-netbird"}
                      />
                    }
                    className="mb-6"
                  >
                    <TransText>SSH access only works on peers, not on routed resources. Please ensure your destination groups contain peers for SSH connectivity.</TransText>
                  </Callout>
                )}
                <div
                  className={"flex justify-between items-center gap-10 mt-2"}
                >
                  <div className={"w-full"}>
                    <Label className={"flex items-center gap-2"}>
                      <SquareTerminalIcon size={15} />
                      <TransText>SSH Access</TransText>
                    </Label>
                    <HelpText>
                      <TransText>Select 'Full Access' to allow SSH as any local user, or 'Limited Access' to specify which local users each group is allowed to use.</TransText>
                    </HelpText>
                  </div>
                  <SSHAccessType
                    value={sshAccessType}
                    onChange={setSshAccessType}
                  />
                </div>
                <SSHAuthorizedGroups
                  sourceGroups={sourceGroups}
                  authorizedGroups={sshAuthorizedGroups}
                  setAuthorizedGroups={setSshAuthorizedGroups}
                  accessType={sshAccessType}
                />
              </div>
            ) : (
              <div
                className={cn(
                  "mb-2 mt-2",
                  portDisabled && "opacity-30 pointer-events-none",
                )}
              >
                <div>
                  <Label className={"flex items-center gap-2"}>
                    <Shield size={14} />
                    <TransText>Ports</TransText>
                  </Label>
                  <HelpText>
                    <TransText>Allow network traffic and access only to specified ports. Select ports or port ranges between 1 and 65535.</TransText>
                  </HelpText>
                </div>
                <div className={""}>
                  <PortSelector
                    showAll={true}
                    ports={ports}
                    onPortsChange={setPorts}
                    portRanges={portRanges}
                    onPortRangesChange={setPortRanges}
                    disabled={portDisabled}
                  />
                </div>
              </div>
            )}

            <FancyToggleSwitch
              value={enabled}
              onChange={setEnabled}
              disabled={
                !permission.policies.update || !permission.policies.create
              }
              label={
                <>
                  <Power size={15} />
                  <TransText>Enable Policy</TransText>
                </>
              }
              helpText={<TransText>Use this switch to enable or disable the policy.</TransText>}
            />
          </div>
        </TabsContent>
        <PostureCheckTab
          isLoading={isPostureChecksLoading}
          postureChecks={postureChecks}
          setPostureChecks={setPostureChecks}
        />
        <TabsContent value={"general"} className={"px-8 pb-6"}>
          <div className={"flex flex-col gap-6"}>
            <div>
              <Label><TransText>Name of the Rule</TransText></Label>
              <HelpText>
                <TransText>Set an easily identifiable name for your policy.</TransText>
              </HelpText>
              <Input
                autoFocus={true}
                tabIndex={0}
                value={name}
                data-testid={"policy-name"}
                onChange={(e) => setName(e.target.value)}
                placeholder={zhMap["e.g., Devs to Servers"] || "e.g., Devs to Servers"}
                disabled={
                  !permission.policies.update || !permission.policies.create
                }
              />
            </div>
            <div>
              <Label><TransText>Description (optional)</TransText></Label>
              <HelpText>
                <TransText>Write a short description to add more context to this policy.</TransText>
              </HelpText>
              <Textarea
                value={description}
                data-testid={"policy-description"}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={zhMap["e.g., Devs are allowed to access servers and servers are allowed to access Devs."] || "e.g., Devs are allowed to access servers and servers are allowed to access Devs."}
                rows={3}
                disabled={
                  !permission.policies.update || !permission.policies.create
                }
              />
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <ModalFooter className={"items-center"}>
        <div className={"w-full"}>
          <Paragraph className={"text-sm mt-auto"}>
            <TransText>Learn more about</TransText>
            <InlineLink
              href={"https://docs.netbird.io/how-to/manage-network-access"}
              target={"_blank"}
            >
              <TransText>Access Controls</TransText>
              <ExternalLinkIcon size={12} />
            </InlineLink>
          </Paragraph>
        </div>
        <div className={"flex gap-3 w-full justify-end"}>
          {isCreate ? (
            <>
              {tab == "policy" && (
                <>
                  <ModalClose asChild={true}>
                    <Button variant={"secondary"}><TransText>Cancel</TransText></Button>
                  </ModalClose>
                  <Button
                    variant={"primary"}
                    onClick={() => setTab("posture_checks")}
                    disabled={!canContinueToPostureChecks}
                    data-testid="policy-continue"
                  >
                    <TransText>Continue</TransText>
                  </Button>
                </>
              )}

              {tab == "posture_checks" && (
                <>
                  <Button
                    variant={"secondary"}
                    onClick={() => setTab("policy")}
                  >
                    <TransText>Back</TransText>
                  </Button>
                  <Button
                    variant={"primary"}
                    onClick={() => setTab("general")}
                    disabled={!canContinueToPostureChecks}
                    data-testid="policy-continue"
                  >
                    <TransText>Continue</TransText>
                  </Button>
                </>
              )}

              {tab == "general" && (
                <>
                  <Button
                    variant={"secondary"}
                    onClick={() => setTab("posture_checks")}
                  >
                    <TransText>Back</TransText>
                  </Button>

                  <Button
                    variant={"primary"}
                    disabled={
                      submitDisabled || isSaving || !permission.policies.create
                    }
                    onClick={() => void saveOrClose()}
                    data-testid={"submit-policy"}
                  >
                    <PlusCircle size={16} />
                    <TransText>Add Policy</TransText>
                  </Button>
                </>
              )}
            </>
          ) : (
            <>
              <ModalClose asChild={true}>
                <Button variant={"secondary"}><TransText>Cancel</TransText></Button>
              </ModalClose>
              <Button
                variant={"primary"}
                disabled={
                  submitDisabled || isSaving || !permission.policies.update
                }
                onClick={() => void saveOrClose()}
                data-testid={"submit-policy"}
              >
                <TransText>Save Changes</TransText>
              </Button>
            </>
          )}
        </div>
      </ModalFooter>
    </ModalContent>
  );
}
