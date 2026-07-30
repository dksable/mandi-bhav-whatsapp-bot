# Location Conversation Testing

Use these commands after installing dependencies.

## Parser And Location Probe

```bash
npm run location:test -- "Gehu ka bhav"
npm run location:test -- "Indore mandi me gehu ka bhav"
npm run location:test -- "Rampur mandi ka bhav"
```

The output shows the parsed message and deterministic location-resolution state.

## Offline Multi-Turn Session

```bash
npm run conversation:test-session
npm run conversation:test-session -- "Mera location Indore hai" "Gehu ka bhav"
```

The session script uses a mocked mandi result, so it never calls the government
API.

## API Probe

```bash
curl -X POST http://localhost:3000/api/v1/location/resolve \
  -H "Content-Type: application/json" \
  -d '{"latitude":22.7196,"longitude":75.8577}'
```

Set `LOCATION_PROVIDER=mock` for deterministic local output. Set
`LOCATION_PROVIDER=nominatim` with a clear `NOMINATIM_USER_AGENT` for live
reverse geocoding.

## Automated Tests

```bash
npm test
npm run lint
npm run build
```

Supertest integration tests open a local listener. In restricted sandboxes, run
the same command in a normal shell.
