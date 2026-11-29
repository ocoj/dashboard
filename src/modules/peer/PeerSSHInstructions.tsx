import Button from "@components/Button";
import Code from "@components/Code";
import InlineLink from "@components/InlineLink";
import {
  Modal,
  ModalClose,
  ModalContent,
  ModalFooter,
} from "@components/modal/Modal";
import ModalHeader from "@components/modal/ModalHeader";
import Paragraph from "@components/Paragraph";
import Separator from "@components/Separator";
import Steps from "@components/Steps";
import { Mark } from "@components/ui/Mark";
import { cn } from "@utils/helpers";
import { ExternalLinkIcon, PlusCircle, TerminalSquare } from "lucide-react";
import * as React from "react";
import { useState } from "react";
import { SegmentedTabs } from "@components/SegmentedTabs";
import AndroidIcon from "@/assets/icons/AndroidIcon";
import NetBirdIcon from "@/assets/icons/NetBirdIcon";
import { getOperatingSystem } from "@hooks/useOperatingSystem";
import { isNetbirdSSHProtocolSupported } from "@utils/version";
import { OperatingSystem } from "@/interfaces/OperatingSystem";
import { Peer } from "@/interfaces/Peer";
import { PeerSSHPolicyModal } from "@/modules/peer/PeerSSHPolicyModal";
import { getOperatingSystem } from "@hooks/useOperatingSystem";
import { OperatingSystem } from "@/interfaces/OperatingSystem";
import { TransText } from "@/i18n/trans-text";
import zhMap from "@/i18n/zh-map";

type Props = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSuccess?: () => void;
  peer?: Peer;
};

