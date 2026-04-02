export type KeywordGroups = Record<string, string[]>;

export const roleKeywordGroups: Record<string, KeywordGroups> = {
  server: {
    communication: ["tell", "notify", "communicate", "inform", "explain", "update"],
    teamwork: ["team", "host", "runner", "kitchen", "manager", "support"],
    standards: ["quality", "fix", "replace", "remake", "correct", "guest"],
    awareness: ["listen", "attention", "detail", "follow", "timing", "urgent"]
  },
  "line-cook": {
    communication: ["tell", "notify", "communicate", "inform", "call", "update"],
    teamwork: ["chef", "expo", "manager", "team", "station", "support"],
    standards: ["refire", "quality", "remake", "86", "cook", "spec"],
    awareness: ["timing", "ticket", "ready", "clean", "organized", "rush"]
  },
  "shift-lead": {
    communication: ["communicate", "clear", "coach", "explain", "direct", "de-escalate"],
    teamwork: ["team", "staff", "manager", "support", "coach", "shift"],
    standards: ["standard", "accountable", "quality", "professional", "follow-through"],
    awareness: ["pace", "floor", "guest", "issue", "priority", "service"]
  }
};

