'use client';

import { useState, useEffect } from 'react';
import RedEnvelopeTree from '@/components/RedEnvelopeTree';
import PrizeModal from '@/components/PrizeModal';

interface Prize {
    id: string;
    name: string;
    amount: number;
    color: string;
    icon: string;
    tetWish?: string;
}

interface GameResult {
    playerName: string;
    prize: Prize;
    playedAt: string;
}

export default function Home() {
    const [playerName, setPlayerName] = useState('');
    const [hasStarted, setHasStarted] = useState(false);
    const [showPrize, setShowPrize] = useState(false);
    const [prize, setPrize] = useState<Prize | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [gameResult, setGameResult] = useState<GameResult | null>(null);

    // Check if user has already played on this device
    useEffect(() => {
        const savedResult = localStorage.getItem('lixitet_game_result');
        if (savedResult) {
            try {
                const result = JSON.parse(savedResult) as GameResult;
                setGameResult(result);
                setPlayerName(result.playerName);
                setPrize(result.prize);
                setHasStarted(true);
            } catch (error) {
                console.error('Error loading saved result:', error);
                localStorage.removeItem('lixitet_game_result');
            }
        }
    }, []);

    const handleStart = () => {
        if (playerName.trim()) {
            setHasStarted(true);
        }
    };

    const handleOpenEnvelope = async () => {
        if (isPlaying) return;

        setIsPlaying(true);

        try {
            const response = await fetch('/api/play', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ playerName }),
            });

            const data = await response.json();

            if (data.success) {
                const result: GameResult = {
                    playerName,
                    prize: data.prize,
                    playedAt: new Date().toISOString(),
                };

                // Save to localStorage
                localStorage.setItem('lixitet_game_result', JSON.stringify(result));

                setPrize(data.prize);
                setGameResult(result);
                setShowPrize(true);
            } else {
                alert(data.error || 'Đã xảy ra lỗi!');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Không thể kết nối đến server!');
        } finally {
            setIsPlaying(false);
        }
    };

    const handleCloseModal = () => {
        setShowPrize(false);
    };

    const handleResetGame = () => {
        if (confirm('Bạn có chắc muốn chơi lại? Kết quả hiện tại sẽ bị xóa.')) {
            localStorage.removeItem('lixitet_game_result');
            setGameResult(null);
            setPrize(null);
            setPlayerName('');
            setHasStarted(false);
            setShowPrize(false);
        }
    };

    const getPrizeColorClass = (color: string) => {
        const colorMap: Record<string, string> = {
            gold: 'from-yellow-400 to-yellow-600',
            silver: 'from-gray-300 to-gray-500',
            bronze: 'from-orange-400 to-orange-600',
            red: 'from-red-400 to-red-600',
            blue: 'from-blue-400 to-blue-600',
            green: 'from-green-400 to-green-600',
            purple: 'from-purple-400 to-purple-600',
            pink: 'from-pink-400 to-pink-600',
            gray: 'from-gray-600 to-gray-800',
        };
        return colorMap[color] || 'from-gray-600 to-gray-800';
    };

    return (
        <main className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
            {/* Decorative elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-10 left-10 w-32 h-32 bg-yellow-500/10 rounded-full blur-3xl animate-float"></div>
                <div className="absolute bottom-10 right-10 w-40 h-40 bg-red-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }}></div>
                <div className="absolute top-1/2 left-1/4 w-24 h-24 bg-yellow-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
            </div>

            {!hasStarted ? (
                <div className="z-10 max-w-md w-full">
                    <div className="text-center mb-8">
                        <h1 className="text-6xl font-bold mb-4 gradient-text animate-pulse">
                            🧧 Lì Xì Tết 🧧
                        </h1>
                        <p className="text-xl text-yellow-200 mb-2">Chúc Mừng Năm Mới!</p>
                        <p className="text-gray-300">Nhập tên của bạn để bắt đầu mở lì xì</p>
                    </div>

                    <div className="bg-gradient-to-br from-red-900/50 to-red-950/50 backdrop-blur-sm p-8 rounded-2xl border-2 border-yellow-500/30 shadow-2xl">
                        <input
                            type="text"
                            value={playerName}
                            onChange={(e) => setPlayerName(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleStart()}
                            placeholder="Nhập tên của bạn..."
                            className="w-full px-6 py-4 rounded-xl bg-black/30 border-2 border-yellow-500/50 text-white placeholder-gray-400 focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/50 transition-all text-lg mb-4"
                            autoFocus
                        />

                        <button
                            onClick={handleStart}
                            disabled={!playerName.trim()}
                            className="w-full py-4 rounded-xl bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-red-900 font-bold text-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-yellow-500/50"
                        >
                            Bắt Đầu 🎉
                        </button>
                    </div>

                    <div className="mt-6 text-center">
                        <a
                            href="/admin"
                            className="text-yellow-400 hover:text-yellow-300 text-sm underline transition-colors"
                        >
                            Đăng nhập Admin
                        </a>
                    </div>
                </div>
            ) : gameResult ? (
                // Show result screen if user has already played
                <div className="z-10 max-w-2xl w-full">
                    <div className="text-center mb-8">
                        <h1 className="text-5xl font-bold gradient-text mb-4">
                            🎉 Kết Quả Của Bạn 🎉
                        </h1>
                        <p className="text-xl text-yellow-200">
                            Xin chào, <span className="font-bold">{gameResult.playerName}</span>! 👋
                        </p>
                    </div>

                    <div className="bg-gradient-to-br from-red-900/50 to-red-950/50 backdrop-blur-sm p-8 rounded-2xl border-2 border-yellow-500/30 shadow-2xl">
                        <div className="text-center mb-6">
                            <div className="text-7xl mb-4 animate-bounce">
                                {gameResult.prize.icon}
                            </div>
                            <h2 className="text-3xl font-bold gradient-text mb-2">
                                {gameResult.prize.name}
                            </h2>
                            {gameResult.prize.amount > 0 ? (
                                <div className={`bg-gradient-to-r ${getPrizeColorClass(gameResult.prize.color)} p-6 rounded-2xl mt-4 shadow-lg`}>
                                    <p className="text-white text-4xl font-bold">
                                        {gameResult.prize.amount.toLocaleString('vi-VN')}đ
                                    </p>
                                </div>
                            ) : (
                                <div className="bg-gradient-to-r from-gray-600 to-gray-800 p-6 rounded-2xl mt-4 shadow-lg">
                                    <p className="text-white text-2xl font-bold mb-2">
                                        Chúc bạn may mắn lần sau! 🍀
                                    </p>
                                    {gameResult.prize.tetWish && (
                                        <p className="text-yellow-200 text-lg">
                                            {gameResult.prize.tetWish}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="border-t border-yellow-500/30 pt-6 mt-6">
                            <p className="text-gray-300 text-center mb-4">
                                Thời gian chơi: {new Date(gameResult.playedAt).toLocaleString('vi-VN')}
                            </p>
                            <p className="text-yellow-200 text-center text-sm mb-4">
                                ℹ️ Mỗi thiết bị chỉ được chơi 1 lần
                            </p>
                            <button
                                onClick={handleResetGame}
                                className="w-full py-3 rounded-xl bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-500 hover:to-gray-600 text-white font-bold transition-all transform hover:scale-105 active:scale-95 shadow-lg"
                            >
                                🔄 Chơi lại (Reset)
                            </button>
                        </div>
                    </div>

                    <div className="mt-6 text-center">
                        <a
                            href="/admin"
                            className="text-yellow-400 hover:text-yellow-300 text-sm underline transition-colors"
                        >
                            Đăng nhập Admin
                        </a>
                    </div>
                </div>
            ) : (
                // Show game tree if user hasn't played yet
                <div className="z-10 w-full max-w-6xl">
                    <div className="text-center mb-8">
                        <h2 className="text-4xl font-bold gradient-text mb-2">
                            Xin chào, {playerName}! 👋
                        </h2>
                        <p className="text-yellow-200 text-lg">
                            Chọn một lì xì để mở và nhận quà may mắn!
                        </p>
                    </div>

                    <RedEnvelopeTree onOpenEnvelope={handleOpenEnvelope} isPlaying={isPlaying} />
                </div>
            )}

            {showPrize && prize && !gameResult && (
                <PrizeModal
                    prize={prize}
                    playerName={playerName}
                    onClose={handleCloseModal}
                />
            )}
        </main>
    );
}
