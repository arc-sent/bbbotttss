import { CaseModalStars, GemsModal } from "../icons";
import { Modal } from "../../../../global/modal";
import 'antd/dist/reset.css';
import { textClasses, titleClasses, borderClasses } from "../../../../global/handle";
import { pluralizeCases, textInModal } from "../handle";
import { CloseIcon } from "../icons";


type CaseModals = {
    isOpen: boolean;
    item: any;
    onClose: () => void;
    handleClick: (type: string, typeCase: string) => Promise<void>,
    premium: boolean
}

type RewardGamesModals = {
    isOpenGems: boolean;
    random: number | string;
    onCloseGems: () => void;
}

type RewardCasesModals = {
    typeCases: any;
    isOpenCases: boolean;
    onCloseCase: () => void;
}

export const CasesModals = ({
    isOpen,
    item,
    onClose,
    handleClick,
    premium
}: CaseModals) => {
    return <Modal isOpen={isOpen} type={item.type}>
        <div className={`${titleClasses[item.type]} w-[270px]`}>
            <div className="flex justify-end items-end">
                <div onClick={onClose} className="cursor-pointer">
                    <CloseIcon />
                </div>
            </div>
            <div className={`${titleClasses[item.type]} flex flex-col justify-center items-center text-center`}>
                <CaseModalStars />
                <h1 className={`text-2xl font-bold ${titleClasses[item.type]}`} >У тебя есть {item.count} {pluralizeCases(Number(item.count))}</h1>
                {
                    item.type === "default"
                        ?
                        <p
                            className={`text-[12px] ${textClasses[item.type]}`}
                            dangerouslySetInnerHTML={{
                                __html: textInModal[item.type].main + textInModal[item.type][premium ? "premium" : "user"]
                                    .split('\n')
                                    .map((line: any) => `<span style="display:block; margin-bottom:4px;">${line}</span>`)
                                    .join('')
                            }}
                        />
                        :
                        <p
                            className={`text-[12px] ${textClasses[item.type]}`}
                            dangerouslySetInnerHTML={{
                                __html: textInModal[item.type]
                                    .split('\n')
                                    .map((line: any) => `<span style="display:block; margin-bottom:4px;">${line}</span>`)
                                    .join('')
                            }}
                        />
                }

                {
                    Number(item.count) !== 0
                        ?
                        <button onClick={() => {
                            handleClick(item.type, item.typeCase);
                        }} className={`${borderClasses[item.type]} ${titleClasses[item.type]} text-[16px] font-montserrat font-bold cursor-pointer transition-all duration-500 ease-out hover:border-[#5170DE] hover:text-[#5170DE]`}>
                            Открыть
                        </button>
                        :
                        <button onClick={onClose} className={`${borderClasses[item.type]} ${titleClasses[item.type]} text-[16px] font-montserrat font-bold cursor-pointer transition-all duration-500 ease-out hover:border-[#5170DE] hover:text-[#5170DE]`}>
                            Закрыть
                        </button>
                }
            </div>
        </div>

    </Modal>
}

export const RewardGamesModals = ({
    isOpenGems,
    random,
    onCloseGems,
}: RewardGamesModals) => {
    return (
        <Modal isOpen={isOpenGems} type={"mystery"}>
            <div className={`${titleClasses["mystery"]} w-[270px]`}>
                <div className={`${titleClasses["mystery"]} flex flex-col justify-center items-center text-center`}>
                    <div className="mb-[7px]">
                        <GemsModal />
                    </div>

                    <h1 className={`text-2xl font-bold ${titleClasses["mystery"]}`} >Поздравляем</h1>

                    <p className={`text-[12px] ${textClasses["mystery"]}`}>
                        <span style={{ display: 'block', marginBottom: '4px' }}>Вы выиграли </span>
                        <span style={{ display: 'block' }}>
                            <span className={`${titleClasses["mystery"]} font-bold`}>
                                {random}
                            </span> гемов!
                        </span>
                    </p>
                    <button onClick={onCloseGems} className={`${borderClasses["mystery"]} ${titleClasses["mystery"]} text-[16px] font-montserrat font-bold cursor-pointer transition-all duration-500 ease-out hover:border-[#5170DE] hover:text-[#5170DE]`}>
                        Закрыть
                    </button>
                </div>
            </div>

        </Modal>
    )
}

export const RewardCasesModals = ({
    typeCases,
    isOpenCases,
    onCloseCase,
}: RewardCasesModals) => {
    return (
        <Modal isOpen={isOpenCases} type={typeCases.type}>
            <div className={`${titleClasses[typeCases.type]} w-[270px]`}>
                <div className={`${titleClasses[typeCases.type]} flex flex-col justify-center items-center text-center`}>
                    <div className="mb-[7px]">
                        <CaseModalStars />
                    </div>

                    <h1 className={`text-2xl font-bold ${titleClasses[typeCases.type]}`} >Поздравляем</h1>

                    <p className={`text-[12px] ${textClasses[typeCases.type]}`}>
                        Вы выиграли {typeCases.name}!
                    </p>
                    <button onClick={onCloseCase} className={`${borderClasses[typeCases.type]} ${titleClasses[typeCases.type]} text-[16px] font-montserrat font-bold cursor-pointer transition-all duration-500 ease-out hover:border-[#5170DE] hover:text-[#5170DE]`}>
                        Закрыть
                    </button>
                </div>
            </div>

        </Modal>
    )
}

