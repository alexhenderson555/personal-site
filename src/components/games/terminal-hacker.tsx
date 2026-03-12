"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { GameOverlay } from "./game-overlay";

const FS: Record<string, string[] | string> = {
  "/": ["home", "etc", "var", "secret"],
  "/home": ["alex"],
  "/home/alex": ["projects", "notes.txt", ".hidden"],
  "/home/alex/projects": ["music-recognizer", "lichess-pip", "nearby-routes", "meetpoint"],
  "/home/alex/.hidden": "You found a hidden file! The password is: 42",
  "/home/alex/notes.txt": "Remember: the cake is a lie.\nAlso check /secret if you dare.",
  "/etc": ["hosts", "config"],
  "/etc/hosts": "127.0.0.1  localhost\n192.168.1.1  router\n10.0.0.42   secret-server",
  "/etc/config": "theme=dark\nlang=en\nmaster_mode=false",
  "/var": ["logs"],
  "/var/logs": ["access.log"],
  "/var/logs/access.log": "2026-03-12 GET /games 200\n2026-03-12 POST /hack 403 FORBIDDEN\n2026-03-12 GET /secret 301 -> ???",
  "/secret": ["flag.txt", "launch-codes.txt"],
  "/secret/flag.txt": "CTF{y0u_f0und_th3_s3cr3t_fl4g}",
  "/secret/launch-codes.txt": "Nice try. The real codes are hidden somewhere else.\nHint: try 'hack mainframe'",
};

interface Line {
  text: string;
  type: "input" | "output" | "error" | "success" | "ascii";
}

const ASCII_BANNER = `
 ████████╗███████╗██████╗ ███╗   ███╗██╗███╗   ██╗ █████╗ ██╗     
 ╚══██╔══╝██╔════╝██╔══██╗████╗ ████║██║████╗  ██║██╔══██╗██║     
    ██║   █████╗  ██████╔╝██╔████╔██║██║██╔██╗ ██║███████║██║     
    ██║   ██╔══╝  ██╔══██╗██║╚██╔╝██║██║██║╚██╗██║██╔══██║██║     
    ██║   ███████╗██║  ██║██║ ╚═╝ ██║██║██║ ╚████║██║  ██║███████╗
    ╚═╝   ╚══════╝╚═╝  ╚═╝╚═╝     ╚═╝╚═╝╚═╝  ╚═══╝╚═╝  ╚═╝╚══════╝`.trim();

const HELP_TEXT = `Available commands:
  help          Show this message
  ls            List directory contents
  cd <dir>      Change directory
  cat <file>    Read a file
  pwd           Print working directory
  whoami        Who are you?
  hack <target> Attempt to hack a target
  clear         Clear terminal
  date          Show current date
  uname         System information
  history       Show command history
  secret        ???
  exit          Close terminal`;

function getHighScore(): number {
  try { return Number(localStorage.getItem("terminal_discoveries") ?? 0); } catch { return 0; }
}
function setHighScore(n: number) {
  try { localStorage.setItem("terminal_discoveries", String(n)); } catch { /* noop */ }
}

