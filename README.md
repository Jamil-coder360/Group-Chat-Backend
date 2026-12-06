# Group-Chat-Backend

## API documentation

Start the server with `npm run dev` and open `/docs` on the server URL to browse and try the API. Authenticated endpoints accept a JWT access token through the Swagger **Authorize** control.

Set `API_BASE_URL` to the deployed API base URL, including `/api/v1`, to show the correct production server in Swagger. The build runs `prisma generate` before TypeScript compilation.
