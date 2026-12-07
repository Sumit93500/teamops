export const capturedEmails = [];

export function maskTokenText(text) {
  return String(text ?? "").replace(/([?&]token=)[^&\s]+/g, "$1***");
}

export function clearCapturedEmails() {
  capturedEmails.length = 0;
}

export function createMemoryTransport(sink = capturedEmails) {
  return {
    async send({ to, subject, text }) {
      sink.push({
        to,
        subject,
        text,
        sentAt: new Date().toISOString(),
      });
      console.info(`[mailer] to=${to} subject=${JSON.stringify(subject)} text=${JSON.stringify(maskTokenText(text))}`);
      return { ok: true };
    },
  };
}

let activeTransport = createMemoryTransport();

export function setMailerTransport(transport) {
  activeTransport = transport ?? createMemoryTransport();
}

export function createMailer(transport) {
  return {
    async send(message) {
      const target = transport ?? activeTransport;
      return target.send(message);
    },
  };
}

export const defaultMailer = createMailer();