const fs = require( "fs" );
const winston = require( "winston" );
const path = require( "path" );
const config = require( "../config" );

if ( !fs.existsSync( config.logDir ) ) {
  fs.mkdirSync( config.logDir, { recursive: true } );
}
const { getRequestContext } = require( "../context/requestContext" );

const logFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.errors( { stack: true } ),
  winston.format( ( info ) => {
    const context = getRequestContext();

    if ( context ) {
      info.requestId = context.requestId;
      info.correlationId = context.correlationId;
      info.method = context.method;
      info.path = context.path;
    }

    return info;
  } )(),
  winston.format.json()
);

const logger = winston.createLogger( {
  level: config.env === "production" ? "info" : "debug",
  format: logFormat,
  defaultMeta: { service: "bare-express" },
  transports: [
    new winston.transports.File( {
      filename: path.join( config.logDir, "error.log" ),
      level: "error"
    } ),
    new winston.transports.File( {
      filename: path.join( config.logDir, "combined.log" )
    } )
  ]
} );

if ( config.env !== "production" ) {
  logger.add( new winston.transports.Console( {
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    )
  } ) );
}

module.exports = logger;
