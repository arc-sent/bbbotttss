import { ChartConfiguration } from 'chart.js';
import { ChartJSNodeCanvas } from 'chartjs-node-canvas';
import prisma from "../prisma";

export class StatistickService {
    private prisma;

    constructor() {
        this.prisma = prisma;
    }

    async users() {
        const now = new Date();

        const startOfDay = new Date(now);
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date(now);
        endOfDay.setHours(23, 59, 59, 999);

        const lastClaimReminder = await prisma.userBot.findMany({
            where: {
                lastClaim: {
                    gte: startOfDay,
                    lte: endOfDay
                }
            }
        });

        const lastVisitMineReminder = await prisma.userBot.findMany({
            where: {
                lastVisitMine: {
                    gte: startOfDay,
                    lte: endOfDay
                }
            }
        });

        const lastVisitReminder = await prisma.userBot.findMany({
            where: {
                lastVisit: {
                    gte: startOfDay,
                    lte: endOfDay
                }
            }
        });

        const startOfWeek = new Date(now);
        const day = startOfWeek.getDay();
        const diff = day === 0 ? -6 : 1 - day;
        startOfWeek.setDate(startOfWeek.getDate() + diff);
        startOfWeek.setHours(0, 0, 0, 0);

        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 7);
        endOfWeek.setHours(0, 0, 0, 0);

        const statistics = await prisma.statistics.findMany({
            where: {
                date: {
                    gte: startOfWeek,
                    lt: endOfWeek
                }
            },
            orderBy: { date: 'asc' }
        });

        const chartJSNodeCanvas = new ChartJSNodeCanvas({
            width: 800,
            height: 600,
            backgroundColour: '#0D0D18'
        });

        const barConfig: ChartConfiguration<'bar'> = {
            type: 'bar',
            data: {
                labels: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
                datasets: [
                    {
                        label: 'Последний визит (claim)',
                        data: statistics.map(s => s.claim),
                        backgroundColor: '#5170DE',
                        borderColor: '#5170DE',
                        borderWidth: 2
                    },
                    {
                        label: 'Визит шахты (mine)',
                        data: statistics.map(s => s.mine),
                        backgroundColor: '#87BEB5',
                        borderColor: '#87BEB5',
                        borderWidth: 2
                    },
                    {
                        label: 'Ежедневка (reward)',
                        data: statistics.map(s => s.reward),
                        backgroundColor: '#8792BE',
                        borderColor: '#8792BE',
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

        const lineConfig: ChartConfiguration<'line'> = {
            type: 'line',
            data: {
                labels: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
                datasets: [
                    {
                        label: 'Последний визит (claim)',
                        data: statistics.map(s => s.claim),
                        borderColor: '#5170DE',
                        backgroundColor: 'rgba(81, 112, 222, 0.4)',
                        borderWidth: 2,
                        fill: false,
                        tension: 0.3
                    },
                    {
                        label: 'Визит шахты (mine)',
                        data: statistics.map(s => s.mine),
                        borderColor: '#87BEB5',
                        backgroundColor: 'rgba(135, 190, 181, 0.4)',
                        borderWidth: 2,
                        fill: false,
                        tension: 0.3
                    },
                    {
                        label: 'Ежедневка (reward)',
                        data: statistics.map(s => s.reward),
                        borderColor: '#8792BE',
                        backgroundColor: 'rgba(135, 146, 190, 0.4)',
                        borderWidth: 2,
                        fill: false,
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

        const barBuffer = await chartJSNodeCanvas.renderToBuffer(barConfig);
        const lineBuffer = await chartJSNodeCanvas.renderToBuffer(lineConfig);

        return {
            claim: lastClaimReminder.length,
            mine: lastVisitMineReminder.length,
            reward: lastVisitReminder.length,
            barBuffer,
            lineBuffer
        };
    }

}