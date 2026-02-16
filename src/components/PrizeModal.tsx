'use client';

import { useEffect, useState } from 'react';

interface Prize {
    type: 'gold' | 'silver' | 'bronze' | 'empty';
    amount: number;
    displayName: string;
}

interface PrizeModalProps {
    prize: Prize;
    playerName: string;
    onClose: () => void;
}

export default function PrizeModal({ prize, playerName, onClose }: PrizeModalProps) {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        setTimeout(() => setIsVisible(true), 100);
    }, []);

    const getPrizeColor = () => {
        switch (prize.type) {
            case 'gold':
                return 'from-yellow-400 to-yellow-600';
            case 'silver':
                return 'from-gray-300 to-gray-500';
            case 'bronze':
                return 'from-orange-400 to-orange-600';
            default:
                return 'from-gray-600 to-gray-800';
        }
    };

    const getPrizeEmoji = () => {
        switch (prize.type) {
            case 'gold':
                return '🏆';
            case 'silver':
                return '🥈';
            case 'bronze':
                return '🥉';
            default:
                return '🍀';
        }
    };

    const getPrizeTitle = () => {
        switch (prize.type) {
            case 'gold':
                return 'CHÚC MỪNG! 🎉';
            case 'silver':
                return 'XIN CHÚC MỪNG! 🎊';
            case 'bronze':
                return 'CHÚC MỪNG BẠN! ✨';
            default:
                return 'Ôi không! 😅';
        }
    };

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div
                className={`bg-gradient-to-br from-red-900 to-red-950 p-8 rounded-3xl border-4 border-yellow-500 shadow-2xl max-w-md w-full transform transition-all duration-500 ${isVisible ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
                    }`}
            >
                {/* Confetti effect for winners */}
                {prize.type !== 'empty' && (
                    <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-3xl">
                        {[...Array(20)].map((_, i) => (
                            <div
                                key={i}
                                className="absolute w-2 h-2 bg-yellow-400 rounded-full animate-bounce"
                                style={{
                                    left: `${Math.random() * 100}%`,
                                    top: `-${Math.random() * 20}%`,
                                    animationDelay: `${Math.random() * 2}s`,
                                    animationDuration: `${2 + Math.random() * 2}s`,
                                }}
                            />
                        ))}
                    </div>
                )}

                <div className="text-center relative">
                    <div className="text-7xl mb-4 animate-bounce">
                        {getPrizeEmoji()}
                    </div>

                    <h2 className="text-4xl font-bold gradient-text mb-4">
                        {getPrizeTitle()}
                    </h2>

                    <p className="text-xl text-yellow-200 mb-6">
                        {playerName}
                    </p>

                    <div className={`bg-gradient-to-r ${getPrizeColor()} p-6 rounded-2xl mb-6 shadow-lg`}>
                        <p className="text-white text-3xl font-bold">
                            {prize.displayName}
                        </p>
                    </div>

                    {prize.type === 'empty' ? (
                        <p className="text-gray-300 mb-6">
                            Đừng buồn! Hãy thử lại lần sau nhé! 💪
                        </p>
                    ) : (
                        <p className="text-yellow-200 mb-6">
                            Bạn đã nhận được phần thưởng! 🎁
                        </p>
                    )}

                    <button
                        onClick={onClose}
                        className="w-full py-4 rounded-xl bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-red-900 font-bold text-xl transition-all transform hover:scale-105 active:scale-95 shadow-lg"
                    >
                        Chơi Lại 🔄
                    </button>
                </div>
            </div>
        </div>
    );
}
