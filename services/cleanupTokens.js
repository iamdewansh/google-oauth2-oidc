import { pool } from '../database/psqlConnect.js';

async function cleanupInvalidTokens() {
	const result = await pool.query(
		`delete from refresh_tokens where revoked=true or expires_at <= now();`,
	);
	return result;
}
export { cleanupInvalidTokens };
