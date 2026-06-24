const createApp = require( "../app" );
const config = require( "../config" );
const logger = require( "../services/Logger" );

/**
 * @deprecated Use createApp() from app.js directly. Kept for backward compatibility.
 */
class ExpressLoader {
  constructor () {
    const app = createApp();

    this.server = app.listen( config.port, () => {
      logger.info( `Express running, now listening on port ${config.port}` );
    } );
  }

  get Server () {
    return this.server;
  }
}

module.exports = ExpressLoader;
