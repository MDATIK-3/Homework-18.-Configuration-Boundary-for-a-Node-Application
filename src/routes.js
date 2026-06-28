const express = require("express");
const { config, getRedactedPreview } = require("./config");

const router = express.Router();

router.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    environment: config.server.env,
    appName: config.public.appName,
  });
});

router.get("/config-preview", (_req, res) => {
  res.json(getRedactedPreview(config));
});

router.get("/feature-flags", (_req, res) => {
  res.json({
    flags: config.features.flags,
    count: config.features.flags.length,
  });
});

router.get("/timeout-demo", (_req, res) => {
  res.json({
    requestTimeoutMs: config.server.requestTimeoutMs,
    type: typeof config.server.requestTimeoutMs,
  });
});

module.exports = router;
