# Zawabu Auto Spares & Accessories

Bun workspace monorepo with a NestJS API (`apps/api`), a TanStack Start + Nitro web app (`apps/web`), and shared types (`packages/shared`).

## Getting Started

```bash
bun install
bun run dev
```

## Building For Production

```bash
bun run build
```

## Deploy to Vercel Hobby

`vercel.json` defines two Vercel Services: the NestJS API under `/api` and the Nitro web app everywhere else. No paid database or Redis is required for the demo deployment.

Set these project environment variables on Vercel:

```text
DATABASE_MODE=embedded
SEED_DEMO_DATA=true
JWT_SECRET=<long-random-secret>
SUPER_ADMIN_PASSWORD=<strong-password>
CORS_ORIGIN=https://<your-project>.vercel.app
```

Do not set `DATABASE_URL` or `REDIS_URL` for the embedded demo. The API boots an in-memory PGlite database, applies the Drizzle migrations, seeds demo catalogue/orders/enquiries, and uses an in-memory TTL cache. Data is ephemeral and resets per serverless instance; set `DATABASE_MODE=postgres` with `DATABASE_URL` for persistent data.

## Styling

This project uses [Tailwind CSS](https://tailwindcss.com/) for styling.

### Removing Tailwind CSS

If you prefer not to use Tailwind CSS:

1. Remove the demo pages in `src/routes/demo/`
2. Replace the Tailwind import in `src/styles.css` with your own styles
3. Remove `tailwindcss()` from the plugins array in `vite.config.ts`
4. Remove `@tailwindcss/vite` and `tailwindcss` from `package.json`

## Deploy with Nitro

For non-Vercel hosts, the web app uses Nitro as a generic server adapter.

```bash
bun run --cwd apps/web build
node apps/web/.output/server/index.mjs
```

For host-specific presets and tuning, see https://v3.nitro.build/deploy.

## Routing

This project uses [TanStack Router](https://tanstack.com/router) with file-based routing. Routes are managed as files in `src/routes`.

### Adding A Route

To add a new route to your application just add a new file in the `./src/routes` directory.

TanStack will automatically generate the content of the route file for you.

Now that you have two routes you can use a `Link` component to navigate between them.

### Adding Links

To use SPA (Single Page Application) navigation you will need to import the `Link` component from `@tanstack/react-router`.

```tsx
import { Link } from "@tanstack/react-router";
```

Then anywhere in your JSX you can use it like so:

```tsx
<Link to="/about">About</Link>;
```

This will create a link that will navigate to the `/about` route.

More information on the `Link` component can be found in the [Link documentation](https://tanstack.com/router/v1/docs/framework/react/api/router/linkComponent).

### Using A Layout

In the File Based Routing setup the layout is located in `src/routes/__root.tsx`. Anything you add to the root route will appear in all the routes. The route content will appear in the JSX where you render `{children}` in the `shellComponent`.

Here is an example layout that includes a header:

```tsx
import { HeadContent, Scripts, createRootRoute } from "@tanstack/react-router";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "My App" },
    ],
  }),
  shellComponent: ({ children }) => (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <header>
          <nav>
            <Link to="/">Home</Link>
            <Link to="/about">About</Link>
          </nav>
        </header>
        {children}
        <Scripts />
      </body>
    </html>
  ),
});
```

More information on layouts can be found in the [Layouts documentation](https://tanstack.com/router/latest/docs/framework/react/guide/routing-concepts#layouts).

## Server Functions

TanStack Start provides server functions that allow you to write server-side code that seamlessly integrates with your client components.

```tsx
import { createServerFn } from "@tanstack/react-start";

const getServerTime = createServerFn({
  method: "GET",
}).handler(async () => {
  return new Date().toISOString();
});

// Use in a component
function MyComponent() {
  const [time, setTime] = useState("");

  useEffect(() => {
    getServerTime().then(setTime);
  }, []);

  return <div>Server time: {time}</div>;
}
```

## API Routes

You can create API routes by using the `server` property in your route definitions:

```tsx
import { createFileRoute } from "@tanstack/react-router";
import { json } from "@tanstack/react-start";

export const Route = createFileRoute("/api/hello")({
  server: {
    handlers: {
      GET: () => json({ message: "Hello, World!" }),
    },
  },
});
```

## Data Fetching

There are multiple ways to fetch data in your application. You can use TanStack Query to fetch data from a server. But you can also use the `loader` functionality built into TanStack Router to load the data for a route before it's rendered.

For example:

```tsx
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/people")({
  loader: async () => {
    const response = await fetch("https://swapi.dev/api/people");
    return response.json();
  },
  component: PeopleComponent,
});

function PeopleComponent() {
  const data = Route.useLoaderData();
  return (
    <ul>
      {data.results.map((person) => (
        <li key={person.name}>{person.name}</li>
      ))}
    </ul>
  );
}
```

Loaders simplify your data fetching logic dramatically. Check out more information in the [Loader documentation](https://tanstack.com/router/latest/docs/framework/react/guide/data-loading#loader-parameters).

# Learn More

You can learn more about all of the offerings from TanStack in the [TanStack documentation](https://tanstack.com).

For TanStack Start specific documentation, visit [TanStack Start](https://tanstack.com/start).

## Vercel deployment

This repository is configured for [Vercel Services](https://vercel.com/docs/services) in `vercel.json`:

- `/api/*` routes to the `api` NestJS service in `apps/api`
- all other routes go to the `web` Nitro/TanStack Start service in `apps/web`

Set these environment variables in the Vercel project before deploying:

- `DATABASE_URL`: external Postgres connection string
- `REDIS_URL`: external Redis/Valkey connection string
- `JWT_SECRET`, `JWT_EXPIRES_IN`, `BCRYPT_ROUNDS`
- `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PASSWORD`
- `CORS_ORIGIN` or `CORS_ORIGINS`: deployed web origin, such as `https://your-project.vercel.app`
- `VITE_API_URL=/api`
- `VITE_API_SERVER_URL=https://your-project.vercel.app/api`

The `VITE_*` variables are build-time values, so set them before the deployment build. The API service uses the `PORT` value injected by Vercel.

Run migrations against the production database before the first deployment:

```bash
DATABASE_URL=postgres://... bun run --cwd apps/api db:migrate
```

Do not run `db:seed` against production; it loads sample storefront data.
