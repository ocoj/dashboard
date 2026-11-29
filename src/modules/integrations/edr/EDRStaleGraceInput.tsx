import FancyToggleSwitch from "@components/FancyToggleSwitch";
import FullTooltip from "@components/FullTooltip";
import HelpText from "@components/HelpText";
import { Input } from "@components/Input";
import { Label } from "@components/Label";
import Separator from "@components/Separator";
import { IconInfoCircle } from "@tabler/icons-react";
import { cn } from "@utils/helpers";
import { HourglassIcon } from "lucide-react";
import { TransText } from "@/i18n/trans-text";
import zhMap from "@/i18n/zh-map";

export const DEFAULT_STALE_GRACE = 30;
const MAX_STALE_GRACE = 240;

export const isValidStaleGrace = (enabled: boolean, value: string) => {
  if (!enabled) return true;
  const minutes = Number(value);
  return (
    Number.isInteger(minutes) && minutes >= 1 && minutes <= MAX_STALE_GRACE
  );
};

type Props = {
  name: string;
  enabled: boolean;
  onEnabledChange: (enabled: boolean) => void;
  value: string;
  onChange: (value: string) => void;
  newPeers: boolean;
  onNewPeersChange: (newPeers: boolean) => void;
  className?: string;
};

export const EDRStaleGraceInput = ({
  name,
  enabled,
  onEnabledChange,
  value,
  onChange,
  newPeers,
  onNewPeersChange,
  className,
}: Props) => (
  <div className={cn("flex flex-col gap-6", className)}>
    <Separator />
    <FancyToggleSwitch
      variant={"blank"}
      value={enabled}
      onChange={onEnabledChange}
      label={
        <>
          <HourglassIcon size={14} />
          <TransText>Grace Period</TransText>
        </>
      }
      helpText={
        <>
          <TransText>Keep approved devices connected after a long absence, until they check in with</TransText>{" "}
          {name} <TransText>again or the duration runs out.</TransText>
        </>
      }
    >
      <div className={"flex flex-row gap-3 w-full justify-between"}>
        <div>
          <Label htmlFor={"stale-grace"}><TransText>Duration</TransText></Label>
          <FullTooltip
            interactive={false}
            content={
              <div className={"max-w-xs text-xs"}>
                <TransText>Example: This property is set to</TransText>{" "}
                {DEFAULT_STALE_GRACE} <TransText>minutes.</TransText>
                <TransText>Jane&apos;s laptop was off for a week, so its last check-in in</TransText>{" "}
                {name} <TransText>is too old. It keeps network access for up to</TransText>{" "}
                {DEFAULT_STALE_GRACE} <TransText>minutes after it comes back online, while it checks in with</TransText>{" "}
                {name} <TransText>again.</TransText>
              </div>
            }
          >
            <HelpText className={"max-w-sm"} margin={false}>
              <TransText>How long a returning device keeps network</TransText>{" "}
              <span className={"whitespace-nowrap"}>
                <TransText>access.</TransText>
                <IconInfoCircle
                  size={14}
                  className={"relative inline ml-1 -top-[1px]"}
                />
              </span>
            </HelpText>
          </FullTooltip>
        </div>

        <Input
          id={"stale-grace"}
          placeholder={DEFAULT_STALE_GRACE.toString()}
          min={1}
          max={MAX_STALE_GRACE}
          className={"w-full min-w-[130px] ml-auto"}
          value={value}
          type={"number"}
          error={
            isValidStaleGrace(enabled, value)
              ? undefined
              : zhMap[`Must be a whole number between 1 and ${MAX_STALE_GRACE}`] ||
                `Must be a whole number between 1 and ${MAX_STALE_GRACE}`
          }
          errorTooltip={true}
          onChange={(e) => onChange(e.target.value)}
          customSuffix={zhMap["Minutes"] || "Minutes"}
        />
      </div>

      <FancyToggleSwitch
        variant={"blank"}
        className={"mt-5"}
        value={newPeers}
        onChange={onNewPeersChange}
        label={zhMap["Include new peers"] || "Include new peers"}
        helpText={
          <>
            <TransText>Keep new peers connected while they aren&apos;t in</TransText>{" "}
            {name} <TransText>yet or haven&apos;t checked in recently.</TransText>
          </>
        }
      />
    </FancyToggleSwitch>
  </div>
);
