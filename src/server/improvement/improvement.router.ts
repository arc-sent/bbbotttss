import { Router } from "express";
import { ImprovementController } from "./improvement.controller";
import { ImprovementService } from "./improvement.service";

const router = Router();
const service = new ImprovementService();
const controller = new ImprovementController(service);

router.put('/gain/:userId', (req, res) => {
    controller.gain(req, res);
})

router.put('/autoClick/:userId', (req, res) => {
    controller.autoClick(req, res);
})

router.put('/luckClick/:userId', (req, res) => {
    controller.luckClick(req, res);
})

export const ImprovementRouter = router;