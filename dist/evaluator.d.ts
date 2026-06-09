export interface AuditItem {
    name: string;
    passed: boolean;
    scoreAwarded: number;
    maxScore: number;
    tip: string;
    roast: string;
}
export interface RoastResult {
    score: number;
    overallRoast: string;
    audits: AuditItem[];
}
export declare function evaluateReadme(content: string): RoastResult;
