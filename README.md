# RHCSA 9.3 Trainer (EX200) — Android & iPad App

An offline, interactive **RHCSA 9.3 (EX200)** retake coach built for both **Android** and **iPad**.

## 📱 Install on iPad (Full-Screen Offline App)

1. Open the live iPad PWA in **Safari** on your iPad:
   **https://brandoni27.github.io/rhcsa-9-3-trainer/**
2. Tap the **Share** button (square with up arrow) → **Add to Home Screen**.
3. Launch **RHCSA 9.3** from your Home Screen — it caches everything via Service Worker and runs **100% offline** in full-screen mode!

*(Alternatively, download the single-file offline version [`RHCSA-9.3-Trainer-iPad.html`](https://github.com/brandoni27/rhcsa-9-3-trainer/releases/latest) to your iPad **Files** app.)*

---

## 🤖 Install on Android (Signed APK)

1. Download **`RHCSA-9.3-Trainer.apk`** from the [**Latest Release**](https://github.com/brandoni27/rhcsa-9-3-trainer/releases/latest) (or [`downloads/RHCSA-9.3-Trainer.apk`](downloads/RHCSA-9.3-Trainer.apk)).
2. Tap the `.apk` file in your Android **Downloads / Files** app.
3. Allow **"Install unknown apps"** if prompted, then tap **Install**.

- Android 7.0+ (API 24–34), 100% offline, zero permissions required.

---

## ✨ Features

- **111 Verified RHEL 9.3 Questions across all 10 Exam Domains:**
  - Manage containers (Rootless Podman, `:Z` SELinux bind mounts, `podman generate systemd --new --files`, `loginctl enable-linger`, `ssh` user sessions)
  - Create simple shell scripts (`#!/bin/bash`, `find` size/permission syntax, conditionals, loops, exit codes)
  - Configure local storage (MBR/GPT, `fdisk` swap, LVM extents, `vgextend`, `lvextend -r`, `lvreduce -r`)
  - Create & configure file systems (`vfat`/`ext4`/`xfs`, `/etc/fstab`, `findmnt --verify`, `autofs` wildcard maps, SGID, ACLs)
  - Operate running systems (`rd.break` + `touch /.autorelabel`, `tuned-adm`, persistent `journald`, targets, `renice`)
  - Deploy, configure & maintain systems (DNF repos, `chrony`, `cron`, `at`)
  - Understand & use essential tools (`tar`, `grep`, `find -exec`, `umask`, links)
  - Manage basic networking (`nmcli`, `hostnamectl`, `ss`)
  - Manage users & groups (`useradd`, `usermod`, `chage`, `/etc/login.defs`, `visudo`)
  - Manage security (`SELinux`, `semanage`, `restorecon`, `setsebool`, `firewall-cmd`, `sshd`)
- **3 Interactive Question Types:** Multiple Choice (45), Drag & Drop Ordering & Matching (27), and Terminal Fill-in-the-Blank (39) with one-tap Linux symbol buttons.
- **Optional Weak Points Focus Toggle:** Focus on weak exam domains (`≤ 50%`, `< 85%`, or Missed Questions Only) or turn it OFF to drill all 10 domains.
- **Calm "Rhythms" Tab:** Short 3–5 beat step-by-step cheat sheets + `man` / `--help` exam rescue commands.
- **iPad Tablet Enhancements:** 2-column dashboard, side-by-side Drag & Drop matching, 2-column Rhythms grid, and Magic Keyboard shortcuts (`1`–`4`, `H`, `Enter`).
