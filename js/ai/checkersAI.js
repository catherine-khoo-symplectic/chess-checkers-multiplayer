/**
 * AI Player for Checkers Game
 */
class CheckersAI {
    constructor(player = 'black', difficulty = 'normal') {
        this.player = player;
        this.difficulty = difficulty;
        this.maxDepth = this.getMaxDepth(difficulty);
        this.evaluationWeights = this.getEvaluationWeights(difficulty);
    }

    /**
     * Get max search depth based on difficulty
     */
    getMaxDepth(difficulty) {
        switch (difficulty) {
            case 'easy': return 2;
            case 'normal': return 4;
            case 'hard': return 6;
            default: return 4;
        }
    }

    /**
     * Get evaluation weights based on difficulty
     */
    getEvaluationWeights(difficulty) {
        const baseWeights = {
            piece: 10,
            king: 15,
            center: 2,
            edge: -1,
            advancement: 1,
            mobility: 3,
            safety: 2
        };

        switch (difficulty) {
            case 'easy':
                return {
                    ...baseWeights,
                    center: 1,
                    advancement: 0.5,
                    mobility: 1,
                    safety: 1
                };
            case 'hard':
                return {
                    ...baseWeights,
                    center: 3,
                    advancement: 2,
                    mobility: 5,
                    safety: 4
                };
            default:
                return baseWeights;
        }
    }

    /**
     * Get the best move for the AI
     */
    getBestMove(game) {
        const startTime = Date.now();
        const maxThinkingTime = this.getMaxThinkingTime();
        
        try {
            // Always try random move first for easy mode
            if (this.difficulty === 'easy') {
                const move = this.getRandomMove(game);
                console.log(`AI (${this.difficulty}) found move in ${Date.now() - startTime}ms`);
                return move;
            }

            // Set timeout for AI thinking
            this.startTime = startTime;
            this.maxThinkingTime = maxThinkingTime;
            this.nodesEvaluated = 0;

            const result = this.minimax(game, this.maxDepth, -Infinity, Infinity, true);
            
            console.log(`AI (${this.difficulty}) found move in ${Date.now() - startTime}ms, evaluated ${this.nodesEvaluated} nodes`);
            
            // Fallback to random move if no move found
            if (!result.move) {
                console.warn('AI minimax returned no move, falling back to random');
                return this.getRandomMove(game);
            }
            
            return result.move;
        } catch (error) {
            console.error('AI error:', error);
            console.warn('AI falling back to random move due to error');
            return this.getRandomMove(game);
        }
    }

    /**
     * Get maximum thinking time based on difficulty
     */
    getMaxThinkingTime() {
        switch (this.difficulty) {
            case 'easy': return 1000; // 1 second
            case 'normal': return 5000; // 5 seconds
            case 'hard': return 10000; // 10 seconds
            default: return 5000;
        }
    }

    /**
     * Get a random valid move (for easy difficulty)
     */
    getRandomMove(game) {
        const pieces = game.board.getPiecesForPlayer(this.player);
        const allMoves = [];

        // Collect all possible moves
        for (const piece of pieces) {
            const captures = piece.getValidCaptures(game.board);
            const moves = piece.getValidMoves(game.board);
            
            // Prioritize captures if any exist
            const validMoves = captures.length > 0 ? captures : moves;
            
            for (const move of validMoves) {
                allMoves.push({
                    from: { row: piece.row, col: piece.col },
                    to: move,
                    piece: piece
                });
            }
        }

        if (allMoves.length === 0) return null;

        // Add some randomness even for easy mode
        if (this.difficulty === 'easy' && Math.random() < 0.3) {
            // 30% chance to make a truly random move
            return allMoves[Math.floor(Math.random() * allMoves.length)];
        }

        // Prefer captures if available
        const captures = allMoves.filter(move => 
            Math.abs(move.to.row - move.from.row) === 2
        );
        
        if (captures.length > 0) {
            return captures[Math.floor(Math.random() * captures.length)];
        }

        return allMoves[Math.floor(Math.random() * allMoves.length)];
    }

