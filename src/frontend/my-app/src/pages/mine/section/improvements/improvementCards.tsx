import type { CardMine } from "../mine";
import { ImprovementCard } from "./card";

export const ImprovementSection = ({
    cards,
    modalErrorСhallenge
}: {
    cards: CardMine[],
    modalErrorСhallenge: (text: string) => void
}) => {

    return (
        <div className="grid grid-cols-2 gap-4 mt-4 justify-center mb-[10px]">
            {cards.map((item, index) => (
                <ImprovementCard item={item} index={index} length={cards.length} modalErrorСhallenge={modalErrorСhallenge}/>
            ))}
        </div>
    )
}