const { useState, useEffect, useRef } = React;

// Composants d'icônes simplifiés
const Timer = ({ size = 24 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="13" r="8"></circle>
        <path d="M12 9v4l2 2"></path>
        <path d="M8 4h8"></path>
    </svg>
);

const Zap = ({ size = 24 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
    </svg>
);

const TrendingUp = ({ size = 24 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
        <polyline points="17 6 23 6 23 12"></polyline>
    </svg>
);

const Book = ({ size = 24 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
    </svg>
);

const X = ({ size = 24 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
);

const CubeTrainingSite = () => {
    const [activeTab, setActiveTab] = useState('timer');
    const [timerRunning, setTimerRunning] = useState(false);
    const [time, setTime] = useState(0);
    const [inspection, setInspection] = useState(false);
    const [inspectionTime, setInspectionTime] = useState(15);
    const [inspectionEnabled, setInspectionEnabled] = useState(false);
    const [currentScramble, setCurrentScramble] = useState('');
    const [discipline, setDiscipline] = useState('3x3');
    const [times, setTimes] = useState([]);
    const [currentSolve, setCurrentSolve] = useState(null);
    const timerRef = useRef(null);
    const startTimeRef = useRef(null);
    const [spacePressed, setSpacePressed] = useState(false);

    // Fonctions de génération de scrambles
    function generateScramble(moves, length) {
        const modifiers = ['', '\'', '2'];
        let scramble = [];
        let lastMove = '';
        let lastAxis = '';

        const getAxis = (move) => {
            const axes = {
                'R': 'x', 'L': 'x', 'U': 'y', 'D': 'y', 'F': 'z', 'B': 'z',
                'r': 'x', 'l': 'x', 'u': 'y', 'd': 'y', 'f': 'z', 'b': 'z'
            };
            return axes[move] || move;
        };

        for (let i = 0; i < length; i++) {
            let move, axis;
            do {
                move = moves[Math.floor(Math.random() * moves.length)];
                axis = getAxis(move);
            } while (move === lastMove || axis === lastAxis);

            const modifier = modifiers[Math.floor(Math.random() * modifiers.length)];
            scramble.push(move + modifier);
            lastMove = move;
            lastAxis = axis;
        }
        return scramble.join(' ');
    }

    function generatePyraminxScramble() {
        const moves = ['R', 'L', 'U', 'B'];
        const tips = ['r', 'l', 'u', 'b'];
        const modifiers = ['', '\''];
        let scramble = [];

        for (let i = 0; i < 8; i++) {
            const move = moves[Math.floor(Math.random() * moves.length)];
            const mod = modifiers[Math.floor(Math.random() * modifiers.length)];
            scramble.push(move + mod);
        }

        tips.forEach(tip => {
            if (Math.random() > 0.5) {
                scramble.push(tip + (Math.random() > 0.5 ? '' : '\''));
            }
        });

        return scramble.join(' ');
    }

    function generateMegaminxScramble() {
        let scramble = [];
        for (let i = 0; i < 7; i++) {
            for (let j = 0; j < 10; j++) {
                const r = Math.random() > 0.5 ? 'R++' : 'R--';
                const d = Math.random() > 0.5 ? 'D++' : 'D--';
                scramble.push(r + ' ' + d);
            }
            scramble.push('U' + (Math.random() > 0.5 ? '' : '\''));
        }
        return scramble.join(' ');
    }

    function generateSquare1Scramble() {
        let scramble = [];
        for (let i = 0; i < 12; i++) {
            const top = Math.floor(Math.random() * 12) - 6;
            const bottom = Math.floor(Math.random() * 12) - 6;
            scramble.push(`(${top}, ${bottom})`);
            if (i < 11) scramble.push('/');
        }
        return scramble.join(' ');
    }

    function generateClockScramble() {
        const pins = ['UR', 'DR', 'DL', 'UL', 'U', 'R', 'D', 'L', 'ALL'];
        let scramble = [];
        
        pins.forEach(pin => {
            const turns = Math.floor(Math.random() * 12) - 6;
            const sign = turns >= 0 ? '+' : '';
            scramble.push(`${pin}${sign}${turns}`);
        });
        
        const pinStates = Math.floor(Math.random() * 16).toString(2).padStart(4, '0');
        scramble.push(`y2 (${pinStates.split('').join(' ')})`);
        
        return scramble.join(' ');
    }

    // Générateurs de scrambles
    const scrambleGenerators = {
        '2x2': () => generateScramble(['R', 'U', 'F'], 9),
        '3x3': () => generateScramble(['R', 'L', 'U', 'D', 'F', 'B'], 20),
        '4x4': () => generateScramble(['R', 'L', 'U', 'D', 'F', 'B', 'r', 'l', 'u', 'd', 'f', 'b'], 40),
        '5x5': () => generateScramble(['R', 'L', 'U', 'D', 'F', 'B', 'r', 'l', 'u', 'd', 'f', 'b'], 60),
        '6x6': () => generateScramble(['R', 'L', 'U', 'D', 'F', 'B', 'r', 'l', 'u', 'd', 'f', 'b', '3r', '3l', '3u', '3d', '3f', '3b'], 80),
        '7x7': () => generateScramble(['R', 'L', 'U', 'D', 'F', 'B', 'r', 'l', 'u', 'd', 'f', 'b', '3r', '3l', '3u', '3d', '3f', '3b'], 100),
        'pyraminx': () => generatePyraminxScramble(),
        'skewb': () => generateScramble(['R', 'L', 'U', 'B'], 8),
        'sq1': () => generateSquare1Scramble(),
        'clock': () => generateClockScramble(),
        'megaminx': () => generateMegaminxScramble(),
        'oh': () => generateScramble(['R', 'U', 'F', 'D', 'B'], 20),
        '3bld': () => generateScramble(['R', 'L', 'U', 'D', 'F', 'B'], 20),
        '4bld': () => generateScramble(['R', 'L', 'U', 'D', 'F', 'B', 'r', 'l', 'u', 'd', 'f', 'b'], 40),
        '5bld': () => generateScramble(['R', 'L', 'U', 'D', 'F', 'B', 'r', 'l', 'u', 'd', 'f', 'b'], 60),
        'mbld': () => generateScramble(['R', 'L', 'U', 'D', 'F', 'B'], 20),
    };

    useEffect(() => {
        generateNewScramble();
    }, [discipline]);

    const generateNewScramble = () => {
        const scramble = scrambleGenerators[discipline]();
        setCurrentScramble(scramble);
    };

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                if (!timerRunning && !inspection) {
                    setSpacePressed(true);
                } else if (timerRunning) {
                    stopTimer();
                } else if (inspection) {
                    startTimer();
                }
            }
        };

        const handleKeyUp = (e) => {
            if (e.code === 'Space' && spacePressed && !timerRunning && !inspection) {
                setSpacePressed(false);
                if (inspectionEnabled) {
                    startInspection();
                } else {
                    startTimer();
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, [spacePressed, timerRunning, inspection, inspectionEnabled]);

    const startInspection = () => {
        setInspection(true);
        setInspectionTime(15);
        timerRef.current = setInterval(() => {
            setInspectionTime(prev => {
                if (prev <= 1) {
                    clearInterval(timerRef.current);
                    startTimer();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    };

    const startTimer = () => {
        setTimerRunning(true);
        setInspection(false);
        clearInterval(timerRef.current);
        setTime(0);
        startTimeRef.current = Date.now();
        timerRef.current = setInterval(() => {
            setTime(Date.now() - startTimeRef.current);
        }, 10);
    };

    const stopTimer = () => {
        setTimerRunning(false);
        clearInterval(timerRef.current);
        const finalTime = time;
        
        const newSolve = {
            time: finalTime,
            scramble: currentScramble,
            discipline: discipline,
            timestamp: new Date().toISOString(),
            penalty: null
        };
        
        setTimes([newSolve, ...times]);
        setCurrentSolve(newSolve);
        generateNewScramble();
    };

    const formatTime = (ms) => {
        const totalSeconds = Math.floor(ms / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        const milliseconds = Math.floor((ms % 1000) / 10);
        
        if (minutes > 0) {
            return `${minutes}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`;
        }
        return `${seconds}.${milliseconds.toString().padStart(2, '0')}`;
    };

    const calculateStats = () => {
        if (times.length === 0) return { ao5: '-', ao12: '-', best: '-', worst: '-', mean: '-' };
        
        const validTimes = times.filter(t => !t.penalty || t.penalty !== 'DNF').map(t => t.time);
        
        const calculateAverage = (arr) => {
            if (arr.length < 3) return null;
            const sorted = [...arr].sort((a, b) => a - b);
            const trimmed = sorted.slice(1, -1);
            return trimmed.reduce((a, b) => a + b, 0) / trimmed.length;
        };

        return {
            ao5: validTimes.length >= 5 ? formatTime(calculateAverage(validTimes.slice(0, 5))) : '-',
            ao12: validTimes.length >= 12 ? formatTime(calculateAverage(validTimes.slice(0, 12))) : '-',
            best: validTimes.length > 0 ? formatTime(Math.min(...validTimes)) : '-',
            worst: validTimes.length > 0 ? formatTime(Math.max(...validTimes)) : '-',
            mean: validTimes.length > 0 ? formatTime(validTimes.reduce((a, b) => a + b, 0) / validTimes.length) : '-'
        };
    };

    const addPenalty = (index, penalty) => {
        const newTimes = [...times];
        newTimes[index].penalty = penalty;
        if (penalty === '+2') {
            newTimes[index].time += 2000;
        }
        setTimes(newTimes);
        setCurrentSolve(null);
    };

    const deleteSolve = (index) => {
        setTimes(times.filter((_, i) => i !== index));
        setCurrentSolve(null);
    };

    const stats = calculateStats();

    const disciplines = [
        { id: '2x2', name: '2×2' },
        { id: '3x3', name: '3×3' },
        { id: '4x4', name: '4×4' },
        { id: '5x5', name: '5×5' },
        { id: '6x6', name: '6×6' },
        { id: '7x7', name: '7×7' },
        { id: 'pyraminx', name: 'Pyraminx' },
        { id: 'skewb', name: 'Skewb' },
        { id: 'sq1', name: 'Square-1' },
        { id: 'clock', name: 'Clock' },
        { id: 'megaminx', name: 'Megaminx' },
        { id: 'oh', name: 'OH' },
        { id: '3bld', name: '3BLD' },
        { id: '4bld', name: '4BLD' },
        { id: '5bld', name: '5BLD' },
        { id: 'mbld', name: 'MultiBLD' }
    ];

    const renderTimer = () => (
        <div className="flex flex-col items-center justify-center min-h-[600px] space-y-8">
            <div className="text-center space-y-4">
                <div className="flex gap-2 flex-wrap justify-center mb-6">
                    {disciplines.map(d => (
                        <button
                            key={d.id}
                            onClick={() => setDiscipline(d.id)}
                            className={`px-4 py-2 rounded-lg transition-all ${
                                discipline === d.id
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                            }`}
                        >
                            {d.name}
                        </button>
                    ))}
                </div>

                <div className="bg-gray-800 rounded-lg p-6 min-w-[500px]">
                    <p className="text-sm text-gray-400 mb-2">Scramble</p>
                    <p className="text-lg text-white font-mono leading-relaxed">{currentScramble}</p>
                </div>
            </div>

            <div className={`text-8xl font-bold transition-colors ${
                spacePressed ? 'text-green-500' : timerRunning ? 'text-blue-500' : 'text-white'
            }`}>
                {formatTime(time)}
            </div>

            <div className="text-gray-400 text-sm">
                {!timerRunning && !spacePressed && 'Appuyez sur ESPACE pour démarrer'}
                {spacePressed && 'Relâchez pour commencer'}
                {timerRunning && 'Appuyez sur ESPACE pour arrêter'}
            </div>

            {currentSolve && (
                <div className="bg-gray-800 rounded-lg p-4 flex gap-4 items-center">
                    <span className="text-white">Dernier solve: {formatTime(currentSolve.time)}</span>
                    <button
                        onClick={() => addPenalty(0, '+2')}
                        className="px-3 py-1 bg-yellow-600 hover:bg-yellow-700 text-white rounded"
                    >
                        +2
                    </button>
                    <button
                        onClick={() => addPenalty(0, 'DNF')}
                        className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded"
                    >
                        DNF
                    </button>
                    <button
                        onClick={() => deleteSolve(0)}
                        className="px-3 py-1 bg-gray-600 hover:bg-gray-700 text-white rounded"
                    >
                        Supprimer
                    </button>
                </div>
            )}

            <div className="grid grid-cols-5 gap-4 w-full max-w-3xl">
                <div className="bg-gray-800 rounded-lg p-4 text-center">
                    <p className="text-gray-400 text-sm">Best</p>
                    <p className="text-2xl font-bold text-green-500">{stats.best}</p>
                </div>
                <div className="bg-gray-800 rounded-lg p-4 text-center">
                    <p className="text-gray-400 text-sm">Ao5</p>
                    <p className="text-2xl font-bold text-white">{stats.ao5}</p>
                </div>
                <div className="bg-gray-800 rounded-lg p-4 text-center">
                    <p className="text-gray-400 text-sm">Ao12</p>
                    <p className="text-2xl font-bold text-white">{stats.ao12}</p>
                </div>
                <div className="bg-gray-800 rounded-lg p-4 text-center">
                    <p className="text-gray-400 text-sm">Mean</p>
                    <p className="text-2xl font-bold text-white">{stats.mean}</p>
                </div>
                <div className="bg-gray-800 rounded-lg p-4 text-center">
                    <p className="text-gray-400 text-sm">Worst</p>
                    <p className="text-2xl font-bold text-red-500">{stats.worst}</p>
                </div>
            </div>
        </div>
    );

    const renderStats = () => (
        <div className="p-6 space-y-6">
            <h2 className="text-3xl font-bold text-white mb-6">Statistiques</h2>
            
            <div className="grid grid-cols-3 gap-4">
                <div className="bg-gray-800 rounded-lg p-6">
                    <p className="text-gray-400 mb-2">Total Solves</p>
                    <p className="text-4xl font-bold text-white">{times.length}</p>
                </div>
                <div className="bg-gray-800 rounded-lg p-6">
                    <p className="text-gray-400 mb-2">Session Mean</p>
                    <p className="text-4xl font-bold text-blue-500">{stats.mean}</p>
                </div>
                <div className="bg-gray-800 rounded-lg p-6">
                    <p className="text-gray-400 mb-2">Session Best</p>
                    <p className="text-4xl font-bold text-green-500">{stats.best}</p>
                </div>
            </div>

            <div className="bg-gray-800 rounded-lg p-6">
                <h3 className="text-xl font-bold text-white mb-4">Historique</h3>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                    {times.map((solve, index) => (
                        <div key={index} className="flex items-center justify-between bg-gray-700 rounded p-3">
                            <div className="flex items-center gap-4">
                                <span className="text-gray-400">{index + 1}.</span>
                                <span className={`text-lg font-bold ${
                                    solve.penalty === 'DNF' ? 'text-red-500' : 
                                    solve.penalty === '+2' ? 'text-yellow-500' : 'text-white'
                                }`}>
                                    {solve.penalty === 'DNF' ? 'DNF' : formatTime(solve.time)}
                                    {solve.penalty === '+2' && ' (+2)'}
                                </span>
                                <span className="text-sm text-gray-500">{solve.discipline}</span>
                            </div>
                            <button
                                onClick={() => deleteSolve(index)}
                                className="text-red-500 hover:text-red-400"
                            >
                                <X size={18} />
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );

    const renderAlgorithms = () => (
        <div className="p-6">
            <h2 className="text-3xl font-bold text-white mb-6">Trainer d'Algorithmes</h2>
            <div className="bg-gray-800 rounded-lg p-8 text-center">
                <p className="text-gray-400 mb-4">Fonctionnalité en développement</p>
                <p className="text-white">Bientôt disponible: F2L, OLL, PLL, COLL, etc.</p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 text-white">
            <nav className="bg-gray-900 border-b border-gray-800 px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                            <Zap size={24} />
                        </div>
                        <h1 className="text-2xl font-bold">CubePro Training</h1>
                    </div>
                    
                    <div className="flex gap-2">
                        <button
                            onClick={() => setActiveTab('timer')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                                activeTab === 'timer' ? 'bg-blue-600' : 'bg-gray-800 hover:bg-gray-700'
                            }`}
                        >
                            <Timer size={18} />
                            Timer
                        </button>
                        <button
                            onClick={() => setActiveTab('stats')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                                activeTab === 'stats' ? 'bg-blue-600' : 'bg-gray-800 hover:bg-gray-700'
                            }`}
                        >
                            <TrendingUp size={18} />
                            Stats
                        </button>
                        <button
                            onClick={() => setActiveTab('algorithms')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                                activeTab === 'algorithms' ? 'bg-blue-600' : 'bg-gray-800 hover:bg-gray-700'
                            }`}
                        >
                            <Book size={18} />
                            Algorithmes
                        </button>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto">
                {activeTab === 'timer' && renderTimer()}
                {activeTab === 'stats' && renderStats()}
                {activeTab === 'algorithms' && renderAlgorithms()}
            </main>
        </div>
    );
};

// Rendu de l'application
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<CubeTrainingSite />);
