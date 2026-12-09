"""Zero-token checkpoint logger for Antigravity PostToolUse and Stop hooks."""

from __future__ import annotations

from datetime import datetime
import json
from pathlib import Path
import subprocess
import sys
from typing import Any

READ_ONLY_TOOLS = frozenset(
    {
        "read_file",
        "view_file",
        "view_file_outline",
        "view_code_item",
        "grep_search",
        "find_by_name",
        "list_dir",
        "list_resources",
        "search_web",
        "update_focus",
        "update_steps",
        "ask_question",
        "manage_task",
        "manage_subagents",
        "list_plugin_accounts",
        "search_marketplace",
    }
)
MAX_RECENT_STEPS = 12
MAX_ARG_PREVIEW = 100
MAX_PATCH_BYTES = 256_000


def read_stdin_json() -> dict[str, Any]:
    """Parse JSON payload from stdin, returning an empty dict on blank or invalid input."""
    raw = sys.stdin.buffer.read().decode("utf-8", errors="replace").strip()
    if not raw:
        return {}
    try:
        data = json.loads(raw)
        return data if isinstance(data, dict) else {}
    except json.JSONDecodeError:
        return {}


def run_git(project_root: Path, *args: str) -> str:
    """Run a read-only git command with UTF-8 path output and return trimmed stdout."""
    try:
        result = subprocess.run(
            ["git", "-c", "core.quotePath=false", "-C", str(project_root), *args],
            capture_output=True,
            timeout=4,
            check=False,
        )
    except (OSError, subprocess.SubprocessError):
        return ""
    if result.returncode != 0:
        return ""
    return result.stdout.decode("utf-8", errors="replace").strip()


def truncate(text: str, limit: int) -> str:
    """Collapse newlines and truncate long text with an ellipsis."""
    cleaned = " ".join(text.split())
    if len(cleaned) <= limit:
        return cleaned
    return f"{cleaned[: limit - 1]}..."


def format_tool_summary(tool_call: dict[str, Any]) -> str:
    """Build a compact single-line label for a tool call and its primary target."""
    name = str(tool_call.get("name") or "").strip()
    if not name:
        return ""
    args = tool_call.get("args")
    if not isinstance(args, dict):
        return name
    for key in ("Path", "TargetFile", "path", "CommandLine", "command", "Query"):
        value = args.get(key)
        if isinstance(value, str) and value.strip():
            return f"{name}({truncate(value, MAX_ARG_PREVIEW)})"
    return name


def load_state(state_path: Path) -> dict[str, Any]:
    """Load persisted checkpoint state from disk."""
    if not state_path.exists():
        return {}
    try:
        data = json.loads(state_path.read_text(encoding="utf-8", errors="replace"))
        return data if isinstance(data, dict) else {}
    except (OSError, json.JSONDecodeError):
        return {}


def refresh_git_snapshot(project_root: Path, ai_dir: Path, state: dict[str, Any]) -> None:
    """Capture git status, diff stat, and an uncommitted patch backup in .ai/."""
    status_short = run_git(project_root, "status", "--short")
    diff_stat = run_git(project_root, "diff", "--stat")
    diff_full = run_git(project_root, "diff")

    patch_path = ai_dir / "last_unfinished.patch"
    if diff_full:
        encoded = diff_full.encode("utf-8", errors="replace")
        if len(encoded) > MAX_PATCH_BYTES:
            diff_preview = encoded[:MAX_PATCH_BYTES].decode("utf-8", errors="replace")
            patch_text = f"{diff_preview}\n\n# [truncated after {MAX_PATCH_BYTES} bytes]\n"
        else:
            patch_text = diff_full + "\n"
        patch_path.write_text(patch_text, encoding="utf-8")
    elif patch_path.exists():
        patch_path.unlink()

    state["last_git_status"] = status_short
    state["last_diff_stat"] = diff_stat
    state["has_git_snapshot"] = True


