import { StatistickRouter } from './statistics/statistics.router';
import express from 'express';
import { UserRouter } from './router/user.router';
import { MatchRouter } from './router/match.router';
import { LikesRouter } from './router/likes.router';
import { MatchRealRouter } from './router/match.real.router';
import { ReportedRouter } from './router/reported.router';
import Redis from 'ioredis';
import { PaymentsRouter } from './router/payments.router';
import { checkPremium, deleteUserInteractions, reminder, searchViewed, sendMessageStatistick, StatistickUpdate, UpdateCountClick, updateTop } from './services/check.service';
import cron from 'node-cron';
import { ChanelsRouter } from './router/chanels.router';
import { AdvertisementRouter } from './router/advertisement.router';
import { deleteChanelsInSearch } from './services/check.service';
import bot, { startBot } from '../bot';
import cors from 'cors';
import { RedisRouter } from './router/search.redis.router';
import prisma from './prisma';
import { StrickRouter } from './router/strick.router';
import { MineRouter } from './router/mine.router';
import { ImprovementRouter } from './improvement/improvement.router';

const port = process.env.PORT || 1000;
export const redis = new Redis(process.env.URL_REDIS || '');

const main = async () => {
  const app = express();

  app.use(express.json());
  // app.use(cors({
  //   origin: 'https://nexycon.duckdns.org',
  //   credentials: true,
  // }));

  app.use(cors());

  app.get('/', (req, res) => {
    res.status(200).json({ message: 'sucsesful get request' })
  });

  app.use(bot.webhookCallback('/webhook'))

  app.use('/users', UserRouter);
  app.use('/match', MatchRouter);
  app.use('/likes', LikesRouter);
  app.use('/matchReal', MatchRealRouter);
  app.use('/report', ReportedRouter);
  app.use('/payments', PaymentsRouter);
  app.use('/chanels', ChanelsRouter);
  app.use('/advertisement', AdvertisementRouter);
  app.use('/redisSearch', RedisRouter);
  app.use('/strick', StrickRouter);
  app.use('/mine', MineRouter);
  app.use('/improvement', ImprovementRouter);
  app.use('/statistick', StatistickRouter)

  app.get('/usersLimit', async (req, res) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 1000;

      const skip = (page - 1) * limit;

      const users = await prisma.userBot.findMany({
        skip,
        take: limit,
        select: {
          id: true,
          premium: true
        }
      });

      res.status(200).json({ message: users })
    } catch (error) {
      console.error('Ошибка при получении юзеров:', error);
      res.status(500).json({ message: 'Внутренняя ошибка сервера' });
    }
  })

  app.post('/test', async (req, res) => {
    const resultDeleteChanelsInSearch = await updateTop();
    res.status(200).json({ message: resultDeleteChanelsInSearch.message })
  });

  app.post('/test2', async (req, res) => {
    const resultDeleteChanelsInSearch = await StatistickUpdate();
    res.status(200).json({ message: 'Обновалние' })
  });

  app.post('/test4', async (req, res) => {
    const resultDeleteChanelsInSearch = await UpdateCountClick();
    res.status(200).json({ message: 'Обновалние' })
  });

  app.post('/test3', async (req, res) => {
    const now = new Date();

    const startOfWeek = new Date(now);
    const day = startOfWeek.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    startOfWeek.setDate(startOfWeek.getDate() + diff);
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 7);
    endOfWeek.setHours(0, 0, 0, 0);

    const resultDeleteChanelsInSearch = await sendMessageStatistick(startOfWeek, endOfWeek);
    res.status(200).json({ message: 'Отправрелно сообщение' })
  });

  cron.schedule('0 0 * * *', async () => {
    console.log('Проверка запущенна');

    const resultPremium = await checkPremium();
    console.log(resultPremium.message);

    const resultUpdateTop = await updateTop();
    console.log(resultUpdateTop.message);

    const resultDeleteChanelsInSearch = await deleteChanelsInSearch();
    console.log(resultDeleteChanelsInSearch.message);

    await UpdateCountClick()
  });

  cron.schedule('0 */6 * * *', async () => {
    console.log('Начинается очистка ленты поиска:')
    const resultDeleteChanelsInSearch = await searchViewed();
    console.log(resultDeleteChanelsInSearch.message);
  });

  cron.schedule('0 9,21 * * *', deleteUserInteractions, {
    timezone: 'Europe/Moscow',
  });

  cron.schedule('0 18 * * *', reminder, {
    timezone: 'Europe/Moscow',
  });

  app.listen(port, () => {
    console.log(`Server start in ${port}`);
    startBot()
  });


}

main()