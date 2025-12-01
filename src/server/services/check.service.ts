import prisma from "../prisma";
import { redis } from "../server";
import axios from "axios";
import { ChartConfiguration } from 'chart.js';
import { ChartJSNodeCanvas } from 'chartjs-node-canvas';
import sharp from 'sharp';
import FormData from "form-data";

export const checkPremium = async () => {
    try {
        const now = new Date();

        console.log(now);

        const result = await prisma.userBot.updateMany({
            where: {
                premium: true,
                premiumTime: {
                    lte: now
                }
            },
            data: {
                premium: false,
                premiumTime: null,
            }
        });

        return { message: '✅ Проверка прошла успешно' }
    } catch (err) {
        if (err instanceof Error) {
            return { message: `❌ Ошибка при обновлении премиумов: ${err.message}` }

        }

        return { message: `❌ Ошибка при обновлении премиумов: ${err}` }
    }
}

export async function deleteUserInteractions() {
    try {
        const BATCH_SIZE = 100;
        let cursor = '0';
        let totalDeleted = 0;
        const startTime = Date.now();

        do {
            const [newCursor, keys] = await redis.scan(
                cursor,
                'MATCH',
                'user-interactions-*',
                'COUNT',
                BATCH_SIZE
            );

            if (keys.length > 0) {
                await redis.del(keys);
                totalDeleted += keys.length;
                console.log(`Удалено ${keys.length} ключей (всего: ${totalDeleted})`);
            }

            cursor = newCursor;

            await new Promise(resolve => setTimeout(resolve, 50));

        } while (cursor !== '0');
        const executionTime = ((Date.now() - startTime) / 1000).toFixed(2);
        const time = new Date().toLocaleTimeString('ru-RU', {
            timeZone: 'Europe/Moscow'
        });
        console.log(`[${time}] Удаление завершено. Всего ключей: ${totalDeleted}, Время: ${executionTime} сек`);

    } catch (error) {
        console.error('Ошибка при удалении:', error);
    }
}

export async function updateTop() {
    try {

        await prisma.$executeRaw`
    WITH ranked AS (
        SELECT id, ROW_NUMBER() OVER (ORDER BY coin DESC) AS rank
        FROM "UserBot"
        WHERE banned = false AND shutdown = false
    )
    UPDATE "UserBot"
    SET top = ranked.rank
    FROM ranked
    WHERE "UserBot".id = ranked.id;
`;


        await prisma.$executeRaw`
    UPDATE "UserBot"
    SET top = 0
    WHERE id NOT IN (
        SELECT id
        FROM "UserBot"
        WHERE banned = false AND shutdown = false
    );
`;


        return { message: '✅Обновление топа прошло успешно' }
    } catch (err) {
        if (err instanceof Error) {
            return { message: `❌ Ошибка при обновлении каждожневного топа: ${err.message}` }

        }

        return { message: `❌ Ошибка при обновлении каждожневного топа: ${err}` }
    }
}

export async function UpdateCountClick() {
    await prisma.userBot.updateMany({
        data: {
            maxClick: 200
        }
    });
}

// export async function updateTop() {
//     const prisma = new PrismaClient();

//     try {
//         await prisma.$executeRaw`
//         WITH ranked AS (
//         SELECT id, ROW_NUMBER() OVER (ORDER BY coin DESC) AS rank
//         FROM "UserBot"
//         )
//         UPDATE "UserBot"
//         SET top = ranked.rank
//         FROM ranked
//         WHERE "UserBot".id = ranked.id;
//       `;
//         return { message: '✅Обновление топа прошло успешно' }
//     } catch (err) {
//         if (err instanceof Error) {
//             return { message: `❌ Ошибка при обновлении каждожневного топа: ${err.message}` }

//         }

//         return { message: `❌ Ошибка при обновлении каждожневного топа: ${err}` }
//     }
// }

export async function deleteChanelsInSearch() {
    try {
        const now = new Date();

        const deletedChannels = await prisma.advertisement.deleteMany({
            where: {
                due: {
                    lte: now
                }
            }
        });

        console.log("deletedChannels", deletedChannels)

        return { message: '✅ Проверка прошла успешно' }
    } catch (err) {
        if (err instanceof Error) {
            return { message: `❌ Ошибка при обновлении премиумов: ${err.message}` }

        }

        return { message: `❌ Ошибка при обновлении премиумов: ${err}` }
    }
}

