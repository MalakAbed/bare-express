const healthRouter = require( "./health" );
const templateRouter = require( "./routes-template" );
const { strictRateLimiter } = require( "../middleware/rateLimit" );

const routes = ( app ) => {
  app.use( "/health", healthRouter );
  app.use( "/", templateRouter );

  // Example of endpoint-sensitive throttling for write-heavy routes.
  app.use( "/auth", strictRateLimiter );
};

module.exports = routes;
