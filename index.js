const mongoose = require( "mongoose" );
const config = require( "./config" );
const logger = require( "./services/Logger" );
const createApp = require( "./app" );

let server;

async function startServer () {
  await mongoose.connect( config.dbUrl );
  logger.info( "Database connection successful" );

  const app = createApp();

  server = app.listen( config.port, () => {
    logger.info( `Express running, now listening on port ${config.port}` );
  } );

  return server;
}

async function shutdown ( signal ) {
  logger.info( `${signal} received, shutting down gracefully` );

  if ( server ) {
    await new Promise( ( resolve, reject ) => {
      server.close( ( error ) => ( error ? reject( error ) : resolve() ) );
    } );
  }

  await mongoose.connection.close();
  logger.info( "Shutdown complete" );
  // eslint-disable-next-line no-process-exit
  process.exit( 0 );
}

process.on( "SIGTERM", () => shutdown( "SIGTERM" ) );
process.on( "SIGINT", () => shutdown( "SIGINT" ) );

startServer().catch( ( error ) => {
  logger.error( "Failed to start server", { error: error.message, stack: error.stack } );
  // eslint-disable-next-line no-process-exit
  process.exit( 1 );
} );
