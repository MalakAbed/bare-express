const { AsyncLocalStorage } = require( "async_hooks" );

const requestContext = new AsyncLocalStorage();

/**
 * @returns {import('./types').RequestContextStore|undefined}
 */
function getRequestContext () {
  return requestContext.getStore();
}

/**
 * @param {import('./types').RequestContextStore} store
 * @param {Function} callback
 */
function runWithRequestContext ( store, callback ) {
  return requestContext.run( store, callback );
}

module.exports = {
  requestContext,
  getRequestContext,
  runWithRequestContext
};
