import { borderClasses, titleClasses } from "../../../../global/handle"
import Countdown from "./countdown";

export const ButtonsCountdown = ({
    targetDate,
    reward,
    handleStart,
    handleRewad,
}: {
    targetDate: any;
    reward: boolean;
    handleStart: () => void,
    handleRewad: () => void
}) => {
    return (
        <>
            {
                targetDate === null
                    ?
                    <button
                        onClick={handleStart}
                        className={`${borderClasses["default"]} ${titleClasses["default"]} text-[16px] font-montserrat font-bold cursor-pointer transition-all duration-500 ease-out shadow-[0_0_13.6px_rgba(114,96,151,0.4)] hover:border-[#5170DE] hover:text-[#5170DE]`}>
                        Запустить
                    </button>
                    :
                    <>
                        {
                            reward === true
                                ?
                                <button
                                    onClick={handleRewad}
                                    className={`${borderClasses["default"]} ${titleClasses["default"]} text-[16px] font-montserrat font-bold cursor-pointer transition-all duration-500 ease-out shadow-[0_0_13.6px_rgba(114,96,151,0.4)] hover:border-[#5170DE] hover:text-[#5170DE]`}>
                                    Получить награду
                                </button>
                                :
                                < Countdown startDate={targetDate} />
                        }
                    </>
            }
        </>
    )
}