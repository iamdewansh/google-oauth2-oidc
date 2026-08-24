async function cleanupExpiredSessions(redisClient) {
	let cursor = '0';
	do {
		// getting all the users
		let reply = await redisClient.scan(cursor, {
			MATCH: `user:*:sessions`,
			COUNT: 100,
		});
		cursor = reply.cursor;
		/* Example reply
        {
            cursor: '9', 
            keys: [
                'user:f595ce78-1283-4310-986f-f84e7026f2f8:sessions',
                'user:3d823be9-e85a-45bd-ab61-4f9e284dd38e:sessions'
            ]
        }
            reply comes in batches untill the cursor reaches "0"
            cursor reaches till zero in non-sequential/random order
        */
		const users = reply.keys;
		for (const user of users) {
			const sessionIDs = await redisClient.sMembers(user);
			if (sessionIDs.length == 0) {
				// user have no sessions => delete user
				await redisClient.del(user);
				continue;
			}

			// finding stale sessions in a set
			const checks = sessionIDs.map((sessionId) =>
				redisClient.exists(`session:${sessionId}`),
			);
			const results = await Promise.all(checks);
			for (let i = 0; i < results.length; i++) {
				if (!results[i]) {
					// 0 => dont exist, 1 => exists
					// removing stale session
					await redisClient.sRem(user, sessionIDs[i]);
				}
			}
			const leftSessions = await redisClient.sCard(user);
			if (!leftSessions) {
				// user have no sessions delete user
				await redisClient.del(user);
			}
		}
	} while (cursor !== '0');
}

export { cleanupExpiredSessions };
