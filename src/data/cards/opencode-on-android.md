---
title: "Run OpenCode in Termux on Android"
tags: ["OpenCode", "Termux", "Android", "AI coding agent", "Tooling"]
description: "Run OpenCode in Termux on Android without a PC: install the native aarch64 build, authenticate GitHub, and pair the optional Android app."
keywords: ["OpenCode Termux", "OpenCode Android", "run OpenCode in Termux", "Termux AI coding agent", "Android terminal AI", "phone-only coding setup"]
updated: "10 Dec 2026"
kind: "blog"
hook: "Run OpenCode in Termux on Android with no PC, no proot, and no Linux VM. Termux runs the server; the Android app is an optional client."
keyPoints: ["Install the native aarch64 OpenCode build in Termux", "Use the terminal UI directly or pair the Android app", "Keep the server local or expose it with opencode pair --remote"]
---

# Run OpenCode in Termux on Android

You can run OpenCode in Termux on Android without a PC, a Linux VM, or proot. This guide covers the phone-only setup end to end: install the optional Android app, prepare Termux, install the native aarch64 OpenCode build, authenticate GitHub, and pair the app with the server running in Termux.

The app is the client. Termux runs the OpenCode server, so the model, tools, and repository access stay on the phone.

## Requirements

- Android 13 or newer
- Termux ([Google Play](https://play.google.com/store/apps/details?id=com.termux) or [F-Droid](https://f-droid.org/packages/com.termux/))
- A GitHub account

## 1. Install the Android app (optional)

Install OpenCode from [Google Play](https://play.google.com/store/apps/details?id=ai.opencode.mobilecode). If you only want the terminal interface, skip this step and use `opencode` directly in Termux.

## 2. Set up Termux

Update the package list and install the tools used below:

```bash
pkg update && pkg upgrade -y
pkg install curl -y
```

## 3. Install OpenCode in Termux

The official installer targets glibc Linux, so use [Hope2333's aarch64 Termux port](https://hope2333.github.io/repo/), a community build that runs natively against Android's Bionic libc. It is not an official OpenCode build.

```bash
curl -fsSL https://hope2333.github.io/repo/install.sh | sh -s -- --install opencode
opencode --version
```

No proot container or Linux VM is required.

## 4. Authenticate GitHub

Install the GitHub CLI and set your commit identity:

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

## 5. Run OpenCode in Termux

Open a project directory and start the terminal UI:

```bash
cd ~/my-project
opencode
```

Connect a model provider on first use with `opencode auth login`, then run `/init` inside the session to generate an `AGENTS.md` for the repository.

## 6. Pair the Android app (optional)

Start the pairing flow in Termux and read the generated password:

```bash
opencode pair
opencode service get password
```

Open the app, choose **Manual setup**, and enter the URL and password.

The default server is local. `opencode pair --remote` exposes it through OpenTunnel for access from another network.

<img src="/opencode-android.jpg" alt="OpenCode running in Termux on an Android phone" width="320" />

*OpenCode running on Android with Termux as the server.*

## FAQ

### Does OpenCode run in Termux?

Yes. The community aarch64 build installs as the `opencode` command and runs the full terminal UI inside Termux. You can use it without the Android app.

### Do I need proot or a Linux VM?

No. This build links against Android's Bionic libc and runs directly in Termux, so there is no proot, chroot, or virtual machine to manage.

### Can I use OpenCode on Android without a PC?

Yes. Termux handles installation, Git authentication, and the OpenCode server. The Android app only adds a touch-friendly client that pairs with that server.

### Where does the Android app fit in?

The app does not run the model itself. It connects to the OpenCode server in Termux over your local network, or over OpenTunnel when you use `opencode pair --remote`.

*Last updated: 10 Dec 2026.*
