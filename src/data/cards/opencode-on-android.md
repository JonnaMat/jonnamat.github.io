---
title: "OpenCode on Android: A Complete Phone-Only Setup"
tags: ["OpenCode", "Android", "Termux", "Tooling"]
kind: "blog"
hook: "Run OpenCode on Android with Termux as the server and the Android app as the client."
keyPoints: ["The app is the client; Termux runs the server", "The Termux build is a community aarch64 port", "Pair over the local network with a URL and password"]
---

# OpenCode on Android

## Requirements

- Android 13 or newer
- Termux ([Google Play](https://play.google.com/store/apps/details?id=com.termux) or [F-Droid](https://f-droid.org/packages/com.termux/))
- A GitHub account

## 1. Install the app

Install OpenCode from [Google Play](https://play.google.com/store/apps/details?id=ai.opencode.mobilecode), or download the APK from the [GitHub releases](https://github.com/anomalyco/opencode-android/releases/latest).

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