export const deleteSearchRedis = async () => {
    try {
        const keys = await redis.keys("viewed-*");
        if (keys.length > 0) {

            await redis.del(...keys);
            return { message: `✅ Все списки удалены` }
        } else {
            return { message: `✅ Списков с шаблоном 'viewed-*' не найдено` }
        }
    } catch (err) {
        if (err instanceof Error) {
            return { message: `❌ Ошибка при очищении viewed у redis: ${err.message}` }

        }

        return { message: `❌ Ошибка при очищении viewed у redis: ${err}` }
    }
}

export const searchViewed = async () => {
    try {
        await prisma.viewedProfile.deleteMany();
        return { message: '✅ Удаление Viewed успешно!' }
    } catch (err) {
        if (err instanceof Error) {
            return { message: `❌ Ошибка при очищении viewed: ${err.message}` }

        }

        return { message: `❌ Ошибка при очищении viewed: ${err}` }
    }
}

export const updateLastClaim = async (id: string, lastClaim: Date) => {
    try {
        const now = new Date();

        if (now.getDate() === lastClaim.getDate() &&
            now.getMonth() === lastClaim.getMonth() &&
            now.getFullYear() === lastClaim.getFullYear()
        ) {
            return
        }

        const updateUser = await prisma.userBot.update({
            where: { id },
            data: { lastClaim: now },
        });

        return updateUser;
    } catch (err) {
        console.error("updateLastClaim error:", err);
    }
};

const sendMessageReminder = async (id: string, text: string, now: Date) => {
    try {
        await axios.post(`https://api.telegram.org/bot${process.env.TELEG_TOKEN}/sendMessage`, {
            chat_id: id,
            text: text,
            parse_mode: "HTML"
        });

        await prisma.userBot.update({
            where: { id: id },
            data: {
                reminderDate: now
            }
        })
    } catch (err) {
        console.error(`Ошибка при отправке lastClaimReminder для ID ${id}:`, err);
    }
}

export const reminder = async () => {
    const now = new Date();
    const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);

    try {
        const lastClaimReminder = await prisma.userBot.findMany({
            where: {
                lastClaim: { lt: twoDaysAgo },
                reminderDate: { lt: twoDaysAgo }
            },
            select: { id: true }
        });

        const lastClaimIds = lastClaimReminder.map(u => u.id);

        const lastVisitMineReminder = await prisma.userBot.findMany({
            where: {
                lastVisitMine: { lt: twoDaysAgo },
                reminderDate: { lt: twoDaysAgo },
                id: { notIn: lastClaimIds }
            },
            select: { id: true }
        });

        const lastVisitMineIds = lastVisitMineReminder.map(u => u.id);

        const lastVisitReminder = await prisma.userBot.findMany({
            where: {
                lastVisit: { lt: twoDaysAgo },
                reminderDate: { lt: twoDaysAgo },
                id: { notIn: [...lastClaimIds, ...lastVisitMineIds] }
            },
            select: { id: true }
        });


        if (lastClaimReminder.length > 0) {
            await Promise.all(
                lastClaimReminder.map(async (item) => {
                    await sendMessageReminder(item.id, `💌 <b>Тебя уже ждут!</b>\nНе пропусти новых сообщений и симпатий 💕`, now)
                })
            );
        }

        if (lastVisitMineReminder.length > 0) {
            await Promise.all(
                lastVisitMineReminder.map(async (item) => {
                    await sendMessageReminder(item.id, `💠 <b>Гемы не добываются сами!</b>\nПора спуститься в шахту и пополнить запасы ⚡`, now)
                })
            );
        }

        if (lastVisitReminder.length > 0) {
            await Promise.all(
                lastVisitReminder.map(async (item) => {
                    await sendMessageReminder(item.id, `💎 <b>Твои награды ждут тебя!</b>\nНе упускай шанс — загляни и забери своё 🏆`, now)
                })
            );
        }

    } catch (err) {
        console.error("Ошибка при выборке пользователей или отправке сообщений:", err);
    }
};

export const StatistickUpdate = async () => {
    const now = new Date();

    const startOfWeek = new Date(now);
    const day = startOfWeek.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    startOfWeek.setDate(startOfWeek.getDate() + diff);
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 7);
    endOfWeek.setHours(0, 0, 0, 0);

    const lastClaimReminder = await prisma.userBot.findMany({
        where: { lastClaim: { equals: now } }
    });

    const lastVisitMineReminder = await prisma.userBot.findMany({
        where: { lastVisitMine: { equals: now } }
    });

    const lastVisitReminder = await prisma.userBot.findMany({
        where: { lastVisit: { equals: now } }
    });

    const createStatistics = await prisma.statistics.create({
        data: {
            date: now,
            claim: lastClaimReminder.length,
            mine: lastVisitMineReminder.length,
            reward: lastVisitReminder.length
        }
    })

    console.log("Создана статистика за день");

    const isEndOfWeek =
        now.getFullYear() === endOfWeek.getFullYear() &&
        now.getMonth() === endOfWeek.getMonth() &&
        now.getDate() === endOfWeek.getDate();

    if (isEndOfWeek) {
        await sendMessageStatistick(startOfWeek, endOfWeek);
        console.log("📤 Отправлена недельная статистика");
    }
}

