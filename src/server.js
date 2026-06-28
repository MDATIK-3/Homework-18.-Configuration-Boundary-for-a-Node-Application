const app = require("./app");
const { config, getStartupSummary } = require("./config");

const server = app.listen(config.server.port, () => {
  console.log(`\nConfig Audit API started successfully\n`);
  console.log(getStartupSummary(config));
  console.log(`\n  Listening on http://localhost:${config.server.port}\n`);
});

module.exports = server;
