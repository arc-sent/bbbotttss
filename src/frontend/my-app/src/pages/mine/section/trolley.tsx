import { useEffect, useState } from "react";
import { Trolley } from "./icons";
import { GemsIcons } from "../../../global/icons";
import type { Particle } from "../../../global/interfaces";

export default function TrolleyClick({
    handleClick,
    particles,
    clicked,
    blink,
    swing,
    hit,
    startDate
}: {
    handleClick: () => void;
    particles: Particle[];
    clicked: boolean;
    blink: boolean;
    swing: boolean;
    hit: number;
    startDate: string
}) {
    const [rewardParticles, setRewardParticles] = useState<Particle[]>([]);
    const [anim, SetAnim] = useState(false);

    useEffect(() => {
        const now = new Date();
        const targetDate = new Date(new Date(startDate).getTime() + 24 * 60 * 60 * 1000);
        const difference = targetDate.getTime() - now.getTime();

        if (difference <= 0) {
            SetAnim(false)
        } else {
            SetAnim(true)
        }
    }, [startDate]);

    useEffect(() => {
        if (anim) {
            const interval = setInterval(() => {
                const newParticle: Particle = {
                    id: Math.random(),
                    x: (Math.random() - 0.5) * 100,
                    y: (Math.random() - 0.5) * 100,
                    rotate: (Math.random() - 0.5) * 360,
                    scale: 0.5 + Math.random() * 0.5,
                    duration: 1000 + Math.random() * 1000,
                };

                setRewardParticles(prev => [...prev, newParticle]);

                setTimeout(() => {
                    setRewardParticles(prev => prev.filter(p => p.id !== newParticle.id));
                }, newParticle.duration);
            }, 3000);

            return () => clearInterval(interval);
        } else {
            setRewardParticles([]);
        }
    }, [anim]);

    return (
        <div
            className={`relative mt-[10px] mb-[20px] transition-transform duration-150 ease-out ${clicked ? "scale-90" : "scale-100"
                } ${anim ? "animate-reward-pulse" : ""}`}
            onClick={handleClick}
        >
            <Trolley blink={blink} swing={swing} />

            {particles.map((p) => (
                <div
                    key={p.id}
                    className="absolute left-1/2 top-0 animate-fly-random"
                    style={{
                        ["--x" as any]: `${p.x}px`,
                        ["--y" as any]: `${p.y}px`,
                        ["--r" as any]: `${p.rotate}deg`,
                        ["--s" as any]: `${p.scale}`,
                        ["--d" as any]: `${p.duration}ms`,
                    }}
                >
                    <div className="flex text-[#5170DE]">
                        {hit} <GemsIcons />
                    </div>
                </div>
            ))}

            {/* Частицы от reward */}
            {rewardParticles.map((p) => (
                <div
                    key={p.id}
                    className="absolute left-1/2 top-0 animate-fly-random"
                    style={{
                        ["--x" as any]: `${p.x}px`,
                        ["--y" as any]: `${p.y}px`,
                        ["--r" as any]: `${p.rotate}deg`,
                        ["--s" as any]: `${p.scale}`,
                        ["--d" as any]: `${p.duration}ms`,
                    }}
                >
                    <div className="flex text-[#5170DE]">
                        <GemsIcons />
                    </div>
                </div>
            ))}

            <style>
                {`
@keyframes fly-random {
  0% {
    opacity: 1;
    transform: translate(0, 0) scale(1) rotate(0deg);
    filter: drop-shadow(0 0 6px rgba(81, 112, 222, 0.8));
  }
  30% {
    transform: translate(calc(var(--x) / 3), calc(var(--y) - 20px))
               scale(var(--s)) rotate(calc(var(--r) / 3));
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(var(--x), calc(var(--y) - 60px))
               scale(calc(var(--s) * 0.4)) rotate(var(--r));
    filter: drop-shadow(0 0 12px rgba(81, 112, 222, 0));
  }
}

@keyframes reward-pulse {
  0%, 100% {
    transform: scale(1);
    filter: drop-shadow(0 0 5px rgba(81, 112, 222, 0.3));
  }
  50% {
    transform: scale(1.05);
    filter: drop-shadow(0 0 10px rgba(81, 112, 222, 0.7));
  }
}

.animate-fly-random {
  animation: fly-random var(--d) forwards ease-in-out;
}

.animate-reward-pulse {
  animation: reward-pulse 3s ease-in-out infinite;
}
`}
            </style>
        </div>
    );
}
