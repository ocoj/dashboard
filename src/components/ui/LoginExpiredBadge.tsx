import Badge from "@components/Badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@components/Tooltip";
import { Clock } from "lucide-react";
import { TransText } from "@/i18n/trans-text";

type Props = {
  loginExpired: boolean;
};
export default function LoginExpiredBadge({ loginExpired }: Props) {
  return loginExpired ? (
    <Tooltip delayDuration={1}>
      <TooltipTrigger>
        <Badge variant={"yellow"} className={"px-2"}>
          <Clock size={12} />
          <TransText>Login required</TransText>
        </Badge>
      </TooltipTrigger>
      <TooltipContent>
        <div className={"text-nb-gray-300 dark:text-neutral-300 text-xs"}><TransText>This peer is offline and needs to be</TransText><br /><TransText>re-authenticated because its login has expired.</TransText></div>
      </TooltipContent>
    </Tooltip>
  ) : null;
}
