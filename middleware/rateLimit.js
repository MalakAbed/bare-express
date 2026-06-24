const rateLimit = require( "express-rate-limit" );
const config = require( "../config" );
const { tooManyRequests } = require( "../errors" );

function createRateLimitHandler () {
  return ( req, res, next, options ) => {
    next( tooManyRequests( options.message ) );
  };
}

const ipRateLimiter = rateLimit( {
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxPerIp,
  standardHeaders: true,
  legacyHeaders: false,
  handler: createRateLimitHandler(),
  keyGenerator: ( req ) => req.ip
} );

const userRateLimiter = rateLimit( {
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxPerUser,
  standardHeaders: true,
  legacyHeaders: false,
  handler: createRateLimitHandler(),
  keyGenerator: ( req ) => {
    const userId = req.user && ( req.user._id || req.user.id );
    return userId ? `user:${userId}` : `ip:${req.ip}`;
  },
  skip: ( req ) => !( req.user && ( req.user._id || req.user.id ) )
} );

const tenantRateLimiter = rateLimit( {
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxPerTenant,
  standardHeaders: true,
  legacyHeaders: false,
  handler: createRateLimitHandler(),
  keyGenerator: ( req ) => {
    const tenantId = req.tenantId || req.headers[ "x-tenant-id" ];
    return tenantId ? `tenant:${tenantId}` : `ip:${req.ip}`;
  },
  skip: ( req ) => !( req.tenantId || req.headers[ "x-tenant-id" ] )
} );

const strictRateLimiter = rateLimit( {
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.strictMax,
  standardHeaders: true,
  legacyHeaders: false,
  handler: createRateLimitHandler()
} );

module.exports = {
  ipRateLimiter,
  userRateLimiter,
  tenantRateLimiter,
  strictRateLimiter
};