export const sendMessageStatistick = async (startOfWeek: Date, endOfWeek: Date) => {
    const statistics = await prisma.statistics.findMany({
        where: { date: { gte: startOfWeek, lt: endOfWeek } },
        orderBy: { date: 'asc' }
    });

    const chartJSNodeCanvas = new ChartJSNodeCanvas({
        width: 800,
        height: 600,
        backgroundColour: '#0D0D18'
    });

    // ----------------- Гистограмма -----------------
    const barConfig: ChartConfiguration<'bar'> = {
        type: 'bar',
        data: {
            labels: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
            datasets: [
                {
                    label: 'Последний визит (claim)',
                    data: statistics.map(s => s.claim),
                    backgroundColor: '#0000FF', // яркий синий
                    borderColor: '#0000FF',
                    borderWidth: 2
                },
                {
                    label: 'Визит шахты (mine)',
                    data: statistics.map(s => s.mine),
                    backgroundColor: '#00FF00', // яркий зелёный
                    borderColor: '#00FF00',
                    borderWidth: 2
                },
                {
                    label: 'Ежедневка (reward)',
                    data: statistics.map(s => s.reward),
                    backgroundColor: '#FF0000', // яркий красный
                    borderColor: '#FF0000',
                    borderWidth: 2
                }
            ]
        },
        options: {
            plugins: {
                legend: { labels: { color: '#FFFFFF', font: { size: 14 } } },
                title: { display: true, text: 'Статистика пользователей', color: '#FFFFFF', font: { size: 18 } }
            },
            scales: {
                x: { ticks: { color: '#FFFFFF', font: { size: 12 } } },
                y: { ticks: { color: '#FFFFFF', font: { size: 12 } } }
            }
        }
    };

    const barBuffer = await chartJSNodeCanvas.renderToBuffer(barConfig);

    const lineConfig: ChartConfiguration<'line'> = {
        type: 'line',
        data: {
            labels: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
            datasets: [
                {
                    label: 'Последний визит (claim)',
                    data: statistics.map(s => s.claim),
                    borderColor: '#0000FF',
                    backgroundColor: 'rgba(0, 0, 255, 0.4)',
                    borderWidth: 2,
                    tension: 0.3
                },
                {
                    label: 'Визит шахты (mine)',
                    data: statistics.map(s => s.mine),
                    borderColor: '#00FF00',
                    backgroundColor: 'rgba(0, 255, 0, 0.4)',
                    borderWidth: 2,
                    tension: 0.3
                },
                {
                    label: 'Ежедневка (reward)',
                    data: statistics.map(s => s.reward),
                    borderColor: '#FF0000',
                    backgroundColor: 'rgba(255, 0, 0, 0.4)',
                    borderWidth: 2,
                    tension: 0.3
                }
            ]
        },
        options: {
            plugins: {
                legend: { labels: { color: '#FFFFFF', font: { size: 14 } } },
                title: { display: true, text: 'Статистика пользователей (линейный график)', color: '#FFFFFF', font: { size: 18 } }
            },
            scales: {
                x: { ticks: { color: '#FFFFFF', font: { size: 12 } } },
                y: { ticks: { color: '#FFFFFF', font: { size: 12 } } }
            }
        }
    };

    const lineBuffer = await chartJSNodeCanvas.renderToBuffer(lineConfig);


    const combinedBuffer = await sharp({
        create: {
            width: 1600,
            height: 600,
            channels: 4,
            background: '#0D0D18'
        }
    })
        .composite([
            { input: barBuffer, top: 0, left: 0 },
            { input: lineBuffer, top: 0, left: 800 }
        ])
        .png()
        .toBuffer();


    const form = new FormData();
    form.append("chat_id", "968500846");
    form.append("caption", "📊 Статистика за неделю");
    form.append("photo", combinedBuffer, { filename: "stats.png" });

    await axios.post(
        `https://api.telegram.org/bot${process.env.TOKEN_STATISTICS}/sendPhoto`,
        form,
        { headers: form.getHeaders() }
    );
};
