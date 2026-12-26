"use client";

import Badge from "@components/Badge";
import { cn } from "@utils/helpers";
import { AlertTriangle, Globe, Server } from "lucide-react";
import React from "react";
import { useReverseProxies } from "@/contexts/ReverseProxiesProvider";
import {
  ReverseProxy,
  ReverseProxyDomainType,
} from "@/interfaces/ReverseProxy";
import FullTooltip from "@components/FullTooltip";
import { isNetBirdCloud } from "@/utils/netbird";
import InlineLink from "@components/InlineLink";
import { TransText } from "@/i18n/trans-text";

type Props = {
  reverseProxy: ReverseProxy;
  compact?: boolean;
};

export default function ReverseProxyClusterCell({
  reverseProxy,
  compact,
}: Readonly<Props>) {
  const { domains } = useReverseProxies();

  const hasCluster = !!reverseProxy.proxy_cluster;
  const isConnected = domains?.some(
    (d) =>
      d.type === ReverseProxyDomainType.FREE &&
      d.domain === reverseProxy.proxy_cluster,
  );

  if (!hasCluster) {
    return compact ? (
      <FullTooltip
        interactive={false}
        content={
          <span className={"text-xs"}>
            <span className={"text-nb-gray-400"}><TransText>Cluster:</TransText> </span>
            <span className={"text-nb-gray-100"}><TransText>All</TransText></span>
          </span>
        }
      >
        <span
          className={"inline-flex items-center gap-1.5 truncate cursor-help"}
        >
          <Globe size={11} className={"shrink-0"} />
          <TransText>All</TransText>
        </span>
      </FullTooltip>
    ) : (
      <div className="flex items-center gap-2" data-cluster-cell>
        <Badge variant="gray" className="font-normal">
          <Globe size={12} />
          <TransText>All</TransText>
        </Badge>
      </div>
    );
  }

  if (isConnected) {
    return compact ? (
      <FullTooltip
        interactive={false}
        content={
          <span className={"text-xs"}>
            <span className={"text-nb-gray-400"}><TransText>Cluster:</TransText> </span>
            <span className={"text-nb-gray-100"}>
              {reverseProxy.proxy_cluster}
            </span>
          </span>
        }
        className={"max-w-full"}
      >
        <span className={"flex items-center gap-1.5 min-w-0 cursor-help"}>
          <Server size={11} className={"shrink-0"} />
          <span className={"truncate"}>{reverseProxy.proxy_cluster}</span>
        </span>
      </FullTooltip>
    ) : (
      <div className="flex items-center gap-2" data-cluster-cell>
        <Badge variant={"gray"} className={cn("font-normal")}>
          <Server size={11} className={cn("text-green-500")} />
          {reverseProxy.proxy_cluster}
        </Badge>
      </div>
    );
  }

  return (
    <FullTooltip
      content={
        isNetBirdCloud() ? (
          <div className={"text-xs max-w-xs"}>
            <TransText>Cluster</TransText> {reverseProxy.proxy_cluster} <TransText>is offline. Please try again in a few minutes. If the issue persists, check</TransText>{" "}
            <InlineLink href={"https://status.netbird.io/"} target={"_blank"}>
              <TransText>NetBird Status</TransText>
            </InlineLink>{" "}
            <TransText>or reach out to</TransText>{"  "}
            <InlineLink href={"mailto:support@netbird.io"}>
              support@netbird.io
            </InlineLink>
          </div>
        ) : (
          <div className={"flex flex-col gap-1 text-xs max-w-xs"}>
            <TransText>Cluster</TransText> {reverseProxy.proxy_cluster} <TransText>is offline. Make sure the proxy server is running and connected to the right management address.</TransText>
          </div>
        )
      }
      align={"center"}
      alignOffset={0}
      className={compact ? "max-w-full" : undefined}
    >
      {compact ? (
        <span
          className={
            "flex items-center gap-1.5 min-w-0 text-red-500 cursor-help"
          }
        >
          <AlertTriangle size={11} className={"shrink-0"} />
          <span className={"truncate"}>{reverseProxy.proxy_cluster}</span>
        </span>
      ) : (
        <div className="flex items-center gap-2" data-cluster-cell>
          <Badge variant={"red"} className={cn("font-normal")}>
            <AlertTriangle size={11} />
            {reverseProxy.proxy_cluster}
          </Badge>
        </div>
      )}
    </FullTooltip>
  );
}
