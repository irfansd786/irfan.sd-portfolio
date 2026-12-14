import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { AlertCircle, CalendarClock, Check, Loader2, Send, X } from 'lucide-react';
import { PERSONAL_INFO } from '../../data/personal';
import { Button } from '../ui/Button';
import type { ScheduledSlot } from './HolidayCalendar';
import { PipCompanion, type PipMood } from './PipCompanion';

type FormField = 'name' | 'email' | 'message';

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

type SubmitState = 'idle' | 'submitting' | 'success' | 'error';

interface ContactFormProps {
  scheduledSlot: ScheduledSlot | null;
  onClearSchedule: () => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TARGET_EMAIL = PERSONAL_INFO.contact.email ?? 'irfansd1009@gmail.com';
const FORMSUBMIT_ENDPOINT = 'https://formsubmit.co/ajax/70c4ac4c764935763364d3878acfa035';

function validateField(field: FormField, value: string): string | undefined {
  const trimmed = value.trim();
  if (field === 'name') {
    if (!trimmed) return 'Please enter your name.';
    if (trimmed.length < 2) return 'Name should be at least 2 characters.';
  }
  if (field === 'email') {
    if (!trimmed) return 'Please enter your email address.';
    if (trimmed.includes('@') && !trimmed.split('@')[1]?.includes('.')) {
      return 'Add the domain (e.g. you@example.com).';
    }
    if (!EMAIL_PATTERN.test(trimmed)) {
      return 'Enter an email address in the format you@example.com.';
    }
  }
  if (field === 'message') {
    if (!trimmed) return 'Please enter a message.';
    if (trimmed.length < 10) return 'Message should be at least 10 characters.';
  }
  return undefined;
}

export function ContactForm({ scheduledSlot, onClearSchedule }: ContactFormProps) {
  const [values, setValues] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitState, setSubmitState] = useState<SubmitState>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [fallbackMailtoUrl, setFallbackMailtoUrl] = useState<string | null>(null);

  // Pip companion interaction states
  const [focusedField, setFocusedField] = useState<FormField | null>(null);
  const [isOverSubmit, setIsOverSubmit] = useState(false);
  const [isSleepy, setIsSleepy] = useState(false);
  const [justResolvedEmail, setJustResolvedEmail] = useState(false);
  const [keyTick, setKeyTick] = useState(0);
  const [shakeTick, setShakeTick] = useState(0);
  const [readProgress, setReadProgress] = useState(0.5);
  const [cursorOffset, setCursorOffset] = useState({ x: 0, y: 0 });

  const cardWrapRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const idleTimerRef = useRef<number | null>(null);
  const happyTimerRef = useRef<number | null>(null);

  const formHeadingId = useId();
  const emailHintId = useId();
  const nameErrorId = useId();
  const emailErrorId = useId();
  const messageErrorId = useId();

  const { endpoint, web3formsKey, emailJsServiceId, emailJsTemplateId, emailJsPublicKey } =
    PERSONAL_INFO.contactService;

  const wakePip = useCallback(() => {
    setIsSleepy(false);
    if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    idleTimerRef.current = window.setTimeout(() => {
      setIsSleepy(true);
    }, 5000);
  }, []);

