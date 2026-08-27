export const getHealthStatus = (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "HostelFix API",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime())
  });
};
