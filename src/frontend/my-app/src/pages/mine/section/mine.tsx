import { shadowClasses } from "../../../global/handle"
import { bgClasses } from "../../../global/handle"
import { borderClasses, titleClasses } from "../../../global/handle"
import TrolleyClick from "./trolley";
import type { Particle } from "../../../global/interfaces";
import type { JSX } from "react";
import { ImprovementSection } from "./improvements/improvementCards"
import { ButtonsCountdown } from "./countdown/buttons";

export interface CardMine {
    id: number;
    icon: () => JSX.Element;
    text: string;
    count: number;
    amount: number | boolean;
    handle: () => void;
}

export const MineSection = ({
    handleClick,
    cards,
    maxClickCount,
    particles,
    clicked,
    blink,
    swing,
    targetDate,
    reward,
    handleStart,
    handleRewad,
    hit,
    modalErrorСhallenge
}: {
    handleClick: () => void,
    cards: CardMine[],
    maxClickCount: number,
    clicked: boolean,
    particles: Particle[]
    blink: boolean;
    swing: boolean;
    reward: boolean;
    targetDate: any;
    handleStart: () => void,
    handleRewad: () => void,
    hit: number,
    modalErrorСhallenge: (text: string) => void
}) => {
    return (
        <div className={`mt-[30px] ${bgClasses["default"]} flex flex-col justify-center items-center rounded-2xl ${shadowClasses["default"]} p-5`}>
            <TrolleyClick
                handleClick={handleClick}
                particles={particles}
                clicked={clicked}
                blink={blink}
                swing={swing}
                hit={hit}
                startDate={targetDate}
            />

            <ButtonsCountdown
                targetDate={targetDate}
                reward={reward}
                handleStart={handleStart}
                handleRewad={handleRewad}
            />

            <div className="mt-[20px] mb-[15px] text-[#6B6C86] text-[14px] text-center">
                <p className="m-[0px] mb-[10px]">Доступные клики: {maxClickCount}</p>
            </div>

            <h1 className=" font-bold text-[24px] text-default-title  [text-shadow:0_0_10px_rgba(114,96,151,0.4)]">Апгрейды</h1>

            <ImprovementSection cards={cards} modalErrorСhallenge={modalErrorСhallenge} />
        </div>
    )
}