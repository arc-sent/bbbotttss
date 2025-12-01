import { Request, Response } from "express";
import { StatistickService } from "./statistics.service";

export class StatistickController {

    private service: StatistickService;

    constructor(service: StatistickService) {
        this.service = service
    }

    async users(req: Request, res: Response) {
        try {
            // const id = req.params.userId;

            // if (!id) {
            //     throw new Error('Ошибка в получении айди');
            // }

            // if (!/^\d+$/.test(id)) {
            //     throw new Error("Ваш айди должен быть числом")
            // }

            const reqService = await this.service.users()

            res.status(200).json({
                claim: reqService.claim, 
                mine: reqService.mine, 
                reward: reqService.reward, 
                barBuffer: reqService.barBuffer,
                lineBuffer: reqService.lineBuffer
            });
        } catch (err) {
            if (err instanceof Error) {
                res.status(400).json({ message: err.message })
            } else {
                res.status(400).json({ message: `Invalid err: ${err}` })
            }
        }

    }
}