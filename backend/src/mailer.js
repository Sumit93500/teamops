export const capturedEmails = [];

export function maskTokenText(text) {
  return String(text ?? "").replace(/([?&]token=)[^&\s]+/g, "$1***");
}

export function clearCapturedEmails() {
  capturedEmails.length = 0;
}

function normalizeAttachmentMeta(att) {
  if (!att || typeof att !== "object") return null;
  const name = String(att.name ?? att.filename ?? "").trim();
  const mime = String(att.mime ?? att.contentType ?? "").trim();
  const size = Number.isFinite(Number(att.size)) ? Number(att.size) : 0;
  const sha256 = String(att.sha256 ?? "").trim();
  return { name, mime, size, sha256 };
}

export function createMemoryTransport(sink = capturedEmails) {
  return {
    async send({ to, subject, text, attachments } = {}) {
      const cleanAttachments = Array.isArray(attachments)
        ? attachments.map(normalizeAttachmentMeta).filter(Boolean)
        : [];
      const entry = {
        to,
        subject,
        text,
        ...(cleanAttachments.length > 0 ? { attachments: cleanAttachments } : {}),
        sentAt: new Date().toISOString(),
      };
      sink.push(entry);
      const attSummary =
        cleanAttachments.length > 0
          ? ` attachments=${JSON.stringify(cleanAttachments)}`
          : "";
      console.info(
        `[mailer] to=${to} subject=${JSON.stringify(subject)} text=${JSON.stringify(maskTokenText(text))}${attSummary}`
      );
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