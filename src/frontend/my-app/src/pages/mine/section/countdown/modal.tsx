import { CaseModalStars, GemsModal } from '../../../сase/section/icons';
import { Modal } from "../../../../global/modal";
import 'antd/dist/reset.css';
import { textClasses, titleClasses, borderClasses } from "../../../../global/handle";

type RewardGamesModals = {
    isOpenGems: boolean;
    gems: number;
    onCloseGems: () => void;
}

export const RewardGamesModals = ({
    isOpenGems,
    gems,
    onCloseGems,
}: RewardGamesModals) => {
    return (
        <Modal isOpen={isOpenGems} type={"mystery"}>
            <div className={`${titleClasses["mystery"]} w-[270px]`}>
                <div className={`${titleClasses["mystery"]} flex flex-col justify-center items-center text-center`}>
                    <div className="mb-[7px]">
                        <GemsModal />
                    </div>

                    <h1 className={`text-2xl font-bold ${titleClasses["mystery"]}`} >Успешная добыча</h1>

                    <p className={`text-[12px] ${textClasses["mystery"]}`}>
                        <span style={{ display: 'block', marginBottom: '4px' }}>Ваша шахта добыла </span>
                        <span style={{ display: 'block' }}>
                            <span className={`${titleClasses["mystery"]} font-bold`}>
                                {gems}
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

type RewardsModals = {
    isOpen: boolean;
    gems: number;
    onClose: () => void;
    typeCases: Treasure
}

export interface Treasure {
    type: string,
    name: string | number
}

export const RewardsModals = ({
    isOpen,
    gems,
    onClose,
    typeCases
}: RewardsModals) => {
    return (
        <Modal isOpen={isOpen} type={typeCases.type}>
            <div className={`${titleClasses[typeCases.type]} w-[270px]`}>
                <div className={`${titleClasses[typeCases.type]} flex flex-col justify-center items-center text-center`}>
                    <div className="mb-[7px]">
                        {
                            typeof (typeCases.name) === 'number'
                                ?
                                <GemsModal />
                                :
                                <CaseModalStars />
                        }

                    </div>

                    <h1 className={`text-2xl font-bold ${titleClasses[typeCases.type]}`} >Успешная добыча</h1>

                    {
                        typeof (typeCases.name) === 'number'
                            ?
                            <p className={`text-[12px] ${textClasses[typeCases.type]}`}>
                                Ваша шахта добыла <span className={`font-bold ${titleClasses[typeCases.type]}`}>{typeCases.name + gems}</span> гемов!
                            </p>
                            :
                            <p className={`text-[12px] ${textClasses[typeCases.type]}`}>
                                Ваша шахта добыла <span className={`font-bold ${titleClasses[typeCases.type]}`}>{typeCases.name}</span> и <span className={`${titleClasses["mystery"]} font-bold`}>
                                    {gems}
                                </span> гемов!
                            </p>
                    }
                    <button onClick={onClose} className={`${borderClasses[typeCases.type]} ${titleClasses[typeCases.type]} text-[16px] font-montserrat font-bold cursor-pointer transition-all duration-500 ease-out hover:border-[#5170DE] hover:text-[#5170DE]`}>
                        Закрыть
                    </button>
                </div>
            </div>

        </Modal>
    )
}