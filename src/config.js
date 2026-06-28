const { buildConfig, getRedactedPreview, getStartupSummary } = require("./config-builder");

const config = buildConfig();

module.exports = { config, getRedactedPreview, getStartupSummary };
