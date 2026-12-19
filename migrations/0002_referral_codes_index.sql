-- 0002: índice para listar códigos por fecha de alta (GET /api/referrals).
-- Idempotente y sin tocar datos existentes. Aplicar tras 0001:
--   npx wrangler d1 migrations apply elhangar-referrals --remote
CREATE INDEX IF NOT EXISTS idx_referral_codes_created_at
  ON referral_codes (created_at);
