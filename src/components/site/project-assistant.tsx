import { useEffect, useRef, useState } from "react";
import { ArrowLeft, MessageCircle, X } from "lucide-react";
import { useRouterState } from "@tanstack/react-router";

import { localeFromPath, localeInfo } from "@/lib/i18n";
import {
  assistantConfig,
  assistantCopy,
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  type NeedId,
  type TimingId,
} from "@/lib/assistant";

const option =
  "flex min-h-12 w-full items-center rounded-[var(--ds-radius-control)] border px-4 text-start text-[0.9375rem] font-medium transition-colors duration-[var(--ds-duration-fast)] motion-reduce:transition-none";
const optionIdle = "border-[var(--ds-border)] bg-[var(--ds-surface)] hover:border-[var(--ds-brand)] hover:bg-[var(--ds-brand-tint)]";
const optionActive = "border-[var(--ds-brand)] bg-[var(--ds-brand-tint)] shadow-[inset_0_0_0_1px_var(--ds-brand)]";

export function ProjectAssistant() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const locale = localeFromPath(pathname);
  const copy = assistantCopy(locale);

  // Answers live in memory: they survive closing and reopening, not a reload.
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [need, setNeed] = useState<NeedId | null>(null);
  const [timing, setTiming] = useState<TimingId | null>(null);
  const [details, setDetails] = useState("");

  const launcherRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const questionRef = useRef<HTMLHeadingElement>(null);

  const close = () => {
    setOpen(false);
    launcherRef.current?.focus();
  };

  // Move focus to the active question when the panel opens or the step changes.
  useEffect(() => {
    if (open) questionRef.current?.focus({ preventScroll: true });
  }, [open, step]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        launcherRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // Keep the mobile sheet above the on-screen keyboard.
  useEffect(() => {
    const viewport = window.visualViewport;
    const panel = panelRef.current;
    if (!open || !viewport || !panel) return;
    const sync = () => {
      const hidden = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      panel.style.setProperty("--assistant-keyboard", `${hidden}px`);
      panel.style.setProperty("--assistant-viewport", `${viewport.height}px`);
    };
    sync();
    viewport.addEventListener("resize", sync);
    viewport.addEventListener("scroll", sync);
    return () => {
      viewport.removeEventListener("resize", sync);
      viewport.removeEventListener("scroll", sync);
    };
  }, [open]);

  const afterAnswer = (nextNeed: NeedId | null, nextTiming: TimingId | null) =>
    setStep(!nextNeed ? 0 : !nextTiming ? 1 : 2);

  const question = copy.questions[step] ?? "";
  const whatsappUrl = need && timing ? buildWhatsAppUrl(buildWhatsAppMessage(copy, need, timing, details)) : null;

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-[60] bg-[var(--ds-media-overlay-hover)] sm:hidden" aria-hidden="true" onClick={close} />
      )}

      {open && (
        <div
          ref={panelRef}
          id="project-assistant"
          role="dialog"
          aria-labelledby="project-assistant-title"
          dir={localeInfo[locale].dir}
          className="assistant-panel fixed inset-x-0 bottom-[var(--assistant-keyboard,0px)] z-[61] flex max-h-[min(calc(var(--assistant-viewport,100dvh)-1rem),36rem)] flex-col overflow-hidden rounded-t-[var(--ds-radius-card)] border border-[var(--ds-border)] bg-[var(--ds-surface)] text-[var(--ds-text)] shadow-[0_12px_40px_rgb(26_26_45/18%)] sm:inset-x-auto sm:bottom-[calc(1.5rem+56px+0.75rem)] sm:end-6 sm:max-h-[min(calc(100dvh-8rem),36rem)] sm:w-[360px] sm:rounded-[var(--ds-radius-card)]"
        >
          <div className="flex items-center gap-3 bg-[var(--ds-navy)] py-2 ps-4 pe-2 text-white">
            <div className="min-w-0 flex-1">
              <p id="project-assistant-title" className="font-display text-base font-bold leading-tight">{copy.title}</p>
              <p className="text-[0.8125rem] leading-tight text-[var(--ds-inverse-secondary)]">{copy.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label={copy.close}
              className="on-navy inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--ds-radius-control)] hover:bg-[var(--ds-inverse-raised)]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <div className="flex min-h-11 items-center gap-2">
              {step > 0 && (
                <button
                  type="button"
                  onClick={() => setStep(step - 1)}
                  className="-ms-2 inline-flex min-h-11 items-center gap-1.5 rounded-[var(--ds-radius-control)] px-2 text-sm font-semibold hover:bg-[var(--ds-surface-subtle)]"
                >
                  <ArrowLeft className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
                  {copy.back}
                </button>
              )}
              <p className="ms-auto text-[0.8125rem] text-[var(--ds-text-secondary)]">{copy.step.replace("{n}", String(step + 1))}</p>
            </div>

            <h2 ref={questionRef} tabIndex={-1} className="font-display mt-1 text-lg font-bold leading-snug outline-none">
              {question}
            </h2>

            {step === 0 && (
              <ul className="mt-4 grid gap-2">
                {assistantConfig.needs.map((id) => (
                  <li key={id}>
                    <button
                      type="button"
                      aria-pressed={need === id}
                      onClick={() => {
                        setNeed(id);
                        afterAnswer(id, timing);
                      }}
                      className={`${option} ${need === id ? optionActive : optionIdle}`}
                    >
                      {copy.needs[id]}
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {step === 1 && (
              <ul className="mt-4 grid gap-2">
                {assistantConfig.timings.map((id) => (
                  <li key={id}>
                    <button
                      type="button"
                      aria-pressed={timing === id}
                      onClick={() => {
                        setTiming(id);
                        afterAnswer(need, id);
                      }}
                      className={`${option} ${timing === id ? optionActive : optionIdle}`}
                    >
                      {copy.timings[id]}
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {step === 2 && need && timing && (
              <div className="mt-4">
                <label htmlFor="project-assistant-details" className="sr-only">
                  {question} ({copy.optional})
                </label>
                <textarea
                  id="project-assistant-details"
                  rows={2}
                  maxLength={assistantConfig.maxDetails}
                  value={details}
                  onChange={(event) => setDetails(event.target.value.slice(0, assistantConfig.maxDetails))}
                  placeholder={copy.placeholders[need]}
                  className="block w-full resize-none rounded-[var(--ds-radius-control)] border border-[var(--ds-control-border)] bg-[var(--ds-surface)] px-3 py-2.5 text-base placeholder:text-[var(--ds-text-secondary)]"
                />
                <p className="mt-1 flex justify-between text-[0.8125rem] text-[var(--ds-text-secondary)]">
                  <span>{copy.optional}</span>
                  <span dir="ltr">{details.length}/{assistantConfig.maxDetails}</span>
                </p>

                <dl aria-label={copy.summary} className="mt-3 divide-y divide-[var(--ds-border)] rounded-[var(--ds-radius-control)] bg-[var(--ds-surface-subtle)] px-3 text-sm">
                  {([[copy.summaryNeed, copy.needs[need], 0], [copy.summaryTiming, copy.timings[timing], 1]] as const).map(([label, value, target]) => (
                    <div key={label} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                      <div className="min-w-0 py-1.5">
                        <dt className="text-[0.75rem] text-[var(--ds-text-secondary)]">{label}</dt>
                        <dd className="font-semibold">{value}</dd>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(target)}
                        aria-label={`${copy.edit} : ${label}`}
                        className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-[var(--ds-link)] underline underline-offset-4"
                      >
                        {copy.edit}
                      </button>
                    </div>
                  ))}
                </dl>

                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 flex min-h-12 w-full items-center justify-center rounded-[var(--ds-radius-control)] bg-[var(--ds-navy)] px-6 text-[0.9375rem] font-semibold text-white transition-colors duration-[var(--ds-duration-fast)] hover:bg-[var(--ds-inverse-raised)] motion-reduce:transition-none"
                  >
                    {copy.whatsapp}
                  </a>
                )}
                <p className="mt-2 text-center text-[0.8125rem] text-[var(--ds-text-secondary)]">{copy.note}</p>
              </div>
            )}

            <p className="mt-3 text-center">
              <a
                href={`/${locale}#contact`}
                onClick={() => setOpen(false)}
                className="inline-flex min-h-11 items-center text-[0.8125rem] text-[var(--ds-text-secondary)] underline underline-offset-4 hover:text-[var(--ds-link)]"
              >
                {copy.contactLink}
              </a>
            </p>
          </div>
        </div>
      )}

      <button
        ref={launcherRef}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-label={open ? copy.close : copy.open}
        aria-expanded={open}
        aria-controls="project-assistant"
        className="fixed end-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-[59] inline-flex h-14 w-14 items-center justify-center rounded-full bg-[var(--ds-brand)] text-white shadow-[0_6px_20px_rgb(26_26_45/22%)] transition-transform duration-[var(--ds-duration-fast)] hover:scale-105 focus-visible:outline-offset-4 motion-reduce:transition-none motion-reduce:hover:scale-100 sm:end-6 sm:bottom-6 sm:z-[61]"
      >
        {open ? <X className="h-6 w-6" aria-hidden="true" /> : <MessageCircle className="h-6 w-6" aria-hidden="true" />}
      </button>
    </>
  );
}
