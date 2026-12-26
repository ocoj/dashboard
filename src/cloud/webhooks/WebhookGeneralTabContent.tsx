import React from "react";
import HelpText from "@components/HelpText";
import { Input } from "@components/Input";
import { Label } from "@components/Label";
import { TabsContent } from "@components/Tabs";
import { GlobeIcon } from "lucide-react";
import { AuthenticationSettings } from "@/cloud/webhooks/WebhookAuthenticationSettings";
import { WebhookConfig } from "@/cloud/webhooks/useWebhookConfig";
import { TransText } from "@/i18n/trans-text";
import zhMap from "@/i18n/zh-map";

type Props = {
  value: WebhookConfig;
  urlHelpText?: string;
  mask?: boolean;
  // Extra fields shown below the authentication settings.
  children?: React.ReactNode;
};

export function WebhookGeneralTabContent({
  value,
  urlHelpText = "Full HTTP(S) URL where events will be sent via a POST request.",
  mask,
  children,
}: Readonly<Props>) {
  return (
    <TabsContent value={"general"} className={"px-8 text-sm"}>
      <div className={"mb-6"}>
        <Label>
          {value.isEditing ? (zhMap["Endpoint URL"] || "Endpoint URL") : (zhMap["Enter your Endpoint URL"] || "Enter your Endpoint URL")}
        </Label>
        <HelpText>{urlHelpText}</HelpText>
        <Input
          customPrefix={<GlobeIcon size={16} />}
          placeholder="https://api.example.com/webhook"
          maxWidthClass="w-full"
          value={value.url}
          error={value.urlError}
          onChange={(e) => value.setUrl(e.target.value)}
          data-testid="webhook-url-input"
        />
      </div>

      <Label><TransText>Authentication</TransText></Label>
      <HelpText>
        <TransText>Select your preferred authentication method for the endpoint.</TransText>
      </HelpText>
      <AuthenticationSettings value={value} mask={mask} />
      {children}
    </TabsContent>
  );
}
