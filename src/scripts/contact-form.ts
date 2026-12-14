import { validateContact, type ContactInput, type FieldError } from '../utils/validation';

interface Messages {
  errorSummary: string;
  required: string;
  invalidEmail: string;
  tooShort: string;
  success: string;
  failure: string;
  networkFailure: string;
  sending: string;
  submit: string;
}

/**
 * Contact form enhancement.
 * - Validates on submit, with accessible per-field errors and a summary.
 * - Sends to the configured provider with fetch, and reports success ONLY
 *   when the provider answers with a 2xx response.
 * - Without a configured endpoint the submit button is disabled server-side
 *   and this script never pretends otherwise.
 */
export function initContactForm(form: HTMLFormElement) {
  const messages = JSON.parse(form.dataset['messages'] ?? '{}') as Messages;
  const configured = form.dataset['configured'] === 'true' && !!form.action;
  const summary = form.querySelector<HTMLElement>('[data-summary]');
  const status = form.querySelector<HTMLElement>('[data-status]');
  const submit = form.querySelector<HTMLButtonElement>('[data-submit]');
  const submitLabel = form.querySelector<HTMLElement>('[data-submit-label]');
  if (!summary || !status || !submit || !submitLabel) return;

  const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | null;

  const setError = (name: keyof ContactInput, error: FieldError | undefined) => {
    const input = field(name);
    const el = form.querySelector<HTMLElement>(`#cf-${name}-error`);
    if (!input || !el) return;
    if (error) {
      input.setAttribute('aria-invalid', 'true');
      el.textContent = messages[error];
      el.hidden = false;
    } else {
      input.removeAttribute('aria-invalid');
      el.textContent = '';
      el.hidden = true;
    }
  };

  const read = (): ContactInput => ({
    name: field('name')?.value ?? '',
    email: field('email')?.value ?? '',
    company: field('company')?.value ?? '',
    projectType: field('projectType')?.value ?? '',
    message: field('message')?.value ?? '',
  });

  const validate = () => {
    const errors = validateContact(read());
    (['name', 'email', 'message'] as const).forEach((n) => setError(n, errors[n]));
    return errors;
  };

  // Clear a field's error as soon as it becomes valid.
  form.addEventListener('input', (e) => {
    const target = e.target as HTMLInputElement;
    if (target.getAttribute('aria-invalid') === 'true') {
      const errors = validateContact(read());
      setError(target.name as keyof ContactInput, errors[target.name as keyof ContactInput]);
    }
  });

  const setStatus = (text: string, tone: 'success' | 'error' | '' = '') => {
    status.textContent = text;
    if (tone) status.dataset['tone'] = tone;
    else delete status.dataset['tone'];
  };

  const setBusy = (busy: boolean) => {
    form.setAttribute('aria-busy', String(busy));
    submit.disabled = busy || !configured;
    submitLabel.textContent = busy ? messages.sending : messages.submit;
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    setStatus('');
    const errors = validate();
    const firstInvalid = (['name', 'email', 'message'] as const).find((n) => errors[n]);
    if (firstInvalid) {
      summary.textContent = messages.errorSummary;
      summary.hidden = false;
      field(firstInvalid)?.focus();
      return;
    }
    summary.hidden = true;
    summary.textContent = '';
    if (!configured) return;

    setBusy(true);
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      if (response.ok) {
        form.reset();
        setStatus(messages.success, 'success');
      } else {
        setStatus(messages.failure, 'error');
      }
    } catch {
      setStatus(messages.networkFailure, 'error');
    } finally {
      setBusy(false);
    }
  });
}
