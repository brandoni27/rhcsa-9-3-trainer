// RHCSA 9.3 (EX200) Complete Question Bank — All 10 Official Exam Domains
// Question types: "mcq", "dnd-order", "dnd-match", "fib"

window.RHCSA_DOMAINS = [
  {
    id: "containers",
    name: "Manage containers",
    shortName: "Containers",
    baselineScore: 0,
    priority: "critical",
    icon: "📦",
    summary: "Rootless Podman, registries, :Z volumes, systemd user services, linger & Containerfiles."
  },
  {
    id: "scripts",
    name: "Create simple shell scripts",
    shortName: "Shell Scripts",
    baselineScore: 0,
    priority: "critical",
    icon: "📜",
    summary: "Bash shebang, find flags (-size, -perm, -type f), conditionals, loops, exit codes & /usr/local/bin."
  },
  {
    id: "storage",
    name: "Configure local storage",
    shortName: "Local Storage",
    baselineScore: 25,
    priority: "high",
    icon: "💾",
    summary: "MBR/GPT partitions (fdisk/parted), swap partitions, LVM PVs/VGs/LVs, extent sizing & resizing."
  },
  {
    id: "filesystems",
    name: "Create and configure file systems",
    shortName: "File Systems",
    baselineScore: 50,
    priority: "high",
    icon: "🗂️",
    summary: "ext4/xfs/vfat formatting, /etc/fstab persistence, findmnt --verify, autofs NFS maps, SGID & ACLs."
  },
  {
    id: "running",
    name: "Operate running systems",
    shortName: "Running Systems",
    baselineScore: 50,
    priority: "high",
    icon: "⚙️",
    summary: "GRUB root password reset (rd.break & .autorelabel), tuned profiles, persistent journald, targets & processes."
  },
  {
    id: "deploy",
    name: "Deploy, configure and maintain systems",
    shortName: "Deploy & Maintain",
    baselineScore: 71,
    priority: "medium",
    icon: "🛠️",
    summary: "DNF repositories on both nodes, chronyd NTP sync, cron/at scheduling & systemd units."
  },
  {
    id: "tools",
    name: "Understand and use essential tools",
    shortName: "Essential Tools",
    baselineScore: 80,
    priority: "medium",
    icon: "🔧",
    summary: "tar archives (gzip/bzip2/xz), grep, find -exec, soft/hard links, I/O redirection & umask."
  },
  {
    id: "networking",
    name: "Manage basic networking",
    shortName: "Networking",
    baselineScore: 100,
    priority: "mastered",
    icon: "🌐",
    summary: "nmcli static IPv4/gateway/DNS, autoconnect, hostnamectl & /etc/hosts verification."
  },
  {
    id: "users",
    name: "Manage users and groups",
    shortName: "Users & Groups",
    baselineScore: 100,
    priority: "mastered",
    icon: "👥",
    summary: "useradd/usermod/groupadd, UIDs, nologin shells, /etc/login.defs, chage & sudoers."
  },
  {
    id: "security",
    name: "Manage security",
    shortName: "Security",
    baselineScore: 100,
    priority: "mastered",
    icon: "🛡️",
    summary: "SELinux enforcing mode, semanage port/fcontext, restorecon, booleans, firewalld & SSH."
  }
];

