export const DEFAULT_SECURITY_DEDUCTIONS = {
  critical: 25,
  high: 15,
  medium: 5,
  low: 2,
} as const;

export type EnforcementMode = "warn" | "block";

export type EnforcementChannel = "secrets" | "sast" | "dependency";

export const DEFAULT_ENFORCEMENT: Record<EnforcementChannel, EnforcementMode> = {
  secrets: "warn",
  sast: "warn",
  dependency: "warn",
};

export const DEFAULT_SECURITY_CONFIG = {
  secrets_scan: true,
  sast_scan: true,
  dependency_scan: true,
  enforcement: { ...DEFAULT_ENFORCEMENT },
  scoring: {
    deductions: { ...DEFAULT_SECURITY_DEDUCTIONS },
    floor: 0,
  },
};

export type SecurityConfig = {
  secrets_scan: boolean;
  sast_scan: boolean;
  dependency_scan: boolean;
  enforcement: Record<EnforcementChannel, EnforcementMode>;
  scoring: {
    deductions: {
      critical: number;
      high: number;
      medium: number;
      low: number;
    };
    floor: number;
  };
};

export function parseSecurityConfig(raw: unknown): SecurityConfig {
  const security =
    raw && typeof raw === "object" && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};
  const scoring =
    security.scoring && typeof security.scoring === "object" && !Array.isArray(security.scoring)
      ? (security.scoring as Record<string, unknown>)
      : {};
  const deductions =
    scoring.deductions &&
    typeof scoring.deductions === "object" &&
    !Array.isArray(scoring.deductions)
      ? (scoring.deductions as Record<string, unknown>)
      : {};
  const enforcementRaw =
    security.enforcement &&
    typeof security.enforcement === "object" &&
    !Array.isArray(security.enforcement)
      ? (security.enforcement as Record<string, unknown>)
      : {};
  const legacyMode = security.mode === "block" ? "block" : "warn";

  return {
    secrets_scan: security.secrets_scan !== false,
    sast_scan: security.sast_scan !== false,
    dependency_scan: security.dependency_scan !== false,
    enforcement: {
      secrets: parseMode(enforcementRaw.secrets, legacyMode),
      sast: parseMode(enforcementRaw.sast, legacyMode),
      dependency: parseMode(enforcementRaw.dependency, legacyMode),
    },
    scoring: {
      deductions: {
        critical: num(deductions.critical, DEFAULT_SECURITY_DEDUCTIONS.critical),
        high: num(deductions.high, DEFAULT_SECURITY_DEDUCTIONS.high),
        medium: num(deductions.medium, DEFAULT_SECURITY_DEDUCTIONS.medium),
        low: num(deductions.low, DEFAULT_SECURITY_DEDUCTIONS.low),
      },
      floor: num(scoring.floor, DEFAULT_SECURITY_CONFIG.scoring.floor),
    },
  };
}

export function securityConfigToSettingValue(config: SecurityConfig): Record<string, unknown> {
  return {
    secrets_scan: config.secrets_scan,
    sast_scan: config.sast_scan,
    dependency_scan: config.dependency_scan,
    enforcement: { ...config.enforcement },
    scoring: {
      deductions: { ...config.scoring.deductions },
      floor: config.scoring.floor,
    },
  };
}

function parseMode(value: unknown, fallback: EnforcementMode): EnforcementMode {
  return value === "block" ? "block" : value === "warn" ? "warn" : fallback;
}

function num(value: unknown, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(0, Math.round(parsed)) : fallback;
}
