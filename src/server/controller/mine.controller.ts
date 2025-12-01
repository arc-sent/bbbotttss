import { MineService } from "../services/mine.service";
import { PaymentsService } from "../services/payments.service";
import { Request, Response } from "express";


export class MineController {
    private service

    constructor(service: MineService) {
        this.service = service
    }


    async GET(req: Request, res: Response) {
        try {
            const id = req.params.userId;

            if (!id) {
                throw new Error('Ошибка в получении айди');
            }

            if (!/^\d+$/.test(id)) {
                throw new Error("Ваш айди должен быть числом")
            }

            const reqService = await this.service.GET(id);

            if (reqService.status === 404) {
                return res.status(404).json(reqService.message)
            }


            res.status(200).json({ message: reqService.message })
        } catch (err) {
            if (err instanceof Error) {
                res.status(400).json({ message: err.message })
            } else {
                res.status(400).json({ message: `Invalid err: ${err}` })
            }
        }
    }

    async PUT(req: Request, res: Response) {
        try {
            const body = req.body;
            const id = req.params.userId;

            if (!id) {
                throw new Error('Ошибка в получении айди');
            }

            if (!/^\d+$/.test(id)) {
                throw new Error("Ваш айди должен быть числом")
            }
            const reqService = await this.service.PUT(id, body);

            if (reqService.status === 400) {
                throw new Error(JSON.stringify(reqService.message));
            }

            res.status(200).json(reqService)
        } catch (err) {
            if (err instanceof Error) {
                res.status(400).json({ message: err.message })
            } else {
                res.status(400).json({ message: `Invalid err: ${err}` })
            }
        }
    }

    async CLICK(req: Request, res: Response) {
        try {
            const body = req.body;
            const id = req.params.userId;

            if (!id) {
                throw new Error('Ошибка в получении айди');
            }

            if (!/^\d+$/.test(id)) {
                throw new Error("Ваш айди должен быть числом")
            }

            if (!('count' in body)) {
                throw new Error('Отсувтует поле count')
            }

            const reqService = await this.service.CLICK(id, body.count);

            if (reqService.status === 404) {
                return res.status(404).json(reqService.message)
            }

            if (reqService.status === 500) {
                return res.status(500).json(reqService.message)
            }

            res.status(200).json(reqService)
        } catch (err) {
            if (err instanceof Error) {
                res.status(400).json({ message: err.message })
            } else {
                res.status(400).json({ message: `Invalid err: ${err}` })
            }
        }
    }

    async startClaim(req: Request, res: Response) {
        try {
            const id = req.params.userId;

            if (!id) {
                throw new Error('Ошибка в получении айди');
            }

            if (!/^\d+$/.test(id)) {
                throw new Error("Ваш айди должен быть числом")
            }

            const reqService = await this.service.startClaim(id);

            if (reqService.status === 404) {
                return res.status(404).json(reqService.message)
            }

            if (reqService.status === 500) {
                return res.status(500).json(reqService.message)
            }

            if (reqService.status === 201) {
                return res.status(201).json({ message: reqService.message })
            }

            res.status(200).json({ message: reqService.message })
        } catch (err) {
            if (err instanceof Error) {
                res.status(400).json({ message: err.message })
            } else {
                res.status(400).json({ message: `Invalid err: ${err}` })
            }
        }
    }

    async getStartClaim(req: Request, res: Response) {
        try {
            const id = req.params.userId;

            if (!id) {
                throw new Error('Ошибка в получении айди');
            }

            if (!/^\d+$/.test(id)) {
                throw new Error("Ваш айди должен быть числом")
            }

            const reqService = await this.service.startClaim(id);

            if (reqService.status === 404) {
                return res.status(404).json(reqService.message)
            }

            if (reqService.status === 500) {
                return res.status(500).json(reqService.message)
            }

            if (reqService.status === 201) {
                return res.status(201).json({ message: reqService.message })
            }

            res.status(200).json({ message: reqService })
        } catch (err) {
            if (err instanceof Error) {
                res.status(400).json({ message: err.message })
            } else {
                res.status(400).json({ message: `Invalid err: ${err}` })
            }
        }
    }

    async getIcome(req: Request, res: Response) {
        try {
            const id = req.params.userId;

            if (!id) {
                throw new Error('Ошибка в получении айди');
            }

            if (!/^\d+$/.test(id)) {
                throw new Error("Ваш айди должен быть числом")
            }

            const reqService = await this.service.getIcome(id);

            if (reqService.status === 404) {
                return res.status(404).json({ message: reqService.message })
            }

            if (reqService.status === 403) {
                return res.status(403).json({ message: reqService.message })
            }

            if (reqService.status === 500) {
                return res.status(500).json({ message: reqService.message })
            }

            if (reqService.status === 400) {
                return res.status(400).json({ message: reqService.message })
            }

            console.log(reqService)

            res.status(200).json({ reward: reqService.reward, coin: reqService.coin, treasure: reqService.treasure, received: reqService.received })
        } catch (err) {
            if (err instanceof Error) {
                res.status(400).json({ message: err.message })
            } else {
                res.status(400).json({ message: `Invalid err: ${err}` })
            }
        }
    }
}