import { StrickService } from '../services/strick.service';
import { StrickController } from './../controller/strick.controller';
import { Router } from "express";


const router = Router();

const service = new StrickService()
const controller = new StrickController(service)

router.post('/:userId', (req, res) => {
    controller.POST(req, res);
});

router.get('/:userId', (req, res) => {
    controller.GET(req, res);
});

export const StrickRouter = router;