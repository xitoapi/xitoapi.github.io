---
title: Installation
description: Requirements and setup for XitoAPI, Xito, and xitosql on macOS and Linux.
---

# Installation

XitoAPI compiles your application to a native binary on macOS (Apple silicon) and Linux (`x86_64` and `arm64`). You do not need to install Codon by hand — the `xito` command downloads the pinned Codon release (`0.20.9`) automatically the first time you check or build an app.

## System Requirements

- **Operating system:** macOS with Apple silicon (`arm64`), or Linux (`x86_64` or `aarch64`)
- **Python:** 3.11 or newer for XitoAPI (3.10 or newer for Xito or `xitosql` alone). Python is only used by the `xito` build command; the compiled binary does not need Python at run time.

On Debian or Ubuntu, install the native build tools that Codon needs to link binaries:

```bash
sudo apt install curl g++ zlib1g-dev
```

## Installing XitoAPI

Create a virtual environment and install `xitoapi` from PyPI (this also installs `xito` and the `xito` build CLI):

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install xitoapi
```

Then compile your app to a native binary:

```bash
xito build app.py
```

## Installing Xito Alone

If you want the lower-level Starlette-style API without XitoAPI, install `xito` from PyPI:

```bash
pip install xito
```

See [Xito Core](/docs/xito/) for how to write and build Xito apps.

## Installing xitosql

`xitosql` is not published on PyPI yet. If your compiled app connects to MySQL, install `xitosql` from its Git repository and install MySQL's `libmysqlclient` 8.0 or later on your machine:

```bash
pip install "git+https://github.com/xitoapi/xitosql.git"
```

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
| `xito check app.py` | Runs the XitoAPI rewriter and a non-release Codon compile check without writing a binary |
| `xito build app.py` | Compiles a release binary to `build/<stem>` (for example `build/app`) |
| `xito build app.py -o bin/server` | Compiles a release binary to a custom output path |

On the first run, `xito` downloads Codon `0.20.9` into `~/.cache/xito/codon-0.20.9` (or `$XDG_CACHE_HOME/xito/codon-0.20.9` if `XDG_CACHE_HOME` is set).

::: warning
Always compile XitoAPI apps with `xito build`, never with `codon build` directly. `xito build` runs the XitoAPI build plugin that enforces response models, parameter validation, and dependency wiring. Calling `codon build` directly stops with a compile error.
:::

Continue to [Quick Start](/docs/quick-start) to write, check, and compile your first application.
