# The contact form

`/en/contact` and `/fr/contact` hold one form. It posts to `/api/contact`, a Route Handler. The owner chose the path on 2026-12-07: "We'll have a form to contact us, then log it into logs. Observability platforms (grafana for us) will have an alert to collect and display it". The site sends no email and keeps no database. Code: [app/contact.ts](../app/contact.ts) (the rules), [app/api/contact/route.ts](../app/api/contact/route.ts) (the handler), [the page](../app/%5Blocale%5D/contact/page.tsx).

## What happens

1. The page is made on each request. It carries the time it was made in a hidden field, and a hidden field called `website` that a person never sees.
2. The form works without JavaScript: a plain `POST` of `application/x-www-form-urlencoded`. The handler answers `303` to `/<locale>/contact?sent=1`, or to `?error=<code>`. A caller that sends `Accept: application/json` gets JSON and the real status.
3. On success the handler writes one line to standard output, and, when `CONTACT_OTLP_LOGS_URL` is set, sends the same record to the collector. The line has a stable `event` key:

```json
{"event":"contact.submitted","topic":"other","name":"…","email":"…","company":"…","message":"…","locale":"en","ts":"2026-12-07T12:00:00.000Z"}
```

A rejected call writes `{"event":"contact.rejected","reason":"…","ts":"…"}`, with no content, at most 20 a minute. The alert matches `contact.submitted` only.

## The rules

| Rule | Value |
|---|---|
| Fields | name (1 to 100), email (up to 254, one `@`, a dot in the domain), company (optional, up to 120), topic (`products`, `on-prem`, `partnership`, `press`, `account-deletion`, `other`); a link may preselect one with `?topic=`, message (10 to 4,000) |
| Content types | `application/x-www-form-urlencoded` and `application/json`; any other is `415` |
| Body size | 64 KiB, read with a cap; over it is `413` |
| Origin | The `Origin` header must equal `SITE_ORIGIN` (the site). Missing or different is `403`. `localhost` passes in development only |
| Rate limit | 5 calls per client in 10 minutes, and 100 accepted messages for the pod in 10 minutes. **In memory, so per pod**: with n pods the real limit is up to n times these. A full table refuses new clients |
| Client | The entry `CONTACT_PROXY_HOPS` (default 1) from the right of `X-Forwarded-For`. It is a map key in memory, never logged |
| Honeypot | A filled `website` gets the thank-you and writes no message |
| Fill time | A form sent less than 3 seconds after the page was made is refused. The time is not signed: no secret exists for it, so a script that forges it passes. The check stops the simple ones |
| Cleaning | Control, format (bidi and zero-width) and line-separator characters become spaces. A message keeps its newlines, which JSON escapes. `JSON.stringify` makes the line, so a field cannot add a key or a line |

## Threats

See the pull request that added it for the threat note. In short: spam and floods (rate limit, honeypot, fill time, body cap), cross-site posts (Origin), log injection (cleaning and JSON), personal data in logs (stated in the privacy page, no address logged), and fake `contact.submitted` lines (only this handler writes the event, and the cleaning keeps a field from adding a key).

## Where the line goes

The cluster does not collect pod standard output. Services send logs over OTLP. So the handler also posts the record to the collector's internal receiver when `CONTACT_OTLP_LOGS_URL` is set. It lands in the OpenObserve stream `default`, with `service_name` `another-landing`. A failure to send never fails the visitor's call. The deployment side is in another-gitops.

## Change it

- A new field: add it in `check`, `logLine`, `otlpLogs`, the page, both languages of the privacy page, and a test.
- A new topic: add it to `topics` and to both label lists in the page.
