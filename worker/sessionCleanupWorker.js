import { CronJob } from 'cron';
import { cleanupExpiredSessions } from '../services/cleanupSessions.js';
import { redisClient } from '../database/redisConnect.js';
import { cleanupInvalidTokens } from '../services/cleanupTokens.js';

const redisSessionCleanupJob = new CronJob(
	'0 2 * * *', // Run every day at 2:00 AM
	async () => {
		console.log('Session cleanup started', new Date().toLocaleString());

		try {
			if (!redisClient.isOpen) {
				await redisClient.connect();
			}
			await cleanupExpiredSessions(redisClient);
			console.log('Session cleanup completed');
		} catch (err) {
			console.log('Redis session cleanup error');
		}
	},
	null,
	true,
);

const psqlRefreshTokenCleanupJob = new CronJob(
	'0 2 * * *', // Run every day at 2:00 AM
	async () => {
		console.log('Token cleanup started', new Date().toLocaleString());
		try {
			const result = await cleanupInvalidTokens();
			console.log('rows deleted', result.rowCount);
		} catch (err) {
			console.log('Refresh token cleanup error');
		}
	},
	null,
	true,
);