export const PeerSSHInstructions = ({
  open,
  onOpenChange,
  onSuccess,
  peer,
}: Props) => {
  const [client, setClient] = useState("cli");
  // Peers already on v0.61.0+ don't need to be told which release started
  // requiring a policy.
  const peerRequiresSSHPolicy = isNetbirdSSHProtocolSupported(
    peer?.version ?? "",
  );
  const [policyModal, setPolicyModal] = useState(false);

  // Enabling the SSH server and root login require root, or an administrator on
  // Windows, since they decide who may obtain a shell on that machine.
  const isWindows =
    !!peer?.os && getOperatingSystem(peer.os) === OperatingSystem.WINDOWS;
  const prefix = isWindows ? "" : "sudo ";

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent
        maxWidthClass={cn("relative", "max-w-2xl")}
        showClose={true}
      >
        <ModalHeader
          icon={<TerminalSquare size={16} />}
          title={zhMap["Enable SSH Access"] || "Enable SSH Access"}
          description={
            <TransText>Allow remote SSH access from other connected network participants.</TransText>
          }
          color={"netbird"}
        />

        <Separator />

        <div className={"px-8 py-3 flex flex-col gap-0 z-0 mt-1"}>
          <SegmentedTabs value={client} onChange={setClient}>
            <SegmentedTabs.List className={"rounded-lg border"}>
              <SegmentedTabs.Trigger value={"cli"}>
                <TerminalSquare size={16} />
                <TransText>CLI</TransText>
              </SegmentedTabs.Trigger>
              <SegmentedTabs.Trigger value={"gui"}>
                <NetBirdIcon size={16} />
                <TransText>Desktop Client</TransText>
              </SegmentedTabs.Trigger>
              <SegmentedTabs.Trigger value={"android"}>
                <AndroidIcon size={16} className={"fill-nb-gray-400"} />
                Android
              </SegmentedTabs.Trigger>
            </SegmentedTabs.List>
          </SegmentedTabs>

          <Steps>
            <Steps.Step step={1}>
              {client === "cli" && (
                <>
                  <p className={"font-normal"}>
                    <TransText>If you are using NetBird via CLI, you can enable SSH by running</TransText>{" "}
                    {isWindows
                      ? zhMap["these commands in an elevated prompt"] ||
                        "these commands in an elevated prompt"
                      : zhMap["these commands as root"] || "these commands as root"}
                    <TransText>. Run the first one only if NetBird is already running. On a machine where you do not have those rights, an administrator has to run them.</TransText>
                  </p>
                  <Code codeToCopy={`${prefix}netbird down`}>
                    <Code.Line>{`${prefix}netbird down`}</Code.Line>
                  </Code>
                  <Code>
                    <Code.Line>{`${prefix}netbird up --allow-server-ssh --enable-ssh-root`}</Code.Line>
                  </Code>
                </>
              )}

              {client === "gui" && (
                <p className={"font-normal"}>
                  <TransText>If you are using NetBird via the Desktop Client, click on the NetBird tray icon, open</TransText>{" "}
                  <Mark><TransText>Settings</TransText></Mark>{" "}
                  <TransText>and turn on</TransText>{" "}
                  <Mark><TransText>Enable SSH Server</TransText></Mark>{" "}
                  <TransText>on the</TransText> <Mark><TransText>SSH</TransText></Mark>{" "}
                  <TransText>tab. To log in as</TransText>{" "}
                  {isWindows
                    ? zhMap["an administrator"] || "an administrator"
                    : "root"}
                  <TransText>, enable</TransText>{" "}
                  <Mark><TransText>Allow Root Login</TransText></Mark>{" "}
                  <TransText>on the same tab.</TransText>
                </p>
              )}

              {client === "android" && (
                <p className={"font-normal"}>
                  <TransText>If you are using NetBird on Android, open the app, tap</TransText>{" "}
                  <Mark><TransText>Settings</TransText></Mark>
                  <TransText>, then</TransText>{" "}
                  <Mark><TransText>Advanced</TransText></Mark>{" "}
                  <TransText>and turn on</TransText>{" "}
                  <Mark><TransText>Enable SSH Server</TransText>.</Mark>
                </p>
              )}
            </Steps.Step>

            <Steps.Step step={2}>
              <p className={"font-normal"}>
                {peerRequiresSSHPolicy ? (
                  <TransText>
                    SSH requires an explicit access control policy to allow SSH
                    connections to this machine.
                  </TransText>
                ) : (
                  <TransText>
                    Starting from NetBird v0.61.0, SSH requires an explicit
                    access control policy to allow SSH connections to this
                    machine.
                  </TransText>
                )}
              </p>
              <div className={"mt-2"}>
                <Button
                  variant={"secondary"}
                  onClick={() => setPolicyModal(true)}
                >
                  <PlusCircle size={16} />
                  <TransText>Create SSH Policy</TransText>
                </Button>
              </div>
            </Steps.Step>
            <Steps.Step step={3} line={false}>
              <p className={"font-normal"}>
                <TransText>Once the NetBird SSH server is enabled on the client,</TransText>{" "}
                <br />
                <TransText>click</TransText>{" "}
                <Mark><TransText>Finish Setup</TransText></Mark>{" "}
                <TransText>below to complete the setup.</TransText>
              </p>
            </Steps.Step>
          </Steps>
        </div>

        <ModalFooter className={"items-center"}>
          <div className={"w-full"}>
            <Paragraph className={"text-sm mt-auto"}>
              <TransText>Learn more about</TransText>
              <InlineLink
                href={"https://docs.netbird.io/how-to/ssh"}
                target={"_blank"}
              >
                SSH
                <ExternalLinkIcon size={12} />
              </InlineLink>
            </Paragraph>
          </div>
          <div className={"flex gap-3 w-full justify-end"}>
            <ModalClose asChild={true}>
              <Button variant={"secondary"}><TransText>Cancel</TransText></Button>
            </ModalClose>

            <Button variant={"primary"} onClick={onSuccess}>
              <TransText>Finish Setup</TransText>
            </Button>
          </div>
        </ModalFooter>

        <PeerSSHPolicyModal
          open={policyModal}
          onOpenChange={setPolicyModal}
          peer={peer}
        />
      </ModalContent>
    </Modal>
  );
};
