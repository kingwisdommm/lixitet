'use client';

import { useEffect, useState } from 'react';

interface Prize {
    id: string;
    name: string;
    amount: number;
    color: string;
    icon: string;
    tetWish?: string;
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
        switch (prize.color) {
            case 'gold':
                return 'from-yellow-400 to-yellow-600';
            case 'silver':
                return 'from-gray-300 to-gray-500';
            case 'bronze':
                return 'from-orange-400 to-orange-600';
            case 'red':
                return 'from-red-400 to-red-600';
            case 'blue':
                return 'from-blue-400 to-blue-600';
            case 'green':
                return 'from-green-400 to-green-600';
            case 'purple':
                return 'from-purple-400 to-purple-600';
            case 'pink':
                return 'from-pink-400 to-pink-600';
            default:
                return 'from-gray-600 to-gray-800';
        }
    };

    const getPrizeTitle = () => {
        if (prize.amount === 0) {
            return 'Chúc bạn may mắn! 🍀';
        } else if (prize.amount >= 500000) {
            return 'CHÚC MỪNG! 🎉';
        } else if (prize.amount >= 200000) {
            return 'XIN CHÚC MỪNG! 🎊';
        } else if (prize.amount > 0) {
            return 'CHÚC MỪNG BẠN! ✨';
        }
        return 'Chúc bạn may mắn! 🍀';
    };

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div
                className={`bg-gradient-to-br from-red-900 to-red-950 p-8 rounded-3xl border-4 border-yellow-500 shadow-2xl max-w-md w-full transform transition-all duration-500 ${isVisible ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
                    }`}
            >
                {/* Confetti effect for winners */}
                {prize.amount > 0 && (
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
                        {prize.icon}
                    </div>

                    <h2 className="text-4xl font-bold gradient-text mb-4">
                        {getPrizeTitle()}
                    </h2>

                    <p className="text-xl text-yellow-200 mb-6">
                        {playerName}
                    </p>

                    <div className={`bg-gradient-to-r ${getPrizeColor()} p-6 rounded-2xl mb-6 shadow-lg`}>
                        <p className="text-white text-3xl font-bold">
                            {prize.name}
                        </p>
                        {prize.amount > 0 && (
                            <p className="text-white text-2xl mt-2">
                                {prize.amount.toLocaleString('vi-VN')}đ
                            </p>
                        )}
                    </div>

                    {prize.amount === 0 ? (
                        <div className="mb-6">
                            {prize.tetWish && (
                                <p className="text-yellow-200 text-lg mb-3 font-medium">
                                    {prize.tetWish}
                                </p>
                            )}
                            <p className="text-gray-300">
                                Đừng buồn! Hãy thử lại lần sau nhé! 💪
                            </p>
                        </div>
                    ) : (
                        <p className="text-yellow-200 mb-6">
                            Bạn đã nhận được phần thưởng! 🎁
                        </p>
                    )}

                    <button
                        onClick={onClose}
                        className="w-full py-4 rounded-xl bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-red-900 font-bold text-xl transition-all transform hover:scale-105 active:scale-95 shadow-lg"
                    >
                        Xem Kết Quả ✨
                    </button>
                </div>
            </div>
        </div>
    );
}
