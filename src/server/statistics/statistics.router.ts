import { Router } from "express";
import { StatistickController } from "./statistics.controller";
import { StatistickService } from "./statistics.service";

const router = Router();
const service = new StatistickService();
const controller = new StatistickController(service);

router.get('', (req, res) => {
    controller.users(req, res);
})

export const StatistickRouter = router;