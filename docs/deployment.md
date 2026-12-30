---
title: Deployment & Scaling
description: Scale across CPU cores with multiple workers, ship Codon runtime libraries, put a reverse proxy in front for HTTPS, and understand server limits.
---

# Deployment & Scaling

Compiling your app with `uv run xito build app.py` produces a native binary in `build/app` with its own HTTP/1.1 server. No Python interpreter or ASGI server is needed on the target machine.

## Scaling Across CPU Cores

By default, `app.run()` starts one worker process bound to `127.0.0.1:8000`. To accept external connections and use every CPU core, set `host="0.0.0.0"` and `workers=0` (or an explicit worker count):

```python
# app.py
app.run(host="0.0.0.0", port=8000, workers=0)
```

Each worker is a separate OS process running your full binary and sharing incoming connections. If a worker crashes, the supervisor restarts it after one second. Stopping the main process stops all workers.

Keep these multi-worker behaviors in mind:

- **No shared memory:** In-memory variables, caches, and counters are isolated per worker. Store shared state in a database such as MySQL ([xitosql](/docs/database/xitosql)) or Redis.
- **Containers:** `workers=0` counts all CPU cores on the host machine even if the container has a lower CPU quota. Pass an explicit number (such as `workers=4`) inside containers.
- **Module-level code:** Code before `app.run()` executes once in the supervisor process and once in every worker. Put per-worker initialization in `@app.on_event("startup")`.
- **Database pools:** With `xitosql`, each worker creates its own connection pool, so MySQL sees up to `pool_size * workers` connections.

## Running on Another Machine

The compiled binary links dynamically against Codon's runtime libraries at `~/.cache/xito/codon-0.20.9/lib`, using the full path recorded at build time.

To deploy the binary to another machine or container image with the same architecture and OS:

1. Build on a matching OS and CPU architecture (for example Linux `x86_64` or `arm64`).
2. Copy both `build/app` and `~/.cache/xito/codon-0.20.9/lib` to the same path on the target machine.
3. If your app uses `xitosql`, install `libmysqlclient` 8.0+ on the target machine (`apt install libmysqlclient21`).

## Putting a Reverse Proxy in Front

Xito's built-in HTTP/1.1 server does not terminate TLS or speak HTTP/2. In production, place a reverse proxy such as Nginx or Caddy in front of the binary to handle HTTPS, HTTP/2, and request buffering:

```nginx
# /etc/nginx/sites-available/app
server {
    listen 443 ssl http2;
    server_name api.example.com;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

::: tip
In Xito apps, automatic trailing-slash redirects always build `http://` URLs. Behind an HTTPS proxy, disable them with `app.router.redirect_slashes = False`.
:::

## HTTP Server Limits

Xito's server enforces fixed limits to protect workers from slow or oversized requests. Timeouts are checked once per second, so durations are approximate:

| Limit | Value | Behavior |
|---|---|---|
| Request headers | 64 KB | Returns `431 Request Header Fields Too Large` |
| Request body | 1 MB | Returns `413 Content Too Large` |
| Time to receive a request | 10 s | Returns `408 Request Timeout` |
| Idle keep-alive connection | 5 s | Connection closed |
| Client not reading response | 30 s | Connection closed |

Chunked request bodies (`Transfer-Encoding: chunked`), TLS, and HTTP/2 are not supported directly by the built-in server; a reverse proxy handles these cleanly in front of your binary.

Return to [Introduction](/xitoapi) or explore [MySQL with xitosql](/docs/database/xitosql).
