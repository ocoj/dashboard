import Badge from "@components/Badge";
import { Checkbox } from "@components/Checkbox";
import HelpText from "@components/HelpText";
import { Input } from "@components/Input";
import { Label } from "@components/Label";
import * as React from "react";
import { EventType } from "@/interfaces/EventStream";
import {
  EVENT_TYPES,
  fromApiEventTypes,
} from "@/modules/integrations/event-streaming/eventTypes";
import { TransText } from "@/i18n/trans-text";
import zhMap from "@/i18n/zh-map";

type Props = {
  name: string;
  onNameChange: (name: string) => void;
  eventTypes: EventType[];
  onEventTypesChange: (value: EventType[]) => void;
};

/** The settings every integration has: its name and the event types it receives. */
export function StreamFields({
  name,
  onNameChange,
  eventTypes,
  onEventTypesChange,
}: Readonly<Props>) {
  return (
    <>
      <div className={"mt-6"}>
        <Label><TransText>Name</TransText></Label>
        <HelpText><TransText>Tells this integration apart from the others.</TransText></HelpText>
        <Input
          maxWidthClass={"w-full"}
          placeholder={(zhMap["Security SIEM"] || "Security SIEM")}
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
        />
      </div>
      <EventTypesSelector value={eventTypes} onChange={onEventTypesChange} />
    </>
  );
}

/** Which event types an integration receives. At least one stays selected. */
function EventTypesSelector({
  value,
  onChange,
}: Readonly<{ value: EventType[]; onChange: (value: EventType[]) => void }>) {
  const toggle = (type: EventType) =>
    onChange(
      value.includes(type) ? value.filter((t) => t !== type) : [...value, type],
    );

  return (
    <div className={"mt-6"}>
      <Label><TransText>Events to send</TransText></Label>
      <HelpText><TransText>Choose which events this integration receives.</TransText></HelpText>
      <div className={"flex flex-col gap-3 mt-3"}>
        {EVENT_TYPES.map((type) => {
          const checked = value.includes(type.value);
          return (
            <label
              key={type.value}
              className={"flex gap-3 items-start cursor-pointer"}
            >
              <Checkbox
                checked={checked}
                disabled={checked && value.length === 1}
                onCheckedChange={() => toggle(type.value)}
              />
              <div className={"text-sm"}>
                <div className={"text-nb-gray-100"}>{type.label}</div>
                <div className={"text-nb-gray-400 text-xs"}>
                  {type.description}
                </div>
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
}

/** The event types an integration receives. */
export function EventTypeBadges({ types }: Readonly<{ types?: EventType[] }>) {
  const selected = fromApiEventTypes(types);
  return (
    <div className={"flex gap-2 items-center flex-wrap"}>
      {EVENT_TYPES.filter((t) => selected.includes(t.value)).map((t) => (
        <Badge key={t.value} variant={"gray"} size={"xs"}>
          {t.label}
        </Badge>
      ))}
    </div>
  );
}
