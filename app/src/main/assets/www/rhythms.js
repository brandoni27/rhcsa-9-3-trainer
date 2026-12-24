// Calm, anti-overload Step-by-Step Rhythm Cards & Exam Rescue Cheat Sheets

window.RHCSA_RHYTHMS = [
  {
    id: "rhythm-containers",
    domain: "containers",
    title: "Rootless Container as Systemd Service (5 Beats)",
    badge: "0% → 100% PRIORITY",
    badgeType: "critical",
    steps: [
      { label: "1. Host prep + linger (as root)", cmd: "mkdir -p /opt/files /opt/processed\nchown -R wallah:wallah /opt/files /opt/processed\nloginctl enable-linger wallah\nloginctl show-user wallah -p Linger" },
      { label: "2. Real user session (NEVER su -)", cmd: "ssh wallah@localhost" },
      { label: "3. Login, pull & run with :Z", cmd: "podman login <registry>\npodman pull <full-image>\npodman run -d --name ascii2pdf \\\n  -v /opt/files:/opt/incoming:Z \\\n  -v /opt/processed:/opt/outgoing:Z \\\n  <full-image>\npodman ps" },
      { label: "4. Generate unit & remove manual container", cmd: "mkdir -p ~/.config/systemd/user\ncd ~/.config/systemd/user\npodman generate systemd --new --files --name ascii2pdf\npodman stop ascii2pdf && podman rm ascii2pdf" },
      { label: "5. Reload, enable & REBOOT test", cmd: "systemctl --user daemon-reload\nsystemctl --user enable --now container-ascii2pdf.service\nsystemctl --user status container-ascii2pdf.service" }
    ],
    rescue: "Blank out? Run: podman generate systemd --help"
  },
  {
    id: "rhythm-scripts",
    domain: "scripts",
    title: "Shell Script + find (4 Beats)",
    badge: "0% → 100% PRIORITY",
    badgeType: "critical",
    steps: [
      { label: "1. Line 1, Col 1 shebang (NO spaces!)", cmd: "#!/bin/bash" },
      { label: "2. Exact find flags (k=lower, M/G=UPPER)", cmd: "# Save paths:\nfind /usr/share -type f -size -10M -perm /2000 > /root/mylocate\n\n# Or copy files:\nmkdir -p /root/data\nfind /etc -type f -size +30k -size -60k -exec cp -a {} /root/data/ \\;" },
      { label: "3. Conditional / case pattern", cmd: "case \"$1\" in\n  redhat) echo \"fedora\" ;;\n  fedora) echo \"redhat\" ;;\n  *) echo \"Usage: $0 redhat|fedora\" >&2; exit 1 ;;\nesac" },
      { label: "4. Make executable & RUN IT ONCE", cmd: "chmod 755 /usr/local/bin/myfind\nmyfind\ncat /root/mylocate" }
    ],
    rescue: "Blank out? Run: man find  →  type /-size or /-perm and press Enter!"
  },
  {
    id: "rhythm-storage",
    domain: "storage",
    title: "Swap + LVM Creation & Resize (4 Beats)",
    badge: "25% → 100% PRIORITY",
    badgeType: "high",
    steps: [
      { label: "1. 512 MiB Swap (use fdisk +512M!)", cmd: "fdisk /dev/vdb   # n -> +512M -> t -> swap -> w\nudevadm settle\nmkswap /dev/vdb2\nblkid /dev/vdb2  # copy UUID -> /etc/fstab: UUID=... none swap defaults 0 0\nsystemctl daemon-reload && swapon -a && swapon --show" },
      { label: "2. LVM with PE size & count (+headroom!)", cmd: "# 50 × 16M = 800M → make partition +900M!\nfdisk /dev/vdb   # n -> +900M -> t -> lvm -> w\nudevadm settle\npvcreate /dev/vdb3\nvgcreate -s 16M datastore /dev/vdb3\nlvcreate -l 50 -n database datastore" },
      { label: "3. Extend LV + FS online (ext4 & XFS)", cmd: "# Resize TO 300M (no +) vs BY +300M (with +):\nlvextend -r -L 300M /dev/myvol/vo\nlvs && df -Th" },
      { label: "4. Shrink LV (ext4 ONLY — never XFS)", cmd: "umount /data\nlvreduce -r -L 400M /dev/myvg/mylv\nmount -a && df -Th" }
    ],
    rescue: "Blank out? Run: lvcreate --help | grep -E 'extents|size'  or  vgcreate --help"
  },
  {
    id: "rhythm-filesystems",
    domain: "filesystems",
    title: "Format/fstab + Autofs Wildcard + SGID (3 Beats)",
    badge: "50% → 100% PRIORITY",
    badgeType: "high",
    steps: [
      { label: "1. Format LV & verify fstab BEFORE reboot", cmd: "# Need vfat? dnf install -y dosfstools\nmkfs.vfat /dev/datastore/database\nmkdir -p /mnt/database\n# /etc/fstab: /dev/datastore/database /mnt/database vfat defaults 0 0\nsystemctl daemon-reload && mount -a && findmnt --verify" },
      { label: "2. Autofs indirect wildcard map", cmd: "dnf install -y autofs nfs-utils\nshowmount -e servera.lab.example.com\n# /etc/auto.master.d/home.autofs:\n/localhome  /etc/auto.localhome\n# /etc/auto.localhome:\n*  -rw,sync  servera.lab.example.com:/user-homes/&\nsystemctl enable --now autofs && systemctl restart autofs" },
      { label: "3. Collaborative SGID dir & ACLs", cmd: "mkdir -p /common/shared && chgrp admin /common/shared\nchmod 2770 /common/shared   # verify drwxrws---\nsetfacl -m u:natasha:rw- /var/tmp/fstab" }
    ],
    rescue: "Blank out? Run: findmnt --verify  to catch any fstab mistake before reboot!"
  },
  {
    id: "rhythm-running",
    domain: "running",
    title: "Root Password Reset + Tuned + Journald",
    badge: "50% → 100% PRIORITY",
    badgeType: "high",
    steps: [
      { label: "1. GRUB rd.break (node2)", cmd: "# At GRUB: press 'e', add 'rd.break' to linux line, Ctrl+x\nmount -o remount,rw /sysroot\nchroot /sysroot\npasswd root\ntouch /.autorelabel\nexit\nexit" },
      { label: "2. Recommended tuned profile", cmd: "dnf install -y tuned && systemctl enable --now tuned\ntuned-adm profile $(tuned-adm recommend)\ntuned-adm active" },
      { label: "3. Persistent journald logs", cmd: "mkdir -p /var/log/journal\nchown root:systemd-journal /var/log/journal\nchmod 2755 /var/log/journal\nsystemctl restart systemd-journald" }
    ],
    rescue: "ALWAYS reboot BOTH node1 & node2 with 15 min left and verify every task!"
  },
  {
    id: "rhythm-traps",
    domain: "tools",
    title: "Top 7 Exam-Failing Traps to Avoid",
    badge: "SCORE SAVERS",
    badgeType: "medium",
    steps: [
      { label: "Trap 1: su - instead of ssh for Podman", cmd: "Always use: ssh <user>@localhost  (su breaks systemctl --user)" },
      { label: "Trap 2: Forgetting loginctl enable-linger", cmd: "Container dies on reboot unless Linger=yes!" },
      { label: "Trap 3: Wrong case in find -size", cmd: "Lowercase k (+30k), UPPERCASE M (-10M) and G!" },
      { label: "Trap 4: Missing '/' in find -perm", cmd: "Use -perm /2000 (SGID) or -perm /4000 (SUID) — NEVER -perm 2000!" },
      { label: "Trap 5: parted MB vs MiB on swap", cmd: "Use fdisk +512M (512 MiB), NOT parted 500MB (476 MiB)!" },
      { label: "Trap 6: Wrong fs type or PV in /etc/fstab", cmd: "Mount /dev/vg/lv (NOT /dev/vdb3) with exact type (vfat/ext4/xfs)!" },
      { label: "Trap 7: Missing .autofs or mismatched map filename", cmd: "/etc/auto.master.d/*.autofs must match the exact map file path!" }
    ],
    rescue: "Missing command on exam? Run: dnf provides \"*/<command>\""
  }
];
