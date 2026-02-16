'use client';

interface RedEnvelopeTreeProps {
    onOpenEnvelope: () => void;
    isPlaying: boolean;
}

export default function RedEnvelopeTree({ onOpenEnvelope, isPlaying }: RedEnvelopeTreeProps) {
    const envelopes = [
        // Top row - 1 envelope
        { id: 1, row: 1, delay: 0 },
        // Second row - 2 envelopes
        { id: 2, row: 2, delay: 0.1 },
        { id: 3, row: 2, delay: 0.2 },
        // Third row - 3 envelopes
        { id: 4, row: 3, delay: 0.3 },
        { id: 5, row: 3, delay: 0.4 },
        { id: 6, row: 3, delay: 0.5 },
        // Fourth row - 4 envelopes
        { id: 7, row: 4, delay: 0.6 },
        { id: 8, row: 4, delay: 0.7 },
        { id: 9, row: 4, delay: 0.8 },
        { id: 10, row: 4, delay: 0.9 },
        // Fifth row - 5 envelopes
        { id: 11, row: 5, delay: 1.0 },
        { id: 12, row: 5, delay: 1.1 },
        { id: 13, row: 5, delay: 1.2 },
        { id: 14, row: 5, delay: 1.3 },
        { id: 15, row: 5, delay: 1.4 },
    ];

    return (
        <div className="relative">
            {/* Tree trunk */}
            <div className="absolute left-1/2 -translate-x-1/2 bottom-0 w-16 h-32 bg-gradient-to-b from-amber-800 to-amber-900 rounded-lg shadow-xl"
                style={{ zIndex: -1 }}>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-700/30 to-transparent"></div>
            </div>

            {/* Tree structure with envelopes */}
            <div className="flex flex-col items-center gap-6 pb-32">
                {[1, 2, 3, 4, 5].map((rowNum) => (
                    <div key={rowNum} className="flex gap-4 justify-center">
                        {envelopes
                            .filter((env) => env.row === rowNum)
                            .map((envelope) => (
                                <button
                                    key={envelope.id}
                                    onClick={onOpenEnvelope}
                                    disabled={isPlaying}
                                    className="red-envelope w-20 h-28 rounded-lg flex items-center justify-center text-4xl transform hover:scale-110 transition-all duration-300 hover:rotate-6 animate-swing disabled:opacity-50 disabled:cursor-not-allowed shadow-2xl"
                                    style={{
                                        animationDelay: `${envelope.delay}s`,
                                    }}
                                >
                                    <span className="text-yellow-400 font-bold text-5xl drop-shadow-lg">
                                        🧧
                                    </span>
                                </button>
                            ))}
                    </div>
                ))}
            </div>

            {/* Decorative elements */}
            <div className="absolute -top-10 left-1/2 -translate-x-1/2 text-6xl animate-sparkle">
                ⭐
            </div>
            <div className="absolute top-20 -left-10 text-4xl animate-float">
                🎋
            </div>
            <div className="absolute top-20 -right-10 text-4xl animate-float" style={{ animationDelay: '1s' }}>
                🎋
            </div>
            <div className="absolute bottom-40 -left-20 text-3xl animate-bounce-slow">
                🎊
            </div>
            <div className="absolute bottom-40 -right-20 text-3xl animate-bounce-slow" style={{ animationDelay: '0.5s' }}>
                🎊
            </div>
        </div>
    );
}
