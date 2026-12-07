export async function writeAudit(
  dbOrTx,
  { actorId = null, userId = null, kind, detail = "", meta = {}, now = new Date() }
) {
  const at = now instanceof Date ? now : new Date(now);
  await dbOrTx.query(
    `INSERT INTO audit_log (at, actor_id, user_id, kind, detail, meta)
     VALUES ($1, $2, $3, $4, $5, $6::jsonb)`,
    [at.toISOString(), actorId, userId, kind, detail, JSON.stringify(meta)]
  );
}