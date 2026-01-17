import { create } from 'zustand';
import { db } from '../utils/db';

/*
  Match Structure in DB:
  - id
  - date
  - players: { team1: [p1, p2?], team2: [p3, p4?] }
  - config: { setsToWin: 2, goldenPoint: true }
  - score: { 
      sets: [ { t1: 6, t2: 4 }, ... ], 
      currentSet: { t1: 0, t2: 0 }, 
      currentGame: { t1: 0, t2: 0, value1: '0', value2: '0', pointT1: 0, pointT2: 0 } 
    }
  - stats: [ ... ]
*/

export const useMatchStore = create((set, get) => ({
    activeMatch: null,
    matches: [],
    isLoading: false,

    // --- Histoire & CRUD ---
    loadMatches: async () => {
        set({ isLoading: true });
        try {
            const matches = await db.matches.orderBy('date').reverse().toArray();
            set({ matches, isLoading: false });
        } catch (error) {
            console.error('Failed to load matches:', error);
            set({ isLoading: false });
        }
    },

    deleteMatch: async (id) => {
        await db.matches.delete(id);
        await get().loadMatches();
    },

    // --- Active Match Logic ---

    startMatch: (players, config = { setsToWin: 2, goldenPoint: true }) => {
        const newMatch = {
            date: new Date().toISOString(),
            players,
            config,
            score: {
                sets: [],
                currentSet: { t1: 0, t2: 0 },
                currentGame: { t1: 0, t2: 0, value1: '0', value2: '0' }
            },
            history: [],
            stats: []
        };
        set({ activeMatch: newMatch });
    },

    resumeMatch: (match) => {
        set({ activeMatch: match });
    },

    recordAction: (playerId, actionType) => {
        const { activeMatch } = get();
        if (!activeMatch) return;

        // Clone for history - CRITICAL FIX: Exclude 'history' from the snapshot to prevent recursive explosion
        const { history: _ignored, ...currentSnapshot } = activeMatch;
        const previousState = JSON.parse(JSON.stringify(currentSnapshot));

        let pointWinnerTeam = 0; // 1 or 2
        const isTeam1 = activeMatch.players.team1.some(p => p.id == playerId);
        const teamOfPlayer = isTeam1 ? 1 : 2;

        if (actionType === 'winner') {
            pointWinnerTeam = teamOfPlayer;
        } else {
            // Faults give point to opponent (forced or unforced)
            pointWinnerTeam = teamOfPlayer === 1 ? 2 : 1;
        }

        const newStat = {
            playerId,
            actionType,
            timestamp: Date.now(),
            setIndex: activeMatch.score.sets.length,
            gameScore: `${activeMatch.score.currentSet.t1}-${activeMatch.score.currentSet.t2}`
        };

        const newScore = calculateNewScore(activeMatch.score, pointWinnerTeam, activeMatch.config);

        // Push to history (limit to last 50 actions)
        const newHistory = [...activeMatch.history, previousState].slice(-50);

        set({
            activeMatch: {
                ...activeMatch,
                score: newScore,
                stats: [...activeMatch.stats, newStat],
                history: newHistory
            }
        });
    },

    undoLastAction: () => {
        const { activeMatch } = get();
        if (!activeMatch || activeMatch.history.length === 0) return;

        const previousSnapshot = activeMatch.history[activeMatch.history.length - 1];
        // Remove the utilized snapshot from history
        const newHistory = activeMatch.history.slice(0, -1);

        set({
            activeMatch: {
                ...previousSnapshot,
                history: newHistory
            }
        });
    },

    stopMatch: async () => {
        const { activeMatch } = get();
        if (activeMatch) {
            // Check if it already exists (resume mode) or is new
            if (activeMatch.id) {
                await db.matches.put(activeMatch);
            } else {
                await db.matches.add(activeMatch);
            }
            set({ activeMatch: null });
            await get().loadMatches();
        }
    }
}));


// --- Scoring Logic Helper ---

const POINTS = ['0', '15', '30', '40', 'AD'];

