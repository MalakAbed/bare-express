# Bare Express

A production-ready Express.js API scaffold with MongoDB support, structured logging, security middleware, and a modular architecture designed for scalability.

## Features

### Core

- Express.js with modular, feature-based routing
- MongoDB integration via Mongoose
- Separation of concerns: routes, controllers, services, middleware
- Centralized error handling with operational error taxonomy
- Async route handler wrapper for proper error propagation
- Graceful shutdown on `SIGTERM` / `SIGINT`

### Security

- [Helmet](https://helmetjs.github.io/) security headers
- Configurable CORS with origin allowlist
- HTTPS enforcement in production
- Multi-tier rate limiting (per IP, per user, per tenant)
- Endpoint-sensitive throttling for sensitive routes
- Configurable request body size limits
- `X-Powered-By` header disabled

### Observability

- Structured JSON logging with [Winston](https://github.com/winstonjs/winston)
- Request and correlation ID propagation (`X-Request-Id`, `X-Correlation-Id`)
- Request context management via `AsyncLocalStorage`
- Per-request completion logs with duration, status code, and client IP

### Performance

- Response compression (gzip/deflate)
- ETag support for conditional requests (`304 Not Modified`)
- Configurable HTTP cache headers
- Lean Mongoose queries by default

## Requirements

- [Node.js](https://nodejs.org/) >= 18.0.0
- [MongoDB](https://www.mongodb.com/) (local or remote instance)

## Quick Start

```bash
# Clone the repository
git clone https://github.com/evanbechtol/bare-express.git
cd bare-express

# Install dependencies
npm install

# Start in development mode
npm run dev

# Start in production mode
npm start
```

The server starts on port `3000` by default. Verify it's running:

```bash
curl http://localhost:3000/health
```

## Project Structure

```
bare-express/
├── index.js                    # Entry point: DB connect, server start, graceful shutdown
├── app.js                      # Express app factory (middleware + routes, no listen)
├── config/
│   ├── index.js                # Environment configuration
│   └── messages.js             # API error message strings
├── context/
│   └── requestContext.js       # AsyncLocalStorage request context
├── controllers/
│   └── templateController.js   # Route handler logic
├── errors/
│   ├── AppError.js             # Operational error class
│   └── index.js                # Error factory helpers
├── loaders/
│   └── Express.js              # Backward-compatible loader wrapper
├── middleware/
│   ├── asyncHandler.js         # Async error propagation wrapper
│   ├── cache.js                # HTTP cache control headers
│   ├── cors.js                 # CORS origin allowlist
│   ├── eAuth.js                # E-Auth token validation
│   ├── errorHandler.js         # Centralized 404 and error handling
│   ├── etag.js                 # ETag conditional requests
│   ├── httpsEnforcement.js     # Production HTTPS redirect
│   ├── logging.js              # Structured request logging
│   ├── rateLimit.js            # Multi-tier rate limiting
│   ├── requestId.js            # Request/correlation ID middleware
│   ├── response.js             # Standard response envelope helpers
│   ├── security.js             # Helmet security headers
│   ├── token.js                # Application token extraction
│   ├── validate.js               # Validation middleware factory
│   └── validators/
│       └── Cords/              # Domain-specific validators
├── routes/
│   ├── index.js                # Route registration
│   ├── health/                 # Health check endpoint
│   └── routes-template/        # Template route module
├── services/
│   ├── Logger.js               # Winston structured logger
│   ├── MongooseService.js      # Mongoose CRUD wrapper
│   └── ObjectService.js        # Object whitelist utility
├── util/
│   ├── logger.js               # Logger re-export
│   └── queryUtil/              # Query string parsing
└── test/
    └── ObjectService/          # Unit tests
```

## API Endpoints

### `GET /`

Returns a welcome message.

```bash
curl http://localhost:3000/
```

```json
{
  "success": true,
  "data": {
    "message": "Hello from Express!"
  }
}
```

### `GET /health`

Liveness probe for orchestrators and load balancers.

```bash
curl http://localhost:3000/health
```

```json
{
  "success": true,
  "data": {
    "status": "ok",
    "uptime": 42.5,
    "environment": "development",
    "timestamp": "2026-06-24T12:00:00.000Z"
  }
}
```

## Adding Routes

1. Create a controller in `controllers/`:

```js
// controllers/userController.js
const resUtil = require( "../middleware/response" );

async function getUser ( req, res ) {
  res.status( 200 ).json( resUtil.sendSuccess( { id: req.params.id } ) );
}

module.exports = { getUser };
```

2. Create a route module in `routes/`:

```js
// routes/user/index.js
const express = require( "express" );
const asyncHandler = require( "../../middleware/asyncHandler" );
const userController = require( "../../controllers/userController" );

const router = express.Router();

router.get( "/:id", asyncHandler( userController.getUser ) );

module.exports = router;
```

3. Register the route in `routes/index.js`:

```js
const userRouter = require( "./user" );

const routes = ( app ) => {
  app.use( "/health", healthRouter );
  app.use( "/users", userRouter );
  app.use( "/", templateRouter );
};
```

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3000` | Server port |
| `NODE_ENV` | `development` | Environment (`development` or `production`) |
| `DBURL` | `mongodb://127.0.0.1:27017/local` | MongoDB connection string |
| `LOGDIR` | `logs` | Directory for log files |
| `BODY_LIMIT` | `1mb` | Maximum request body size |
| `CORS_ORIGINS` | `http://localhost:3000,http://localhost:5173` | Comma-separated allowed origins |
| `CORS_CREDENTIALS` | `true` | Allow credentials in CORS requests |
| `EAUTH_URL` | _(empty)_ | E-Auth service base URL |
| `TRUST_PROXY` | `false` | Enable when behind a reverse proxy |
| `HTTP_CACHE_MAX_AGE` | `0` | Cache-Control max-age in seconds for GET requests |
| `RATE_LIMIT_WINDOW_MS` | `900000` | Rate limit window (15 minutes) |
| `RATE_LIMIT_MAX_PER_IP` | `100` | Max requests per IP per window |
| `RATE_LIMIT_MAX_PER_USER` | `200` | Max requests per authenticated user per window |
| `RATE_LIMIT_MAX_PER_TENANT` | `500` | Max requests per tenant per window |
| `RATE_LIMIT_STRICT_MAX` | `10` | Max requests for strict-limited endpoints per window |

## Middleware

The middleware stack is applied in order in `app.js`:

1. **Request ID** — generates `X-Request-Id` and `X-Correlation-Id`
2. **HTTPS enforcement** — redirects to HTTPS in production
3. **Helmet** — security response headers
4. **CORS** — origin allowlist
5. **Compression** — gzip/deflate responses
6. **Body parser** — JSON and URL-encoded with size limit
7. **Request logging** — structured completion logs
8. **Cache control** — `Cache-Control` headers
9. **ETag** — conditional request support
10. **Rate limiters** — per IP, per user, per tenant
11. **Routes**
12. **404 handler**
13. **Error handler**

### Using Auth Middleware

The scaffold includes token extraction and E-Auth validation middleware, ready to protect routes:

```js
const { validateToken } = require( "../../middleware/token" );
const { validateApp } = require( "../../middleware/eAuth" );

router.get( "/protected", validateToken, validateApp, asyncHandler( controller.handler ) );
```

### Using Validators

Domain validators are available in `middleware/validators/`:

```js
const { idIsPresent, bodyIsPresent } = require( "../../middleware/validators/Cords" );

router.put( "/:id", idIsPresent, bodyIsPresent, asyncHandler( controller.update ) );
```

## Error Handling

Throw operational errors from controllers and services:

```js
const { notFound, badRequest } = require( "../errors" );

async function getItem ( req, res ) {
  const item = await service.findById( req.params.id );
  if ( !item ) throw notFound( "Item not found" );
  res.json( resUtil.sendSuccess( item ) );
}
```

All errors are caught by the centralized error handler and returned as:

```json
{
  "success": false,
  "error": {
    "message": "Item not found",
    "code": "NOT_FOUND"
  }
}
```

## Services

### MongooseService

Generic CRUD wrapper for Mongoose models:

```js
const MongooseService = require( "../services/MongooseService" );
const User = require( "../models/User" );

const userService = new MongooseService( User );

const user = await userService.findById( "507f1f77bcf86cd799439011" );
const users = await userService.find( { status: "active" } );
const count = await userService.count( { status: "active" } );
```

### ObjectService

Whitelist object keys for safe API input/output:

```js
const ObjectService = require( "../services/ObjectService" );

const safe = ObjectService.pick( req.body, [ "title", "description", "status" ] );
```

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start in development mode |
| `npm start` | Start in production mode |
| `npm test` | Run unit tests (Mocha + Chai) |
| `npm run lint` | Run ESLint |

## Testing

```bash
npm test
```

Tests are located in `test/` and run with Mocha. Add integration tests using [Supertest](https://github.com/ladjs/supertest):

```js
const request = require( "supertest" );
const createApp = require( "../app" );

const app = createApp();

describe( "GET /health", () => {
  it( "returns 200", async () => {
    const res = await request( app ).get( "/health" );
    assert.equal( res.status, 200 );
    assert.equal( res.body.success, true );
  } );
} );
```

## Logging

Logs are written to the `logs/` directory (configurable via `LOGDIR`):

- `logs/combined.log` — all log levels
- `logs/error.log` — errors only

In development, logs are also printed to the console. Every log entry includes `requestId` and `correlationId` when available.

## Production Deployment

1. Set environment variables (see table above)
2. Set `NODE_ENV=production`
3. Set `TRUST_PROXY=true` if behind a reverse proxy or load balancer
4. Configure `CORS_ORIGINS` with your frontend domain(s)
5. Use `GET /health` as a liveness probe

```bash
NODE_ENV=production \
TRUST_PROXY=true \
CORS_ORIGINS=https://app.example.com \
DBURL=mongodb://db.example.com:27017/production \
npm start
```

## Contributing

Contributions are welcome. Please open an issue or submit a pull request.

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run `npm test` and `npm run lint`
5. Submit a pull request

## License

See [LICENSE](LICENSE) for details.

## Changelog

### v2.0.0

- Production-grade middleware stack (Helmet, CORS, rate limiting, ETag)
- Modular architecture with controllers, error taxonomy, and request context
- Structured logging with correlation IDs
- Graceful shutdown and health check endpoint
- Centralized error handling
- Mongoose 8 compatibility
- Node.js 18+ requirement

See [CODE_REVIEW_REPORT.md](CODE_REVIEW_REPORT.md) for the full technical review.
