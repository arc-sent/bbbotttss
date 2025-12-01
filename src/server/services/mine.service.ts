import prisma from "../prisma";


interface BodyMine {
    hitClick?: number,
    autoClick?: number,
    luckClick?: number,
}

export class MineService {
    private prisma

    constructor() {
        this.prisma = prisma;
    }

    private getClickUpgradePrice(level: number, basePrice: number, multiplier: number) {
        return Math.round(basePrice * Math.pow(multiplier, level - 1));
    }

    async GET(id: string) {
        const getUser = await this.prisma.userBot.findFirst({
            where: { id },
            select: {
                hitClick: true,
                autoClick: true,
                luckClick: true,
                maxClick: true,
                startClaim: true
            }
        });

        if (!getUser) {
            return { status: 404, message: 'Пользователь не найден' };
        }

        await this.prisma.userBot.update({
            where: { id },
            data: { lastVisitMine: new Date() }
        });

        let gainAmount;
        let autoClickAmount;
        let luckClickAmount;

        if (getUser.hitClick < 60) {
            gainAmount = this.getClickUpgradePrice(getUser.hitClick + 1, 200, 1.15);
        } else {
            gainAmount = true
        }

        if (getUser.autoClick < 14) {
            autoClickAmount = this.getClickUpgradePrice(getUser.autoClick + 1, 3000, 1.5);
        } else {
            autoClickAmount = true
        }

        if (getUser.luckClick < 50) {
            luckClickAmount = this.getClickUpgradePrice(getUser.luckClick, 400, 1.15);
        } else {
            luckClickAmount = true
        }

        console.log({
            hitClick: {
                lvl: getUser.hitClick,
                amount: gainAmount
            },
            autoClick: {
                lvl: getUser.autoClick,
                amount: autoClickAmount
            },
            luckClick: {
                lvl: getUser.luckClick,
                amount: luckClickAmount
            },
        })

        if (!getUser.startClaim) {
            return {
                message: {
                    ...getUser,
                    hitClick: {
                        lvl: getUser.hitClick,
                        amount: gainAmount
                    },
                    autoClick: {
                        lvl: getUser.autoClick,
                        amount: autoClickAmount
                    },
                    luckClick: {
                        lvl: getUser.luckClick,
                        amount: luckClickAmount
                    },
                    reward: false,
                }
            };
        }

        const now = new Date();
        const start = new Date(getUser.startClaim);
        const diffMs = now.getTime() - start.getTime();
        const diffHours = diffMs / (1000 * 60 * 60);

        const canClaim = diffHours >= 24;

        return {
            message: {
                ...getUser,
                hitClick: {
                    lvl: getUser.hitClick,
                    amount: gainAmount
                },
                autoClick: {
                    lvl: getUser.autoClick,
                    amount: autoClickAmount
                },
                luckClick: {
                    lvl: getUser.luckClick,
                    amount: luckClickAmount
                },
                reward: canClaim,
            }
        };
    }

    async PUT(id: string, body: BodyMine) {
        let data: Partial<BodyMine> = {};

        if (body.hitClick !== undefined) data.hitClick = body.hitClick;
        if (body.autoClick !== undefined) data.autoClick = body.autoClick;
        if (body.luckClick !== undefined) data.luckClick = body.luckClick;

        const createData = await this.prisma.userBot.update({
            where: {
                id: id
            },
            data
        });

        if (!createData) {
            return { status: 500, message: "Ошибка при обновлении одного из полей" }
        }

        return createData
    }

    async CLICK(id: string, count: number) {
        const user = await this.prisma.userBot.findUnique({
            where: { id }
        });

        if (!user) {
            return { status: 404, message: 'Пользователь не найден' };
        }

        if (user.maxClick <= 0) {
            return { status: 400, message: 'Достигнут лимит кликов' };
        }

        const realCount = Math.min(count, user.maxClick);

        const updatedUser = await this.prisma.userBot.update({
            where: { id },
            data: {
                maxClick: { decrement: realCount },
                coin: { increment: user.hitClick * realCount }
            }
        });

        return { status: 200, maxClick: updatedUser.maxClick, coin: updatedUser.coin, hitClick: updatedUser.hitClick };
    }

    async startClaim(id: number) {
        const getUser = await this.prisma.userBot.findFirst({
            where: { id: id }
        });

        if (!getUser) {
            return { status: 404, message: 'Ошибка при поске пользователя' }
        }

        const now = Date.now()
        const date = new Date(now)

        const lastClaim = new Date(getUser.startClaim);

        if (
            lastClaim.getFullYear() === date.getFullYear() &&
            lastClaim.getMonth() === date.getMonth() &&
            lastClaim.getDate() === date.getDate()
        ) {
            return { status: 201, message: getUser.startClaim };
        }

        const updateUser = await this.prisma.userBot.update({
            where: { id: id },
            data: {
                startClaim: date
            }
        });

        if (!updateUser) {
            return { status: 500, message: updateUser.startClaim }
        }

        return { message: updateUser.startClaim }
    }

    async getStartClaim(id: number) {
        const getUser = await this.prisma.userBot.findFirst({
            where: { id: id }
        });

        if (!getUser) {
            return { status: 404, message: 'Ошибка при поске пользователя' }
        }

        const now = Date.now()
        const date = new Date(now)

        const lastClaim = new Date(getUser.startClaim);

        if (
            lastClaim.getFullYear() === date.getFullYear() &&
            lastClaim.getMonth() === date.getMonth() &&
            lastClaim.getDate() === date.getDate()
        ) {
            return { status: 201, message: getUser.startClaim };
        }
    }

    async getIcome(id: number) {
        const getUser = await this.prisma.userBot.findUnique({ where: { id: id } });

        if (!getUser) {
            return { status: 404, message: 'Пользователь не найден' };
        }

        if (!getUser.startClaim) {
            return { status: 400, message: 'Добыча не активна' };
        }

        const now = new Date();
        const start = new Date(getUser.startClaim);
        const diffMs = now.getTime() - start.getTime();
        const diffHours = diffMs / (1000 * 60 * 60);

        const canClaim = diffHours >= 24;

        if (!canClaim) {
            return { status: 403, message: 'Еще не прошло 24 часа!' };
        }

        const luckRoll = Math.random() * 100;
        const received = (getUser.autoClick * 25) * 24
        let coinIncrement = received;
        let caseType;
        let treasure;

        if (luckRoll < getUser.luckClick) {
            const rollLuck = Math.random() * 100;

            if (rollLuck < 50) {
                console.log('work caseBronza')
                caseType = 'caseBronza';
                treasure = 'caseBronza'
            } else if (rollLuck < 75) {
                console.log('work caseSilver')
                caseType = 'caseSilver';
                treasure = 'caseSilver'
            } else if (rollLuck < 90) {
                coinIncrement = coinIncrement + 3000
                treasure = 3000
            } else {
                caseType = 'caseGold';
                treasure = 'caseGold'
            }
        }

        const updateData: Record<string, any> = {
            startClaim: null,
            coin: { increment: coinIncrement }
        };

        if (caseType) {
            updateData[caseType] = { increment: 1 };
        }

        const updateUser = await this.prisma.userBot.update({
            where: { id: id },
            data: updateData
        });

        if (!updateUser) {
            return { status: 500, message: 'Произошла внутренняя ошибка сервера при обновлении пользователя' };
        }

        return { reward: false, coin: updateUser.coin, treasure: treasure ?? null, received: received }
    }
}