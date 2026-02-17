'use client';

import { useState, useEffect } from 'react';
import { IPrize } from '@/models/Game';
import { TET_WISHES_LIBRARY, getAllWishes, getWishesByCategory } from '@/lib/tetWishes';

interface GameConfig {
    totalRedEnvelopes: number;
    prizes: IPrize[];
    tetWishes: string[];
    isActive: boolean;
}

interface Player {
    _id: string;
    name: string;
    prizeId: string;
    prizeName: string;
    prizeAmount: number;
    prizeColor: string;
    prizeIcon: string;
    tetWish?: string;
    playedAt: string;
}

export default function AdminPage() {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [config, setConfig] = useState<GameConfig | null>(null);
    const [players, setPlayers] = useState<Player[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [activeTab, setActiveTab] = useState<'results' | 'config' | 'wishes'>('results');

    // Form states for config
    const [totalEnvelopes, setTotalEnvelopes] = useState(100);
    const [prizes, setPrizes] = useState<IPrize[]>([]);
    const [tetWishes, setTetWishes] = useState<string[]>([]);
    const [newWish, setNewWish] = useState('');

    useEffect(() => {
        if (isLoggedIn) {
            fetchConfig();
            fetchResults();
        }
    }, [isLoggedIn]);

    useEffect(() => {
        if (config) {
            setTotalEnvelopes(config.totalRedEnvelopes);
            setPrizes(config.prizes);
            setTetWishes(config.tetWishes || []);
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

        const totalPrizes = prizes.reduce((sum, p) => sum + p.remaining, 0);

        // Only validate if total exceeds limit
        if (totalPrizes > totalEnvelopes) {
            alert(`Tổng số lì xì vượt quá ${totalEnvelopes}! Hiện tại: ${totalPrizes}. Vui lòng giảm số lượng.`);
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
                    prizes: prizes,
                    tetWishes: tetWishes,
                }),
            });

            const data = await response.json();

            if (data.success) {
                const remaining = totalEnvelopes - totalPrizes;
                if (remaining > 0) {
                    alert(`Cập nhật thành công! Đã tự động thêm ${remaining} lì xì với lời chúc tết (0đ).`);
                } else {
                    alert('Cập nhật cấu hình thành công!');
                }
                fetchConfig();
            } else {
                alert(data.error || 'Có lỗi xảy ra!');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Không thể kết nối đến server!');
        } finally {
            setIsLoading(false);
        }
    };

    const addPrize = () => {
        const newId = `prize_${Date.now()}`;
        setPrizes([
            ...prizes,
            {
                id: newId,
                name: 'Phần thưởng mới',
                amount: 0,
                remaining: 0,
                color: 'blue',
                icon: '🎁',
            },
        ]);
    };

    const updatePrize = (index: number, field: keyof IPrize, value: string | number) => {
        const newPrizes = [...prizes];
        (newPrizes[index] as any)[field] = value;
        setPrizes(newPrizes);
    };

    const removePrize = (index: number) => {
        if (confirm('Bạn có chắc muốn xóa phần thưởng này?')) {
            setPrizes(prizes.filter((_, i) => i !== index));
        }
    };

    const addWish = () => {
        if (newWish.trim()) {
            setTetWishes([...tetWishes, newWish.trim()]);
            setNewWish('');
        }
    };

    const removeWish = (index: number) => {
        setTetWishes(tetWishes.filter((_, i) => i !== index));
    };

    const importAllWishes = () => {
        const allWishes = getAllWishes();
        setTetWishes(allWishes);
        alert(`Đã import ${allWishes.length} lời chúc từ thư viện!`);
    };

    const importWishesByCategory = (category: keyof typeof TET_WISHES_LIBRARY) => {
        const wishes = getWishesByCategory(category);
        setTetWishes([...tetWishes, ...wishes]);
        alert(`Đã thêm ${wishes.length} lời chúc từ danh mục "${getCategoryName(category)}"!`);
    };

    const getCategoryName = (category: keyof typeof TET_WISHES_LIBRARY): string => {
        const names: Record<keyof typeof TET_WISHES_LIBRARY, string> = {
            traditional: 'Truyền thống',
            modern: 'Hiện đại',
            funny: 'Hài hước',
            business: 'Kinh doanh',
            love: 'Tình yêu',
            family: 'Gia đình',
            health: 'Sức khỏe',
            students: 'Học sinh',
        };
        return names[category] || category;
    };

    const getPrizeColorClass = (color: string) => {
        const colorMap: Record<string, string> = {
            gold: 'bg-yellow-500',
            silver: 'bg-gray-400',
            bronze: 'bg-orange-500',
            red: 'bg-red-500',
            blue: 'bg-blue-500',
            green: 'bg-green-500',
            purple: 'bg-purple-500',
            pink: 'bg-pink-500',
            gray: 'bg-gray-600',
        };
        return colorMap[color] || 'bg-gray-600';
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
                <div className="flex gap-4 mb-6 flex-wrap">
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
                        ⚙️ Cấu hình phần thưởng
                    </button>
                    <button
                        onClick={() => setActiveTab('wishes')}
                        className={`px-6 py-3 rounded-lg font-bold transition-all ${activeTab === 'wishes'
                            ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-red-900'
                            : 'bg-red-900/50 text-yellow-200 hover:bg-red-900/70'
                            }`}
                    >
                        🎊 Lời chúc tết
                    </button>
                </div>

                {activeTab === 'results' && (
                    <div>
                        {/* Statistics */}
                        {config && (
                            <>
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
                                            {players.filter(p => p.prizeAmount > 0).length}
                                        </div>
                                    </div>
                                </div>

                                {/* Prize Money Statistics */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                                    <div className="bg-gradient-to-br from-emerald-500/20 to-emerald-600/20 backdrop-blur-sm p-6 rounded-xl border-2 border-emerald-500/30">
                                        <div className="text-emerald-400 text-sm mb-2">💰 Tổng ngân sách</div>
                                        <div className="text-2xl font-bold text-white">
                                            {config.prizes.reduce((sum, p) => sum + (p.amount * p.remaining), 0).toLocaleString('vi-VN')}đ
                                        </div>
                                        <div className="text-emerald-300 text-xs mt-1">Tổng giá trị còn lại</div>
                                    </div>
                                    <div className="bg-gradient-to-br from-orange-500/20 to-orange-600/20 backdrop-blur-sm p-6 rounded-xl border-2 border-orange-500/30">
                                        <div className="text-orange-400 text-sm mb-2">💸 Đã phát thưởng</div>
                                        <div className="text-2xl font-bold text-white">
                                            {players.reduce((sum, p) => sum + (p.prizeAmount || 0), 0).toLocaleString('vi-VN')}đ
                                        </div>
                                        <div className="text-orange-300 text-xs mt-1">Tổng tiền đã trao</div>
                                    </div>
                                    <div className="bg-gradient-to-br from-cyan-500/20 to-cyan-600/20 backdrop-blur-sm p-6 rounded-xl border-2 border-cyan-500/30">
                                        <div className="text-cyan-400 text-sm mb-2">📊 Tỷ lệ phát thưởng</div>
                                        <div className="text-2xl font-bold text-white">
                                            {players.length > 0
                                                ? ((players.filter(p => p.prizeAmount > 0).length / players.length) * 100).toFixed(1)
                                                : 0}%
                                        </div>
                                        <div className="text-cyan-300 text-xs mt-1">
                                            {players.filter(p => p.prizeAmount > 0).length}/{players.length} người trúng
                                        </div>
                                    </div>
                                </div>
                            </>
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
                                            <th className="px-6 py-4 text-left text-yellow-400 font-bold">Phần thưởng</th>
                                            <th className="px-6 py-4 text-left text-yellow-400 font-bold">Giá trị</th>
                                            <th className="px-6 py-4 text-left text-yellow-400 font-bold">Lời chúc</th>
                                            <th className="px-6 py-4 text-left text-yellow-400 font-bold">Thời gian</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {players.map((player, index) => (
                                            <tr key={player._id} className="border-t border-yellow-500/10 hover:bg-black/20 transition-colors">
                                                <td className="px-6 py-4 text-gray-300">{index + 1}</td>
                                                <td className="px-6 py-4 text-white font-medium">{player.name}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-3 py-1 rounded-full text-white text-sm font-bold ${getPrizeColorClass(player.prizeColor)}`}>
                                                        {player.prizeIcon} {player.prizeName}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-yellow-200">
                                                    {player.prizeAmount > 0 ? `${player.prizeAmount.toLocaleString('vi-VN')}đ` : '-'}
                                                </td>
                                                <td className="px-6 py-4 text-gray-400 max-w-xs truncate">
                                                    {player.tetWish || '-'}
                                                </td>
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
                        <h2 className="text-2xl font-bold text-yellow-400 mb-6">Cấu hình Phần thưởng</h2>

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

                            <div>
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-xl font-bold text-yellow-200">Danh sách phần thưởng</h3>
                                    <button
                                        type="button"
                                        onClick={addPrize}
                                        className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-500 text-white font-bold transition-all"
                                    >
                                        + Thêm phần thưởng
                                    </button>
                                </div>

                                <div className="space-y-4">
                                    {prizes.map((prize, index) => (
                                        <div key={prize.id} className="bg-black/30 p-4 rounded-lg border-2 border-yellow-500/30">
                                            <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                                                <div className="md:col-span-2">
                                                    <label className="block text-yellow-200 text-sm mb-1">Tên phần thưởng</label>
                                                    <input
                                                        type="text"
                                                        value={prize.name}
                                                        onChange={(e) => updatePrize(index, 'name', e.target.value)}
                                                        className="w-full px-3 py-2 rounded bg-black/50 border border-yellow-500/50 text-white text-sm"
                                                        required
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-yellow-200 text-sm mb-1">Giá trị (VNĐ)</label>
                                                    <input
                                                        type="number"
                                                        value={prize.amount}
                                                        onChange={(e) => updatePrize(index, 'amount', parseInt(e.target.value))}
                                                        className="w-full px-3 py-2 rounded bg-black/50 border border-yellow-500/50 text-white text-sm"
                                                        min="0"
                                                        required
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-yellow-200 text-sm mb-1">Số lượng</label>
                                                    <input
                                                        type="number"
                                                        value={prize.remaining}
                                                        onChange={(e) => updatePrize(index, 'remaining', parseInt(e.target.value))}
                                                        className="w-full px-3 py-2 rounded bg-black/50 border border-yellow-500/50 text-white text-sm"
                                                        min="0"
                                                        required
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-yellow-200 text-sm mb-1">Màu</label>
                                                    <select
                                                        value={prize.color}
                                                        onChange={(e) => updatePrize(index, 'color', e.target.value)}
                                                        className="w-full px-3 py-2 rounded bg-black/50 border border-yellow-500/50 text-white text-sm"
                                                    >
                                                        <option value="gold">Vàng</option>
                                                        <option value="silver">Bạc</option>
                                                        <option value="bronze">Đồng</option>
                                                        <option value="red">Đỏ</option>
                                                        <option value="blue">Xanh dương</option>
                                                        <option value="green">Xanh lá</option>
                                                        <option value="purple">Tím</option>
                                                        <option value="pink">Hồng</option>
                                                        <option value="gray">Xám</option>
                                                    </select>
                                                </div>
                                                <div className="flex items-end gap-2">
                                                    <div className="flex-1">
                                                        <label className="block text-yellow-200 text-sm mb-1">Icon</label>
                                                        <input
                                                            type="text"
                                                            value={prize.icon}
                                                            onChange={(e) => updatePrize(index, 'icon', e.target.value)}
                                                            className="w-full px-3 py-2 rounded bg-black/50 border border-yellow-500/50 text-white text-sm"
                                                            placeholder="🎁"
                                                            required
                                                        />
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => removePrize(index)}
                                                        className="px-3 py-2 rounded bg-red-600 hover:bg-red-500 text-white font-bold transition-all"
                                                    >
                                                        🗑️
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-yellow-500/10 border-2 border-yellow-500/30 rounded-lg p-4 space-y-2">
                                <p className="text-yellow-200">
                                    Tổng số lì xì đã cấu hình: <span className="font-bold">{prizes.reduce((sum, p) => sum + p.remaining, 0)}</span> / {totalEnvelopes}
                                </p>
                                <p className="text-green-300">
                                    💰 Tổng giá trị giải thưởng: <span className="font-bold text-2xl">{prizes.reduce((sum, p) => sum + (p.amount * p.remaining), 0).toLocaleString('vi-VN')}đ</span>
                                </p>
                                <div className="pt-2 border-t border-yellow-500/30">
                                    <p className="text-gray-300 text-sm mb-1">Chi tiết theo phần thưởng:</p>
                                    <div className="space-y-1">
                                        {prizes.filter(p => p.amount > 0).map((prize, idx) => (
                                            <p key={idx} className="text-gray-400 text-sm">
                                                • {prize.icon} {prize.name}: {prize.amount.toLocaleString('vi-VN')}đ × {prize.remaining} = <span className="text-yellow-300 font-semibold">{(prize.amount * prize.remaining).toLocaleString('vi-VN')}đ</span>
                                            </p>
                                        ))}
                                    </div>
                                </div>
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

                {activeTab === 'wishes' && (
                    <div className="bg-gradient-to-br from-red-900/50 to-red-950/50 backdrop-blur-sm p-8 rounded-2xl border-2 border-yellow-500/30">
                        <h2 className="text-2xl font-bold text-yellow-400 mb-6">Lời chúc Tết</h2>
                        <p className="text-gray-300 mb-6">
                            Các lời chúc này sẽ hiển thị ngẫu nhiên khi người chơi không trúng thưởng (phần thưởng có giá trị = 0đ)
                        </p>

                        {/* Import from library */}
                        <div className="mb-6 bg-blue-900/30 border-2 border-blue-500/30 rounded-xl p-6">
                            <h3 className="text-xl font-bold text-blue-300 mb-4">📚 Import từ thư viện</h3>
                            <p className="text-gray-300 mb-4 text-sm">
                                Thư viện có sẵn 80+ lời chúc tết được phân loại theo chủ đề. Bạn có thể import tất cả hoặc chọn theo danh mục.
                            </p>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                                <button
                                    type="button"
                                    onClick={() => importWishesByCategory('traditional')}
                                    className="px-4 py-3 rounded-lg bg-yellow-600 hover:bg-yellow-500 text-white font-bold transition-all text-left"
                                >
                                    🏮 Truyền thống (15 lời chúc)
                                </button>
                                <button
                                    type="button"
                                    onClick={() => importWishesByCategory('modern')}
                                    className="px-4 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold transition-all text-left"
                                >
                                    ✨ Hiện đại (10 lời chúc)
                                </button>
                                <button
                                    type="button"
                                    onClick={() => importWishesByCategory('funny')}
                                    className="px-4 py-3 rounded-lg bg-pink-600 hover:bg-pink-500 text-white font-bold transition-all text-left"
                                >
                                    😄 Hài hước (10 lời chúc)
                                </button>
                                <button
                                    type="button"
                                    onClick={() => importWishesByCategory('business')}
                                    className="px-4 py-3 rounded-lg bg-green-600 hover:bg-green-500 text-white font-bold transition-all text-left"
                                >
                                    💼 Kinh doanh (10 lời chúc)
                                </button>
                                <button
                                    type="button"
                                    onClick={() => importWishesByCategory('love')}
                                    className="px-4 py-3 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold transition-all text-left"
                                >
                                    💕 Tình yêu (10 lời chúc)
                                </button>
                                <button
                                    type="button"
                                    onClick={() => importWishesByCategory('family')}
                                    className="px-4 py-3 rounded-lg bg-orange-600 hover:bg-orange-500 text-white font-bold transition-all text-left"
                                >
                                    👨‍👩‍👧 Gia đình (10 lời chúc)
                                </button>
                                <button
                                    type="button"
                                    onClick={() => importWishesByCategory('health')}
                                    className="px-4 py-3 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-bold transition-all text-left"
                                >
                                    💪 Sức khỏe (10 lời chúc)
                                </button>
                                <button
                                    type="button"
                                    onClick={() => importWishesByCategory('students')}
                                    className="px-4 py-3 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold transition-all text-left"
                                >
                                    📚 Học sinh (10 lời chúc)
                                </button>
                            </div>

                            <button
                                type="button"
                                onClick={importAllWishes}
                                className="w-full px-6 py-3 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold transition-all transform hover:scale-105"
                            >
                                📥 Import tất cả (80+ lời chúc)
                            </button>
                        </div>

                        {/* Manual add */}
                        <div className="mb-6">
                            <h3 className="text-lg font-bold text-yellow-200 mb-3">✍️ Thêm lời chúc thủ công</h3>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={newWish}
                                    onChange={(e) => setNewWish(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addWish())}
                                    placeholder="Nhập lời chúc mới..."
                                    className="flex-1 px-4 py-3 rounded-lg bg-black/30 border-2 border-yellow-500/50 text-white focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/50 transition-all"
                                />
                                <button
                                    type="button"
                                    onClick={addWish}
                                    className="px-6 py-3 rounded-lg bg-green-600 hover:bg-green-500 text-white font-bold transition-all"
                                >
                                    + Thêm
                                </button>
                            </div>
                        </div>

                        {/* Current wishes list */}
                        <div className="mb-6">
                            <div className="flex justify-between items-center mb-3">
                                <h3 className="text-lg font-bold text-yellow-200">
                                    📋 Danh sách lời chúc hiện tại ({tetWishes.length})
                                </h3>
                                {tetWishes.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (confirm('Bạn có chắc muốn xóa tất cả lời chúc?')) {
                                                setTetWishes([]);
                                            }
                                        }}
                                        className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-bold transition-all"
                                    >
                                        🗑️ Xóa tất cả
                                    </button>
                                )}
                            </div>

                            <div className="space-y-3 max-h-96 overflow-y-auto">
                                {tetWishes.map((wish, index) => (
                                    <div key={index} className="flex items-center gap-3 bg-black/30 p-4 rounded-lg border border-yellow-500/30">
                                        <span className="text-2xl">🎊</span>
                                        <p className="flex-1 text-white">{wish}</p>
                                        <button
                                            onClick={() => removeWish(index)}
                                            className="px-3 py-2 rounded bg-red-600 hover:bg-red-500 text-white font-bold transition-all"
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {tetWishes.length === 0 && (
                            <div className="text-center py-8 text-gray-400 bg-black/20 rounded-lg border-2 border-dashed border-gray-600">
                                <p className="text-lg mb-2">Chưa có lời chúc nào</p>
                                <p className="text-sm">Hãy import từ thư viện hoặc thêm lời chúc thủ công!</p>
                            </div>
                        )}

                        <button
                            onClick={handleUpdateConfig}
                            disabled={isLoading}
                            className="w-full py-4 rounded-lg bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-red-900 font-bold text-xl disabled:opacity-50 transition-all transform hover:scale-105 active:scale-95 shadow-lg mt-6"
                        >
                            {isLoading ? 'Đang lưu...' : '💾 Lưu lời chúc'}
                        </button>
                    </div>
                )}
            </div>
        </main>
    );
}
