import React, { useState } from "react";
import type { Cases } from "../../../../global/interfaces";
import { IconsCase } from "../icons";
import 'antd/dist/reset.css';
import { bgClasses, shadowClasses, titleClasses } from "../../../../global/handle";
import { GemsCount, getRandomCaseEveryDayDefault, getRandomCaseEveryDayPremium } from "../handle";
import { typeBoolean, getRandomInRange, updateCase, getRandomCase } from "../handle";
import { typeCasesFn } from "../handle";
import { CasesModals, RewardGamesModals, RewardCasesModals } from "./modals";

type CaseProps = {
    item: Cases;
    length: number;
    index: number;
    id: string | number;
    onUpdate: () => void;
    premium: boolean
}

interface CaseTypeFn {
    type: string;
    name: string;
}

export const CasesCard = ({ item, length, index, id, onUpdate, premium, }: CaseProps) => {
    const [isOpen, setOpen] = useState(false);
    const [isOpenGems, setOpenGems] = useState(false);
    const [random, setRandom] = useState<number | string>(0);

    const [isOpenCases, setIsOpenCases] = useState(false);
    const [typeCases, setTypeCases] = useState<CaseTypeFn>({ type: "", name: "" });

    const onClose = () => {
        setOpen(false)
    }

    const onOpen = () => {
        setOpen(true)
    }

    const onCloseGems = () => {
        setOpenGems(false)
        onUpdate()
    }

    const onCloseCase = () => {
        setIsOpenCases(false)
        onUpdate()
    }

    const handleClick = async (type: string, typeCase: string) => {
        const typeBoolean2 = typeBoolean(type);

        if (typeBoolean2) {
            try {
                const countGems = GemsCount[type]
                const random = getRandomInRange(countGems.min, countGems.max);

                const boolCase = await updateCase(typeCase, "decrement", Number(id))

                if (!boolCase) {
                    throw new Error('Ошибка в обновлении кейса!');
                }

                setRandom(random)
                onClose()
                setOpenGems(true)
            } catch (err) {
                if (err instanceof Error) {
                    console.error(err.message)
                } else {
                    console.error('inmalid error', err);
                }
            }

        } else {
            try {

                let random

                if (type === "mystery") {
                    random = getRandomCase();
                } else {
                    if (premium) {
                        random = getRandomCaseEveryDayPremium()
                    } else {
                        random = getRandomCaseEveryDayDefault()
                    }
                }

                const typeCases = typeCasesFn(random)
                const boolCase = await updateCase(typeCase, "decrement", Number(id))

                if (!boolCase) {
                    throw new Error('Ошибка в обновлении кейса!');
                }

                const boolCaseRandom = await updateCase(random, "increment", Number(id))

                if (!boolCaseRandom) {
                    throw new Error('Ошибка в обновлении кейса при получении!');
                }

                setTypeCases(typeCases)
                setRandom(random)
                onClose()
                setIsOpenCases(true)
            } catch (err) {
                if (err instanceof Error) {
                    console.error(err.message)
                } else {
                    console.error('inmalid error', err);
                }
            }
        }

    }

    const isLastOdd = length % 2 !== 0 && index === length - 1;
    const parts = item.text.split(' ');

    return (
        <>
            <div
                className={`
                ${bgClasses[item.type]} 
                ${shadowClasses[item.type]} 
                p-[4px] 
                ${isLastOdd ? 'w-full' : 'w-[calc(50%-10px)]'}
                transition-transform duration-200 ease-in-out
                hover:-translate-y-1
                rounded-xl
                cursor-pointer
            `}
                onClick={onOpen}
            >
                <span className={`text-[15px] ml-[8px] ${titleClasses[item.type]}`}>{item.count}</span>
                <div className={`flex items-center flex-col mb-[15px] justify-center font-bold ${titleClasses[item.type]}`}>
                    <IconsCase />
                    <span className="text-[15px] text-center">
                        {parts.map((part, i) => (
                            <React.Fragment key={i}>
                                {part}
                                {i !== parts.length - 1 && <br />}
                            </React.Fragment>
                        ))}
                    </span>
                </div>
            </div>

            <CasesModals isOpen={isOpen} item={item} onClose={onClose} handleClick={handleClick} premium={premium}/>
            <RewardGamesModals isOpenGems={isOpenGems} random={random} onCloseGems={onCloseGems}/>
            <RewardCasesModals typeCases={typeCases} isOpenCases={isOpenCases} onCloseCase={onCloseCase}/>
        </>
    )
}