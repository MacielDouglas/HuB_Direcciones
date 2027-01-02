"use client";

import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { RotateCcw, TriangleAlert } from "lucide-react";

export default function MeetingSettingsError({ reset }: { error: Error; reset: () => void }) {
  const { t } = useI18n();
  const texts = t.meetingSettings;

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-6 md:py-10">
      <div role="alert" className="rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="grid size-11 shrink-0 place-items-center rounded-xl bg-meeting/10 text-meeting-text"
          >
            <TriangleAlert className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="text-base font-semibold tracking-tight text-foreground">
              {texts.loadErrorTitle}
            </h1>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {texts.loadErrorDescription}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={reset}
              className="mt-4 min-h-11 rounded-full border-meeting/30 text-meeting-text hover:bg-meeting/10"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              {texts.retry}
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
