const path = require("node:path");

module.exports = {
  apps: [
    {
      name: process.env.DEPLOY_PM2_APP_NAME || "services-portal",
      cwd: __dirname,
      script: "server.js",
      node_args: "--env-file=" + path.join(__dirname, ".env"),
      env: { NODE_ENV: "production", PORT: "3000", BODY_SIZE_LIMIT: "20971520" },
      time: true,
    },
  ],
};
