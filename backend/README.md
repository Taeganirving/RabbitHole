# Experimental backend (disabled)

RabbitHole runs entirely in the Firefox extension. The API entry point raises
before importing FastAPI or application modules. Never deploy this unauthenticated API.

Before considering enablement, complete all of the following.

- [ ] Authenticate clients and enforce authorization for each operation.
- [ ] Restrict the server to loopback.
- [ ] Implement table initialization and versioned database migrations.
- [ ] Validate inputs and limit payload sizes and event counts.
- [ ] Add automated tests for access controls, binding, migrations and input limits.
