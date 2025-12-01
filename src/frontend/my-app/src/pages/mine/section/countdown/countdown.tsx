import { useState, useEffect } from 'react';
import { borderClasses, titleClasses } from "../../../../global/handle"

function Countdown({ startDate }: { startDate: string }) {

    const targetDate = new Date(new Date(startDate).getTime() + 24 * 60 * 60 * 1000);

    const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

    function calculateTimeLeft() {
        const now = new Date();
        const difference = targetDate.getTime() - now.getTime();

        if (difference <= 0) return null

        return {
            hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
            minutes: Math.floor((difference / 1000 / 60) % 60),
            seconds: Math.floor((difference / 1000) % 60),
        };
    }

    useEffect(() => {
        const timer = setInterval(() => {
            const newTimeLeft = calculateTimeLeft();
            setTimeLeft(newTimeLeft);

            if (!newTimeLeft) clearInterval(timer);
        }, 1000);

        return () => clearInterval(timer);
    }, [startDate]);


    return (
        <div className={`${borderClasses["default"]} ${titleClasses["default"]} text-[16px] font-montserrat font-bold cursor-pointer shadow-[0_0_13.6px_rgba(114,96,151,0.4)] `}>
            {timeLeft?.hours.toString().padStart(2, '0')}:
            {timeLeft?.minutes.toString().padStart(2, '0')}:
            {timeLeft?.seconds.toString().padStart(2, '0')}
        </div>

    );
}

export default Countdown;
