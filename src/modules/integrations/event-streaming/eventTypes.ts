import { EventType } from "@/interfaces/EventStream";
import zhMap from "@/i18n/zh-map";

export const EVENT_TYPES: {
  value: EventType;
  label: string;
  description: string;
}[] = [
  {
    value: "activity",
    label: zhMap["Activity"] || "Activity",
    description: zhMap["Audit events, such as peers added or policies changed."] || "Audit events, such as peers added or policies changed.",
  },
  {
    value: "network_traffic",
    label: zhMap["Network traffic"] || "Network traffic",
    description: zhMap["Connection events from peers with traffic logging enabled."] || "Connection events from peers with traffic logging enabled.",
  },
];

const ALL = EVENT_TYPES.map((t) => t.value);

// What an integration sent before it could choose its event types.
const LEGACY: EventType[] = ["activity", "network_traffic"];

/** An integration receives only the types in its list. Only an older backend
 *  sends a missing or empty one, and there it means the two original types. */
export const fromApiEventTypes = (types?: EventType[]): EventType[] =>
  ALL.filter((t) => (types?.length ? types : LEGACY).includes(t));

/** Always the explicit list of selected types, in a fixed order. */
export const toApiEventTypes = (selected: EventType[]): EventType[] =>
  ALL.filter((t) => selected.includes(t));

export const sendsEventType = (
  types: EventType[] | undefined,
  type: EventType,
) => fromApiEventTypes(types).includes(type);

/** Up to `max` pills; past that, the first `max - 1` and a "+N" pill for the rest. */
export const pillsWithOverflow = (labels: string[], max = 3): string[] =>
  labels.length <= max
    ? labels
    : [...labels.slice(0, max - 1), `+${labels.length - (max - 1)}`];
