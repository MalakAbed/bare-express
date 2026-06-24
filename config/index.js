const config = {
  dbUrl: process.env.DBURL || "mongodb://127.0.0.1:27017/local",
  port: Number( process.env.PORT ) || 3000,
  env: process.env.NODE_ENV || "development",
  logDir: process.env.LOGDIR || "logs",
  viewEngine: process.env.VIEW_ENGINE || "html",
  eAuthUrl: process.env.EAUTH_URL || "",
  bodyLimit: process.env.BODY_LIMIT || "1mb",
  cors: {
    origins: process.env.CORS_ORIGINS
      ? process.env.CORS_ORIGINS.split( "," ).map( ( origin ) => origin.trim() )
      : [ "http://localhost:3000", "http://localhost:5173" ],
    credentials: process.env.CORS_CREDENTIALS !== "false"
  },
  rateLimit: {
    windowMs: Number( process.env.RATE_LIMIT_WINDOW_MS ) || 15 * 60 * 1000,
    maxPerIp: Number( process.env.RATE_LIMIT_MAX_PER_IP ) || 100,
    maxPerUser: Number( process.env.RATE_LIMIT_MAX_PER_USER ) || 200,
    maxPerTenant: Number( process.env.RATE_LIMIT_MAX_PER_TENANT ) || 500,
    strictMax: Number( process.env.RATE_LIMIT_STRICT_MAX ) || 10
  },
  cache: {
    maxAgeSeconds: Number( process.env.HTTP_CACHE_MAX_AGE ) || 0
  },
  trustProxy: process.env.TRUST_PROXY === "true"
};

module.exports = config;