    /**
     * Minimax algorithm with alpha-beta pruning and timeout protection
     */
    minimax(game, depth, alpha, beta, maximizingPlayer) {
        // Increment nodes evaluated counter
        this.nodesEvaluated++;
        
        // Check for timeout to prevent getting stuck
        if (Date.now() - this.startTime > this.maxThinkingTime) {
            throw new Error('AI thinking timeout exceeded');
        }

        // Check for maximum nodes evaluated to prevent infinite loops
        if (this.nodesEvaluated > 50000) {
            throw new Error('AI evaluated too many nodes, preventing infinite loop');
        }

        // Base case: depth limit reached or game over
        if (depth === 0 || game.gameState !== 'playing') {
            return {
                score: this.evaluatePosition(game),
                move: null
            };
        }

        const currentPlayer = maximizingPlayer ? this.player : this.getOpponent();
        const pieces = game.board.getPiecesForPlayer(currentPlayer);
        
        // Safety check: if no pieces, game should be over
        if (pieces.length === 0) {
            return {
                score: maximizingPlayer ? -1000 : 1000,
                move: null
            };
        }

        let bestMove = null;

        if (maximizingPlayer) {
            let maxScore = -Infinity;
            let movesEvaluated = 0;
            
            for (const piece of pieces) {
                const moves = this.getAllMovesForPiece(piece, game);
                
                for (const move of moves) {
                    movesEvaluated++;
                    
                    // Safety check: prevent evaluating too many moves at this level
                    if (movesEvaluated > 100) {
                        console.warn('Too many moves at this level, breaking early');
                        break;
                    }
                    
                    try {
                        const gameClone = this.cloneGame(game);
                        if (this.makeMove(gameClone, move)) {
                            const result = this.minimax(gameClone, depth - 1, alpha, beta, false);
                            
                            if (result.score > maxScore) {
                                maxScore = result.score;
                                bestMove = move;
                            }
                            
                            alpha = Math.max(alpha, result.score);
                            if (beta <= alpha) break; // Alpha-beta pruning
                        }
                    } catch (error) {
                        console.warn('Error evaluating move:', error.message);
                        continue; // Skip this move and try the next one
                    }
                }
                if (beta <= alpha) break;
            }
            
            // If no move was found, try to get any valid move
            if (bestMove === null && maxScore === -Infinity) {
                const fallbackMove = this.getAnyValidMove(pieces, game);
                if (fallbackMove) {
                    bestMove = fallbackMove;
                    maxScore = -999; // Better than no move
                }
            }
            
            return { score: maxScore, move: bestMove };
        } else {
            let minScore = Infinity;
            let movesEvaluated = 0;
            
            for (const piece of pieces) {
                const moves = this.getAllMovesForPiece(piece, game);
                
                for (const move of moves) {
                    movesEvaluated++;
                    
                    // Safety check: prevent evaluating too many moves at this level
                    if (movesEvaluated > 100) {
                        console.warn('Too many moves at this level, breaking early');
                        break;
                    }
                    
                    try {
                        const gameClone = this.cloneGame(game);
                        if (this.makeMove(gameClone, move)) {
                            const result = this.minimax(gameClone, depth - 1, alpha, beta, true);
                            
                            if (result.score < minScore) {
                                minScore = result.score;
                                bestMove = move;
                            }
                            
                            beta = Math.min(beta, result.score);
                            if (beta <= alpha) break; // Alpha-beta pruning
                        }
                    } catch (error) {
                        console.warn('Error evaluating move:', error.message);
                        continue; // Skip this move and try the next one
                    }
                }
                if (beta <= alpha) break;
            }
            
            // If no move was found, try to get any valid move
            if (bestMove === null && minScore === Infinity) {
                const fallbackMove = this.getAnyValidMove(pieces, game);
                if (fallbackMove) {
                    bestMove = fallbackMove;
                    minScore = 999; // Better than no move
                }
            }
            
            return { score: minScore, move: bestMove };
        }
    }

    /**
     * Get all possible moves for a piece
     */
    getAllMovesForPiece(piece, game) {
        try {
            const captures = piece.getValidCaptures(game.board);
            const moves = piece.getValidMoves(game.board);
            
            // If captures are available, only return captures (checkers rule)
            const validMoves = captures.length > 0 ? captures : moves;
            
            return validMoves.map(move => ({
                from: { row: piece.row, col: piece.col },
                to: move,
                piece: piece
            }));
        } catch (error) {
            console.warn('Error getting moves for piece:', error);
            return [];
        }
    }

    /**
     * Get any valid move from available pieces (fallback method)
     */
    getAnyValidMove(pieces, game) {
        for (const piece of pieces) {
            try {
                const moves = this.getAllMovesForPiece(piece, game);
                if (moves.length > 0) {
                    return moves[0]; // Return first valid move found
                }
            } catch (error) {
                console.warn('Error getting moves for piece in fallback:', error);
                continue;
            }
        }
        return null;
    }

    /**
     * Evaluate the current board position
     */
    evaluatePosition(game) {
        if (game.gameState === `${this.player}-wins`) return 1000;
        if (game.gameState === `${this.getOpponent()}-wins`) return -1000;
        if (game.gameState === 'draw') return 0;

        const myPieces = game.board.getPiecesForPlayer(this.player);
        const opponentPieces = game.board.getPiecesForPlayer(this.getOpponent());

        let score = 0;

        // Material count
        for (const piece of myPieces) {
            score += piece.isKing ? this.evaluationWeights.king : this.evaluationWeights.piece;
            score += this.evaluatePiecePosition(piece);
            score += this.evaluatePieceSafety(piece, game);
        }

        for (const piece of opponentPieces) {
            score -= piece.isKing ? this.evaluationWeights.king : this.evaluationWeights.piece;
            score -= this.evaluatePiecePosition(piece);
            score -= this.evaluatePieceSafety(piece, game);
        }

        // Mobility (number of possible moves)
        const myMobility = this.calculateMobility(myPieces, game);
        const opponentMobility = this.calculateMobility(opponentPieces, game);
        score += (myMobility - opponentMobility) * this.evaluationWeights.mobility;

        return score;
    }

