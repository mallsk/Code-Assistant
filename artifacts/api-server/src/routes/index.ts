import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import analysisRouter from "./analysis";
import weatherRouter from "./weather";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/analysis", analysisRouter);
router.use("/weather", weatherRouter);
router.use("/dashboard", dashboardRouter);

export default router;
