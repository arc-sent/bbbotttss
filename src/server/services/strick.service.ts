import prisma from "../prisma";

export class StrickService {
    private prisma;

    constructor() {
        this.prisma = prisma
    }

    async POST(id: string) {
        try {
            const user = await this.prisma.userBot.findFirst({ where: { id: id } });


            if (!user) {
                return { message: 'Пользователь не найден', status: 404 }
            }

            const today = new Date();
            let newStreak = 1;

            if (user.lastVisit && user.lastVisit.toDateString() === today.toDateString()) {
                return { message: "Пользователь уже получил награду за стрик", status: 409 };
            }

            if (user.lastVisit) {
                const yesterday = new Date(user.lastVisit);
                yesterday.setDate(yesterday.getDate() + 1);

                if (yesterday.toDateString() === today.toDateString()) {
                    newStreak = user.strick + 1;

                    if (newStreak > 100) {
                        newStreak = 1;
                    }
                }
            }

            const userType = user.premium ? 'premium' : 'user'

            const reward = await this.prisma.reward.findFirst({
                where: {
                    day: newStreak,
                    type: userType
                }
            });

            if (!reward) {
                return { message: 'Награда за этот день не найдена', status: 404 }
            }

            const caseUpdate: any = {};
            if (reward.item) {
                if (typeof reward.item === 'string' && reward.item.startsWith('{')) {
                    const parse = JSON.parse(reward.item);
                    const days = parse.days;

                    let expiryTime;
                    if (user.premium && user.premiumTime && user.premiumTime.getTime() > Date.now()) {
                        expiryTime = new Date(user.premiumTime.getTime() + days * 24 * 60 * 60 * 1000);
                    } else {
                        expiryTime = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
                    }

                    const updateUser = await this.prisma.userBot.update({
                        where: { id: id },
                        data: {
                            strick: newStreak,
                            lastVisit: today,
                            premium: true,
                            premiumTime: expiryTime,
                            coin: user.coin + reward.coins,
                            caseEveryDay: user.caseEveryDay + 1
                        }
                    });

                    return { ...reward, item: parse, status: 200 };
                } else {
                    switch (reward.item) {
                        case 'Bronze':
                            caseUpdate.caseBronza = user.caseBronza + 1;
                            break;
                        case 'Silver':
                            caseUpdate.caseSilver = user.caseSilver + 1;
                            break;
                        case 'Gold':
                            caseUpdate.caseGold = user.caseGold + 1;
                            break;
                        case 'Platinum':
                            caseUpdate.casePlatinum = user.casePlatinum + 1;
                            break;
                        case 'Mystery':
                            caseUpdate.caseMystery = user.caseMystery + 1;
                            break;
                    }

                    const updatedUser = await this.prisma.userBot.update({
                        where: { id: id },
                        data: {
                            strick: newStreak,
                            lastVisit: today,
                            coin: user.coin + reward.coins,
                            caseEveryDay: user.caseEveryDay + 1,
                            ...caseUpdate
                        }
                    });

                    return { ...reward, status: 200 };
                }
            } else {
                const updatedUser = await this.prisma.userBot.update({
                    where: { id: id },
                    data: {
                        strick: newStreak,
                        lastVisit: today,
                        coin: user.coin + reward.coins,
                        caseEveryDay: user.caseEveryDay + 1
                    }
                });

                return { ...reward, status: 200 };
            }

        } catch (err) {
            if (err instanceof Error) {
                return { message: `Error: ${err.message}`, status: 400 }
            } else {
                return { message: `Invalid Error: ${err}`, status: 400 }
            }
        }
    }

    async GET(id: string, page: number) {
        try {
            const user = await this.prisma.userBot.findFirst({
                where: { id: id }
            });

            if (!user) {
                return { message: 'Пользователь не найден', status: 404 }
            }

            const skip = (page - 1) * 10;

            const userType = user.premium ? 'premium' : 'user'

            const rewards = await this.prisma.reward.findMany({
                skip,
                take: 10,
                where: {
                    type: userType
                }
            });

            return rewards
        } catch (err) {
            if (err instanceof Error) {
                return { message: `Error: ${err.message}`, status: 400 }
            } else {
                return { message: `Invalid Error: ${err}`, status: 400 }
            }
        }
    }
}