const calculateNewScore = (currentScore, winnerTeam, config) => {
    // Deep clone to avoid mutating state directly in logic
    let score = JSON.parse(JSON.stringify(currentScore));
    let { currentGame, currentSet, sets } = score;

    const isTieBreak = currentSet.t1 === 6 && currentSet.t2 === 6;

    if (isTieBreak) {
        // --- Tie Break Logic (Points are 1, 2, 3...) ---
        if (winnerTeam === 1) currentGame.t1++;
        else currentGame.t2++;

        currentGame.value1 = currentGame.t1.toString();
        currentGame.value2 = currentGame.t2.toString();

        // Win Tie Break condition: >= 7 points and 2 points difference
        if ((currentGame.t1 >= 7 && currentGame.t1 >= currentGame.t2 + 2) ||
            (currentGame.t2 >= 7 && currentGame.t2 >= currentGame.t1 + 2)) {

            // Set Won via Tie Break
            score = winSet(score, winnerTeam);
        }

    } else {
        // --- Regular Game Logic ---

        // Define points keys for easier access
        const server = winnerTeam === 1 ? 't1' : 't2';
        const receiver = winnerTeam === 1 ? 't2' : 't1';

        // Check for Golden Point (Sudden Death at 40-40)
        const isDeuce = currentGame.t1 === 3 && currentGame.t2 === 3; // 40-40 (indices in POINTS)

        if (isDeuce && config.goldenPoint) {
            // Golden Point: Next point wins the game
            score = winGame(score, winnerTeam);
        } else {
            // Standard Logic
            // t1/t2 are indices in POINTS array: 0='0', 1='15', 2='30', 3='40'

            if (currentGame[server] === 3) { // Server has 40
                if (currentGame[receiver] < 3) {
                    // 40-0, 40-15, 40-30 -> Win Game
                    score = winGame(score, winnerTeam);
                } else if (currentGame[receiver] === 3) {
                    // 40-40 -> Advantage (if no Golden Point, but let's assume standard deuce for now if goldenPoint is false)
                    if (config.goldenPoint) {
                        // Should have been caught by golden point check, but safety fallback
                        score = winGame(score, winnerTeam);
                    } else {
                        // Adv Server
                        currentGame[server] = 4; // AD
                        currentGame.value1 = currentGame.t1 === 4 ? 'AD' : (currentGame.t1 === 3 ? '40' : POINTS[currentGame.t1]);
                        currentGame.value2 = currentGame.t2 === 4 ? 'AD' : (currentGame.t2 === 3 ? '40' : POINTS[currentGame.t2]);
                    }
                } else if (currentGame[receiver] === 4) {
                    // Opponent had AD -> Back to Deuce
                    currentGame[receiver] = 3;
                    currentGame.value1 = '40';
                    currentGame.value2 = '40';
                }
            } else if (currentGame[server] === 4) { // Server has AD
                // AD -> Win Game
                score = winGame(score, winnerTeam);
            } else {
                // 0, 15, 30 -> Next Point
                currentGame[server]++;
                currentGame.value1 = POINTS[currentGame.t1];
                currentGame.value2 = POINTS[currentGame.t2];
            }
        }
    }

    return score;
};

const winGame = (score, winnerTeam) => {
    // Reset Game
    score.currentGame = { t1: 0, t2: 0, value1: '0', value2: '0' };

    // Increment Set
    if (winnerTeam === 1) score.currentSet.t1++;
    else score.currentSet.t2++;

    // Check Set Win Condition
    const { t1, t2 } = score.currentSet;

    // Normal set: 6-x (diff>=2) or 7-5 or 7-6 (handled by tie break transition)
    if ((t1 === 6 && t2 <= 4) || (t1 === 7 && t2 === 5) || (t1 === 7 && t2 === 6)) {
        return winSet(score, 1);
    }

    if ((t2 === 6 && t1 <= 4) || (t2 === 7 && t1 === 5) || (t2 === 7 && t1 === 6)) {
        return winSet(score, 2);
    }

    return score;
};

const winSet = (score, winnerTeam) => {
    // Save finished set
    score.sets.push({ ...score.currentSet });

    // Start new set
    score.currentSet = { t1: 0, t2: 0 };
    score.currentGame = { t1: 0, t2: 0, value1: '0', value2: '0' };

    return score;
};
