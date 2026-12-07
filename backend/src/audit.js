export const MAX_AUDIT_EMAIL_LENGTH = 254;

export function capEmail(email) {
  return typeof email === "string" ? email.slice(0, MAX_AUDIT_EMAIL_LENGTH) : email;
}

function sanitizeMeta(meta) {
  if (!meta || typeof meta !== "object") return {};
  const out = { ...meta };
  if (typeof out.email === "string") out.email = capEmail(out.email);
  if (typeof out.key === "string" && out.key.startsWith("email:")) {
    out.key = `email:${capEmail(out.key.slice(6))}`;
  }
  return out;
}

export async function writeAudit(
  dbOrTx,
  { actorId = null, userId = null, kind, detail = "", meta = {}, now = new Date() }
) {
  const at = now instanceof Date ? now : new Date(now);
  await dbOrTx.query(
    `INSERT INTO audit_log (at, actor_id, user_id, kind, detail, meta)
     VALUES ($1, $2, $3, $4, $5, $6::jsonb)`,
    [at.toISOString(), actorId, userId, kind, detail, JSON.stringify(sanitizeMeta(meta))]
  );
}