export function TerminalHacker({ onClose }: { onClose: () => void }) {
  const [lines, setLines] = useState<Line[]>([
    { text: ASCII_BANNER, type: "ascii" },
    { text: "\nWelcome to AH Terminal v3.14", type: "success" },
    { text: "Type 'help' for available commands.\n", type: "output" },
  ]);
  const [input, setInput] = useState("");
  const [cwd, setCwd] = useState("/home/alex");
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [discoveries, setDiscoveries] = useState<Set<string>>(new Set());
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const addDiscovery = useCallback((id: string) => {
    setDiscoveries(prev => {
      const next = new Set(prev);
      next.add(id);
      if (next.size > getHighScore()) setHighScore(next.size);
      return next;
    });
  }, []);

  const exec = useCallback((raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;

    const parts = cmd.split(/\s+/);
    const name = parts[0].toLowerCase();
    const arg = parts.slice(1).join(" ");
    const out: Line[] = [{ text: `alex@ah:${cwd}$ ${cmd}`, type: "input" }];

    const resolvePath = (p: string) => {
      if (p.startsWith("/")) return p.replace(/\/+$/, "") || "/";
      const segments = cwd === "/" ? [] : cwd.split("/").filter(Boolean);
      for (const seg of p.split("/")) {
        if (seg === "..") segments.pop();
        else if (seg !== ".") segments.push(seg);
      }
      return "/" + segments.join("/") || "/";
    };

    switch (name) {
      case "help":
        out.push({ text: HELP_TEXT, type: "output" });
        addDiscovery("help");
        break;
      case "ls": {
        const target = arg ? resolvePath(arg) : cwd;
        const entry = FS[target];
        if (Array.isArray(entry)) {
          out.push({ text: entry.join("  "), type: "output" });
        } else if (typeof entry === "string") {
          out.push({ text: target.split("/").pop() || target, type: "output" });
        } else {
          out.push({ text: `ls: cannot access '${arg || target}': No such file or directory`, type: "error" });
        }
        break;
      }
      case "cd": {
        if (!arg || arg === "~") {
          setCwd("/home/alex");
          break;
        }
        const target = resolvePath(arg);
        if (FS[target] && Array.isArray(FS[target])) {
          setCwd(target);
          if (target === "/secret") addDiscovery("found_secret_dir");
        } else {
          out.push({ text: `cd: ${arg}: Not a directory`, type: "error" });
        }
        break;
      }
      case "cat": {
        if (!arg) { out.push({ text: "cat: missing operand", type: "error" }); break; }
        const target = resolvePath(arg);
        const entry = FS[target];
        if (typeof entry === "string") {
          out.push({ text: entry, type: "output" });
          if (target.includes("flag")) addDiscovery("found_flag");
          if (target.includes(".hidden")) addDiscovery("found_hidden");
          if (target.includes("launch-codes")) addDiscovery("found_launch_codes");
        } else if (Array.isArray(entry)) {
          out.push({ text: `cat: ${arg}: Is a directory`, type: "error" });
        } else {
          out.push({ text: `cat: ${arg}: No such file or directory`, type: "error" });
        }
        break;
      }
      case "pwd":
        out.push({ text: cwd, type: "output" });
        break;
      case "whoami":
        out.push({ text: "alex", type: "output" });
        out.push({ text: "Wait... or are you? 👀", type: "success" });
        addDiscovery("whoami");
        break;
      case "hack": {
        if (!arg) { out.push({ text: "hack: specify a target", type: "error" }); break; }
        if (arg.toLowerCase() === "mainframe") {
          addDiscovery("hacked_mainframe");
          out.push({ text: "Connecting to mainframe...", type: "output" });
          out.push({ text: "[████████████████████████] 100%", type: "success" });
          out.push({ text: "ACCESS GRANTED. Welcome, admin.", type: "success" });
          out.push({ text: "Mainframe secret: The answer to everything is 42.", type: "success" });
        } else if (arg.toLowerCase() === "pentagon") {
          out.push({ text: "Nice try. FBI has been notified. 🚨", type: "error" });
          addDiscovery("tried_pentagon");
        } else if (arg.toLowerCase() === "nasa") {
          out.push({ text: "Houston, we have a problem... they've upgraded their firewall.", type: "error" });
        } else {
          out.push({ text: `Attempting to hack ${arg}...`, type: "output" });
          out.push({ text: `Connection refused. ${arg} is too powerful.`, type: "error" });
        }
        break;
      }
      case "clear":
        setLines([]);
        setCmdHistory(prev => [...prev, cmd]);
        return;
      case "date":
        out.push({ text: new Date().toString(), type: "output" });
        break;
      case "uname":
        out.push({ text: "AH-OS 3.14.159 x86_64 Bento/Linux", type: "output" });
        addDiscovery("uname");
        break;
      case "history":
        out.push({ text: cmdHistory.map((c, i) => `  ${i + 1}  ${c}`).join("\n") || "No history yet.", type: "output" });
        break;
      case "secret":
        addDiscovery("secret_cmd");
        out.push({ text: "🔮 You triggered the secret command!", type: "success" });
        out.push({ text: "Secrets discovered: " + (discoveries.size + 1) + "/8", type: "success" });
        out.push({ text: "Keep exploring. Try: cat /home/alex/.hidden, hack mainframe, cd /secret", type: "output" });
        break;
      case "sudo":
        out.push({ text: "alex is not in the sudoers file. This incident will be reported. 😠", type: "error" });
        addDiscovery("tried_sudo");
        break;
      case "rm":
        out.push({ text: "Permission denied. This is a read-only terminal (nice try though).", type: "error" });
        break;
      case "exit":
        onClose();
        return;
      default:
        out.push({ text: `${name}: command not found. Type 'help' for available commands.`, type: "error" });
    }

    setLines(prev => [...prev, ...out]);
    setCmdHistory(prev => [...prev, cmd]);
    setHistoryIdx(-1);
  }, [cwd, cmdHistory, discoveries, addDiscovery, onClose]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [lines]);

  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 100);
    return () => clearTimeout(t);
  }, []);

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      exec(input);
      setInput("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const idx = historyIdx < 0 ? cmdHistory.length - 1 : Math.max(0, historyIdx - 1);
      setHistoryIdx(idx);
      setInput(cmdHistory[idx]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIdx < 0) return;
      const idx = historyIdx + 1;
      if (idx >= cmdHistory.length) { setHistoryIdx(-1); setInput(""); }
      else { setHistoryIdx(idx); setInput(cmdHistory[idx]); }
    }
  };

  const lineColor = (type: Line["type"]) => {
    switch (type) {
      case "input": return "text-green-400";
      case "error": return "text-red-400";
      case "success": return "text-emerald-300";
      case "ascii": return "text-green-500/70";
      default: return "text-gray-300";
    }
  };

  return (
    <GameOverlay title="Terminal Hacker" onClose={onClose}>
      <div
        className="w-full h-full bg-black p-4 font-mono text-sm overflow-hidden flex flex-col cursor-text"
        onClick={() => inputRef.current?.focus()}
      >
        <div className="absolute top-14 right-4 text-[10px] text-green-500/40">
          Discoveries: {discoveries.size}/8
        </div>
        <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin space-y-0.5">
          {lines.map((line, i) => (
            <pre
              key={i}
              className={`whitespace-pre-wrap break-all ${lineColor(line.type)} ${
                line.type === "ascii" ? "text-[8px] sm:text-[10px] leading-tight" : "text-xs sm:text-sm"
              }`}
            >
              {line.text}
            </pre>
          ))}
          <div className="flex items-center text-green-400 text-xs sm:text-sm">
            <span className="shrink-0">alex@ah:{cwd}$&nbsp;</span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              className="flex-1 bg-transparent outline-none text-green-400 caret-green-400"
              autoFocus
              spellCheck={false}
              autoComplete="off"
            />
          </div>
        </div>
      </div>
    </GameOverlay>
  );
}
