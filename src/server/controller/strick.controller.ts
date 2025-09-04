
import { Request, Response } from "express";
import { StrickService } from "../services/strick.service";

export class StrickController {
    constructor(
        private service: StrickService
    ) { }

    async POST(req: Request, res: Response) {
        const id = req.params.userId;

        const resService = await this.service.POST(id)

        console.log(resService);

        if (resService.status === 404) {
            return res.status(404).json({ message: resService.message })
        }

        if (resService.status === 409) {
            return res.status(409).json({ message: resService.message })
        }

        if (resService.status === 400) {
            return res.status(400).json({ message: resService.message })
        }

        return res.status(200).json({ message: resService })
    }

    async GET(req: Request, res: Response) {

        const page = parseInt(req.query.page as string) || 1;
        const id = req.params.userId;

        const resService = await this.service.GET(id, page)

        if (resService.status === 404) {
            res.status(404).json({ message: resService.message })
        }

        if (resService.status === 400) {
            res.status(400).json({ message: resService.message })
        }

        res.status(200).json({ message: resService })
    }
}