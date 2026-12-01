"use client";

// import { Bell, Plane } from "lucide-react";
// import { useState } from "react";
import { useRouter } from "next/navigation";

// import { createClient } from "@/lib/supabase/client";

import { Avatar } from "@/components/chat/avatar";
import { GuideBubble, GuideMessageGroup, UserBubble } from "@/components/chat/bubbles";
import { useLocale } from "@/components/i18n/locale-provider";
import { ChoiceGroup, OptionCard } from "@/components/onboarding/choice-cards";
import { ContinueButton } from "@/components/onboarding/continue-button";
import { useOnboarding } from "@/components/onboarding/onboarding-context";
import { ChatStack, OnboardingShell } from "@/components/onboarding/onboarding-shell";
import { characters } from "@/lib/characters";
import { languages, purposes, type PurposeId } from "@/lib/onboarding";

/** D-ONB-02 · Purpose */
export default function PurposeStep() {
  const router = useRouter();
  const { language, purpose, setPurpose /* , travelNotify, setTravelNotify */ } = useOnboarding();
  // const [notifyError, setNotifyError] = useState("");
  const { t } = useLocale();
  const hana = characters.hana;
  const languageName = languages.find((l) => l.code === language)?.native ?? "English";

  // const notify = async () => {
  //   if (travelNotify) return;
  //   setNotifyError("");
  //   const supabase = createClient();
  //   const {
  //     data: { user },
  //   } = await supabase.auth.getUser();
  //   if (user) {
  //     const { error } = await supabase.from("profiles").update({ travel_notify: true }).eq("id", user.id);
  //     if (error) {
  //       setNotifyError(t("onbNotifyError"));
  //       return;
  //     }
  //   }
  //   setTravelNotify(true);
  // };

  return (
    <OnboardingShell
      progress={2}
      stepLabel={t("onbStep", { current: "2", total: "3" })}
      backHref="/onboarding/language"
      cta={<ContinueButton hideArrowOnMobile onClick={() => router.push("/onboarding/level")} />}
    >
      <ChatStack className="pb-6">
        <div className="hidden md:block">
          <GuideMessageGroup name={hana.name} avatar={hana.avatar} dimmed>
            <GuideBubble size="sm" tail="tl">
              {t("onbWhichLanguage")}
            </GuideBubble>
          </GuideMessageGroup>
        </div>

        <UserBubble size="sm" tail="tr">
          {languageName}
        </UserBubble>

        <div className="pt-1">
          <GuideMessageGroup name={hana.name} avatar={hana.avatar}>
            <GuideBubble size="sm" tail="tl">
              {t("onbWhatFor")}
            </GuideBubble>
            <GuideBubble size="sm" tail="none">
              {t("onbPickOne")}
            </GuideBubble>
          </GuideMessageGroup>
        </div>
      </ChatStack>

      <ChoiceGroup
        label={t("onbWhatFor")}
        value={purpose}
        onValueChange={(v) => setPurpose(v as PurposeId)}
        className="flex flex-col gap-4 pb-4"
      >
        {purposes.map((p) => (
          <OptionCard
            key={p.id}
            value={p.id}
            title={p.id === "daily" ? t("onbDailyLife") : t("onbAtWork")}
            description={p.id === "daily" ? t("onbDailyLifeDesc") : t("onbAtWorkDesc")}
            selected={purpose === p.id}
            disabled={p.id === "daily"}
            soonLabel={t("pathComingSoon")}
            media={<PurposeMedia id={p.id} />}
          />
        ))}
      </ChoiceGroup>

      {/*
      <p className="flex flex-col gap-1 py-3 pb-6 text-sm leading-[18px] text-muted-ink md:items-center md:py-2">
        <span className="flex items-center justify-between gap-3 md:justify-center">
          <span className="flex items-center gap-2">
            <Plane className="size-4 md:hidden" aria-hidden />
            {t("onbTravelSoon")}
          </span>
          <span aria-hidden className="hidden px-1 md:inline">
            ·
          </span>
          {travelNotify ? (
            <span className="font-semibold text-text-accent md:font-medium md:text-text-primary">{t("onbNotifySaved")}</span>
          ) : (
            <button
              type="button"
              onClick={notify}
              className="flex items-center gap-1 rounded-sm font-semibold text-text-accent outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:font-medium md:underline md:underline-offset-2"
            >
              <Bell className="size-3.5 md:hidden" aria-hidden />
              {t("onbNotifyMe")}
            </button>
          )}
        </span>
        {notifyError ? (
          <span role="alert" className="text-center text-error">
            {notifyError}
          </span>
        ) : null}
      </p>
      */}
    </OnboardingShell>
  );
}

function PurposeMedia({ id }: { id: PurposeId }) {
  if (id === "work") {
    return (
      <>
        <span className="hidden size-12 overflow-hidden rounded-[12px] border border-line-panel p-px shadow-xs md:flex">
          <Avatar src={characters.yuki.avatarSquare} size={46} shape="square" className="rounded-[11px]" />
        </span>
        <span className="flex size-12 items-center justify-center md:hidden">
          <Avatar src={characters.yuki.avatar} alt="" size={44} />
        </span>
      </>
    );
  }
  // Keiko (top-left) overlapping Dr. Mori (bottom-right)
  return (
    <span className="relative block size-12">
      <span className="absolute right-0 bottom-0 flex size-8 items-center justify-center rounded-full border-2 border-white shadow-xs">
        <Avatar src={characters.drMori.avatar} size={28} />
      </span>
      <span className="absolute top-0 left-0 flex size-8 items-center justify-center rounded-full border-2 border-white shadow-xs">
        <Avatar src={characters.keiko.avatar} size={28} />
      </span>
    </span>
  );
}
