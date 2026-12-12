---
title: "Run OpenCode in Termux on Android"
tags: ["OpenCode", "Android", "Termux", "Tooling"]
description: "Run OpenCode in Termux on Android without a PC: install the native aarch64 build, authenticate GitHub, and pair the optional Android app."
keywords: ["OpenCode Termux", "OpenCode Android", "run OpenCode in Termux", "Termux AI coding agent", "Android terminal AI", "phone-only coding setup"]
updated: "10 Dec 2026"
kind: "blog"
hook: "Run OpenCode on Android with Termux as the server and the Android app as the client."
keyPoints: ["The app is the client; Termux runs the server", "The Termux build is a community aarch64 port", "Pair over the local network with a URL and password"]
---

# Run OpenCode in Termux on Android

## Requirements

- Android 13 or newer
- Termux ([Google Play](https://play.google.com/store/apps/details?id=com.termux) or [F-Droid](https://f-droid.org/packages/com.termux/))
- A GitHub account

## 1. Install the app

Install OpenCode from [Google Play](https://play.google.com/store/apps/details?id=ai.opencode.mobilecode).

## 2. Set up Termux

```bash
pkg update && pkg upgrade -y
pkg install curl -y
```

## 3. Install OpenCode

This installs [Hope2333's aarch64 Termux port](https://hope2333.github.io/repo/), not an official build:

```bash
curl -fsSL https://hope2333.github.io/repo/install.sh | sh -s -- --install opencode
opencode --version
```

## 4. Authenticate GitHub

```bash
pkg install gh -y
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

Create a token: GitHub → **Settings** → **Developer settings** → **Personal access tokens → Tokens (classic)** → enable the **repo** scope.

```bash
gh auth login
```

Choose GitHub.com, HTTPS, and paste the token.

## 5. Pair the app

```bash
opencode pair
opencode service get password
```

Open the app, choose **Manual setup**, and enter the URL and password.

The default server is local. `opencode pair --remote` exposes it through OpenTunnel for access from another network.

<img src="/opencode-android.jpg" alt="OpenCode running on Android" width="320" />

*OpenCode on Android.*

## FAQ

### Does OpenCode run in Termux?

Yes. The community aarch64 build installs as the `opencode` command and runs the full terminal UI inside Termux. You can use it without the Android app.

### Do I need proot or a Linux VM?

No. This build links against Android's Bionic libc and runs directly in Termux, so there is no proot, chroot, or virtual machine to manage.

### Can I use OpenCode on Android without a PC?

Yes. Termux handles installation, Git authentication, and the OpenCode server. The Android app only adds a touch-friendly client that pairs with that server.

### Where does the Android app fit in?

The app does not run the model itself. It connects to the OpenCode server in Termux over your local network, or over OpenTunnel when you use `opencode pair --remote`.
