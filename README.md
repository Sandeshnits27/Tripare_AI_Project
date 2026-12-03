# Hotel Rate Comparator

Full-stack hotel rate comparison application built with React, Express, Node.js, TypeScript, and Temporal.

## Primitives

- React + Vite frontend
- Express backend
- Temporal TypeScript workflow and worker
- Mock Supplier A and Supplier B APIs
- Jest unit/workflow tests

## Prerequisites

- Node.js 18 or newer
- A running Temporal Server at `localhost:7233`

## Setup

```powershell
npm install
```

Start Temporal Server using your normal Temporal installation:

```powershell
temporal server start-dev
```

Start the backend, Temporal worker, and frontend in separate terminals:

```powershell
npm run backend
npm run worker
npm run frontend
```

Open `http://localhost:5173`.

Alternative combined frontend/backend start:

```powershell
npm run dev
```

The combined command starts the frontend and backend but does not start a Temporal worker.

## Scripts

- `npm run frontend` - start the Vite frontend
- `npm run backend` - start the Express API and mock suppliers
- `npm run worker` - start the Temporal worker
- `npm run dev` - start frontend and backend together
- `npm run build` - build backend and frontend
- `npm test` - run the Jest suite

## API

### POST /api/search-hotels

Request:

```json
{
  "city": "New York",
  "checkInDate": "2026-12-10",
  "checkOutDate": "2026-12-12"
}
```

Success returns the lowest-priced hotel:

```json
{
  "hotelId": "b-1",
  "name": "Seabreeze Hotel",
  "price": 165,
  "supplier": "Supplier B"
}
```

### DELETE /api/search-hotels/:workflowId

Cancels an in-progress Temporal workflow.

## Mock Supplier APIs

- `GET /supplierA/hotels`
- `GET /supplierB/hotels`

Both accept `city`, `checkInDate`, and `checkOutDate` and an optional `mode` query parameter for behavior testing:

- `mode=timeout` - Supplier A delays for more than five seconds
- `mode=a-fail` - Supplier A returns HTTP 500
- `mode=b-fail` - Supplier B returns HTTP 500
- `mode=a-empty` - Supplier A returns an empty list
- `mode=b-empty` - Supplier B returns an empty list
- `mode=both-empty` - both suppliers return empty lists
- `mode=retry` - Supplier A fails twice, then succeeds

Supplier A wins ties deterministically.

## Temporal Behavior

- Supplier activities execute in parallel.
- Each supplier activity has a five-second start-to-close timeout.
- Supplier activities retry up to three attempts with exponential backoff.
- The workflow compares available successful responses and chooses the lowest price.
- Cancelling a workflow stops it and returns a graceful cancellation response.

## Tests

```powershell
npm test
```

The Jest suite covers cheaper A, cheaper B, equal rates, one supplier failure, both failures, one empty response, and both empty responses.

## Known Limitations and Assumptions

- A local Temporal Server must be available before search requests or the Temporal worker are started.
- Supplier dates are accepted and forwarded but the mock suppliers do not calculate date-dependent prices.
- The frontend does not expose the mock supplier behavior modes; they are available for API and test use.
- Cancellation is exposed as a backend workflow-cancellation endpoint.