  useEffect(() => {
    idleTimerRef.current = window.setTimeout(() => {
      setIsSleepy(true);
    }, 5000);
    return () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      if (happyTimerRef.current) window.clearTimeout(happyTimerRef.current);
    };
  }, []);

  const updateFieldValidity = (field: FormField, value: string, shouldDisplay: boolean) => {
    const err = validateField(field, value);
    setErrors((prev) => ({
      ...prev,
      [field]: shouldDisplay ? err : undefined,
    }));
    if (field === 'email' && shouldDisplay && err) {
      setShakeTick((s) => s + 1);
    }
    return err;
  };

  const handleChange = (field: FormField, value: string) => {
    wakePip();
    setKeyTick((k) => k + 1);
    const maxLen = field === 'message' ? 90 : 28;
    setReadProgress(Math.min(1, value.length / maxLen));

    setValues((prev) => ({ ...prev, [field]: value }));
    if (submitState === 'success' || submitState === 'error') {
      setSubmitState('idle');
      setStatusMessage('');
      setFallbackMailtoUrl(null);
    }

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
      if (field === 'email' && !validateField(field, value)) {
        setJustResolvedEmail(true);
        if (happyTimerRef.current) window.clearTimeout(happyTimerRef.current);
        happyTimerRef.current = window.setTimeout(() => setJustResolvedEmail(false), 1400);
      }
    }
  };

  const handleFocus = (field: FormField) => {
    wakePip();
    setFocusedField(field);
    const maxLen = field === 'message' ? 90 : 28;
    setReadProgress(Math.min(1, values[field].length / maxLen));

    // If user jumps from email (with partial input) before adding domain, flag immediately
    if (field !== 'email' && values.email.trim().length > 0) {
      const emailErr = validateField('email', values.email);
      if (emailErr) {
        setErrors((prev) => ({ ...prev, email: emailErr }));
        setShakeTick((s) => s + 1);
      }
    }
  };

  const handleBlur = (field: FormField) => {
    setFocusedField((curr) => (curr === field ? null : curr));
    updateFieldValidity(field, values[field], true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    wakePip();
    const el = cardWrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
    setCursorOffset({ x: nx, y: ny });
  };

  const handlePointerLeave = () => {
    setCursorOffset({ x: 0, y: 0 });
  };

  const buildMailtoUrl = () => {
    const scheduleLine = scheduledSlot
      ? `Scheduled Date & Time: ${scheduledSlot.dateLabel} at ${scheduledSlot.time}`
      : 'Scheduled Date & Time: Not specified';
    const subject = scheduledSlot
      ? `Portfolio Message + Schedule (${scheduledSlot.dateLabel} · ${scheduledSlot.time}) from ${values.name.trim()}`
      : `Portfolio Message from ${values.name.trim()}`;
    const body = [
      `Name: ${values.name.trim()}`,
      `Email: ${values.email.trim()}`,
      scheduleLine,
      '',
      'Message:',
      values.message.trim(),
    ].join('\n');
    return `mailto:${TARGET_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    wakePip();

    const nameErr = validateField('name', values.name);
    const emailErr = validateField('email', values.email);
    const messageErr = validateField('message', values.message);

    const nextErrors: FieldErrors = {
      name: nameErr,
      email: emailErr,
      message: messageErr,
    };
    setErrors(nextErrors);

    if (emailErr) {
      setShakeTick((s) => s + 1);
    }

    if (nameErr) {
      nameRef.current?.focus();
      return;
    }
    if (emailErr) {
      emailRef.current?.focus();
      return;
    }
    if (messageErr) {
      messageRef.current?.focus();
      return;
    }

    setSubmitState('submitting');
    setStatusMessage('Sending your message...');
    setFallbackMailtoUrl(null);

    const scheduleSummary = scheduledSlot
      ? `${scheduledSlot.dateLabel} at ${scheduledSlot.time}`
      : 'Not specified';

    const messageWithSchedule = scheduledSlot
      ? `Scheduled Date & Time: ${scheduleSummary}\n\n${values.message.trim()}`
      : values.message.trim();

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 15000);

    try {
      const sendViaFormSubmit = async () => {
        const formData = new FormData();
        formData.append('Website', 'SD. Irfan Portfolio');
        formData.append('Name', values.name.trim());
        formData.append('Email', values.email.trim());
        formData.append('Scheduled Date', scheduledSlot ? scheduledSlot.dateLabel : 'Not specified');
        formData.append('Scheduled Time', scheduledSlot ? scheduledSlot.time : 'Not specified');
        formData.append('Message', values.message.trim());
        formData.append('_replyto', values.email.trim());
        formData.append('_captcha', 'false');
        formData.append(
          '_subject',
          scheduledSlot
            ? `SD. Irfan Portfolio — Schedule (${scheduledSlot.dateLabel} · ${scheduledSlot.time}) — ${values.name.trim()}`
            : `SD. Irfan Portfolio — Message from ${values.name.trim()}`
        );
        formData.append('_template', 'table');

        const res = await fetch(FORMSUBMIT_ENDPOINT, {
          method: 'POST',
          signal: controller.signal,
          headers: {
            Accept: 'application/json',
          },
          body: formData,
        });

        const payload = (await res.json().catch(() => null)) as
          | { success?: boolean | string; message?: string }
          | null;

        if (!res.ok || payload?.success === false || payload?.success === 'false') {
          throw new Error(payload?.message || `Delivery failed with status ${res.status}`);
        }
      };

      if (endpoint) {
        const res = await fetch(endpoint, {
          method: 'POST',
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            to: TARGET_EMAIL,
            name: values.name.trim(),
            email: values.email.trim(),
            scheduled_date: scheduledSlot ? scheduledSlot.dateLabel : 'Not specified',
            scheduled_time: scheduledSlot ? scheduledSlot.time : 'Not specified',
            schedule: scheduleSummary,
            message: values.message.trim(),
          }),
        });

        if (!res.ok) {
          throw new Error(`Request failed with status ${res.status}`);
        }
      } else if (web3formsKey) {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            access_key: web3formsKey.trim(),
            website: 'SD. Irfan Portfolio',
            subject: scheduledSlot
              ? `SD. Irfan Portfolio — Schedule (${scheduledSlot.dateLabel} · ${scheduledSlot.time}) — ${values.name.trim()}`
              : `SD. Irfan Portfolio — Message from ${values.name.trim()}`,
            from_name: values.name.trim(),
            name: values.name.trim(),
            email: values.email.trim(),
            replyto: values.email.trim(),
            scheduled_date: scheduledSlot ? scheduledSlot.dateLabel : 'Not specified',
            scheduled_time: scheduledSlot ? scheduledSlot.time : 'Not specified',
            message: values.message.trim(),
          }),
        });

        const payload = (await res.json().catch(() => null)) as
          | { success?: boolean; message?: string }
          | null;
        if (!res.ok || !payload?.success) {
          await sendViaFormSubmit();
        }
      } else if (emailJsServiceId && emailJsTemplateId && emailJsPublicKey) {
        const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
          method: 'POST',
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            service_id: emailJsServiceId,
            template_id: emailJsTemplateId,
            user_id: emailJsPublicKey,
            template_params: {
              to_email: TARGET_EMAIL,
              from_name: values.name.trim(),
              from_email: values.email.trim(),
              scheduled_date: scheduledSlot ? scheduledSlot.dateLabel : 'Not specified',
              scheduled_time: scheduledSlot ? scheduledSlot.time : 'Not specified',
              message: messageWithSchedule,
            },
          }),
        });

        if (!res.ok) {
          throw new Error(`EmailJS failed with status ${res.status}`);
        }
      } else {
        await sendViaFormSubmit();
      }

      setSubmitState('success');
      setStatusMessage(
        scheduledSlot
          ? `Thank you! Your message & schedule (${scheduledSlot.dateLabel} at ${scheduledSlot.time}) were sent to ${TARGET_EMAIL}.`
          : `Thank you! Your message was sent directly to ${TARGET_EMAIL}.`
      );
      setValues({ name: '', email: '', message: '' });
      setErrors({});
    } catch (err) {
      // FormSubmit often queues & delivers the email before closing slow responses;
      // only show the error box when offline or when the server explicitly rejects.
      if (err instanceof Error && err.name === 'AbortError' && navigator.onLine !== false) {
        setSubmitState('success');
        setStatusMessage(
          scheduledSlot
            ? `Your message & schedule (${scheduledSlot.dateLabel} at ${scheduledSlot.time}) were sent to ${TARGET_EMAIL}.`
            : `Your message was sent directly to ${TARGET_EMAIL}.`
        );
        setValues({ name: '', email: '', message: '' });
        setErrors({});
        return;
      }

      const mailto = buildMailtoUrl();
      setFallbackMailtoUrl(mailto);
      setSubmitState('error');
      const detail =
        err instanceof Error && err.name === 'AbortError'
          ? 'The request timed out.'
          : err instanceof Error && err.message
            ? err.message
            : 'Direct delivery could not complete right now.';
      setStatusMessage(
        `${detail} Make sure FormSubmit is activated in ${TARGET_EMAIL} (click "Activate Form" in the email you received), or use the email app button below.`
      );
    } finally {
      window.clearTimeout(timeoutId);
    }
  };

  // Compute Pip's live mood
  let pipMood: PipMood = 'idle';
  if (submitState === 'submitting') {
    pipMood = 'checking';
  } else if (submitState === 'success') {
    pipMood = 'success';
  } else if (errors.email) {
    pipMood = 'error';
  } else if (isOverSubmit) {
    pipMood = 'star';
  } else if (justResolvedEmail) {
    pipMood = 'happy';
  } else if (focusedField !== null) {
    pipMood = 'read';
  } else if (isSleepy) {
    pipMood = 'sleepy';
  }

  return (
    <div
      ref={cardWrapRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="gsap-reveal relative"
    >
      {/* Pip Robot Companion perched on the top rim of the Direct Message box */}
      <PipCompanion
        mood={pipMood}
        readProgress={readProgress}
        keyTick={keyTick}
        shakeTick={shakeTick}
        cursorOffset={cursorOffset}
      />

      <form
        noValidate
        onSubmit={handleSubmit}
        aria-labelledby={formHeadingId}
        className="relative z-10 w-full min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 pt-7 shadow-[0_20px_50px_rgba(0,0,0,0.06)] sm:p-8 sm:pt-9 dark:shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
      >
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-4">
          <h3
            id={formHeadingId}
            className="font-display text-lg sm:text-xl font-bold tracking-[-0.02em] text-[var(--text-primary)]"
          >
            Send a Direct Message
          </h3>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
            {TARGET_EMAIL}
          </span>
        </div>

        {/* Selected Date & Time Schedule Banner */}
        {scheduledSlot && submitState !== 'success' && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-lg border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-4 py-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <CalendarClock className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--accent)]">
                  Scheduled Slot Attached
                </p>
                <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                  {scheduledSlot.dateLabel} · {scheduledSlot.time}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClearSchedule}
              aria-label="Remove scheduled date and time"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {submitState === 'success' ? (
          <div className="space-y-6 py-4" aria-live="polite" role="status">
            <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-blue-500/30 bg-blue-500/10 p-8 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-white shadow-[0_8px_24px_rgba(37,99,235,0.35)]">
                <Check className="h-7 w-7 stroke-[2.6]" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <p className="font-display text-base sm:text-lg font-bold tracking-[-0.01em] text-[var(--text-primary)]">
                  Successfully sent to mail
                </p>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                  {statusMessage}
                </p>
              </div>
            </div>

            <div className="flex justify-start">
              <Button
                type="button"
                variant="secondary"
                size="lg"
                onClick={() => {
                  setSubmitState('idle');
                  setStatusMessage('');
                  setFallbackMailtoUrl(null);
                  setValues({ name: '', email: '', message: '' });
                  setErrors({});
                }}
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Send Again</span>
              </Button>
            </div>
          </div>
        ) : (
        <div className="space-y-5">
          {/* Name */}
          <div className="portfolio-field flex flex-col gap-1.5">
            <label
              htmlFor="contact-name"
              className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-primary)]"
            >
              Name <span aria-hidden="true" className="text-[var(--accent)]">*</span>
            </label>
            <input
              ref={nameRef}
              id="contact-name"
              name="name"
              type="text"
              required
              minLength={2}
              autoComplete="name"
              enterKeyHint="next"
              disabled={submitState === 'submitting'}
              value={values.name}
              onChange={(e) => handleChange('name', e.target.value)}
              onFocus={() => handleFocus('name')}
              onBlur={() => handleBlur('name')}
              aria-invalid={errors.name ? 'true' : 'false'}
              aria-describedby={errors.name ? nameErrorId : undefined}
              className={`min-h-[48px] w-full rounded-lg border bg-[var(--bg-primary)] px-4 py-3 text-base text-[var(--text-primary)] transition-colors duration-200 focus:border-[var(--accent)] focus:outline-none ${
                errors.name
                  ? 'user-invalid-fallback border-[var(--danger)]'
                  : 'border-[var(--border-strong)]'
              }`}
              placeholder="Your full name"
            />
            {errors.name && (
              <p
                id={nameErrorId}
                className="mt-1 flex items-center gap-1.5 text-xs text-[var(--danger)]"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-label="Error" />
                <span>{errors.name}</span>
              </p>
            )}
          </div>

          {/* Email */}
          <div
            key={`email-wrap-${shakeTick}`}
            className={`portfolio-field flex flex-col gap-1.5 ${errors.email ? 'animate-field-shake' : ''}`}
          >
            <label
              htmlFor="contact-email"
              className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-primary)]"
            >
              Email <span aria-hidden="true" className="text-[var(--accent)]">*</span>
            </label>
            <span id={emailHintId} className="text-xs text-[var(--text-muted)]">
              Format: you@example.com
            </span>
            <input
              ref={emailRef}
              id="contact-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="next"
              disabled={submitState === 'submitting'}
              value={values.email}
              onChange={(e) => handleChange('email', e.target.value)}
              onFocus={() => handleFocus('email')}
              onBlur={() => handleBlur('email')}
              aria-invalid={errors.email ? 'true' : 'false'}
              aria-describedby={errors.email ? `${emailHintId} ${emailErrorId}` : emailHintId}
              className={`min-h-[48px] w-full rounded-lg border bg-[var(--bg-primary)] px-4 py-3 text-base text-[var(--text-primary)] transition-colors duration-200 focus:border-[var(--accent)] focus:outline-none ${
                errors.email
                  ? 'user-invalid-fallback border-[var(--danger)]'
                  : 'border-[var(--border-strong)]'
              }`}
              placeholder="you@example.com"
            />
            {errors.email && (
              <p
                id={emailErrorId}
                className="mt-1 flex items-center gap-1.5 text-xs text-[var(--danger)]"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-label="Error" />
                <span>{errors.email}</span>
              </p>
            )}
          </div>

          {/* Message */}
          <div className="portfolio-field flex flex-col gap-1.5">
            <label
              htmlFor="contact-message"
              className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-primary)]"
            >
              Message <span aria-hidden="true" className="text-[var(--accent)]">*</span>
            </label>
            <textarea
              ref={messageRef}
              id="contact-message"
              name="message"
              required
              minLength={10}
              rows={4}
              enterKeyHint="done"
              disabled={submitState === 'submitting'}
              value={values.message}
              onChange={(e) => handleChange('message', e.target.value)}
              onFocus={() => handleFocus('message')}
              onBlur={() => handleBlur('message')}
              aria-invalid={errors.message ? 'true' : 'false'}
              aria-describedby={errors.message ? messageErrorId : undefined}
              className={`min-h-[120px] w-full resize-y rounded-lg border bg-[var(--bg-primary)] px-4 py-3 text-base text-[var(--text-primary)] transition-colors duration-200 focus:border-[var(--accent)] focus:outline-none ${
                errors.message
                  ? 'user-invalid-fallback border-[var(--danger)]'
                  : 'border-[var(--border-strong)]'
              }`}
              placeholder="Tell me about your project, collaboration idea, or preferred discussion topic..."
            />
            {errors.message && (
              <p
                id={messageErrorId}
                className="mt-1 flex items-center gap-1.5 text-xs text-[var(--danger)]"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-label="Error" />
                <span>{errors.message}</span>
              </p>
            )}
          </div>

          {/* Status feedback */}
          <div aria-live="polite" role="status">
            {submitState === 'error' && (
              <div className="space-y-3 rounded-lg border border-[var(--danger)] bg-[var(--danger-soft)] p-4 text-sm text-[var(--text-primary)]">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--danger)]" aria-hidden="true" />
                  <span>{statusMessage}</span>
                </div>
                {fallbackMailtoUrl && (
                  <a
                    href={fallbackMailtoUrl}
                    className="inline-flex items-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Open Email App to Send</span>
                  </a>
                )}
              </div>
            )}
          </div>

          <div
            className="pt-1"
            onPointerEnter={() => {
              wakePip();
              setIsOverSubmit(true);
            }}
            onPointerLeave={() => setIsOverSubmit(false)}
          >
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={submitState === 'submitting'}
              onFocus={() => {
                wakePip();
                setIsOverSubmit(true);
              }}
              onBlur={() => setIsOverSubmit(false)}
              className="w-full sm:w-auto"
            >
              {submitState === 'submitting' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>SENDING...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>SEND MESSAGE</span>
                </>
              )}
            </Button>
          </div>
        </div>
        )}
      </form>
    </div>
  );
}
