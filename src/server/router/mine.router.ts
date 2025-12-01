import { Router } from "express";
import { MineService } from "../services/mine.service";
import { MineController } from "../controller/mine.controller";

const router = Router();
const service = new MineService();
const controller = new MineController(service);

router.get('/:userId', (req, res) => {
    controller.GET(req, res);
});

router.put('/:userId', (req, res) => {
    controller.PUT(req, res);
});

router.put('/click/:userId', (req, res) => {
    controller.CLICK(req, res);
});

router.put('/autoClick/:userId', (req, res) => {
    controller.startClaim(req, res);
})

router.put('/reward/:userId', (req, res) => {
    controller.getIcome(req, res);
})

export const MineRouter = router;