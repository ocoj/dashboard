import FeatureCard, { FeatureCardStatus } from "@components/FeatureCard";
import useFetchApi from "@utils/api";
import { FileText } from "lucide-react";
import Image, { StaticImageData } from "next/image";
import { useRouter } from "next/navigation";
import * as React from "react";
import { usePermissions } from "@/contexts/PermissionsProvider";
import { useIsLicensed } from "@/hooks/useIsLicensed";
import { useLocalize } from "@/i18n/use-localize";
import { EventStream, EventType } from "@/interfaces/EventStream";
import { sendsEventType } from "@/modules/integrations/event-streaming/eventTypes";
import {
  Platform,
  PLATFORMS,
} from "@/modules/integrations/event-streaming/platforms";
import zhMap from "@/i18n/zh-map";

type Props = {
  // Count only the integrations that receive this event type.
  eventType: EventType;
};

export const EventStreamingCard = ({ eventType }: Props) => {
  const { permission } = usePermissions();
  const localize = useLocalize();
  // Event Streaming is a licensed feature; the endpoint is not served on
  // open-source deployments, so skip the call there entirely.
  const { isLicensed } = useIsLicensed();

  const { data: eventStreamIntegrations } = useFetchApi<EventStream[]>(
    "/integrations/event-streaming",
    false,
    false,
    !!permission?.event_streaming?.read && isLicensed,
  );
  const active =
    eventStreamIntegrations?.filter(
      (integration) =>
        integration.enabled &&
        sendsEventType(integration.event_types, eventType),
    ) ?? [];
  const activeSettings = active[0];

  const activityLogo = activeSettings
    ? PLATFORMS[activeSettings.platform as Platform]?.logo
    : undefined;

  const enabled = activeSettings ? activeSettings.enabled : false;
  const router = useRouter();

  return (
    <div className={"p-default pb-6"}>
      <FeatureCard
        onClick={() => router.push("/integrations?tab=event-streaming")}
        className={"max-w-[400px]"}
        icon={
          activeSettings?.enabled && activityLogo ? (
            <Image
              src={activityLogo as StaticImageData}
              alt={activeSettings.platform}
              className={"rounded-[4px]"}
            />
          ) : (
            <FileText size={16} />
          )
        }
        title={localize((zhMap["Event Streaming"] || "Event Streaming"))}
        action={<FeatureCardStatus enabled={enabled} />}
        description={
          active.length > 1
            ? localize(`Streaming to ${active.length} destinations.`)
            : localize((zhMap["Stream your activity events to third-party services."] || "Stream your activity events to third-party services."))
        }
      />
    </div>
  );
};