window.RHCSA_QUESTIONS = [
  // =========================================================================
  // DOMAIN 1: MANAGE CONTAINERS (0% Baseline — 14 questions)
  // =========================================================================
  {
    id: "c1",
    domain: "containers",
    type: "dnd-order",
    prompt: "Put the steps to configure a rootless Podman container as a persistent systemd service (for user wallah) in the exact right order:",
    items: [
      "Create & chown host directories as root, then run loginctl enable-linger wallah",
      "Connect as the user via ssh wallah@localhost (NOT su -)",
      "podman login, podman pull, and podman run -d --name ascii2pdf -v ...:Z <image>",
      "mkdir -p ~/.config/systemd/user && cd ~/.config/systemd/user && podman generate systemd --new --files --name ascii2pdf",
      "podman stop ascii2pdf && podman rm ascii2pdf",
      "systemctl --user daemon-reload && systemctl --user enable --now container-ascii2pdf.service"
    ],
    hint: "Host prep + linger first, then real SSH session, run container, generate unit file, remove manual container, then reload & enable.",
    explanation: "With --new, systemd manages the container lifecycle from scratch. You must stop and remove the manually started container before enabling the generated unit, and loginctl enable-linger ensures it starts at boot without anyone logging in."
  },
  {
    id: "c2",
    domain: "containers",
    type: "mcq",
    prompt: "You switched to user 'wallah' with 'su - wallah' and ran 'systemctl --user daemon-reload', but got: 'Failed to connect to bus: No medium found'. Why?",
    options: [
      "su - does not initialize a pam_systemd user session (XDG_RUNTIME_DIR / D-Bus); you must log in with 'ssh wallah@localhost'",
      "The container image was not pulled yet",
      "SELinux is blocking systemd user services",
      "podman must be run with sudo for systemd user units"
    ],
    answer: 0,
    hint: "Think about how pam_systemd creates /run/user/<UID>.",
    explanation: "su - preserves the wrong session context and does not start the user's D-Bus/systemd manager. Always use 'ssh <user>@localhost' (or machinectl shell) when working with 'systemctl --user'."
  },
  {
    id: "c3",
    domain: "containers",
    type: "mcq",
    prompt: "Your rootless container service 'container-ascii2pdf.service' worked before reboot, but after reboot it is NOT running until you SSH in as the user. What did you miss?",
    options: [
      "loginctl enable-linger <user>",
      "podman commit ascii2pdf",
      "systemctl enable podman.service",
      "chmod 777 ~/.config/systemd/user"
    ],
    answer: 0,
    hint: "How does systemd know to start a user's services at boot before they log in?",
    explanation: "Without 'loginctl enable-linger <user>', systemd only starts a user's --user services when they log in and kills them when they log out. Verify with: loginctl show-user <user> -p Linger (must say Linger=yes)."
  },
  {
    id: "c4",
    domain: "containers",
    type: "fib",
    prompt: "Enable systemd lingering for user 'wallah' so their rootless container service starts automatically at boot:",
    template: "[root@node1 ~]# ______ ______ wallah",
    blanks: [
      { accept: ["loginctl"], placeholder: "command" },
      { accept: ["enable-linger"], placeholder: "subcommand" }
    ],
    hint: "Uses loginctl to turn on lingering for the user.",
    explanation: "Run 'loginctl enable-linger wallah' and confirm with 'loginctl show-user wallah -p Linger' -> Linger=yes."
  },
  {
    id: "c5",
    domain: "containers",
    type: "fib",
    prompt: "Run a detached rootless container named 'ascii2pdf' mounting /opt/files to /opt/incoming with the private SELinux volume label:",
    template: "[wallah@node1 ~]$ podman run -d --name ascii2pdf -v /opt/files:/opt/incoming______ registry.lab.example.com/monitor:latest",
    blanks: [
      { accept: [":Z", ":z"], placeholder: "SELinux suffix" }
    ],
    hint: "Two characters appended to the -v mount to relabel the host directory for SELinux.",
    explanation: "Appending ':Z' tells Podman to relabel the host directory to SELinux type container_file_t for private container use (no spaces around colons!)."
  },
  {
    id: "c6",
    domain: "containers",
    type: "fib",
    prompt: "Inside ~/.config/systemd/user, generate a systemd unit file for container 'ascii2pdf' that recreates a fresh container on every start:",
    template: "[wallah@node1 user]$ podman generate systemd ______ ______ --name ascii2pdf",
    blanks: [
      { accept: ["--new", "--files"], placeholder: "flag 1" },
      { accept: ["--files", "--new"], placeholder: "flag 2" }
    ],
    unordered: true,
    hint: "Two flags: one tells systemd to create/delete fresh containers, one writes the .service file to disk.",
    explanation: "'podman generate systemd --new --files --name ascii2pdf' creates container-ascii2pdf.service in the current directory (~/.config/systemd/user)."
  },
  {
    id: "c7",
    domain: "containers",
    type: "dnd-match",
    prompt: "Match each Podman / rootless container flag or command to its exact purpose:",
    pairs: [
      { left: ":Z on -v mount", right: "Relabels host dir to container_file_t for SELinux" },
      { left: "--new", right: "Makes systemd recreate a fresh container each start" },
      { left: "--files", right: "Writes container-<name>.service into current dir" },
      { left: "loginctl enable-linger", right: "Starts user systemd services at boot without login" },
      { left: "systemctl --user daemon-reload", right: "Makes systemd detect newly generated unit files" }
    ],
    hint: "Think about what breaks if each one is missing: SELinux, boot persistence, unit discovery.",
    explanation: "Every single one of these 5 pieces is essential for a 100% score on the RHCSA 9.3 rootless container objective."
  },
  {
    id: "c8",
    domain: "containers",
    type: "mcq",
    prompt: "Where MUST rootless user systemd service unit files (such as container-ascii2pdf.service) be placed for user 'wallah'?",
    options: [
      "/home/wallah/.config/systemd/user/",
      "/etc/systemd/system/",
      "/usr/lib/systemd/user/",
      "/var/lib/containers/systemd/"
    ],
    answer: 0,
    hint: "It lives inside the user's hidden .config directory.",
    explanation: "User systemd units go in ~/.config/systemd/user/ (create it with 'mkdir -p ~/.config/systemd/user')."
  },
  {
    id: "c9",
    domain: "containers",
    type: "mcq",
    prompt: "Your rootless container starts, but writing to the mounted /opt/incoming directory fails with 'Permission denied' even though you used ':Z'. What is the most likely cause?",
    options: [
      "The host directory /opt/files is still owned by root instead of the rootless user",
      "You forgot to enable firewalld port 80",
      "You need to run podman with --privileged",
      "The image needs to be tagged :v2"
    ],
    answer: 0,
    hint: "SELinux (:Z) is only half of permissions — what about standard Linux ownership?",
    explanation: "Standard DAC ownership still applies! As root, you must 'chown -R <user>:<user> /opt/files /opt/processed' before mounting them into a rootless container."
  },
  {
    id: "c10",
    domain: "containers",
    type: "fib",
    prompt: "Reload user systemd units and both enable and immediately start 'container-ascii2pdf.service':",
    template: "[wallah@node1 user]$ systemctl --user daemon-reload && systemctl ______ ______ container-ascii2pdf.service",
    blanks: [
      { accept: ["--user"], placeholder: "scope" },
      { accept: ["enable --now", "--now enable"], placeholder: "enable + start" }
    ],
    hint: "Remember --user and the 'enable --now' combo.",
    explanation: "'systemctl --user enable --now container-ascii2pdf.service' both enables it for boot and starts it immediately."
  },
  {
    id: "c11",
    domain: "containers",
    type: "mcq",
    prompt: "What happens if you run 'podman generate systemd --new --files --name ascii2pdf' and immediately run 'systemctl --user enable --now container-ascii2pdf.service' WITHOUT stopping and removing the manual container first?",
    options: [
      "The systemd service fails because a container named 'ascii2pdf' already exists (name conflict)",
      "Podman automatically deletes the old container",
      "Two containers named ascii2pdf run side by side",
      "Nothing happens until reboot"
    ],
    answer: 0,
    hint: "Remember --new runs 'podman run --name ascii2pdf ...' inside ExecStart.",
    explanation: "Always run 'podman stop ascii2pdf && podman rm ascii2pdf' after generating the --new unit file so systemd can create and own the container cleanly."
  },
  {
    id: "c12",
    domain: "containers",
    type: "fib",
    prompt: "Build a container image tagged 'myweb:v1' from a Containerfile located in the current directory:",
    template: "[wallah@node1 app]$ podman ______ ______ myweb:v1 .",
    blanks: [
      { accept: ["build"], placeholder: "subcommand" },
      { accept: ["-t", "--tag"], placeholder: "tag flag" }
    ],
    hint: "Standard build command + short flag for tag.",
    explanation: "'podman build -t myweb:v1 .' builds an image from ./Containerfile (or ./Dockerfile) in the current directory."
  },
  {
    id: "c13",
    domain: "containers",
    type: "mcq",
    prompt: "Which command lets you inspect the environment variables, entrypoint, or exposed ports of a pulled image without starting a container?",
    options: [
      "podman inspect <image>",
      "podman ps -a <image>",
      "podman logs <image>",
      "podman status <image>"
    ],
    answer: 0,
    hint: "Same subcommand used for inspecting containers or images in JSON.",
    explanation: "'podman inspect <image>' (or 'skopeo inspect' for remote images) displays metadata including Env, Cmd, Entrypoint, and ExposedPorts."
  },
  {
    id: "c14",
    domain: "containers",
    type: "mcq",
    prompt: "When configuring an unauthenticated/insecure HTTP registry or checking default search registries for Podman, which config file do you check?",
    options: [
      "/etc/containers/registries.conf",
      "/etc/podman/registry.cfg",
      "/etc/yum.repos.d/containers.repo",
      "/etc/systemd/podman.conf"
    ],
    answer: 0,
    hint: "Lives under /etc/containers/.",
    explanation: "System-wide registry search order and insecure registry settings are in /etc/containers/registries.conf (or per-user in ~/.config/containers/registries.conf)."
  },

  // =========================================================================
  // DOMAIN 2: CREATE SIMPLE SHELL SCRIPTS (0% Baseline — 14 questions)
  // =========================================================================
  {
    id: "s1",
    domain: "scripts",
    type: "dnd-order",
    prompt: "Put the steps to create and verify the '/usr/local/bin/myfind' script in the exact right order:",
    items: [
      "Open /usr/local/bin/myfind in vim",
      "Write #!/bin/bash at line 1, column 1 (no leading spaces)",
      "Add: find /usr/share -type f -size -10M -perm /2000 > /root/mylocate",
      "Save & quit vim, then run chmod 755 /usr/local/bin/myfind",
      "Execute 'myfind' directly from the shell to run it",
      "Verify output with 'cat /root/mylocate' and check exit code 'echo $?'"
    ],
    hint: "Write file with proper shebang, set execute permission, run it, verify output.",
    explanation: "Every RHCSA script must have an unindented #!/bin/bash shebang, execute permissions (+x / 755), and be executed at least once so any required output file exists and is verified."
  },
  {
    id: "s2",
    domain: "scripts",
    type: "mcq",
    prompt: "You wrote 'find /usr/share -type f -size +400K -size -800K > /root/myfiles' and got an empty file and an error. Why?",
    options: [
      "In GNU find, KiB MUST be lowercase 'k' (+400k -800k), whereas MiB is uppercase 'M' and GiB is uppercase 'G'",
      "find cannot use two -size flags in one command",
      "You must use -bytes instead of -size",
      "/usr/share cannot be searched by root"
    ],
    answer: 0,
    hint: "Watch the letter case on k vs M vs G!",
    explanation: "GNU find is strictly case-sensitive on size suffixes: 'c' (bytes), 'k' (KiB — LOWERCASE!), 'M' (MiB — UPPERCASE!), 'G' (GiB — UPPERCASE!). Using +400K or -10m throws an Invalid argument error!"
  },
  {
    id: "s3",
    domain: "scripts",
    type: "fib",
    prompt: "Complete the command to find all regular files under /usr/share smaller than 10 MiB with the SGID bit set and save paths to /root/mylocate:",
    template: "find /usr/share ______ ______ -size ______ -perm ______ > /root/mylocate",
    blanks: [
      { accept: ["-type"], placeholder: "type flag" },
      { accept: ["f"], placeholder: "regular file" },
      { accept: ["-10M"], placeholder: "size" },
      { accept: ["/2000", "/g+s", "/g=s", "-2000", "-g+s", "-g=s"], placeholder: "SGID perm" }
    ],
    hint: "Regular file is -type f; smaller than 10 MiB is -10M; SGID is /2000 or /g+s.",
    explanation: "'-type f' filters to regular files only (excluding SGID directories!), '-size -10M' uses uppercase M, and '-perm /2000' (or /g+s) matches files with SGID set."
  },
  {
    id: "s4",
    domain: "scripts",
    type: "dnd-match",
    prompt: "Match each GNU 'find' permission expression to what it matches:",
    pairs: [
      { left: "-perm /4000", right: "Files with the SUID bit set (any other bits allowed)" },
      { left: "-perm /2000", right: "Files with the SGID bit set (any other bits allowed)" },
      { left: "-perm /1000", right: "Items with the Sticky bit set" },
      { left: "-perm 2000", right: "ONLY exact mode 2000 (no rwx bits — almost always wrong!)" },
      { left: "! -perm /4000", right: "Files that do NOT have SUID set" }
    ],
    hint: "A leading slash '/' means 'at least this bit is set'; no prefix means exact match.",
    explanation: "Forgetting the '/' in '-perm /2000' or '-perm /4000' is one of the top reasons RHCSA find scripts return zero results."
  },
  {
    id: "s5",
    domain: "scripts",
    type: "fib",
    prompt: "Complete the command inside a script that finds regular files in /etc between 30 KiB and 60 KiB and copies them (preserving attributes) into /root/data:",
    template: "find /etc -type f -size ______ -size ______ -exec cp -a {} /root/data/ ______",
    blanks: [
      { accept: ["+30k"], placeholder: "> 30 KiB" },
      { accept: ["-60k"], placeholder: "< 60 KiB" },
      { accept: ["\\;"], placeholder: "terminator" }
    ],
    hint: "Lowercase k for KiB, and -exec ends with an escaped semicolon.",
    explanation: "'+30k' and '-60k' use lowercase k; '-exec ... \\;' executes cp -a for each matching file. Also include 'mkdir -p /root/data' on the line before!"
  },
  {
    id: "s6",
    domain: "scripts",
    type: "mcq",
    prompt: "You placed a script in /usr/local/bin/newsearch, set chmod +x, and ran 'newsearch'. Why did it fail with an error when line 1 was '    #!/bin/bash' (indented with 4 spaces)?",
    options: [
      "The #! shebang magic bytes MUST start at byte 0 (line 1, column 1) with no leading spaces",
      "Scripts in /usr/local/bin must end with .sh",
      "Bash does not allow scripts under /usr/local/bin",
      "You must use #!/bin/sh on RHEL 9"
    ],
    answer: 0,
    hint: "The Linux kernel inspects the very first two bytes of an executable file.",
    explanation: "Leading spaces before '#!' prevent the kernel from recognizing the interpreter directive! Always start line 1 at column 1 with '#!/bin/bash'."
  },
  {
    id: "s7",
    domain: "scripts",
    type: "fib",
    prompt: "Complete this bash conditional script that prints 'fedora' if $1 is 'redhat', otherwise prints an error to stderr and exits with code 1:",
    template: "if [ \"$1\" = \"redhat\" ]; then\n  echo \"fedora\"\nelse\n  echo \"Usage: $0 redhat\" ______\n  ______ 1\n______",
    blanks: [
      { accept: [">&2", "1>&2"], placeholder: "stderr redirect" },
      { accept: ["exit"], placeholder: "return code cmd" },
      { accept: ["fi"], placeholder: "close if" }
    ],
    hint: "Redirect stdout to fd 2 (stderr), exit 1, and close 'if' backwards.",
    explanation: "'>&2' sends output to standard error, 'exit 1' sets a non-zero exit status, and 'fi' closes an 'if' block."
  },
  {
    id: "s8",
    domain: "scripts",
    type: "mcq",
    prompt: "Why should a 'find' script that writes results to '/root/mylocate' use '>' instead of '>>'?",
    options: [
      "'>' overwrites cleanly so when the grading script re-runs your script, results are not duplicated",
      "'>>' does not create the file if it doesn't exist",
      "'>>' only redirects stderr",
      "'>' runs faster on XFS"
    ],
    answer: 0,
    hint: "Remember: the RHCSA grader often re-executes your script!",
    explanation: "If you ran your script to test it and used '>>', the grader running your script a second time would double every line in /root/mylocate and fail the check."
  },
  {
    id: "s9",
    domain: "scripts",
    type: "dnd-order",
    prompt: "Arrange these lines into a valid bash 'case' script that maps 'foo' -> 'bar', 'bar' -> 'foo', and handles any other argument:",
    items: [
      "#!/bin/bash",
      "case \"$1\" in",
      "  foo) echo \"bar\" ;;",
      "  bar) echo \"foo\" ;;",
      "  *) echo \"Usage: $0 foo|bar\" >&2; exit 1 ;;",
      "esac"
    ],
    hint: "Shebang, case header, specific patterns, wildcard fallback *, then 'case' spelled backwards.",
    explanation: "A 'case' statement is cleaner and less typo-prone than nested if/elif brackets under exam pressure."
  },
  {
    id: "s10",
    domain: "scripts",
    type: "fib",
    prompt: "Make '/usr/local/bin/myfind' executable by everyone:",
    template: "[root@node1 ~]# ______ ______ /usr/local/bin/myfind",
    blanks: [
      { accept: ["chmod"], placeholder: "command" },
      { accept: ["+x", "a+x", "755", "0755"], placeholder: "mode" }
    ],
    hint: "Change file mode to add execute permission.",
    explanation: "'chmod +x /usr/local/bin/myfind' or 'chmod 755 /usr/local/bin/myfind' makes the script executable."
  },
  {
    id: "s11",
    domain: "scripts",
    type: "mcq",
    prompt: "In a bash script, what does the syntax 'if [\"$1\"=\"foo\"]' cause?",
    options: [
      "A syntax error — spaces are REQUIRED inside [ and ] and around the '=' operator",
      "It works identically to if [ \"$1\" = \"foo\" ]",
      "It assigns 'foo' to $1",
      "It checks if $1 is a file"
    ],
    answer: 0,
    hint: "'[' is actually a command (like 'test'), so it needs whitespace separating its arguments.",
    explanation: "Always put spaces after '[', before ']', and on both sides of '=': if [ \"$1\" = \"foo\" ]; then"
  },
  {
    id: "s12",
    domain: "scripts",
    type: "dnd-match",
    prompt: "Match each special Bash script variable to what it represents:",
    pairs: [
      { left: "$0", right: "Name/path of the script itself" },
      { left: "$1", right: "First command-line argument passed to the script" },
      { left: "$#", right: "Total number of arguments passed to the script" },
      { left: "$?", right: "Exit status of the most recently executed command" },
      { left: "$@", right: "All command-line arguments as separate quoted words" }
    ],
    hint: "Think: 0=script, 1=first arg, #=count, ?=status.",
    explanation: "Knowing $1, $#, $?, and $@ lets you handle any argument-checking or exit-code requirement on EX200."
  },
  {
    id: "s13",
    domain: "scripts",
    type: "fib",
    prompt: "Complete this 'for' loop that creates every username listed in /root/users.txt:",
    template: "#!/bin/bash\n______ user in $(cat /root/users.txt); ______\n  useradd \"$user\"\n______",
    blanks: [
      { accept: ["for"], placeholder: "loop keyword" },
      { accept: ["do"], placeholder: "start body" },
      { accept: ["done"], placeholder: "end loop" }
    ],
    hint: "Classic bash loop structure: for ... do ... done.",
    explanation: "Standard bash loop: 'for var in ...; do ... done'. Always quote \"$user\" inside the loop body."
  },
  {
    id: "s14",
    domain: "scripts",
    type: "mcq",
    prompt: "You blanked out on the exact '-size' or '-perm' flag syntax for 'find' during the exam. What is the fastest offline way to verify it right on the RHEL 9 VM?",
    options: [
      "Run 'man find', then type '/-size' or '/-perm' and press Enter (press 'n' for next match)",
      "Reinstall findutils with dnf",
      "Check /etc/find.conf",
      "Run systemctl status find"
    ],
    answer: 0,
    hint: "Remember: man pages are your legal cheat sheet during EX200!",
    explanation: "In 'man find', searching '/-size' immediately lists the exact unit letters (c, k, M, G), and '/-perm' explains -perm /mode vs -perm -mode."
  },

  // =========================================================================
  // DOMAIN 3: CONFIGURE LOCAL STORAGE (25% Baseline — 14 questions)
  // =========================================================================
  {
    id: "st1",
    domain: "storage",
    type: "dnd-order",
    prompt: "Put the steps to create a persistent 512 MiB swap partition on /dev/vdb (without altering existing swap) in order:",
    items: [
      "Inspect existing partitions & swap with lsblk -f and swapon --show",
      "Create a +512M partition in fdisk /dev/vdb, set type to Linux swap, and write (w)",
      "Run udevadm settle (or partprobe /dev/vdb)",
      "Format the partition as swap: mkswap /dev/vdb2",
      "Copy UUID from blkid /dev/vdb2 and add 'UUID=... none swap defaults 0 0' to /etc/fstab",
      "Run systemctl daemon-reload && swapon -a && swapon --show"
    ],
    hint: "Inspect -> partition -> settle -> mkswap -> fstab -> swapon -a.",
    explanation: "Using fdisk with '+512M' guarantees 512 MiB (avoiding parted's MB vs MiB mistake), and 'swapon -a' verifies your /etc/fstab entry immediately!"
  },
  {
    id: "st2",
    domain: "storage",
    type: "dnd-order",
    prompt: "Put the steps to create LV 'database' (50 extents) in VG 'datastore' (16 MiB PE size) on /dev/vdb in order:",
    items: [
      "Calculate size + headroom: 50 × 16 MiB = 800 MiB → create a +900M LVM partition in fdisk & run udevadm settle",
      "Initialize the physical volume: pvcreate /dev/vdb3",
      "Create the volume group with 16 MiB extents: vgcreate -s 16M datastore /dev/vdb3",
      "Verify PE size and >=50 free PEs with vgdisplay datastore",
      "Create the logical volume: lvcreate -l 50 -n database datastore",
      "Verify with lvs (should show 800.00m / 50 extents)"
    ],
    hint: "Partition (with headroom!) -> PV -> VG (-s 16M) -> check Free PE -> LV (-l 50).",
    explanation: "Always give the partition +32 to +100 MiB of headroom above (extents × PE size) so LVM metadata doesn't leave you 1 extent short!"
  },
  {
    id: "st3",
    domain: "storage",
    type: "mcq",
    prompt: "You need 50 extents with a 16 MiB PE size (800 MiB total). You created an 800 MiB partition and ran 'lvcreate -l 50 -n database datastore', and it failed with 'Insufficient free space: 50 extents needed, but only 49 available'. Why?",
    options: [
      "LVM reserves metadata space at the start of the PV, consuming part of the first extent — make the partition ~850–900 MiB instead",
      "16 MiB extents are not supported on RHEL 9",
      "You should have used -L 50 instead of -l 50",
      "You need to run mkfs before lvcreate"
    ],
    answer: 0,
    hint: "Where does LVM store PV/VG metadata on the partition?",
    explanation: "LVM metadata reduces usable PV space by up to 1 PE. Giving yourself +64 to +100 MiB buffer when partitioning prevents this classic exam trap."
  },
  {
    id: "st4",
    domain: "storage",
    type: "mcq",
    prompt: "You used 'parted /dev/vdb mkpart myswap linux-swap 1001MB 1501MB' for a 512 MiB swap requirement. Why might this fail grading?",
    options: [
      "parted treats 'MB' as decimal megabytes (500 MB ≈ 476 MiB), which is undersized for a 512 MiB requirement — use MiB in parted or +512M in fdisk",
      "parted cannot create swap partitions",
      "Swap partitions cannot start at 1001MB",
      "linux-swap is only valid on MBR disks"
    ],
    answer: 0,
    hint: "Look closely at MB (1000^2) vs MiB (1024^2).",
    explanation: "512 MiB = 537 MB! Using 'fdisk' with '+512M' always creates binary MiB and works on both MBR and GPT disks in RHEL 9."
  },
  {
    id: "st5",
    domain: "storage",
    type: "fib",
    prompt: "Create a volume group named 'datastore' on /dev/vdb3 with a physical extent (PE) size of 16 MiB:",
    template: "[root@node2 ~]# ______ ______ 16M datastore /dev/vdb3",
    blanks: [
      { accept: ["vgcreate"], placeholder: "command" },
      { accept: ["-s", "--physicalextentsize"], placeholder: "PE size flag" }
    ],
    hint: "vgcreate + short flag for physical extent Size.",
    explanation: "'vgcreate -s 16M datastore /dev/vdb3' sets the PE size to 16 MiB. Always verify with 'vgdisplay datastore'."
  },
  {
    id: "st6",
    domain: "storage",
    type: "fib",
    prompt: "Create a logical volume named 'database' inside VG 'datastore' with a size of exactly 50 extents:",
    template: "[root@node2 ~]# ______ ______ 50 ______ database datastore",
    blanks: [
      { accept: ["lvcreate"], placeholder: "command" },
      { accept: ["-l", "--extents"], placeholder: "extents flag" },
      { accept: ["-n", "--name"], placeholder: "name flag" }
    ],
    hint: "Lowercase -l is for logical extents; uppercase -L is for size in MiB/GiB.",
    explanation: "'lvcreate -l 50 -n database datastore' allocates 50 extents. Double-check lowercase '-l' (extents) vs uppercase '-L' (size)!"
  },
  {
    id: "st7",
    domain: "storage",
    type: "fib",
    prompt: "Extend logical volume '/dev/myvol/vo' AND its ext4/xfs filesystem in a single command to a TOTAL size of 300 MiB:",
    template: "[root@node2 ~]# ______ ______ 300M /dev/myvol/vo",
    blanks: [
      { accept: ["lvextend", "lvresize"], placeholder: "command" },
      { accept: ["-r -L", "-L -r", "-rL", "-Lr", "--resizefs -L", "-L --resizefs"], placeholder: "resize + size flags" }
    ],
    hint: "lvextend with -r (auto-resize filesystem) and -L (total target size, NO plus sign).",
    explanation: "'lvextend -r -L 300M /dev/myvol/vo' (or -rL 300M) sets the total size to 300 MiB and resizes the filesystem automatically. Note: '-L +300M' would ADD 300 MiB instead!"
  },
  {
    id: "st8",
    domain: "storage",
    type: "dnd-match",
    prompt: "Match each LVM flag or command to what it does:",
    pairs: [
      { left: "vgcreate -s 16M", right: "Sets Physical Extent (PE) size to 16 MiB" },
      { left: "lvcreate -l 50", right: "Creates LV with 50 logical extents" },
      { left: "lvextend -r -L 300M", right: "Resizes LV & filesystem TO 300 MiB total" },
      { left: "lvextend -r -L +300M", right: "ADDS 300 MiB to current LV & filesystem size" },
      { left: "vgextend myvg /dev/vdb4", right: "Adds more free disk space to an existing VG" }
    ],
    hint: "Watch lowercase -l vs uppercase -L, and 300M vs +300M!",
    explanation: "Confusing '-l' vs '-L' or '300M' vs '+300M' is the #1 LVM mistake on EX200."
  },
  {
    id: "st9",
    domain: "storage",
    type: "mcq",
    prompt: "You need to resize logical volume '/dev/myvol/vo' from 200 MiB to 500 MiB, but 'vgs' shows VFree is only 100 MiB. What must you do first?",
    options: [
      "Create a new partition on free disk space, run pvcreate on it, and run 'vgextend myvol /dev/vdbX'",
      "Force lvextend with --force",
      "Unmount /dev/myvol/vo and run xfs_growfs",
      "Delete and recreate the volume group"
    ],
    answer: 0,
    hint: "Where does an LV pull additional space from?",
    explanation: "An LV can only grow using free space inside its VG. Always check 'vgs' first; if VFree is too small, add a new PV to the VG using 'vgextend'."
  },
  {
    id: "st10",
    domain: "storage",
    type: "mcq",
    prompt: "Can you shrink (reduce) an XFS filesystem on RHEL 9.3 using 'lvreduce -r'?",
    options: [
      "No — XFS cannot be shrunk; only ext2/ext3/ext4 filesystems can be shrunk (and only while unmounted)",
      "Yes, as long as it is unmounted first",
      "Yes, online with xfs_shrink",
      "Yes, after running xfs_repair"
    ],
    answer: 0,
    hint: "Remember the classic difference between ext4 and XFS.",
    explanation: "XFS only supports growing (online). ext2/ext3/ext4 support both growing (online) and shrinking (unmounted, via 'lvreduce -r -L <size>')."
  },
  {
    id: "st11",
    domain: "storage",
    type: "dnd-order",
    prompt: "Put the steps to safely SHRINK an ext4 logical volume '/dev/myvg/mylv' (mounted at /data) to 400 MiB in order:",
    items: [
      "Verify filesystem is ext4 (NOT XFS) with df -Th",
      "Unmount the filesystem: umount /data",
      "Run filesystem check & resize safely: lvreduce -r -L 400M /dev/myvg/mylv",
      "Remount from /etc/fstab: mount -a",
      "Verify both LV and filesystem sizes with lvs and df -Th /data"
    ],
    hint: "Check fs type -> unmount -> reduce with -r -> mount -a -> verify.",
    explanation: "Never shrink an LV without '-r' (or running e2fsck + resize2fs FIRST), otherwise you truncate the filesystem and corrupt all data!"
  },
  {
    id: "st12",
    domain: "storage",
    type: "fib",
    prompt: "Format partition /dev/vdb2 as swap space and activate all swap entries listed in /etc/fstab:",
    template: "[root@node2 ~]# ______ /dev/vdb2 && ______ -a",
    blanks: [
      { accept: ["mkswap"], placeholder: "format swap" },
      { accept: ["swapon"], placeholder: "enable swap" }
    ],
    hint: "mkswap formats; swapon -a activates from /etc/fstab.",
    explanation: "'mkswap /dev/vdb2' initializes the swap signature (and prints its UUID!), and 'swapon -a' tests your /etc/fstab entry."
  },
  {
    id: "st13",
    domain: "storage",
    type: "mcq",
    prompt: "After writing a new partition table on /dev/vdb, the kernel hasn't created /dev/vdb3 yet. Which command tells the kernel/udev to refresh partition nodes cleanly?",
    options: [
      "udevadm settle (or partprobe /dev/vdb)",
      "mkfs.ext4 /dev/vdb",
      "systemctl restart fdisk",
      "mount -a"
    ],
    answer: 0,
    hint: "partprobe notifies the kernel; udevadm settle waits for device nodes.",
    explanation: "Running 'partprobe /dev/vdb' and/or 'udevadm settle' ensures /dev/vdbX device nodes exist before you run pvcreate or mkswap."
  },
  {
    id: "st14",
    domain: "storage",
    type: "mcq",
    prompt: "What happens if you create a 5th partition on an MBR (msdos) disk without creating an extended partition first?",
    options: [
      "It fails — MBR only allows 4 primary partitions (you must make #4 an extended partition to create logical partitions #5+), whereas GPT allows 128 partitions directly",
      "MBR automatically converts to GPT",
      "Partition 1 is overwritten",
      "RHEL 9 does not support MBR disks"
    ],
    answer: 0,
    hint: "Check 'parted /dev/vdb print' or 'fdisk -l' to see if the disk is dos (MBR) or gpt!",
    explanation: "Always check the disk label first. If it's MBR (dos) and already has 3 primary partitions, make partition 4 an Extended partition so you can create partitions 5, 6, etc."
  },

  // =========================================================================
  // DOMAIN 4: CREATE AND CONFIGURE FILE SYSTEMS (50% Baseline — 13 questions)
  // =========================================================================
  {
    id: "fs1",
    domain: "filesystems",
    type: "dnd-order",
    prompt: "Put the steps to format LV '/dev/datastore/database' as vfat and mount it persistently at '/mnt/database' in order:",
    items: [
      "Format the LV (install dosfstools if needed): mkfs.vfat /dev/datastore/database",
      "Create the mount directory: mkdir -p /mnt/database",
      "Verify device UUID & type with blkid /dev/datastore/database",
      "Add '/dev/datastore/database /mnt/database vfat defaults 0 0' (or UUID=...) to /etc/fstab",
      "Run systemctl daemon-reload && mount -a && findmnt --verify",
      "Confirm mount and type with df -Th /mnt/database"
    ],
    hint: "Format LV -> mkdir -> check blkid -> exact fs type in fstab -> daemon-reload + mount -a + findmnt --verify.",
    explanation: "Always match the exact filesystem type (vfat, ext4, xfs) in /etc/fstab, mount the LV (NEVER the raw PV!), and verify with 'mount -a' and 'findmnt --verify' before rebooting!"
  },
  {
    id: "fs2",
    domain: "filesystems",
    type: "mcq",
    prompt: "Spot the fatal bug in this /etc/fstab line after running 'mkfs.vfat /dev/datastore/database':\n  /dev/datastore/database  /mnt/database  ext4  defaults  0 0",
    options: [
      "The filesystem type says 'ext4' instead of 'vfat' — mount -a will fail and reboot will drop into emergency mode!",
      "defaults is not allowed with vfat",
      "The dump/fsck fields must be 1 2",
      "LVs cannot be listed by /dev/vg/lv path"
    ],
    answer: 0,
    hint: "Compare what mkfs created vs column 3 of /etc/fstab!",
    explanation: "This exact bug appeared in one of your uploaded study guides! Column 3 of /etc/fstab MUST match the formatted filesystem type ('vfat'). Always run 'mount -a' and 'findmnt --verify'!"
  },
  {
    id: "fs3",
    domain: "filesystems",
    type: "dnd-order",
    prompt: "Put the steps to configure autofs indirect wildcard mounts so NFS share 'servera.lab.example.com:/user-homes/production5' mounts at '/localhome/production5' in order:",
    items: [
      "Install packages: dnf install -y autofs nfs-utils",
      "Verify the NFS export exists: showmount -e servera.lab.example.com",
      "Create /etc/auto.master.d/home.autofs containing: /localhome  /etc/auto.localhome",
      "Create /etc/auto.localhome containing: *  -rw,sync  servera.lab.example.com:/user-homes/&",
      "Enable and restart autofs: systemctl enable --now autofs && systemctl restart autofs",
      "Verify by switching to the user (su - production5), running pwd, touch testfile, and df -Th ."
    ],
    hint: "Install -> check export -> .autofs master file -> matching map file with * and & -> enable/restart -> test as user.",
    explanation: "Make sure the master drop-in ends in '.autofs' AND points to the EXACT filename of your map file! The '*' wildcard + '&' substitution automatically maps any user under /localhome."
  },
  {
    id: "fs4",
    domain: "filesystems",
    type: "fib",
    prompt: "Complete the autofs wildcard map entry in /etc/auto.localhome to mount 'servera.lab.example.com:/user-homes/<user>' read-write:",
    template: "______  -rw,sync  servera.lab.example.com:/user-homes/______",
    blanks: [
      { accept: ["*"], placeholder: "wildcard key" },
      { accept: ["&"], placeholder: "key substitution" }
    ],
    hint: "Asterisk (*) matches any subdirectory name; ampersand (&) substitutes that matched name on the NFS server.",
    explanation: "'* -rw,sync servera.lab.example.com:/user-homes/&' automatically mounts /localhome/production5 from servera:/user-homes/production5 on demand."
  },
  {
    id: "fs5",
    domain: "filesystems",
    type: "mcq",
    prompt: "You created '/etc/auto.master.d/exam.cfg' with '/localhome /etc/auto.home' and restarted autofs, but nothing automounts. Why?",
    options: [
      "Files inside /etc/auto.master.d/ MUST end with the '.autofs' extension (e.g., exam.autofs)",
      "autofs only reads /etc/fstab",
      "You must reboot before autofs reads new files",
      "You must run exportfs -r on the client"
    ],
    answer: 0,
    hint: "Check the required file extension for /etc/auto.master.d/ drop-ins.",
    explanation: "/etc/auto.master includes '+dir:/etc/auto.master.d', which ONLY parses files ending in '.autofs'!"
  },
  {
    id: "fs6",
    domain: "filesystems",
    type: "fib",
    prompt: "Validate /etc/fstab syntax, mount points, and filesystem types BEFORE rebooting:",
    template: "[root@node2 ~]# mount -a && ______ ______",
    blanks: [
      { accept: ["findmnt"], placeholder: "command" },
      { accept: ["--verify"], placeholder: "verify flag" }
    ],
    hint: "Command that finds/lists mounts + --verify.",
    explanation: "'findmnt --verify' catches /etc/fstab typos, bad UUIDs, missing mountpoints, and wrong fs types before a reboot can brick your VM!"
  },
  {
    id: "fs7",
    domain: "filesystems",
    type: "dnd-order",
    prompt: "Put the steps to create a collaborative directory '/common/shared' owned by group 'admin', accessible ONLY to root & admin members, where new files inherit group 'admin':",
    items: [
      "mkdir -p /common/shared",
      "chgrp admin /common/shared (or chown :admin /common/shared)",
      "chmod 2770 /common/shared",
      "Verify 'drwxrws---' and group 'admin' with ls -ld /common/shared",
      "Test creating a file as an 'admin' member and verify its group is 'admin'"
    ],
    hint: "Create dir -> set group -> set 2770 (SGID + rwx for owner/group, 0 for others) -> verify.",
    explanation: "The leading '2' in 2770 sets the SGID bit so newly created files inherit the directory's group ('admin'). Lowercase 's' in 'drwxrws---' confirms both execute and SGID are active."
  },
  {
    id: "fs8",
    domain: "filesystems",
    type: "fib",
    prompt: "Set group ownership of /common/shared to 'admin' and set permissions so owner & group have rwx, others have no access, and new files inherit group 'admin':",
    template: "[root@node1 ~]# chgrp admin /common/shared && chmod ______ /common/shared",
    blanks: [
      { accept: ["2770", "g+s,u=rwx,g=rwx,o="], placeholder: "octal mode" }
    ],
    hint: "4-digit octal mode: SGID (2) + rwx (7) + rwx (7) + none (0).",
    explanation: "'chmod 2770 /common/shared' sets drwxrws--- (SGID + full owner/group access, zero access for others)."
  },
  {
    id: "fs9",
    domain: "filesystems",
    type: "fib",
    prompt: "Use ACLs on /var/tmp/fstab to grant user 'natasha' read+write access and deny user 'sarah' all access:",
    template: "[root@node1 ~]# ______ -m u:natasha:______ /var/tmp/fstab && setfacl -m u:sarah:______ /var/tmp/fstab",
    blanks: [
      { accept: ["setfacl"], placeholder: "ACL command" },
      { accept: ["rw-", "rw"], placeholder: "natasha perms" },
      { accept: ["---", "-"], placeholder: "sarah perms" }
    ],
    hint: "setfacl -m u:<user>:<perms> <file>. Verify with getfacl.",
    explanation: "'setfacl -m u:natasha:rw-' grants rw and 'setfacl -m u:sarah:---' explicitly denies rwx. Verify with 'getfacl /var/tmp/fstab' and test with 'su - natasha' / 'su - sarah'."
  },
  {
    id: "fs10",
    domain: "filesystems",
    type: "mcq",
    prompt: "You ran 'mkfs.vfat /dev/datastore/database' and got 'command not found'. Which package provides mkfs.vfat on RHEL 9.3?",
    options: [
      "dosfstools",
      "e2fsprogs",
      "xfsprogs",
      "vfat-utils"
    ],
    answer: 0,
    hint: "You can also check on the exam using: dnf provides '*/mkfs.vfat'",
    explanation: "Install 'dosfstools' ('dnf install -y dosfstools'). Remember 'dnf provides */<cmd>' rescues you anytime a command is missing!"
  },
  {
    id: "fs11",
    domain: "filesystems",
    type: "mcq",
    prompt: "In '/etc/fstab', you accidentally listed the raw physical volume '/dev/vdb3' instead of '/dev/datastore/database'. What happens?",
    options: [
      "Mount fails because /dev/vdb3 contains an LVM2_member signature, NOT the formatted filesystem — always mount the LV path or LV UUID!",
      "Linux automatically finds the LV inside /dev/vdb3",
      "It mounts read-only",
      "It works only for ext4"
    ],
    answer: 0,
    hint: "Check 'blkid' — the filesystem lives on the LV, not the PV.",
    explanation: "This exact mistake was in one of your uploaded PDFs! Never put a PV (/dev/vdbX) in /etc/fstab; always put the LV (/dev/vg/lv or its UUID from 'blkid /dev/vg/lv')."
  },
  {
    id: "fs12",
    domain: "filesystems",
    type: "dnd-match",
    prompt: "Match each permission bit or filesystem command to its meaning:",
    pairs: [
      { left: "chmod 2770 dir", right: "SGID: new files inside dir inherit dir's group" },
      { left: "chmod 1777 dir", right: "Sticky bit: users can only delete their own files" },
      { left: "getfacl file", right: "Displays extended POSIX Access Control Lists" },
      { left: "blkid", right: "Prints UUID and TYPE of block devices and LVs" },
      { left: "showmount -e host", right: "Lists NFS shares exported by a remote server" }
    ],
    hint: "2=SGID, 1=Sticky, getfacl reads ACLs, blkid shows UUIDs.",
    explanation: "These 5 commands cover nearly every file-system inspection and permission check on EX200."
  },
  {
    id: "fs13",
    domain: "filesystems",
    type: "mcq",
    prompt: "After running 'chmod 2770 /common/shared', you see 'drwxrws---' vs 'drwxrwS---' (capital S). What does capital 'S' mean?",
    options: [
      "SGID is set, but group execute (x) is MISSING — members won't be able to cd into the directory!",
      "Sticky bit is also enabled",
      "SELinux is enforcing on the directory",
      "It means superuser-only access"
    ],
    answer: 0,
    hint: "Lowercase 's' = SGID + x; uppercase 'S' = SGID without x.",
    explanation: "Always verify lowercase 's' ('drwxrws---') on collaborative directories so group members can actually traverse/cd into the folder."
  },

  // =========================================================================
  // DOMAIN 5: OPERATE RUNNING SYSTEMS (50% Baseline — 12 questions)
  // =========================================================================
  {
    id: "r1",
    domain: "running",
    type: "dnd-order",
    prompt: "Put the RHEL 9.3 root password reset steps (for node2) in the exact right order:",
    items: [
      "Reboot node2, press 'e' at the GRUB menu, append 'rd.break' to the 'linux' line, press Ctrl+x",
      "Remount sysroot read-write: mount -o remount,rw /sysroot",
      "Switch root into the OS: chroot /sysroot",
      "Change the root password: passwd root",
      "Trigger SELinux relabel on boot: touch /.autorelabel",
      "Type 'exit' twice and wait for automatic relabel + reboot, then test root login"
    ],
    hint: "GRUB rd.break -> remount rw -> chroot -> passwd -> .autorelabel -> exit twice.",
    explanation: "Forgetting 'touch /.autorelabel' leaves /etc/shadow with an invalid SELinux label (unlabeled_t), locking root OUT after reboot!"
  },
  {
    id: "r2",
    domain: "running",
    type: "fib",
    prompt: "Inside the rd.break emergency shell, remount /sysroot read-write and chroot into it:",
    template: "switch_root:/# mount -o ______ /sysroot && ______ /sysroot",
    blanks: [
      { accept: ["remount,rw", "rw,remount"], placeholder: "mount options" },
      { accept: ["chroot"], placeholder: "switch root cmd" }
    ],
    hint: "Remount with rw, then change root directory.",
    explanation: "'mount -o remount,rw /sysroot' makes the real root filesystem writable, and 'chroot /sysroot' lets you run 'passwd root'."
  },
  {
    id: "r3",
    domain: "running",
    type: "mcq",
    prompt: "You reset node2's root password using rd.break, ran 'passwd root', and typed 'exit' twice — but after reboot, root login STILL fails even with the right password! What did you forget?",
    options: [
      "touch /.autorelabel (SELinux blocked login because /etc/shadow lost its shadow_t context)",
      "systemctl restart sshd",
      "grub2-mkconfig",
      "passwd -u root"
    ],
    answer: 0,
    hint: "What happens to /etc/shadow's SELinux context when edited while SELinux isn't loaded?",
    explanation: "In rd.break, SELinux policy is not active yet, so rewriting /etc/shadow strips its 'shadow_t' label. 'touch /.autorelabel' fixes all labels automatically on the next boot."
  },
  {
    id: "r4",
    domain: "running",
    type: "dnd-order",
    prompt: "Put the steps to apply the recommended tuned profile persistently in order:",
    items: [
      "Ensure tuned is installed and running: dnf install -y tuned && systemctl enable --now tuned",
      "Check the system's recommended profile: tuned-adm recommend",
      "Activate the recommended profile: tuned-adm profile virtual-guest",
      "Verify it is active: tuned-adm active"
    ],
    hint: "Install/enable service -> recommend -> apply profile -> verify active.",
    explanation: "Make sure tuned.service is enabled AND active, and always run 'tuned-adm recommend' rather than guessing the profile name."
  },
  {
    id: "r5",
    domain: "running",
    type: "fib",
    prompt: "Check the recommended tuned profile and then set 'virtual-guest' as the active profile:",
    template: "[root@node2 ~]# tuned-adm ______ && tuned-adm ______ virtual-guest",
    blanks: [
      { accept: ["recommend"], placeholder: "check recommended" },
      { accept: ["profile"], placeholder: "set profile" }
    ],
    hint: "Two tuned-adm subcommands: recommend and profile.",
    explanation: "Pro tip: you can combine them cleanly as 'tuned-adm profile $(tuned-adm recommend)' and verify with 'tuned-adm active'."
  },
  {
    id: "r6",
    domain: "running",
    type: "dnd-order",
    prompt: "Put the steps to make systemd-journald logs persist across reboots in order:",
    items: [
      "Create the persistent journal directory: mkdir -p /var/log/journal",
      "Set ownership: chown root:systemd-journal /var/log/journal",
      "Set SGID permissions: chmod 2755 /var/log/journal",
      "Restart journald (or run systemd-tmpfiles --create --prefix /var/log/journal): systemctl restart systemd-journald",
      "Verify log files exist under /var/log/journal/ and persist after reboot (journalctl --list-boots)"
    ],
    hint: "Create /var/log/journal -> group systemd-journal -> 2755 -> restart systemd-journald.",
    explanation: "By default, Storage=auto in /etc/systemd/journald.conf writes persistent logs as soon as /var/log/journal exists with proper ownership/permissions (or set Storage=persistent in journald.conf and restart systemd-journald)."
  },
  {
    id: "r7",
    domain: "running",
    type: "fib",
    prompt: "Set the system's default boot target to non-graphical multi-user mode:",
    template: "[root@node1 ~]# systemctl ______ ______",
    blanks: [
      { accept: ["set-default"], placeholder: "subcommand" },
      { accept: ["multi-user.target", "multi-user"], placeholder: "target" }
    ],
    hint: "systemctl set-default <target> (verify with systemctl get-default).",
    explanation: "'systemctl set-default multi-user.target' configures text-mode boot; 'graphical.target' configures GUI boot."
  },
  {
    id: "r8",
    domain: "running",
    type: "mcq",
    prompt: "Which command shows all systemd units that failed to start during boot?",
    options: [
      "systemctl --failed",
      "systemctl list-errors",
      "journalctl --units-failed",
      "service --status-all"
    ],
    answer: 0,
    hint: "Simple systemctl flag for failed units.",
    explanation: "'systemctl --failed' is a great sanity check after rebooting both VMs at the end of the exam!"
  },
  {
    id: "r9",
    domain: "running",
    type: "fib",
    prompt: "Change the scheduling priority (nice value) of running process PID 2450 to -5:",
    template: "[root@node1 ~]# ______ -n -5 -p 2450",
    blanks: [
      { accept: ["renice"], placeholder: "command" }
    ],
    hint: "'nice' launches a new process; 'renice' adjusts an already running PID.",
    explanation: "'renice -n -5 -p 2450' increases priority (lower nice value = higher priority; range is -20 to 19, only root can set negative values)."
  },
  {
    id: "r10",
    domain: "running",
    type: "dnd-match",
    prompt: "Match each 'Operate running systems' command to its purpose:",
    pairs: [
      { left: "touch /.autorelabel", right: "Fixes SELinux labels on boot after rd.break" },
      { left: "tuned-adm active", right: "Displays the currently applied performance profile" },
      { left: "journalctl -p err -b", right: "Shows error-level logs from the current boot" },
      { left: "systemctl isolate multi-user.target", right: "Immediately switches target without rebooting" },
      { left: "pkill -u harry", right: "Terminates all processes owned by user harry" }
    ],
    hint: "isolate = live switch; set-default = boot default.",
    explanation: "Mastering these 5 commands covers boot troubleshooting, tuning, logging, targets, and process control."
  },
  {
    id: "r11",
    domain: "running",
    type: "mcq",
    prompt: "Why is rebooting BOTH node1 and node2 in the final 15 minutes of the RHCSA exam critical?",
    options: [
      "Red Hat's automated grader reboots both VMs before scoring — rebooting yourself catches bad /etc/fstab entries, missing 'enable' flags, missing linger, and broken root passwords while you can still fix them",
      "DNF repositories only activate after a reboot",
      "Cron jobs never run until the VM is rebooted",
      "It is not needed if you ran systemctl status"
    ],
    answer: 0,
    hint: "Everything on EX200 must survive a reboot!",
    explanation: "A single typo in /etc/fstab or missing 'loginctl enable-linger' can wipe out 30–60 points on reboot. Always leave 15 minutes to reboot both nodes and verify."
  },
  {
    id: "r12",
    domain: "running",
    type: "mcq",
    prompt: "If you see 'console=ttyS0' on the GRUB linux line and your VM console goes blank after adding 'rd.break', what should you do?",
    options: [
      "Remove the 'console=...' parameters from the GRUB linux line (or keep only console=tty0) before pressing Ctrl+x",
      "Press Alt+F9",
      "Add nomodeset=0",
      "Boot into rescue kernel without rd.break"
    ],
    answer: 0,
    hint: "Serial console redirects can hide the emergency prompt from the graphical VM screen.",
    explanation: "Removing conflicting 'console=' entries from the temporary GRUB edit ensures the rd.break prompt appears on your visible console."
  },

  // =========================================================================
  // DOMAIN 6: DEPLOY, CONFIGURE AND MAINTAIN SYSTEMS (71% Baseline — 10 questions)
  // =========================================================================
  {
    id: "d1",
    domain: "deploy",
    type: "dnd-order",
    prompt: "Put the steps to configure a local BaseOS + AppStream DNF repository on a node in order:",
    items: [
      "Create /etc/yum.repos.d/exam.repo",
      "Define [BaseOS] with name, baseurl, enabled=1, gpgcheck=0",
      "Define [AppStream] with name, baseurl, enabled=1, gpgcheck=0",
      "Run dnf clean all && dnf repolist to confirm both repos show packages",
      "Test installing a package (or dnf makecache) — and repeat on node2!"
    ],
    hint: "Remember BOTH BaseOS and AppStream, and BOTH node1 and node2!",
    explanation: "A classic reason for losing ~15% on Deploy & Maintain is configuring DNF repos on node1 and forgetting node2 (or mistyping baseurl)."
  },
  {
    id: "d2",
    domain: "deploy",
    type: "fib",
    prompt: "Complete the /etc/chrony.conf line to sync time with 'classroom.example.com' with fast initial sync:",
    template: "______ classroom.example.com ______",
    blanks: [
      { accept: ["server", "pool"], placeholder: "directive" },
      { accept: ["iburst"], placeholder: "fast sync option" }
    ],
    hint: "Directive for a single NTP server + fast initial burst option.",
    explanation: "Add 'server classroom.example.com iburst' (comment out unreachable default pools), enable & restart chronyd, and verify 'chronyc sources -v' shows '^*'."
  },
  {
    id: "d3",
    domain: "deploy",
    type: "mcq",
    prompt: "After configuring /etc/chrony.conf and restarting chronyd, 'chronyc sources -v' shows '^? classroom.example.com' instead of '^*'. What does '^?' mean?",
    options: [
      "Unreachable / not synchronized yet (check DNS, firewall, typo in hostname, or wait a few seconds and recheck)",
      "Fully synchronized as the primary NTP source",
      "Configured as a backup stratum 1 peer",
      "Chrony is disabled"
    ],
    answer: 0,
    hint: "'^*' = currently synced primary source; '^?' = unreachable/unknown.",
    explanation: "Always verify 'chronyc sources -v' shows '^*' (synced) or '^+' (combined). If it stays '^?', check the hostname spelling in /etc/chrony.conf and network connectivity."
  },
  {
    id: "d4",
    domain: "deploy",
    type: "fib",
    prompt: "Open user 'harry's crontab for editing and schedule '/bin/echo \"hello\"' daily at 14:23:",
    template: "[root@node1 ~]# crontab ______ harry -e\n# Entry:\n______ ______ * * * /bin/echo \"hello\"",
    blanks: [
      { accept: ["-u"], placeholder: "user flag" },
      { accept: ["23"], placeholder: "minute" },
      { accept: ["14"], placeholder: "hour" }
    ],
    hint: "Cron order is: MIN HOUR DOM MON DOW command.",
    explanation: "23 14 * * * runs at 14:23 every day. Always verify with 'crontab -l -u harry' and check 'systemctl is-active crond'."
  },
  {
    id: "d5",
    domain: "deploy",
    type: "fib",
    prompt: "Write the cron schedule fields to run 'logger \"EX200 Testing\"' every 3 minutes:",
    template: "______ * * * * logger \"EX200 Testing\"",
    blanks: [
      { accept: ["*/3"], placeholder: "every 3 min" }
    ],
    hint: "Step syntax uses a slash: */N.",
    explanation: "'*/3 * * * *' runs every 3 minutes. Verify it actually fired in /var/log/messages or 'journalctl -t root' / 'journalctl | grep EX200'!"
  },
  {
    id: "d6",
    domain: "deploy",
    type: "mcq",
    prompt: "Where do you edit /etc/yum.repos.d/*.repo files if the exam says 'use BaseOS and AppStream from http://classroom.example.com/...'?",
    options: [
      "On BOTH node1 and node2 (check the instructions for both nodes!)",
      "Only on node1 — node2 inherits repos automatically",
      "Only inside /etc/dnf/dnf.conf",
      "Using subscription-manager register"
    ],
    answer: 0,
    hint: "Both exam VMs need working repos to install packages like tuned, dosfstools, autofs, or chrony.",
    explanation: "Both node1 and node2 typically have a repository question. Verify 'dnf repolist' returns non-zero package counts on both nodes."
  },
  {
    id: "d7",
    domain: "deploy",
    type: "fib",
    prompt: "Find which DNF package provides the 'semanage' command:",
    template: "[root@node1 ~]# dnf ______ \"*/semanage\"",
    blanks: [
      { accept: ["provides", "whatprovides"], placeholder: "subcommand" }
    ],
    hint: "Also known as whatprovides.",
    explanation: "'dnf provides \"*/semanage\"' finds 'policycoreutils-python-utils'. Works for ANY missing exam command (mkfs.vfat, showmount, semanage, etc.)!"
  },
  {
    id: "d8",
    domain: "deploy",
    type: "dnd-match",
    prompt: "Match each deployment/maintenance command to its function:",
    pairs: [
      { left: "chronyc sources -v", right: "Verifies NTP server synchronization status" },
      { left: "timedatectl set-timezone ...", right: "Changes system timezone persistently" },
      { left: "crontab -l -u harry", right: "Lists scheduled cron jobs for user harry" },
      { left: "dnf group list", right: "Lists available package groups" },
      { left: "systemctl enable --now crond", right: "Starts crond now and enables it at boot" }
    ],
    hint: "Match time, cron, packages, and services.",
    explanation: "These verification commands ensure you never leave a service unstarted or a repo/NTP config half-done."
  },
  {
    id: "d9",
    domain: "deploy",
    type: "mcq",
    prompt: "Which file restricts which non-root users are allowed to create cron jobs if present?",
    options: [
      "/etc/cron.allow (if it exists, ONLY listed users can use crontab) and /etc/cron.deny",
      "/etc/crontab.users",
      "/etc/security/cron.conf",
      "/var/spool/cron/deny"
    ],
    answer: 0,
    hint: "allow takes precedence over deny.",
    explanation: "If /etc/cron.allow exists, only users listed inside it can run crontab. Otherwise, users in /etc/cron.deny are blocked."
  },
  {
    id: "d10",
    domain: "deploy",
    type: "mcq",
    prompt: "How do you schedule a one-time task to run at 16:00 today?",
    options: [
      "Enable atd (systemctl enable --now atd) and run 'at 16:00'",
      "Use crontab -1 16:00",
      "Use systemd-once 16:00",
      "Add it to /etc/cron.daily"
    ],
    answer: 0,
    hint: "One-time scheduling daemon is 'atd'.",
    explanation: "Install/enable 'at' ('systemctl enable --now atd'), schedule with 'at 16:00', finish with Ctrl+D, and check the queue with 'atq'."
  },

  // =========================================================================
  // DOMAIN 7: UNDERSTAND AND USE ESSENTIAL TOOLS (80% Baseline — 10 questions)
  // =========================================================================
  {
    id: "t1",
    domain: "tools",
    type: "dnd-match",
    prompt: "Match each 'tar' flag combination to its archive compression format:",
    pairs: [
      { left: "tar -czf archive.tar.gz /dir", right: "Create gzip-compressed tar archive" },
      { left: "tar -cjf archive.tar.bz2 /dir", right: "Create bzip2-compressed tar archive" },
      { left: "tar -cJf archive.tar.xz /dir", right: "Create xz-compressed tar archive" },
      { left: "tar -tf archive.tar.gz", right: "List contents without extracting" },
      { left: "tar -xf archive.tar.gz -C /tmp", right: "Extract archive into /tmp directory" }
    ],
    hint: "z=gzip, j=bzip2, J=xz, t=list, x=extract.",
    explanation: "Always double-check the exact filename requested AND verify compression type with 'file /root/archive...'!"
  },
  {
    id: "t2",
    domain: "tools",
    type: "fib",
    prompt: "Create a bzip2-compressed tar archive named '/root/backup.tar.bz2' containing '/usr/local':",
    template: "[root@node1 ~]# tar ______ /root/backup.tar.bz2 /usr/local",
    blanks: [
      { accept: ["-cjf", "-jcf", "-cjvf", "-jcvf", "cjf", "--bzip2 -cf"], placeholder: "tar flags" }
    ],
    hint: "-c (create), -j (bzip2), -f (file).",
    explanation: "'tar -cjf /root/backup.tar.bz2 /usr/local' creates a bzip2 tar archive. Verify with 'file /root/backup.tar.bz2' -> bzip2 compressed data."
  },
  {
    id: "t3",
    domain: "tools",
    type: "fib",
    prompt: "Find all regular files owned by user 'sarah' across the system and copy them (preserving attributes) to '/root/find.user':",
    template: "[root@node1 ~]# mkdir -p /root/find.user && find / ______ sarah -type f ______ cp -a {} /root/find.user/ \\;",
    blanks: [
      { accept: ["-user"], placeholder: "owner flag" },
      { accept: ["-exec"], placeholder: "action flag" }
    ],
    hint: "-user <name> and -exec <cmd> {} ... \\;",
    explanation: "Using '-type f' prevents copying whole directories like /home/sarah, and 'cp -a' preserves ownership, permissions, and timestamps."
  },
  {
    id: "t4",
    domain: "tools",
    type: "mcq",
    prompt: "User 'natasha' must get default permissions '-r--r-----' (440) on new files and 'dr-xr-x---' (550) on new directories. What umask do you add to ~natasha/.bashrc?",
    options: [
      "umask 0227",
      "umask 0027",
      "umask 0440",
      "umask 0077"
    ],
    answer: 0,
    hint: "Subtract desired directory perms from 777: 777 - 550 = ?",
    explanation: "777 - 550 = 227 -> umask 0227! Check files: 666 & ~227 = 440 (-r--r-----). Check dirs: 777 & ~227 = 550 (dr-xr-x---). Always test with 'su - natasha' -> touch & mkdir!"
  },
  {
    id: "t5",
    domain: "tools",
    type: "dnd-match",
    prompt: "Match each 'umask' value to the default file & directory permissions it produces:",
    pairs: [
      { left: "umask 0022", right: "Files: 644 (-rw-r--r--) | Dirs: 755 (drwxr-xr-x)" },
      { left: "umask 0027", right: "Files: 640 (-rw-r-----) | Dirs: 750 (drwxr-x---)" },
      { left: "umask 0077", right: "Files: 600 (-rw-------) | Dirs: 700 (drwx------)" },
      { left: "umask 0227", right: "Files: 440 (-r--r-----) | Dirs: 550 (dr-xr-x---)" }
    ],
    hint: "Dirs = 777 - umask; Files = 666 masked by ~umask (never auto-executable).",
    explanation: "Put the user's custom umask at the bottom of ~/.bashrc so it applies to both login and non-login shells."
  },
  {
    id: "t6",
    domain: "tools",
    type: "fib",
    prompt: "Save all lines in '/usr/share/xml/iso-codes/iso_639_3.xml' containing the string 'ng' (exact copies, no blank lines) into '/root/list':",
    template: "[root@node1 ~]# ______ ng /usr/share/xml/iso-codes/iso_639_3.xml ______ /root/list",
    blanks: [
      { accept: ["grep"], placeholder: "search command" },
      { accept: [">"], placeholder: "redirect" }
    ],
    hint: "Simple grep redirected with >.",
    explanation: "'grep ng /usr/share/xml/iso-codes/iso_639_3.xml > /root/list' preserves exact original lines and order with zero blank lines."
  },
  {
    id: "t7",
    domain: "tools",
    type: "mcq",
    prompt: "What is the key difference between a symbolic link ('ln -s') and a hard link ('ln')?",
    options: [
      "Hard links share the same inode, only work on files within the same filesystem, and survive if the original filename is deleted; symlinks can cross filesystems and link directories",
      "Hard links can point to directories across partitions",
      "Deleting the original file deletes all hard links to it",
      "Symbolic links share the same inode as the target"
    ],
    answer: 0,
    hint: "Remember: hard links = same inode, same filesystem, files only.",
    explanation: "Verify links with 'ls -li': hard links display identical inode numbers, while symlinks show 'l' and '-> target'."
  },
  {
    id: "t8",
    domain: "tools",
    type: "fib",
    prompt: "Create a symbolic link at '/local' pointing to '/usr/local':",
    template: "[root@node1 ~]# ln ______ /usr/local /local",
    blanks: [
      { accept: ["-s", "--symbolic"], placeholder: "symlink flag" }
    ],
    hint: "Remember order: ln -s <TARGET> <LINK_NAME>.",
    explanation: "'ln -s /usr/local /local' creates symlink /local -> /usr/local."
  },
  {
    id: "t9",
    domain: "tools",
    type: "mcq",
    prompt: "Which redirection operator redirects BOTH stdout and stderr into the same file '/tmp/out.log'?",
    options: [
      "&> /tmp/out.log (or > /tmp/out.log 2>&1)",
      "2> /tmp/out.log",
      "1> /tmp/out.log",
      "| /tmp/out.log"
    ],
    answer: 0,
    hint: "Ampersand + > captures fd 1 and fd 2 together.",
    explanation: "'&> file' (Bash shorthand for '> file 2>&1') sends both stdout and stderr to the file."
  },
  {
    id: "t10",
    domain: "tools",
    type: "mcq",
    prompt: "You ran 'tar -czf /root/archive.tar.gz /usr/local'. What is the quickest way to verify it is genuinely gzip-compressed and non-empty?",
    options: [
      "file /root/archive.tar.gz && tar -tf /root/archive.tar.gz | head",
      "cat /root/archive.tar.gz",
      "ls -d /usr/local",
      "gzip -t /usr/local"
    ],
    answer: 0,
    hint: "'file' checks the magic bytes; 'tar -tf' lists members.",
    explanation: "Always run 'file <archive>' to verify compression (gzip / bzip2 / XZ) — it catches wrong flags like forgetting -z or -j instantly!"
  },

  // =========================================================================
  // DOMAIN 8: MANAGE BASIC NETWORKING (100% Baseline — 8 questions)
  // =========================================================================
  {
    id: "n1",
    domain: "networking",
    type: "dnd-order",
    prompt: "Put the steps to configure static IPv4 networking and hostname with nmcli in order:",
    items: [
      "Identify the active connection name: nmcli connection show",
      "Set static IP/mask, gateway, DNS, and manual method: nmcli con mod <con> ipv4.addresses 172.25.250.11/24 ipv4.gateway 172.25.250.254 ipv4.dns 172.25.250.254 ipv4.method manual connection.autoconnect yes",
      "Activate the updated connection: nmcli connection up <con>",
      "Set static hostname: hostnamectl set-hostname serverb.lab.example.com",
      "Verify with ip -br a, ip route, cat /etc/resolv.conf, and ping"
    ],
    hint: "Inspect -> modify (including ipv4.method manual!) -> con up -> hostnamectl -> verify.",
    explanation: "You already score 100% here! Keep verifying 'ipv4.method manual' and 'connection.autoconnect yes' so DHCP never overwrites your static IP on reboot."
  },
  {
    id: "n2",
    domain: "networking",
    type: "fib",
    prompt: "Switch nmcli connection 'eth0' from DHCP to static manual IPv4 and bring it up:",
    template: "[root@node1 ~]# nmcli con mod eth0 ipv4.method ______ && nmcli con ______ eth0",
    blanks: [
      { accept: ["manual"], placeholder: "static method" },
      { accept: ["up"], placeholder: "activate" }
    ],
    hint: "Static IPv4 method in nmcli is 'manual'.",
    explanation: "Setting ipv4.addresses alone without 'ipv4.method manual' leaves DHCP active!"
  },
  {
    id: "n3",
    domain: "networking",
    type: "fib",
    prompt: "Persistently set the system hostname to 'node1.domain250.example.com':",
    template: "[root@node1 ~]# ______ ______ node1.domain250.example.com",
    blanks: [
      { accept: ["hostnamectl"], placeholder: "command" },
      { accept: ["set-hostname", "hostname"], placeholder: "subcommand" }
    ],
    hint: "hostnamectl writes /etc/hostname cleanly.",
    explanation: "'hostnamectl set-hostname node1.domain250.example.com' updates both runtime and persistent /etc/hostname."
  },
  {
    id: "n4",
    domain: "networking",
    type: "mcq",
    prompt: "Which command shows all listening TCP and UDP sockets along with the process names listening on them?",
    options: [
      "ss -tulnp",
      "ip -br a",
      "nmcli dev status",
      "ping -l"
    ],
    answer: 0,
    hint: "t=TCP, u=UDP, l=listening, n=numeric, p=process.",
    explanation: "'ss -tulnp' immediately tells you if httpd is actually listening on port 82 or sshd on port 22."
  },
  {
    id: "n5",
    domain: "networking",
    type: "dnd-match",
    prompt: "Match each networking command to what it checks:",
    pairs: [
      { left: "ip -br a", right: "Compact view of interfaces and IP addresses" },
      { left: "ip route", right: "Displays default gateway and routing table" },
      { left: "ss -tulnp", right: "Shows listening TCP/UDP ports and PIDs" },
      { left: "nmcli con show --active", right: "Shows currently active NetworkManager profiles" }
    ],
    hint: "ip = addresses/routes, ss = sockets, nmcli = profiles.",
    explanation: "Quick 5-second verification commands after any network change or reboot."
  },
  {
    id: "n6",
    domain: "networking",
    type: "mcq",
    prompt: "How do you ADD a second IPv4 address to an existing nmcli connection 'eth0' without replacing the first one?",
    options: [
      "nmcli con mod eth0 +ipv4.addresses 10.0.0.5/24",
      "nmcli con mod eth0 ipv4.addresses 10.0.0.5/24",
      "nmcli con add eth0 10.0.0.5/24",
      "ip addr replace 10.0.0.5/24 dev eth0"
    ],
    answer: 0,
    hint: "Notice the '+' prefix before the property name!",
    explanation: "Using '+ipv4.addresses' appends an address; omitting '+' overwrites the existing IP."
  },
  {
    id: "n7",
    domain: "networking",
    type: "mcq",
    prompt: "Where does NetworkManager store connection profile keyfiles on RHEL 9.3?",
    options: [
      "/etc/NetworkManager/system-connections/",
      "/etc/sysconfig/network-scripts/",
      "/etc/netplan/",
      "/etc/network/interfaces"
    ],
    answer: 0,
    hint: "RHEL 9 replaced legacy ifcfg files with keyfiles.",
    explanation: "RHEL 9 uses INI-style keyfiles in /etc/NetworkManager/system-connections/ (managed cleanly via nmcli)."
  },
  {
    id: "n8",
    domain: "networking",
    type: "mcq",
    prompt: "What CIDR prefix corresponds to subnet mask 255.255.255.0?",
    options: [
      "/24",
      "/16",
      "/8",
      "/32"
    ],
    answer: 0,
    hint: "3 octets × 8 bits = 24.",
    explanation: "255.255.255.0 = /24 (24 network bits)."
  },

  // =========================================================================
  // DOMAIN 9: MANAGE USERS AND GROUPS (100% Baseline — 8 questions)
  // =========================================================================
  {
    id: "u1",
    domain: "users",
    type: "fib",
    prompt: "Create user 'sarah' with no interactive login shell:",
    template: "[root@node1 ~]# useradd ______ ______ sarah",
    blanks: [
      { accept: ["-s", "--shell"], placeholder: "shell flag" },
      { accept: ["/sbin/nologin", "/usr/sbin/nologin"], placeholder: "nologin path" }
    ],
    hint: "-s sets the login shell to /sbin/nologin.",
    explanation: "'useradd -s /sbin/nologin sarah' prevents interactive shell login. Verify with 'getent passwd sarah'."
  },
  {
    id: "u2",
    domain: "users",
    type: "fib",
    prompt: "Add existing user 'harry' to supplementary group 'admin' WITHOUT removing his other supplementary groups:",
    template: "[root@node1 ~]# usermod ______ admin harry",
    blanks: [
      { accept: ["-aG", "-Ga", "-a -G"], placeholder: "append group flags" }
    ],
    hint: "Always pair -a (append) with -G (supplementary groups) for usermod!",
    explanation: "'usermod -aG admin harry' appends 'admin'. Omitting '-a' wipes out existing supplementary groups!"
  },
  {
    id: "u3",
    domain: "users",
    type: "fib",
    prompt: "Create user 'alies' with specific UID 1326:",
    template: "[root@node1 ~]# useradd ______ 1326 alies",
    blanks: [
      { accept: ["-u", "--uid"], placeholder: "UID flag" }
    ],
    hint: "-u sets the numeric UID.",
    explanation: "'useradd -u 1326 alies' creates the user with UID 1326. Verify with 'id alies'."
  },
  {
    id: "u4",
    domain: "users",
    type: "mcq",
    prompt: "Which file controls the default maximum password age (PASS_MAX_DAYS) for all NEW users created in the future?",
    options: [
      "/etc/login.defs",
      "/etc/shadow",
      "/etc/default/useradd",
      "/etc/passwd"
    ],
    answer: 0,
    hint: "Contains PASS_MAX_DAYS, PASS_MIN_DAYS, PASS_WARN_AGE.",
    explanation: "Edit PASS_MAX_DAYS in /etc/login.defs for future users; use 'chage -M <days> <user>' for existing users."
  },
  {
    id: "u5",
    domain: "users",
    type: "fib",
    prompt: "Grant all members of group 'admin' passwordless sudo privileges inside '/etc/sudoers.d/admin' (edited via visudo -f):",
    template: "______ ALL=(ALL) ______ ALL",
    blanks: [
      { accept: ["%admin"], placeholder: "group syntax" },
      { accept: ["NOPASSWD:"], placeholder: "no-password tag" }
    ],
    hint: "Groups start with '%', and NOPASSWD ends with a colon.",
    explanation: "'%admin ALL=(ALL) NOPASSWD: ALL' — always edit with 'visudo -f /etc/sudoers.d/admin' and verify with 'su - <member> -c \"sudo -l\"'."
  },
  {
    id: "u6",
    domain: "users",
    type: "dnd-match",
    prompt: "Match each user/group management command to what it does:",
    pairs: [
      { left: "useradd -G sysmgrs harry", right: "Creates harry with sysmgrs as a secondary group" },
      { left: "chage -M 30 harry", right: "Sets max password age to 30 days for existing user" },
      { left: "chage -E 2027-01-01 harry", right: "Sets account expiration date for harry" },
      { left: "usermod -L harry", right: "Locks harry's password" },
      { left: "visudo -c", right: "Checks sudoers and /etc/sudoers.d/ syntax" }
    ],
    hint: "chage manages aging/expiry; -L locks; visudo -c validates syntax.",
    explanation: "You already have 100% in Users & Groups — keep using 'id <user>' and 'chage -l <user>' to double-check every account."
  },
  {
    id: "u7",
    domain: "users",
    type: "mcq",
    prompt: "How do you set password 'redhat' for user 'harry' non-interactively in one line?",
    options: [
      "echo 'redhat' | passwd --stdin harry",
      "passwd -p redhat harry",
      "usermod --pass redhat harry",
      "chpasswd -s redhat harry"
    ],
    answer: 0,
    hint: "RHEL's passwd command supports --stdin.",
    explanation: "'echo redhat | passwd --stdin harry' is fast and avoids typing mistakes when setting passwords for multiple exam users."
  },
  {
    id: "u8",
    domain: "users",
    type: "mcq",
    prompt: "Why should you always use 'visudo -f /etc/sudoers.d/exam' instead of editing /etc/sudoers directly with vim?",
    options: [
      "visudo validates syntax before saving so a typo cannot break sudo across the entire system",
      "vim cannot open /etc/sudoers.d/",
      "sudo ignores files not created by visudo",
      "visudo automatically restarts sshd"
    ],
    answer: 0,
    hint: "A syntax error in sudoers breaks sudo for everyone.",
    explanation: "Always use 'visudo -f /etc/sudoers.d/<file>' (or run 'visudo -c' after) and test with 'su - <user>' -> 'sudo -l'."
  },

  // =========================================================================
  // DOMAIN 10: MANAGE SECURITY (100% Baseline — 8 questions)
  // =========================================================================
  {
    id: "sec1",
    domain: "security",
    type: "dnd-order",
    prompt: "Put the steps to fix an Apache (httpd) server failing to bind on non-standard port 82 with SELinux Enforcing and firewalld running:",
    items: [
      "Confirm SELinux is Enforcing (getenforce) and inspect httpd error (systemctl status httpd)",
      "Allow port 82/tcp in SELinux: semanage port -a -t http_port_t -p tcp 82",
      "Restore SELinux file contexts on web content if needed: restorecon -Rv /var/www/html",
      "Enable and restart Apache: systemctl enable --now httpd && systemctl restart httpd",
      "Open port 82/tcp permanently in firewalld: firewall-cmd --permanent --add-port=82/tcp && firewall-cmd --reload",
      "Verify with curl http://node1.example.com:82"
    ],
    hint: "SELinux port label -> restorecon -> restart httpd -> firewalld permanent + reload -> curl test.",
    explanation: "Awesome jump from 0% to 100% on Security! Never forget 'firewall-cmd --reload' after '--permanent' and 'restorecon -Rv /var/www/html' if files were moved in with wrong contexts."
  },
  {
    id: "sec2",
    domain: "security",
    type: "fib",
    prompt: "Allow Apache (http_port_t) to bind to TCP port 82 in SELinux policy:",
    template: "[root@node1 ~]# semanage port -a -t ______ -p ______ 82",
    blanks: [
      { accept: ["http_port_t"], placeholder: "SELinux port type" },
      { accept: ["tcp"], placeholder: "protocol" }
    ],
    hint: "Check existing labels with: semanage port -l | grep http",
    explanation: "'semanage port -a -t http_port_t -p tcp 82' persistently labels TCP port 82 for HTTP services."
  },
  {
    id: "sec3",
    domain: "security",
    type: "fib",
    prompt: "Permanently open TCP port 82 in firewalld and apply it immediately:",
    template: "[root@node1 ~]# firewall-cmd ______ --add-port=82/tcp && firewall-cmd ______",
    blanks: [
      { accept: ["--permanent"], placeholder: "persist flag" },
      { accept: ["--reload"], placeholder: "apply flag" }
    ],
    hint: "--permanent writes to disk; --reload activates it now.",
    explanation: "Always verify with 'firewall-cmd --list-all' and test with 'curl' from both local and remote if possible."
  },
  {
    id: "sec4",
    domain: "security",
    type: "dnd-match",
    prompt: "Match each SELinux / Firewall command to what it does:",
    pairs: [
      { left: "semanage fcontext -a -t httpd_sys_content_t '/web(/.*)?'", right: "Registers persistent SELinux file context rule for /web" },
      { left: "restorecon -Rv /web", right: "Applies SELinux fcontext rules to existing files on disk" },
      { left: "setsebool -P httpd_enable_homedirs on", right: "Persistently enables an SELinux boolean" },
      { left: "getenforce", right: "Displays current SELinux mode (Enforcing/Permissive/Disabled)" },
      { left: "ls -Z /var/www/html", right: "Shows SELinux security contexts of files" }
    ],
    hint: "semanage fcontext sets policy; restorecon applies it; setsebool -P persists booleans.",
    explanation: "Remember: 'semanage fcontext' alone does NOT relabel files until you run 'restorecon -Rv <path>'!"
  },
  {
    id: "sec5",
    domain: "security",
    type: "mcq",
    prompt: "A file in /var/www/html/index.html was moved from /root/ and returns HTTP 403 Forbidden even though httpd is running on port 82. Why?",
    options: [
      "mv preserved its 'admin_home_t' SELinux label instead of 'httpd_sys_content_t' — run 'restorecon -Rv /var/www/html'",
      "index.html must be executable (755)",
      "firewalld blocks index.html",
      "Apache requires files to be owned by root:wheel"
    ],
    answer: 0,
    hint: "'mv' preserves source SELinux context; 'cp' inherits target directory context!",
    explanation: "Check with 'ls -Z /var/www/html'. If any file has 'admin_home_t' or 'user_home_t', 'restorecon -Rv /var/www/html' fixes it in 1 second!"
  },
  {
    id: "sec6",
    domain: "security",
    type: "mcq",
    prompt: "Where do you ensure SELinux boots persistently in Enforcing mode?",
    options: [
      "Set SELINUX=enforcing in /etc/selinux/config",
      "Run setenforce 1 (that alone is persistent)",
      "Edit /etc/sysconfig/firewalld",
      "Run semanage mode enforcing"
    ],
    answer: 0,
    hint: "setenforce 1 is runtime only; which file persists across reboot?",
    explanation: "Edit /etc/selinux/config -> SELINUX=enforcing (and run 'setenforce 1' if currently Permissive)."
  },
  {
    id: "sec7",
    domain: "security",
    type: "fib",
    prompt: "Persistently turn on the SELinux boolean 'httpd_can_network_connect':",
    template: "[root@node1 ~]# ______ ______ httpd_can_network_connect on",
    blanks: [
      { accept: ["setsebool"], placeholder: "command" },
      { accept: ["-P"], placeholder: "persistent flag" }
    ],
    hint: "Uppercase -P makes an SELinux boolean survive reboot.",
    explanation: "'setsebool -P httpd_can_network_connect on' persists across reboots. Check with 'getsebool -a | grep httpd'."
  },
  {
    id: "sec8",
    domain: "security",
    type: "mcq",
    prompt: "How do you allow root SSH login with key-based authentication only (or configure SSH PermitRootLogin) cleanly on RHEL 9.3?",
    options: [
      "Add a drop-in file in /etc/ssh/sshd_config.d/ (or edit /etc/ssh/sshd_config), run 'sshd -t' to test syntax, then 'systemctl reload sshd'",
      "Edit /etc/ssh/ssh_config",
      "Run chmod 777 /root/.ssh",
      "Restart NetworkManager"
    ],
    answer: 0,
    hint: "sshd_config (server) vs ssh_config (client), and test with sshd -t!",
    explanation: "Always run 'sshd -t' before reloading sshd so a config typo never locks you out of SSH."
  }
];
