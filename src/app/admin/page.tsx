'use client';

import { useState, useEffect } from 'react';

interface Prize {
    type: 'gold' | 'silver' | 'bronze' | 'empty';
    amount: number;
    remaining: number;
    displayName: string;
}

interface GameConfig {
    totalRedEnvelopes: number;
    prizes: Prize[];
    isActive: boolean;
}

interface Player {
    _id: string;
    name: string;
    prizeType: string;
    prizeName: string;
    playedAt: string;
}

export default function AdminPage() {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [config, setConfig] = useState<GameConfig | null>(null);
    const [players, setPlayers] = useState<Player[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [activeTab, setActiveTab] = useState<'results' | 'config'>('results');

    // Form states for config
    const [totalEnvelopes, setTotalEnvelopes] = useState(100);
    const [goldCount, setGoldCount] = useState(5);
    const [goldAmount, setGoldAmount] = useState(500000);
    const [silverCount, setSilverCount] = useState(10);
    const [silverAmount, setSilverAmount] = useState(200000);
    const [bronzeCount, setBronzeCount] = useState(20);
    const [bronzeAmount, setBronzeAmount] = useState(50000);

    useEffect(() => {
        if (isLoggedIn) {
            fetchConfig();
            fetchResults();
        }
    }, [isLoggedIn]);

    useEffect(() => {
        if (config) {
            setTotalEnvelopes(config.totalRedEnvelopes);
            const gold = config.prizes.find(p => p.type === 'gold');
            const silver = config.prizes.find(p => p.type === 'silver');
            const bronze = config.prizes.find(p => p.type === 'bronze');

            if (gold) {
                setGoldCount(gold.remaining);
                setGoldAmount(gold.amount);
            }
            if (silver) {
                setSilverCount(silver.remaining);
                setSilverAmount(silver.amount);
            }
            if (bronze) {
                setBronzeCount(bronze.remaining);
                setBronzeAmount(bronze.amount);
            }
        }
    }, [config]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const response = await fetch('/api/admin/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ username, password }),
            });

            const data = await response.json();

            if (data.success) {
                setIsLoggedIn(true);
            } else {
                alert('Sai tên đăng nhập hoặc mật khẩu!');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Không thể kết nối đến server!');
        } finally {
            setIsLoading(false);
        }
    };

    const fetchConfig = async () => {
        try {
            const response = await fetch('/api/config');
            const data = await response.json();
            if (data.success) {
                setConfig(data.config);
            }
        } catch (error) {
            console.error('Error fetching config:', error);
        }
    };

    const fetchResults = async () => {
        try {
            const response = await fetch('/api/results');
            const data = await response.json();
            if (data.success) {
                setPlayers(data.players);
            }
        } catch (error) {
            console.error('Error fetching results:', error);
        }
    };

    const handleReset = async () => {
        if (!confirm('Bạn có chắc chắn muốn reset game? Tất cả dữ liệu sẽ bị xóa!')) {
            return;
        }

        setIsLoading(true);
        try {
            const response = await fetch('/api/reset', {
                method: 'POST',
            });

            const data = await response.json();

            if (data.success) {
                alert('Reset game thành công!');
                fetchConfig();
                fetchResults();
            } else {
                alert('Có lỗi xảy ra!');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Không thể kết nối đến server!');
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpdateConfig = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        const emptyCount = totalEnvelopes - goldCount - silverCount - bronzeCount;

        if (emptyCount < 0) {
            alert('Tổng số lì xì không hợp lệ!');
            setIsLoading(false);
            return;
        }

        try {
            const response = await fetch('/api/config', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    totalRedEnvelopes: totalEnvelopes,
                    prizes: [
                        { type: 'gold', amount: goldAmount, remaining: goldCount, displayName: `${goldAmount.toLocaleString('vi-VN')}đ` },
                        { type: 'silver', amount: silverAmount, remaining: silverCount, displayName: `${silverAmount.toLocaleString('vi-VN')}đ` },
                        { type: 'bronze', amount: bronzeAmount, remaining: bronzeCount, displayName: `${bronzeAmount.toLocaleString('vi-VN')}đ` },
                        { type: 'empty', amount: 0, remaining: emptyCount, displayName: 'Chúc bạn may mắn lần sau!' },
                    ],
                }),
            });

            const data = await response.json();

            if (data.success) {
                alert('Cập nhật cấu hình thành công!');
                fetchConfig();
            } else {
                alert('Có lỗi xảy ra!');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Không thể kết nối đến server!');
        } finally {
            setIsLoading(false);
        }
    };

    const getPrizeTypeColor = (type: string) => {
        switch (type) {
            case 'gold':
                return 'bg-yellow-500';
            case 'silver':
                return 'bg-gray-400';
            case 'bronze':
                return 'bg-orange-500';
            default:
                return 'bg-gray-600';
        }
    };

    if (!isLoggedIn) {
        return (
            <main className="min-h-screen flex items-center justify-center p-4">
                <div className="max-w-md w-full">
                    <div className="text-center mb-8">
                        <h1 className="text-5xl font-bold gradient-text mb-4">
                            🔐 Admin Login
                        </h1>
                        <p className="text-gray-300">Đăng nhập để quản lý game</p>
                    </div>

                    <form onSubmit={handleLogin} className="bg-gradient-to-br from-red-900/50 to-red-950/50 backdrop-blur-sm p-8 rounded-2xl border-2 border-yellow-500/30 shadow-2xl">
                        <div className="mb-4">
                            <label className="block text-yellow-200 mb-2">Tên đăng nhập</label>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full px-4 py-3 rounded-lg bg-black/30 border-2 border-yellow-500/50 text-white focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/50 transition-all"
                                required
                            />
                        </div>

                        <div className="mb-6">
                            <label className="block text-yellow-200 mb-2">Mật khẩu</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-4 py-3 rounded-lg bg-black/30 border-2 border-yellow-500/50 text-white focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/50 transition-all"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-3 rounded-lg bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-red-900 font-bold text-lg disabled:opacity-50 transition-all transform hover:scale-105 active:scale-95 shadow-lg"
                        >
                            {isLoading ? 'Đang đăng nhập...' : 'Đăng nhập'}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <a href="/" className="text-yellow-400 hover:text-yellow-300 underline transition-colors">
                            ← Quay lại trang chủ
                        </a>
                    </div>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen p-4 md:p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-4xl md:text-5xl font-bold gradient-text">
                        🎮 Admin Dashboard
                    </h1>
                    <a
                        href="/"
                        className="px-6 py-3 rounded-lg bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-red-900 font-bold transition-all transform hover:scale-105 shadow-lg"
                    >
                        ← Trang chủ
                    </a>
                </div>

                {/* Tabs */}
                <div className="flex gap-4 mb-6">
                    <button
                        onClick={() => setActiveTab('results')}
                        className={`px-6 py-3 rounded-lg font-bold transition-all ${activeTab === 'results'
                                ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-red-900'
                                : 'bg-red-900/50 text-yellow-200 hover:bg-red-900/70'
                            }`}
                    >
                        📊 Kết quả
                    </button>
                    <button
                        onClick={() => setActiveTab('config')}
                        className={`px-6 py-3 rounded-lg font-bold transition-all ${activeTab === 'config'
                                ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-red-900'
                                : 'bg-red-900/50 text-yellow-200 hover:bg-red-900/70'
                            }`}
                    >
                        ⚙️ Cấu hình
                    </button>
                </div>

                {activeTab === 'results' && (
                    <div>
                        {/* Statistics */}
                        {config && (
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                                <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 backdrop-blur-sm p-6 rounded-xl border-2 border-yellow-500/30">
                                    <div className="text-yellow-400 text-sm mb-2">Tổng lì xì</div>
                                    <div className="text-3xl font-bold text-white">{config.totalRedEnvelopes}</div>
                                </div>
                                <div className="bg-gradient-to-br from-green-500/20 to-green-600/20 backdrop-blur-sm p-6 rounded-xl border-2 border-green-500/30">
                                    <div className="text-green-400 text-sm mb-2">Đã chơi</div>
                                    <div className="text-3xl font-bold text-white">{players.length}</div>
                                </div>
                                <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 backdrop-blur-sm p-6 rounded-xl border-2 border-blue-500/30">
                                    <div className="text-blue-400 text-sm mb-2">Còn lại</div>
                                    <div className="text-3xl font-bold text-white">
                                        {config.prizes.reduce((sum, p) => sum + p.remaining, 0)}
                                    </div>
                                </div>
                                <div className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 backdrop-blur-sm p-6 rounded-xl border-2 border-purple-500/30">
                                    <div className="text-purple-400 text-sm mb-2">Người thắng</div>
                                    <div className="text-3xl font-bold text-white">
                                        {players.filter(p => p.prizeType !== 'empty').length}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Reset button */}
                        <div className="mb-6">
                            <button
                                onClick={handleReset}
                                disabled={isLoading}
                                className="px-6 py-3 rounded-lg bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold transition-all transform hover:scale-105 active:scale-95 shadow-lg disabled:opacity-50"
                            >
                                🔄 Reset Game
                            </button>
                        </div>

                        {/* Results table */}
                        <div className="bg-gradient-to-br from-red-900/50 to-red-950/50 backdrop-blur-sm rounded-2xl border-2 border-yellow-500/30 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-black/30">
                                        <tr>
                                            <th className="px-6 py-4 text-left text-yellow-400 font-bold">#</th>
                                            <th className="px-6 py-4 text-left text-yellow-400 font-bold">Tên</th>
                                            <th className="px-6 py-4 text-left text-yellow-400 font-bold">Loại</th>
                                            <th className="px-6 py-4 text-left text-yellow-400 font-bold">Phần thưởng</th>
                                            <th className="px-6 py-4 text-left text-yellow-400 font-bold">Thời gian</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {players.map((player, index) => (
                                            <tr key={player._id} className="border-t border-yellow-500/10 hover:bg-black/20 transition-colors">
                                                <td className="px-6 py-4 text-gray-300">{index + 1}</td>
                                                <td className="px-6 py-4 text-white font-medium">{player.name}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-3 py-1 rounded-full text-white text-sm font-bold ${getPrizeTypeColor(player.prizeType)}`}>
                                                        {player.prizeType}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-yellow-200">{player.prizeName}</td>
                                                <td className="px-6 py-4 text-gray-400">
                                                    {new Date(player.playedAt).toLocaleString('vi-VN')}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {players.length === 0 && (
                                    <div className="text-center py-12 text-gray-400">
                                        Chưa có ai chơi
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'config' && (
                    <div className="bg-gradient-to-br from-red-900/50 to-red-950/50 backdrop-blur-sm p-8 rounded-2xl border-2 border-yellow-500/30">
                        <h2 className="text-2xl font-bold text-yellow-400 mb-6">Cấu hình Game</h2>

                        <form onSubmit={handleUpdateConfig} className="space-y-6">
                            <div>
                                <label className="block text-yellow-200 mb-2 font-medium">Tổng số lì xì</label>
                                <input
                                    type="number"
                                    value={totalEnvelopes}
                                    onChange={(e) => setTotalEnvelopes(parseInt(e.target.value))}
                                    className="w-full px-4 py-3 rounded-lg bg-black/30 border-2 border-yellow-500/50 text-white focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/50 transition-all"
                                    min="1"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-yellow-200 mb-2 font-medium">Số lượng Vàng 🏆</label>
                                    <input
                                        type="number"
                                        value={goldCount}
                                        onChange={(e) => setGoldCount(parseInt(e.target.value))}
                                        className="w-full px-4 py-3 rounded-lg bg-black/30 border-2 border-yellow-500/50 text-white focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/50 transition-all"
                                        min="0"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-yellow-200 mb-2 font-medium">Giá trị Vàng (VNĐ)</label>
                                    <input
                                        type="number"
                                        value={goldAmount}
                                        onChange={(e) => setGoldAmount(parseInt(e.target.value))}
                                        className="w-full px-4 py-3 rounded-lg bg-black/30 border-2 border-yellow-500/50 text-white focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/50 transition-all"
                                        min="0"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-yellow-200 mb-2 font-medium">Số lượng Bạc 🥈</label>
                                    <input
                                        type="number"
                                        value={silverCount}
                                        onChange={(e) => setSilverCount(parseInt(e.target.value))}
                                        className="w-full px-4 py-3 rounded-lg bg-black/30 border-2 border-yellow-500/50 text-white focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/50 transition-all"
                                        min="0"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-yellow-200 mb-2 font-medium">Giá trị Bạc (VNĐ)</label>
                                    <input
                                        type="number"
                                        value={silverAmount}
                                        onChange={(e) => setSilverAmount(parseInt(e.target.value))}
                                        className="w-full px-4 py-3 rounded-lg bg-black/30 border-2 border-yellow-500/50 text-white focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/50 transition-all"
                                        min="0"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-yellow-200 mb-2 font-medium">Số lượng Đồng 🥉</label>
                                    <input
                                        type="number"
                                        value={bronzeCount}
                                        onChange={(e) => setBronzeCount(parseInt(e.target.value))}
                                        className="w-full px-4 py-3 rounded-lg bg-black/30 border-2 border-yellow-500/50 text-white focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/50 transition-all"
                                        min="0"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-yellow-200 mb-2 font-medium">Giá trị Đồng (VNĐ)</label>
                                    <input
                                        type="number"
                                        value={bronzeAmount}
                                        onChange={(e) => setBronzeAmount(parseInt(e.target.value))}
                                        className="w-full px-4 py-3 rounded-lg bg-black/30 border-2 border-yellow-500/50 text-white focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/50 transition-all"
                                        min="0"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="bg-yellow-500/10 border-2 border-yellow-500/30 rounded-lg p-4">
                                <p className="text-yellow-200">
                                    Số lì xì trống: <span className="font-bold">{totalEnvelopes - goldCount - silverCount - bronzeCount}</span>
                                </p>
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full py-4 rounded-lg bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-red-900 font-bold text-xl disabled:opacity-50 transition-all transform hover:scale-105 active:scale-95 shadow-lg"
                            >
                                {isLoading ? 'Đang lưu...' : '💾 Lưu cấu hình'}
                            </button>
                        </form>
                    </div>
                )}
            </div>
        </main>
    );
}