    /**
     * Evaluate piece position value
     */
    evaluatePiecePosition(piece) {
        let score = 0;
        
        // Center control bonus
        const centerDistance = Math.abs(piece.row - 3.5) + Math.abs(piece.col - 3.5);
        score += (7 - centerDistance) * this.evaluationWeights.center / 7;

        // Edge penalty
        if (piece.row === 0 || piece.row === 7 || piece.col === 0 || piece.col === 7) {
            score += this.evaluationWeights.edge;
        }

        // Advancement bonus for non-kings
        if (!piece.isKing) {
            const advancement = piece.player === 'red' ? (7 - piece.row) : piece.row;
            score += advancement * this.evaluationWeights.advancement;
        }

        return score;
    }

    /**
     * Evaluate piece safety
     */
    evaluatePieceSafety(piece, game) {
        const opponent = this.getOpponent();
        const opponentPieces = game.board.getPiecesForPlayer(opponent);
        
        // Check if piece is under threat
        for (const opponentPiece of opponentPieces) {
            const captures = opponentPiece.getValidCaptures(game.board);
            if (captures.some(capture => capture.row === piece.row && capture.col === piece.col)) {
                return -this.evaluationWeights.safety;
            }
        }
        
        return this.evaluationWeights.safety;
    }

    /**
     * Calculate mobility (number of available moves)
     */
    calculateMobility(pieces, game) {
        let totalMoves = 0;
        for (const piece of pieces) {
            const moves = piece.getValidMoves(game.board);
            const captures = piece.getValidCaptures(game.board);
            totalMoves += moves.length + captures.length;
        }
        return totalMoves;
    }

    /**
     * Make a move on the game clone with better error handling
     */
    makeMove(game, move) {
        try {
            // Validate move parameters
            if (!move || !move.from || !move.to) {
                console.warn('Invalid move object');
                return false;
            }

            // Check if positions are valid
            if (!game.board.isValidPosition(move.from.row, move.from.col) ||
                !game.board.isValidPosition(move.to.row, move.to.col)) {
                console.warn('Invalid board positions');
                return false;
            }

            // Check if piece exists at source position
            const piece = game.board.getPiece(move.from.row, move.from.col);
            if (!piece) {
                console.warn('No piece at source position');
                return false;
            }

            // Store original state
            const originalSelected = game.selectedPiece;
            const originalValidMoves = [...game.validMoves];
            const originalCurrentPlayer = game.currentPlayer;
            
            // Try to make the move
            const selectSuccess = game.selectPiece(move.from.row, move.from.col);
            if (!selectSuccess) {
                console.warn('Failed to select piece');
                return false;
            }

            const moveSuccess = game.makeMove(move.to.row, move.to.col);
            
            // If move failed, restore original state
            if (!moveSuccess) {
                game.selectedPiece = originalSelected;
                game.validMoves = originalValidMoves;
                game.currentPlayer = originalCurrentPlayer;
            }
            
            return moveSuccess;
        } catch (error) {
            console.warn('Error making move:', error.message);
            return false;
        }
    }

    /**
     * Clone the game state for simulation with error handling
     */
    cloneGame(game) {
        try {
            const cloned = new CheckersGame();
            
            // Clone board state
            if (game.board && typeof game.board.clone === 'function') {
                cloned.board = game.board.clone();
            } else {
                throw new Error('Cannot clone game board');
            }
            
            // Copy game state
            cloned.currentPlayer = game.currentPlayer;
            cloned.gameState = game.gameState;
            cloned.moveHistory = game.moveHistory ? [...game.moveHistory] : [];
            cloned.mustCapture = game.mustCapture || false;
            cloned.selectedPiece = game.selectedPiece ? { ...game.selectedPiece } : null;
            cloned.validMoves = game.validMoves ? [...game.validMoves] : [];
            cloned.gameMode = game.gameMode || 'human-vs-human';
            cloned.aiPlayer = null; // Don't clone AI to prevent recursion
            cloned.aiThinking = false;
            
            return cloned;
        } catch (error) {
            console.error('Error cloning game:', error);
            throw new Error('Failed to clone game state');
        }
    }

    /**
     * Get opponent player
     */
    getOpponent() {
        return this.player === 'red' ? 'black' : 'red';
    }

    /**
     * Get difficulty description
     */
    getDifficultyDescription() {
        switch (this.difficulty) {
            case 'easy':
                return 'Easy AI - Makes random moves with slight preference for captures';
            case 'normal':
                return 'Normal AI - Uses basic strategy and looks ahead 4 moves';
            case 'hard':
                return 'Hard AI - Advanced strategy, looks ahead 6 moves, considers position and safety';
            default:
                return 'AI Player';
        }
    }
}