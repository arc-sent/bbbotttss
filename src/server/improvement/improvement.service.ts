import prisma from "../prisma";

export class ImprovementService {
    private prisma;

    constructor() {
        this.prisma = prisma;
    }

    private getClickUpgradePrice(level: number, basePrice: number, multiplier: number) {
        return Math.round(basePrice * Math.pow(multiplier, level - 1));
    }

    async gain(id: string) {

        const user = await this.prisma.userBot.findFirst({
            where: { id: id },
            select: { coin: true, hitClick: true }
        });

        if (!user) {
            return { status: 404, message: 'Пользователь не найден' };
        }

        if (user.hitClick === 60) {
            return { status: 201, message: "Улучшение уже максимальное!" };
        }

        const upgradePice = this.getClickUpgradePrice(user.hitClick, 200, 1.15)

        if (user.coin < upgradePice) {
            return { status: 403, message: "Недостаточно средств" }
        }

        const updateGain = await this.prisma.userBot.update({
            where: { id: id },
            data: {
                hitClick: { increment: 1 },
                coin: { decrement: upgradePice }
            }
        });

        if (!updateGain) {
            return { status: 500, message: 'Произошла внутренняя ошибка сервера при обновлении пользователя' };
        }

        return {
            hitClick: updateGain.hitClick,
            nextUpgradePrice: this.getClickUpgradePrice(updateGain.hitClick + 1, 200, 1.15),
            coin: updateGain.coin
        }
    }

    async autoClick(id: string) {
        const user = await this.prisma.userBot.findFirst({
            where: { id: id },
            select: { coin: true, autoClick: true }
        });

        if (!user) {
            return { status: 404, message: 'Пользователь не найден' };
        }

        if (user.autoClick === 14) {
            return { status: 201, message: "Улучшение уже максимальное!" };
        }

        const upgradePice = this.getClickUpgradePrice(user.autoClick, 3000, 1.5)

        if (user.coin < upgradePice) {
            return { status: 403, message: "Недостаточно средств" }
        }

        const updateautoClick = await this.prisma.userBot.update({
            where: { id: id },
            data: {
                autoClick: { increment: 1 },
                coin: { decrement: upgradePice }
            }
        });

        if (!updateautoClick) {
            return { status: 500, message: 'Произошла внутренняя ошибка сервера при обновлении пользователя' };
        }

        return {
            hitClick: updateautoClick.hitClick,
            autoClick: updateautoClick.autoClick,
            nextUpgradePrice: this.getClickUpgradePrice(updateautoClick.autoClick + 1, 3000, 1.5),
            coin: updateautoClick.coin
        }
    }

    async luckClick(id: string) {
        const user = await this.prisma.userBot.findFirst({
            where: { id: id },
            select: { coin: true, luckClick: true }
        });

        if (!user) {
            return { status: 404, message: 'Пользователь не найден' };
        }

        if (user.luckClick === 50) {
            return { status: 201, message: "Улучшение уже максимальное!" };
        }

        const upgradePice = this.getClickUpgradePrice(user.luckClick, 400, 1.15)

        if (user.coin < upgradePice) {
            return { status: 403, message: "Недостаточно средств" }
        }

        const updateluckClick = await this.prisma.userBot.update({
            where: { id: id },
            data: {
                luckClick: { increment: 1 },
                coin: { decrement: upgradePice }
            }
        });

        if (!updateluckClick) {
            return { status: 500, message: 'Произошла внутренняя ошибка сервера при обновлении пользователя' };
        }

        return {
            hitClick: updateluckClick.hitClick,
            luckClick: updateluckClick.luckClick,
            nextUpgradePrice: this.getClickUpgradePrice(user.luckClick + 1, 400, 1.15),
            coin: updateluckClick.coin
        }
    }
}