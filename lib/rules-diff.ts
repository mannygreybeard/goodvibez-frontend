export type DiffLineType = "unchanged" | "added" | "removed";

export interface DiffLine {
  type: DiffLineType;
  content: string;
}

export function formatRulesJson(rules: Record<string, unknown>): string {
  return `${JSON.stringify(rules, null, 2)}\n`;
}

/** Unified line diff from base (active) to compare (reviewed). */
export function diffJsonLines(base: string, compare: string): DiffLine[] {
  const baseLines = base.replace(/\n$/, "").split("\n");
  const compareLines = compare.replace(/\n$/, "").split("\n");
  const lcs = buildLcsTable(baseLines, compareLines);
  return backtrackDiff(baseLines, compareLines, lcs);
}

function buildLcsTable(a: string[], b: string[]): number[][] {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const dp = Array.from({ length: rows }, () => Array<number>(cols).fill(0));

  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  return dp;
}

function backtrackDiff(a: string[], b: string[], dp: number[][]): DiffLine[] {
  const result: DiffLine[] = [];
  let i = a.length;
  let j = b.length;

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1]) {
      result.push({ type: "unchanged", content: a[i - 1] });
      i -= 1;
      j -= 1;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      result.push({ type: "added", content: b[j - 1] });
      j -= 1;
    } else {
      result.push({ type: "removed", content: a[i - 1] });
      i -= 1;
    }
  }

  return result.reverse();
}

export function countDiffLines(lines: DiffLine[]): { added: number; removed: number } {
  return lines.reduce(
    (counts, line) => {
      if (line.type === "added") counts.added += 1;
      if (line.type === "removed") counts.removed += 1;
      return counts;
    },
    { added: 0, removed: 0 },
  );
}
