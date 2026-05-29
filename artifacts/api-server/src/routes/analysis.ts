import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs/promises";
import { db, analysesTable, usersTable } from "@workspace/db";
import { eq, desc, count, and } from "drizzle-orm";
import { GetAnalysisHistoryQueryParams, GetAnalysisParams } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";
import type { JwtPayload } from "../middlewares/auth";
import { analyzeCropImage } from "../services/gemini.service";
import { getWeatherSnapshot } from "../services/weather.service";
import { assessRisk, generateRecommendations } from "../services/prediction.service";

const router = Router();

const UPLOADS_DIR = path.join(process.cwd(), "uploads");
fs.mkdir(UPLOADS_DIR, { recursive: true }).catch(() => {});

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG, WEBP images are allowed"));
    }
  },
});

router.post("/upload", requireAuth, upload.single("image"), async (req, res) => {
  const { userId } = (req as typeof req & { user: JwtPayload }).user;

  if (!req.file) {
    res.status(400).json({ error: "No image uploaded" });
    return;
  }

  const imageBuffer = await fs.readFile(req.file.path);
  const imageBase64 = imageBuffer.toString("base64");
  const mimeType = req.file.mimetype;

  const city = typeof req.body.city === "string" ? req.body.city : undefined;

  const [diseaseResult, weatherData] = await Promise.all([
    analyzeCropImage(imageBase64, mimeType),
    getWeatherSnapshot(city),
  ]);

  const { risk, prediction } = assessRisk(diseaseResult.severity, weatherData);
  const recommendations = generateRecommendations(
    diseaseResult.diseaseName,
    diseaseResult.severity,
    risk,
    weatherData
  );

  const imageUrl = `/api/analysis/image/${req.file.filename}`;

  const [analysis] = await db
    .insert(analysesTable)
    .values({
      userId,
      cropName: diseaseResult.cropName,
      diseaseName: diseaseResult.diseaseName,
      severity: diseaseResult.severity,
      confidence: diseaseResult.confidence,
      prediction,
      riskLevel: risk,
      imageUrl,
      weatherData: weatherData ?? undefined,
      recommendations,
      symptoms: diseaseResult.symptoms,
      causes: diseaseResult.causes,
    })
    .returning();

  res.status(201).json({
    ...analysis,
    weatherData: analysis.weatherData ?? null,
  });
});

router.get("/image/:filename", (req, res) => {
  const filename = path.basename(req.params.filename);
  const filepath = path.join(UPLOADS_DIR, filename);
  res.sendFile(filepath, (err) => {
    if (err) res.status(404).json({ error: "Image not found" });
  });
});

router.get("/history", requireAuth, async (req, res) => {
  const { userId } = (req as typeof req & { user: JwtPayload }).user;
  const queryParsed = GetAnalysisHistoryQueryParams.safeParse(req.query);
  const page = queryParsed.success ? (queryParsed.data.page ?? 1) : 1;
  const limit = queryParsed.success ? (queryParsed.data.limit ?? 10) : 10;
  const offset = (page - 1) * limit;

  const [rows, [{ value: total }]] = await Promise.all([
    db
      .select()
      .from(analysesTable)
      .where(eq(analysesTable.userId, userId))
      .orderBy(desc(analysesTable.createdAt))
      .limit(limit)
      .offset(offset),
    db.select({ value: count() }).from(analysesTable).where(eq(analysesTable.userId, userId)),
  ]);

  res.json({ analyses: rows, total: Number(total), page, limit });
});

router.get("/:id", requireAuth, async (req, res) => {
  const { userId } = (req as typeof req & { user: JwtPayload }).user;
  const paramsParsed = GetAnalysisParams.safeParse({ id: Number(req.params.id) });
  if (!paramsParsed.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const [analysis] = await db
    .select()
    .from(analysesTable)
    .where(and(eq(analysesTable.id, paramsParsed.data.id), eq(analysesTable.userId, userId)))
    .limit(1);

  if (!analysis) {
    res.status(404).json({ error: "Analysis not found" });
    return;
  }

  res.json(analysis);
});

export default router;
