import { Router } from "express";
import { db, analysesTable } from "@workspace/db";
import { eq, desc, count, sql } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";
import type { JwtPayload } from "../middlewares/auth";

const router = Router();

router.get("/summary", requireAuth, async (req, res) => {
  const { userId } = (req as typeof req & { user: JwtPayload }).user;

  const [
    allAnalyses,
    riskCounts,
    recentAnalyses,
  ] = await Promise.all([
    db.select({ severity: analysesTable.severity }).from(analysesTable).where(eq(analysesTable.userId, userId)),
    db
      .select({ riskLevel: analysesTable.riskLevel, cnt: count() })
      .from(analysesTable)
      .where(eq(analysesTable.userId, userId))
      .groupBy(analysesTable.riskLevel),
    db
      .select()
      .from(analysesTable)
      .where(eq(analysesTable.userId, userId))
      .orderBy(desc(analysesTable.createdAt))
      .limit(5),
  ]);

  const totalAnalyses = allAnalyses.length;
  const avgSeverity = totalAnalyses > 0
    ? allAnalyses.reduce((sum, a) => sum + a.severity, 0) / totalAnalyses
    : 0;

  const riskMap = Object.fromEntries(riskCounts.map((r) => [r.riskLevel, Number(r.cnt)]));

  const severityBuckets = [
    { range: "0-20", count: allAnalyses.filter((a) => a.severity <= 20).length },
    { range: "21-40", count: allAnalyses.filter((a) => a.severity > 20 && a.severity <= 40).length },
    { range: "41-60", count: allAnalyses.filter((a) => a.severity > 40 && a.severity <= 60).length },
    { range: "61-80", count: allAnalyses.filter((a) => a.severity > 60 && a.severity <= 80).length },
    { range: "81-100", count: allAnalyses.filter((a) => a.severity > 80).length },
  ];

  // Monthly counts from DB
  const monthlyRows = await db
    .select({
      month: sql<string>`to_char(${analysesTable.createdAt}, 'Mon')`,
      count: count(),
    })
    .from(analysesTable)
    .where(eq(analysesTable.userId, userId))
    .groupBy(sql`to_char(${analysesTable.createdAt}, 'Mon'), date_trunc('month', ${analysesTable.createdAt})`)
    .orderBy(sql`date_trunc('month', ${analysesTable.createdAt})`);

  res.json({
    totalAnalyses,
    highRiskCount: riskMap["HIGH"] ?? 0,
    mediumRiskCount: riskMap["MEDIUM"] ?? 0,
    lowRiskCount: riskMap["LOW"] ?? 0,
    avgSeverity: Math.round(avgSeverity),
    recentAnalyses,
    severityDistribution: severityBuckets,
    monthlyAnalyses: monthlyRows.map((r) => ({ month: r.month, count: Number(r.count) })),
  });
});

router.get("/alerts", requireAuth, async (req, res) => {
  const { userId } = (req as typeof req & { user: JwtPayload }).user;

  const alerts = await db
    .select({
      id: analysesTable.id,
      cropName: analysesTable.cropName,
      diseaseName: analysesTable.diseaseName,
      severity: analysesTable.severity,
      riskLevel: analysesTable.riskLevel,
      createdAt: analysesTable.createdAt,
    })
    .from(analysesTable)
    .where(eq(analysesTable.userId, userId))
    .orderBy(desc(analysesTable.severity))
    .limit(10);

  res.json(alerts);
});

export default router;
