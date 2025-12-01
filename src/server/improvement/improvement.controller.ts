import { Request, Response } from "express";
import { ImprovementService } from "./improvement.service";

export class ImprovementController {

    private service: ImprovementService;

    constructor(service: ImprovementService) {
        this.service = service
    }

    async gain(req: Request, res: Response) {
        try {
            const id = req.params.userId;

            if (!id) {
                throw new Error('Ошибка в получении айди');
            }

            if (!/^\d+$/.test(id)) {
                throw new Error("Ваш айди должен быть числом")
            }

            const reqService = await this.service.gain(id)

            if (reqService.status === 404) {
                return res.status(404).json({ message: reqService.message })
            }

            if (reqService.status === 403) {
                return res.status(403).json({ message: reqService.message })
            }

            if (reqService.status === 500) {
                return res.status(500).json({ message: reqService.message })
            }

            if (reqService.status === 201) {
                return res.status(201).json({ message: reqService.message })
            }

            res.status(200).json({ hitClick: reqService.hitClick, nextUpgradePrice: reqService.nextUpgradePrice, coin: reqService.coin })
        } catch (err) {
            if (err instanceof Error) {
                res.status(400).json({ message: err.message })
            } else {
                res.status(400).json({ message: `Invalid err: ${err}` })
            }
        }

    }

    async autoClick(req: Request, res: Response) {
        try {
            const id = req.params.userId;

            if (!id) {
                throw new Error('Ошибка в получении айди');
            }

            if (!/^\d+$/.test(id)) {
                throw new Error("Ваш айди должен быть числом")
            }

            const reqService = await this.service.autoClick(id)

            if (reqService.status === 404) {
                return res.status(404).json({ message: reqService.message })
            }

            if (reqService.status === 403) {
                return res.status(403).json({ message: reqService.message })
            }

            if (reqService.status === 500) {
                return res.status(500).json({ message: reqService.message })
            }

            if (reqService.status === 201) {
                return res.status(201).json({ message: reqService.message })
            }

            res.status(200).json({ autoClick: reqService.autoClick, nextUpgradePrice: reqService.nextUpgradePrice, coin: reqService.coin, hitClick: reqService.hitClick })
        } catch (err) {
            if (err instanceof Error) {
                res.status(400).json({ message: err.message })
            } else {
                res.status(400).json({ message: `Invalid err: ${err}` })
            }
        }

    }

    async luckClick(req: Request, res: Response) {
        try {
            const id = req.params.userId;

            if (!id) {
                throw new Error('Ошибка в получении айди');
            }

            if (!/^\d+$/.test(id)) {
                throw new Error("Ваш айди должен быть числом")
            }

            const reqService = await this.service.luckClick(id)

            if (reqService.status === 404) {
                return res.status(404).json({ message: reqService.message })
            }

            if (reqService.status === 403) {
                return res.status(403).json({ message: reqService.message })
            }

            if (reqService.status === 500) {
                return res.status(500).json({ message: reqService.message })
            }

            if (reqService.status === 201) {
                return res.status(201).json({ message: reqService.message })
            }

            res.status(200).json({ luckClick: reqService.luckClick, nextUpgradePrice: reqService.nextUpgradePrice, coin: reqService.coin, hitClick: reqService.hitClick })
        } catch (err) {
            if (err instanceof Error) {
                res.status(400).json({ message: err.message })
            } else {
                res.status(400).json({ message: `Invalid err: ${err}` })
            }
        }

    }
}