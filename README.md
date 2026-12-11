# chama-tracker

Built with Agent Bera on BERAHOST from the prompt:

> A chama savings group tracker with members, contributions and meeting dates

## API

- `GET /api/health`
- `GET /api/members`
- `POST /api/members`
- `GET /api/members/1`
- `PUT /api/members/1`
- `DELETE /api/members/1`
- `GET /api/contributions`
- `POST /api/contributions`
- `GET /api/contributions/1`
- `GET /api/meetings`
- `POST /api/meetings`

## Run

```
npm install
npm start
```

The server listens on `process.env.PORT`. Data is stored in Postgres when DATABASE_URL is set, otherwise in memory (resetting on restart).
