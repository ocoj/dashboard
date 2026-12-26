import Button from "@components/Button";
import InlineLink from "@components/InlineLink";
import { Input } from "@components/Input";
import { Modal, ModalContent, ModalFooter } from "@components/modal/Modal";
import { notify } from "@components/Notification";
import {
  SelectDropdown,
  SelectOption,
} from "@components/select/SelectDropdown";
import Steps from "@components/Steps";
import { Tooltip, TooltipContent, TooltipTrigger } from "@components/Tooltip";
import { GradientFadedBackground } from "@components/ui/GradientFadedBackground";
import { Mark } from "@components/ui/Mark";
import { IconArrowLeft, IconArrowRight } from "@tabler/icons-react";
import { useApiCall } from "@utils/api";
import { cn } from "@utils/helpers";
import {
  ExternalLinkIcon,
  Globe,
  GlobeIcon,
  InfoIcon,
  KeyRound,
  PencilLine,
  Repeat,
} from "lucide-react";
import Link from "next/link";
import React, { useMemo, useState } from "react";
import { useSWRConfig } from "swr";
import firehoseLogo from "@/assets/integrations/firehose.png";
import { EventStream, EventType } from "@/interfaces/EventStream";
import { AmazonRegions } from "@/modules/integrations/event-streaming/amazon/AmazonRegions";
import {
  exampleAwsAccessKeyId,
  exampleAwsSecretAccessKey,
} from "@/modules/integrations/event-streaming/amazon/exampleCredentials";
import {
  fromApiEventTypes,
  toApiEventTypes,
} from "@/modules/integrations/event-streaming/eventTypes";
import { StreamFields } from "@/modules/integrations/event-streaming/EventTypesSelector";
import { IntegrationModalHeader } from "@/modules/integrations/IntegrationModalHeader";
import { TransText } from "@/i18n/trans-text";
import zhMap from "@/i18n/zh-map";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
};

export default function FirehoseSetup({
  open,
  onOpenChange,
  onSuccess,
}: Readonly<Props>) {
  return (
    <Modal open={open} onOpenChange={onOpenChange} key={open ? 1 : 0}>
      <SetupContent
        onSuccess={() => {
          onOpenChange(false);
          onSuccess && onSuccess();
        }}
      />
    </Modal>
  );
}

type ModalProps = {
  onSuccess: () => void;
};

