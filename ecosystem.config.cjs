module.exports = {
	apps: [
		{
			name: 'path-wise',
			script: 'build/index.js',
			cwd: '/www/wwwroot/pathwise.synchronizeteams.com',
			interpreter: 'node',
			instances: 1,
			exec_mode: 'fork',
			env: {
				NODE_ENV: 'production',
				HOST: '127.0.0.1',
				PORT: 3068,
				ORIGIN: 'https://pathwise.synchronizeteams.com'
			},
			autorestart: true,
			watch: false,
			max_memory_restart: '500M',
			time: true
		}
	]
};
