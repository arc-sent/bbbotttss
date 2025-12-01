import { GemsIconsUpdate } from "../icons";
import { formatNumber } from "../../../../global/handle";
import type { CardMine } from "../mine";

export const ImprovementCard = (
    {
        item,
        index,
        length,
        modalErrorСhallenge
    }: {
        item: CardMine;
        index: number;
        length: number;
        modalErrorСhallenge: (text: string) => void
    }
) => {
    const Icon = item.icon;
    const isLastOdd = index === length - 1 && length % 2 !== 0;

    const textFormat =
        typeof item.amount === "boolean" ? null : formatNumber(item.amount);

    const handleClick = () => {
        if (item.amount === true) {
            modalErrorСhallenge("Уровень уже максимальный!")
            return;
        }
        item.handle();
    };

    const renderDescription = () => {
        switch (item.id) {
            case 1:
                return (
                    <>
                        Сила удара: <br /> {item.count} гемов
                    </>
                );
            case 2:
                return (
                    <>
                        Доход: <br /> {item.count * 25} гемов/час
                    </>
                );
            case 3:
                return (
                    <>
                        Шанс удачи: <br /> {item.count}%
                    </>
                );
            default:
                return null;
        }
    };

    return (
        <div
            className={`w-[130px] p-4 flex flex-col items-center justify-center cursor-pointer
        border-[#726097] border-2 rounded-3xl text-center text-default-icons
        shadow-[0_0_13.6px_rgba(114,96,151,0.4)]
        transform transition-transform duration-300 ease-out
        hover:scale-105
        ${isLastOdd ? "col-span-2 justify-self-center" : ""}`}
            onClick={handleClick}
        >
            <Icon />
            <h2 className="text-[13px] mt-2">{item.text}</h2>
            <h1 className="text-[15px] mt-1 font-semibold">{item.count} уровень</h1>

            <p className="mt-2 mb-3 text-[#8b81a7] text-[13px] leading-tight text-balance">
                {renderDescription()}
            </p>

            <div className="text-[14px] flex items-center gap-1 justify-center text-mystery-title mt-1">
                {item.amount === true ? "MAX" : <>
                    <GemsIconsUpdate /> {textFormat}
                </>}
            </div>
        </div>
    );
};