export function SetupContent({ onSuccess }: Readonly<ModalProps>) {
  const { mutate } = useSWRConfig();

  const integrationRequest = useApiCall<EventStream>(
    "/integrations/event-streaming",
    true,
  );

  const firehoseRegions = AmazonRegions.map((region) => {
    return {
      label: region.name,
      value: region.code,
      icon: region.icon,
    } as SelectOption;
  });

  const iamDashboardURL = "https://console.aws.amazon.com/iam/home";
  const iamDocsURL =
    "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_users_create.html";
  const firehoseDashboardURL = "https://console.aws.amazon.com/firehose/home";

  const [selectedRegion, setSelectedRegion] = useState(
    firehoseRegions[0].value,
  );

  const changeRegion = (region: string) => {
    setSelectedRegion(region);
  };

  const [secretKey, setSecretKey] = useState("");
  const [accessKey, setAccessKey] = useState("");
  const accessKeyPlaceholder = useMemo(exampleAwsAccessKeyId, []);
  const secretKeyPlaceholder = useMemo(exampleAwsSecretAccessKey, []);
  const [streamName, setStreamName] = useState("");
  const [region, setRegion] = useState(firehoseRegions[0].value);
  const [step, setStep] = useState(1);
  const [name, setName] = useState("Amazon Data Firehose");
  const [eventTypes, setEventTypes] = useState<EventType[]>(
    fromApiEventTypes(),
  );

  const secretKeyEntered = secretKey.length > 0 && secretKey != "";
  const accessKeyEntered = accessKey.length > 0 && accessKey != "";
  const streamNameEntered = streamName.length > 0 && streamName != "";
  const regionEntered = region.length > 0 && region != "";

  const dataEntered =
    secretKeyEntered && accessKeyEntered && streamNameEntered && regionEntered;

  const connect = async () => {
    notify({
      title: "Amazon Data Firehose Integration",
      description: `Amazon Data Firehose was successfully connected to NetBird.`,
      promise: integrationRequest
        .post({
          platform: "firehose",
          config: {
            access_key: accessKey,
            secret_key: secretKey,
            stream_name: streamName,
            region: selectedRegion,
          },
          enabled: true,
          event_types: toApiEventTypes(eventTypes),
          name: name.trim() || "Amazon Data Firehose",
        })
        .then(() => {
          mutate("/integrations/event-streaming");
          onSuccess();
        }),
      loadingMessage: "Setting up integration...",
    });
  };

  return (
    <ModalContent
      maxWidthClass={cn("relative", step === 1 ? "max-w-md" : "max-w-lg")}
      showClose={true}
      onEscapeKeyDown={(e) => step > 1 && e.preventDefault()}
      onInteractOutside={(e) => step > 1 && e.preventDefault()}
      onPointerDownOutside={(e) => step > 1 && e.preventDefault()}
    >
      <GradientFadedBackground />

      <IntegrationModalHeader
        image={firehoseLogo}
        title={zhMap["Connect NetBird with Amazon Data Firehose"] || "Connect NetBird with Amazon Data Firehose"}
        description={
          (zhMap["Start streaming your NetBird audit & traffic events to Amazon Data Firehose. Follow the steps below to get started."] || "Start streaming your NetBird audit & traffic events to Amazon Data Firehose. Follow the steps below to get started.")
        }
      />

      {step == 1 && (
        <div className={"px-8 py-3 flex flex-col mt-4 z-0"}>
          <p className={"font-medium flex gap-3 items-center text-base"}>
            <GlobeIcon size={16} />
            <TransText>Select your Amazon Data Firehose region</TransText>
          </p>
          <p className={"mb-3 mt-2"}>
            <TransText>To identify which region you are on please check out the</TransText>{" "}
            <InlineLink
              href={firehoseDashboardURL}
              target={"_blank"}
              variant={"default"}
              className={"inline"}
            >
              <TransText>Amazon Data Firehose Dashboard.</TransText>
            </InlineLink>
          </p>
          <SelectDropdown
            value={selectedRegion}
            onChange={changeRegion}
            options={firehoseRegions}
            showValues={true}
          />
          <div className={"mt-3 hidden"}>
            <Input
              type={"text"}
              className={"w-full"}
              customPrefix={
                <div className={"flex items-center gap-2"}>
                  <Globe size={16} className={"text-nb-gray-300"} />
                </div>
              }
              placeholder={"eu-central-1"}
              value={region}
              onChange={(e) => setRegion(e.target.value)}
            />
          </div>

          <StreamFields
            name={name}
            onNameChange={setName}
            eventTypes={eventTypes}
            onEventTypesChange={setEventTypes}
          />
          <div className={"mb-3"}></div>
        </div>
      )}
      {step == 2 && (
        <div className={"px-8 py-3 flex flex-col gap-0 mt-4 z-0"}>
          <p className={"font-medium flex gap-3 items-center text-base"}>
            <KeyRound size={16} />
            <TransText>Create your Firehose Stream</TransText>
          </p>
          <Steps>
            <Steps.Step step={1}>
              <p><TransText>Navigate to the Amazon Data Firehose Stream Dashboard</TransText></p>
              <div className={"flex gap-4"}>
                <Link href={firehoseDashboardURL} passHref target={"_blank"}>
                  <Button variant={"primary"} size={"xs"}>
                    <ExternalLinkIcon size={14} />
                    <TransText>Amazon Data Firehose Stream Dashboard</TransText>
                  </Button>
                </Link>
              </div>
            </Steps.Step>
            <Steps.Step step={2}>
              <p className={"font-normal"}>
                <TransText>Click</TransText> <Mark><TransText>Create Firehose stream</TransText></Mark> <TransText>at the top right corner</TransText>
              </p>
            </Steps.Step>
            <Steps.Step step={3}>
              <p className={"font-normal"}>
                <TransText>As</TransText> <Mark><TransText>Source</TransText></Mark>
                <TransText>select</TransText> <Mark><TransText>Direct PUT</TransText></Mark>
              </p>
            </Steps.Step>
            <Steps.Step step={4}>
              <p className={"font-normal"}>
                <TransText>As</TransText> <Mark><TransText>Destination</TransText></Mark>
                <TransText>select the AWS service you want to push the events to</TransText>
              </p>
            </Steps.Step>
            <Steps.Step step={5}>
              <p className={"font-normal"}>
                <TransText>Give it a descriptive name like</TransText>{" "}
                <Mark copy>netbird-activity-events</Mark>
                <TransText>and click</TransText> <Mark><TransText>Create Firehose stream</TransText></Mark>
                <Tooltip>
                  <TooltipTrigger>
                    <InfoIcon
                      size={16}
                      className={"inline-block ml-1 text-netbird"}
                    />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className={"max-w-[200px] text-xs"}>
                      {(zhMap["You can transform and convert the event messages to fit your needs."] || "You can transform and convert the event messages to fit your needs.")}
                    </p>
                  </TooltipContent>
                </Tooltip>
              </p>
            </Steps.Step>
            <Steps.Step step={6} line={false}>
              <p className={"font-normal"}><TransText>Enter your Firehose stream name</TransText></p>
              <div className={"mb-4"}>
                <Input
                  type={"text"}
                  className={"w-full"}
                  customPrefix={
                    <div className={"flex items-center gap-2"}>
                      <PencilLine size={16} className={"text-nb-gray-300"} />
                    </div>
                  }
                  placeholder={"netbird-activity-events"}
                  value={streamName}
                  onChange={(e) => setStreamName(e.target.value)}
                />
              </div>
            </Steps.Step>
          </Steps>
        </div>
      )}
      {step == 3 && (
        <div className={"px-8 py-3 flex flex-col gap-0 mt-4 z-0"}>
          <p className={"font-medium flex gap-3 items-center text-base"}>
            <KeyRound size={16} />
            <TransText>Create IAM credential</TransText>
          </p>
          <Steps>
            <Steps.Step step={1}>
              <p><TransText>Navigate to the Amazon IAM Dashboard</TransText></p>
              <div className={"flex gap-4"}>
                <Link href={iamDashboardURL} passHref target={"_blank"}>
                  <Button variant={"primary"} size={"xs"}>
                    <ExternalLinkIcon size={14} />
                    <TransText>Amazon IAM Dashboard</TransText>
                  </Button>
                </Link>
              </div>
            </Steps.Step>
            <Steps.Step step={2}>
              <p>
                <TransText>Create an IAM User (for details see the</TransText>{" "}
                <InlineLink href={iamDocsURL} target={"_blank"}>
                  <TransText>Amazon Docs</TransText>
                  <ExternalLinkIcon size={12} />
                </InlineLink>
                <TransText>)</TransText>
              </p>
            </Steps.Step>
            <Steps.Step step={3}>
              <p className={"font-normal"}>
                <TransText>Create and assign a policy with</TransText> <Mark>firehose:PutRecord</Mark>
                <TransText>and</TransText> <Mark>firehose:PutRecordBatch</Mark>
                <TransText>to the user and scope it to the created stream</TransText>
              </p>
            </Steps.Step>
            <Steps.Step step={4}>
              <p className={"font-normal"}>
                <TransText>Select the user and go to the</TransText> <Mark><TransText>Security Credentials</TransText></Mark>
                <TransText>tab and select</TransText> <Mark><TransText>Create access key</TransText></Mark>
              </p>
            </Steps.Step>
            <Steps.Step step={5}>
              <p className={"font-normal"}><TransText>Enter your Access-Key</TransText></p>
              <div className={"mb-4"}>
                <Input
                  type={"text"}
                  className={"w-full"}
                  customPrefix={
                    <div className={"flex items-center gap-2"}>
                      <KeyRound size={16} className={"text-nb-gray-300"} />
                    </div>
                  }
                  placeholder={accessKeyPlaceholder}
                  value={accessKey}
                  onChange={(e) => setAccessKey(e.target.value)}
                />
              </div>
            </Steps.Step>
            <Steps.Step step={6} line={false}>
              <p className={"font-normal"}><TransText>Enter your Secret-Key</TransText></p>
              <div className={"mb-4"}>
                <Input
                  type={"text"}
                  className={"w-full"}
                  customPrefix={
                    <div className={"flex items-center gap-2"}>
                      <KeyRound size={16} className={"text-nb-gray-300"} />
                    </div>
                  }
                  placeholder={secretKeyPlaceholder}
                  value={secretKey}
                  onChange={(e) => setSecretKey(e.target.value)}
                />
              </div>
            </Steps.Step>
          </Steps>
        </div>
      )}

      <ModalFooter className={"items-center gap-4"}>
        {step == 1 && (
          <Button
            variant={"primary"}
            className={"w-full"}
            disabled={!regionEntered}
            onClick={() => setStep(2)}
          >
            <TransText>Continue</TransText>
            <IconArrowRight size={16} />
          </Button>
        )}
        {step == 2 && (
          <>
            <Button
              variant={"secondary"}
              className={"w-full"}
              onClick={() => setStep(1)}
            >
              <IconArrowLeft size={16} />
              <TransText>Back</TransText>
            </Button>
            <Button
              variant={"primary"}
              className={"w-full"}
              disabled={!streamNameEntered}
              onClick={() => setStep(3)}
            >
              <TransText>Continue</TransText>
              <IconArrowRight size={16} />
            </Button>
          </>
        )}
        {step == 3 && (
          <>
            <Button
              variant={"secondary"}
              className={"w-full"}
              onClick={() => setStep(2)}
            >
              <IconArrowLeft size={16} />
              <TransText>Back</TransText>
            </Button>
            <Button
              variant={"primary"}
              className={"w-full"}
              disabled={!dataEntered}
              onClick={connect}
            >
              <Repeat size={16} />
              <TransText>Connect</TransText>
            </Button>
          </>
        )}
      </ModalFooter>
    </ModalContent>
  );
}
