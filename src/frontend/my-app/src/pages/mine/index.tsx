import { HeaderProfile } from "../profile/header"
import { useTelegram } from "../../hooks/useTelegram";
import type { UserData, Statistic, Particle } from "../../global/interfaces";
import { GemsIcons } from "../../global/icons";
import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { typeCаrdFn } from '../../global/handle';
import { SpinLoading } from "../../global/spin";
import { MineSection } from "./section/mine";
import type { MineMessage } from "../../global/interfaces";
import { Hammer, Touch, Luck } from "./section/icons";
import type { JSX } from "react";
import { RewardsModals, RewardGamesModals } from "./section/countdown/modal";
import type { Treasure } from "./section/countdown/modal";
import { ModalError } from "../../global/errorModal";

export interface CardMine {
    id: number;
    icon: () => JSX.Element;
    text: string;
    count: number;
    amount: number;
    handle: () => void;
}

export const Mine = () => {
    const { userData } = useTelegram();

    const [dataUser, setDataUser] = useState<UserData | string>('');
    const [iconsStatistick, setIconsStatistick] = useState<Statistic[] | string>('');
    const [dataMine, setDataMine] = useState<MineMessage | string>('');
    const [type, setType] = useState('');
    const [particles, setParticles] = useState<Particle[]>([]);
    const [clickId, setClickId] = useState(0);
    const [clicked, setClicked] = useState(false);
    const [coin, setCoin] = useState(0);
    const [maxClickCount, setMaxClickCount] = useState(0);
    const [swing, setSwing] = useState(false);
    const [blink, setBlink] = useState(false);
    const [time, setTime] = useState(null);
    const [reward, setReward] = useState(false);
    const [cards, setCards] = useState<CardMine[]>([]);
    const [hitClick, setHitClick] = useState(1);

    //Error
    const [isOpenError, setIsOpenError] = useState(false);
    const [textError, setTextError] = useState('');

    //Rewad
    const [received, setReceived] = useState(0);
    const [treasure, setTreasure] = useState<Treasure | null>(null);
    const [isOpen, setIsOpen] = useState(false);

    const countRef = useRef(0);

    const id = userData?.id
    const url = import.meta.env.VITE_URL;

    const modalErrorСhallenge = (text: string) => {
        setIsOpenError(true)
        setTextError(text)
    }

    const handleClick = () => {
        if (maxClickCount <= 0) {
            modalErrorСhallenge('Ваш лимит кликов исчерпан!')
            return;
        }

        setMaxClickCount(prev => Math.max(0, prev - 1));
        setClicked(true);
        setCoin(prev => prev + hitClick);

        const newId = clickId + 1;
        setClickId(newId);

        countRef.current += 1;

        setParticles((prev) => [
            ...prev,
            {
                id: newId,
                x: Math.random() * 100 - 50,
                y: Math.random() * 80 - 20,
                rotate: Math.random() * 360 - 180,
                scale: Math.random() * 0.6 + 0.8,
                duration: Math.random() * 400 + 600,
            },
        ]);

        setBlink(true);

        setSwing(true);

        setTimeout(() => setBlink(false), 400);

        setTimeout(() => setSwing(false), 300);

        setTimeout(() => setClicked(false), 150);

        setTimeout(() => {
            setParticles(prev => prev.filter(p => p.id !== newId));
        }, 800);
    };

    const handleStart = async () => {
        const req = await axios.put(`${url}/mine/autoClick/${id}`, {}, {
            validateStatus: () => true
        });

        if ([400, 403, 404, 500].includes(req.status)) {
            modalErrorСhallenge(req.data.message);
        }

        if (req.status === 201 || req.status === 200) {
            setTime(req.data.message);
        }

        if (req.status === 200) {
            setTime(req.data.message);
        }
    }

    const handleRewad = async () => {
        const req = await axios.put(`${url}/mine/reward/${id}`, {}, {
            validateStatus: () => true
        });

        if ([400, 403, 404, 500].includes(req.status)) {
            modalErrorСhallenge(req.data.message);
        }

        if (req.status === 200) {
            const data = req.data;

            setReward(data.reward);
            setTime(null);
            setCoin(data.coin);
            setReceived(data.received);

            if (data.treasure !== null) {
                if (typeof (data.treasure) === 'string') {
                    let typeCase = '';
                    let nameCase = '';

                    if (data.treasure === "caseBronza") {
                        typeCase = 'third';
                        nameCase = "Бронзовый кейс"
                    } else if (data.treasure === "caseSilver") {
                        typeCase = 'second';
                        nameCase = "Серебрянный кейс"
                    } else if (data.treasure === "caseGold") {
                        typeCase = 'fourth';
                        nameCase = "Золотой кейс"
                    }

                    setTreasure({
                        type: typeCase,
                        name: nameCase
                    })
                } else if (typeof (data.treasure) === 'number') {
                    setTreasure({
                        type: 'mystery',
                        name: data.treasure
                    })
                }
            } else {
                setTreasure(null)
            }
            setIsOpen(true);
        }
    }

    const handleUpgrade = async (
        endpoint: string,
        itemId: number,
        responseField: "hitClick" | "autoClick" | "luckClick"
    ) => {
        if (!id) return;

        const req = await axios.put(`${url}/improvement/${endpoint}/${id}`, {}, {
            validateStatus: () => true
        });

        if ([400, 403, 404, 500].includes(req.status)) {
            modalErrorСhallenge(req.data.message);
            return;
        }

        if (req.status === 200) {
            const data = req.data;
            setCards(prev =>
                prev.map(item =>
                    item.id === itemId
                        ? { ...item, count: data[responseField], amount: data.nextUpgradePrice }
                        : item
                )
            );

            setCoin(data.coin)
            setHitClick(data.hitClick)
        }
    };

    const handleClose = () => {
        setIsOpen(false)
        setTreasure(null)
    }

    const handleCloseError = () => {
        setIsOpenError(false)
        setTextError('')
    }

    useEffect(() => {
        const getUserData = async () => {
            try {
                const req = await axios.get(`${url}/users/${id}`, {
                    validateStatus: () => true
                });

                if (req.status === 400) {
                    throw new Error(JSON.stringify(req.data.message));
                }

                const message = req.data.message;

                setDataUser(message);

                const resData = typeCаrdFn(message.top);

                setType(resData);
            } catch (err) {
                if (err instanceof Error) {
                    console.log('Ошибка при получении пути изображения', err.message)
                } else {
                    console.log('Неизвестная ошибка при получении пути изображения', err)
                }

                setDataUser(JSON.stringify(err))
            }
        }

        getUserData()
    }, [])

    useEffect(() => {
        if (!id) return;

        const interval = setInterval(() => {
            const sendClicks = async () => {
                if (countRef.current <= 0) return;

                try {
                    const response = await axios.put(
                        `${url}/mine/click/${id}`,
                        { count: countRef.current },
                        { validateStatus: () => true }
                    );

                    if ([400, 404, 500].includes(response.status)) {
                        modalErrorСhallenge(response.data.message);
                    }

                    countRef.current = 0;
                } catch (err) {
                    console.error(err);
                }
            };

            sendClicks();
        }, 1500);

        return () => clearInterval(interval);
    }, [id, url]);

    useEffect(() => {
        const dataMineHandle = async () => {

            const reqMine = await axios.get(`${url}/mine/${id}`, {
                validateStatus: () => true
            })

            if (reqMine.status === 404) {
                setDataUser(reqMine.data)
            }

            setDataMine(reqMine.data.message);
            setTime(reqMine.data.message.startClaim);
            setReward(reqMine.data.message.reward);
        }

        if (id) {
            dataMineHandle();
        }

        // dataMineHandle()
    }, [id, url])

    useEffect(() => {
        if (typeof dataUser === "string") return;

        setIconsStatistick([
            {
                text: coin,
                icon: GemsIcons
            }
        ])
    }, [dataUser, coin])

    useEffect(() => {
        if (!(typeof (dataMine) === 'string' || typeof (dataUser) === 'string')) {
            setMaxClickCount(dataMine.maxClick)
            setCoin(dataUser.coin)
            setCards([
                {
                    id: 1,
                    icon: Hammer,
                    text: 'Усиление удара',
                    count: dataMine.hitClick.lvl,
                    amount: dataMine.hitClick.amount,
                    handle: () => handleUpgrade("gain", 1, "hitClick")
                },
                {
                    id: 2,
                    icon: Touch,
                    text: 'Авто-клик',
                    count: dataMine.autoClick.lvl,
                    amount: dataMine.autoClick.amount,
                    handle: () => handleUpgrade("autoClick", 2, "autoClick")
                },
                {
                    id: 3,
                    icon: Luck,
                    text: 'Удача',
                    count: dataMine.luckClick.lvl,
                    amount: dataMine.luckClick.amount,
                    handle: () => handleUpgrade("luckClick", 3, "luckClick")
                }
            ]);
            setHitClick(dataMine.hitClick.lvl)
        }
    }, [dataMine]);

    if (typeof (dataUser) === 'string' || typeof (dataMine) === 'string') return <SpinLoading />

    return (
        <div className=" pb-[100px]">
            <HeaderProfile dataUser={dataUser} iconsStatistick={iconsStatistick} type={type} id={`${id}`} />

            <MineSection
                hit={hitClick}
                cards={cards}
                handleClick={handleClick}
                maxClickCount={maxClickCount}
                particles={particles}
                clicked={clicked}
                blink={blink}
                swing={swing}
                targetDate={time}
                handleStart={handleStart}
                handleRewad={handleRewad}
                reward={reward}
                modalErrorСhallenge={modalErrorСhallenge}
            />

            {
                treasure !== null
                    ?
                    <RewardsModals
                        isOpen={isOpen}
                        gems={received}
                        onClose={handleClose}
                        typeCases={treasure}
                    />
                    :
                    <RewardGamesModals
                        isOpenGems={isOpen}
                        gems={received}
                        onCloseGems={handleClose}
                    />
            }

            <ModalError
                isOpen={isOpenError}
                onClose={handleCloseError}
                text={textError}
            />
        </div>
    )
}