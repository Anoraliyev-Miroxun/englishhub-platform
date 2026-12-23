module.exports = {
  apps: [
    {
      name: 'englishhub',
      cwd: __dirname + '/../server',
      script: 'src/index.js',
      env: { NODE_ENV: 'production' },
      max_memory_restart: '400M',
    },
  ],
};
