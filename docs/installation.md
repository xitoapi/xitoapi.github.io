---
title: Installation
description: Requirements and setup for XitoAPI, Xito, and xitosql on macOS and Linux.
---

# Installation

XitoAPI compiles your application to a native binary on macOS (Apple silicon) and Linux (`x86_64` and `arm64`). You do not need to install Codon by hand — the `xito` command downloads the pinned Codon release (`0.20.9`) automatically the first time you check or build an app.

## System Requirements

- **Operating system:** macOS with Apple silicon (`arm64`), or Linux (`x86_64` or `aarch64`)
- **Python:** 3.11 or newer for XitoAPI (3.10 or newer for Xito or `xitosql` alone). Python is only used by the `xito` build command; the compiled binary does not need Python at run time.
- **[uv](https://docs.astral.sh/uv/):** recommended for managing the environment and dependencies.

On Debian or Ubuntu, install the native build tools that Codon needs to link binaries:

```bash
sudo apt install curl g++ zlib1g-dev
```

## Installing XitoAPI

XitoAPI, Xito, and `xitosql` are not published on PyPI yet, so `pip install xitoapi` will not work. Clone the repository and sync its environment with `uv`:

```bash
git clone https://github.com/xitoapi/xitoapi.git
cd xitoapi
uv sync
```

To use XitoAPI in your own project directory with `uv`, point your `pyproject.toml` at the Git repository:

```toml
# pyproject.toml
[project]
name = "my-api"
version = "0.1.0"
requires-python = ">=3.11"
dependencies = ["xitoapi"]

[tool.uv.sources]
xitoapi = { git = "https://github.com/xitoapi/xitoapi" }
```

Then run `uv sync`.

## Installing Xito Alone

If you want the lower-level Starlette-style API without XitoAPI, add Xito from its Git repository:

```toml
# pyproject.toml
[project]
name = "my-xito-app"
version = "0.1.0"
requires-python = ">=3.10"
dependencies = ["xito"]

[tool.uv.sources]
xito = { git = "https://github.com/fastapi-startkit/xito" }
```

See [Xito Core](/docs/xito/) for how to write and build Xito apps.

## Installing xitosql

If your compiled app connects to MySQL, add `xitosql` from its Git repository and install MySQL's `libmysqlclient` 8.0 or later on your machine:

```bash
# macOS
brew install mysql-client

# Ubuntu / Debian
sudo apt install libmysqlclient21
```

See [MySQL with xitosql](/docs/database/xitosql) for full setup and usage.

## The `xito` CLI

Installing XitoAPI or Xito provides the `xito` command with two subcommands:

| Command | What it does |
|---|---|
| `uv run xito check app.py` | Runs the XitoAPI rewriter and a non-release Codon compile check without writing a binary |
| `uv run xito build app.py` | Compiles a release binary to `build/<stem>` (for example `build/app`) |
| `uv run xito build app.py -o bin/server` | Compiles a release binary to a custom output path |

On the first run, `xito` downloads Codon `0.20.9` into `~/.cache/xito/codon-0.20.9` (or `$XDG_CACHE_HOME/xito/codon-0.20.9` if `XDG_CACHE_HOME` is set).

::: warning
Always compile XitoAPI apps with `xito build`, never with `codon build` directly. `xito build` runs the XitoAPI build plugin that enforces response models, parameter validation, and dependency wiring. Calling `codon build` directly stops with a compile error.
:::

Continue to [Quick Start](/docs/quick-start) to write, check, and compile your first application.