def render_crash_log(state: dict[str, Any], has_patch: bool) -> str:
    """Format the compact human- and agent-readable .ai/CRASH_LOG.md document."""
    lines = [
        "# CRASH_LOG.md — Авто-чекпоинт («чёрный ящик» Antigravity)",
        "",
        f"- **Обновлено:** {state.get('updated_at', '-')}",
        f"- **Последнее событие:** `{state.get('last_event', '-')}`",
        f"- **Причина остановки (`Stop`):** `{state.get('termination_reason', '-')}`",
    ]
    if state.get("error"):
        lines.append(f"- **Ошибка:** `{truncate(str(state['error']), 220)}`")
    if state.get("model_name"):
        lines.append(f"- **Модель:** `{state['model_name']}`")
    if state.get("last_user_input"):
        lines.append(f"- **Последний промпт:** {truncate(str(state['last_user_input']), 300)}")
    lines.append(f"- **Патч незакоммиченных правок:** `{'.ai/last_unfinished.patch' if has_patch else 'нет diff'}`")

    recent_steps = state.get("recent_steps") or []
    lines.extend(["", "## Последние шаги"])
    if recent_steps:
        lines.extend(f"- {item}" for item in recent_steps)
    else:
        lines.append("- Пока нет шагов.")

    git_status = state.get("last_git_status") or ""
    lines.extend(["", "## git status --short", "```text", git_status or "(clean)", "```"])

    diff_stat = state.get("last_diff_stat") or ""
    if diff_stat:
        lines.extend(["", "## git diff --stat", "```text", diff_stat, "```"])

    lines.append("")
    return "\n".join(lines)


def update_checkpoint(payload: dict[str, Any]) -> None:
    """Update checkpoint state and .ai/CRASH_LOG.md from hook stdin payload."""
    project_root = Path(__file__).resolve().parents[2]
    ai_dir = project_root / ".ai"
    ai_dir.mkdir(parents=True, exist_ok=True)

    state_path = ai_dir / ".checkpoint_state.json"
    state = load_state(state_path)

    now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    hook_event = str(payload.get("hookEventName") or "unknown")
    tool_call = payload.get("toolCall") if isinstance(payload.get("toolCall"), dict) else {}
    tool_name = str(tool_call.get("name") or "")
    step_idx = payload.get("stepIdx")

    state["updated_at"] = now
    state["last_event"] = hook_event
    if payload.get("modelName"):
        state["model_name"] = str(payload["modelName"])
    if payload.get("lastUserInput"):
        state["last_user_input"] = str(payload["lastUserInput"])

    if hook_event == "Stop":
        state["termination_reason"] = str(payload.get("terminationReason") or "UNKNOWN")
        state["error"] = str(payload.get("error") or "")
    else:
        state["termination_reason"] = "IN_PROGRESS"
        state["error"] = str(payload.get("error") or "")

    summary = format_tool_summary(tool_call)
    if summary:
        prefix = f"[{now}] step={step_idx if step_idx is not None else '?'}"
        entry = f"{prefix} `{summary}`"
        if payload.get("error"):
            entry += f" -> ERR: `{truncate(str(payload['error']), 120)}`"
        recent = list(state.get("recent_steps") or [])
        recent.append(entry)
        state["recent_steps"] = recent[-MAX_RECENT_STEPS:]
    elif hook_event == "Stop":
        recent = list(state.get("recent_steps") or [])
        recent.append(f"[{now}] `Stop` reason=`{state['termination_reason']}`")
        state["recent_steps"] = recent[-MAX_RECENT_STEPS:]

    should_refresh_git = (
        hook_event == "Stop"
        or not state.get("has_git_snapshot")
        or tool_name not in READ_ONLY_TOOLS
    )
    if should_refresh_git:
        refresh_git_snapshot(project_root, ai_dir, state)

    state_path.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")
    has_patch = (ai_dir / "last_unfinished.patch").exists()
    crash_log = render_crash_log(state, has_patch=has_patch)
    (ai_dir / "CRASH_LOG.md").write_text(crash_log, encoding="utf-8")


def main() -> None:
    """Entry point: record checkpoint safely and emit the hook JSON response."""
    payload = read_stdin_json()
    hook_event = str(payload.get("hookEventName") or "")
    try:
        if payload:
            update_checkpoint(payload)
    except Exception as exc:  # Hook must never break the agent loop.
        sys.stderr.write(f"checkpoint hook error: {exc}\n")

    response = {"decision": "allow"} if hook_event == "Stop" else {}
    sys.stdout.buffer.write((json.dumps(response) + "\n").encode("utf-8"))


if __name__ == "__main__":
    main()
