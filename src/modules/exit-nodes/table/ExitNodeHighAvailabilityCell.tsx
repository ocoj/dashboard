import Badge from "@components/Badge";
import Button from "@components/Button";
import FullTooltip from "@components/FullTooltip";
import { cn } from "@utils/helpers";
import { HelpCircle, PlusCircle } from "lucide-react";
import * as React from "react";
import { ExitNode } from "@/interfaces/ExitNode";
import { getHighAvailability } from "@/modules/exit-nodes/exitNodeHelpers";
import { useExitNodes } from "@/modules/exit-nodes/ExitNodesProvider";
import { useExitNodePermissions } from "@/modules/exit-nodes/useExitNodePermissions";
import { TransText } from "@/i18n/trans-text";
import zhMap from "@/i18n/zh-map";

type Props = {
  exitNode: ExitNode;
};

/**
 * Enabled peers and whether they make the exit node highly available. A
 * click on the badge bubbles up to the row and expands its peers.
 */
export default function ExitNodeHighAvailabilityCell({
  exitNode,
}: Readonly<Props>) {
  const permission = useExitNodePermissions();
  const { openExitNodeModal } = useExitNodes();
  const { activePeerCount, hasActivePeers, isHighlyAvailable } =
    getHighAvailability(exitNode);

  return (
    <div className={"flex gap-3 items-center"}>
      <FullTooltip
        interactive={false}
        content={
          <div className={"max-w-xs text-xs"}>
            {isHighlyAvailable ? (
              <>
                <TransText>High availability is</TransText>{" "}
                <span className={"text-green-500 font-medium"}>active</span> <TransText>for this exit node.</TransText>
                <div className={"inline-flex mt-2"}>
                  <TransText>You can add more peers to increase the availability of this exit node.</TransText>
                </div>
              </>
            ) : (
              <>
                <TransText>High availability is currently</TransText>{" "}
                <span className={"text-yellow-400 font-medium"}>inactive</span>{" "}
                <TransText>for this exit node.</TransText>
                <div className={"inline-flex mt-2"}>
                  <TransText>Go ahead and add more peers to enable high availability for this exit node.</TransText>
                </div>
              </>
            )}
          </div>
        }
      >
        {hasActivePeers && (
          <Badge
            variant={isHighlyAvailable ? "green" : "gray"}
            className={cn(
              "inline-flex gap-2  min-w-[110px] font-medium items-center justify-center min-h-[34px] cursor-pointer",
            )}
            useHover={true}
            data-testid={"exit-node-high-availability"}
          >
            <>
              <div
                className={cn(
                  "h-2 w-2 rounded-full",
                  isHighlyAvailable ? "bg-green-500" : "bg-yellow-400",
                )}
              ></div>
              {activePeerCount} <TransText>Peer(s)</TransText>
            </>
            <HelpCircle size={12} />
          </Badge>
        )}
      </FullTooltip>
      <Button
        size={"xs"}
        variant={"secondary"}
        className={"!px-3"}
        onClick={(e) => {
          e.stopPropagation();
          openExitNodeModal(exitNode, { tab: "peers", addPeer: true });
        }}
        disabled={!permission?.update}
        aria-label={(zhMap["Add peer"] || "Add peer")}
      >
        <PlusCircle size={12} />
        <TransText>Add</TransText>
      </Button>
    </div>
  );
}
