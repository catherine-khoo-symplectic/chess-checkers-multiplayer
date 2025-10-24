/**
 * Chess AI Player extending CheckersAI principles
 */
class ChessAI {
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
            case 'normal': return 3;
            case 'hard': return 4;
            default: return 3;
        }
    }

    /**
     * Get evaluation weights based on difficulty
     */
    getEvaluationWeights(difficulty) {
        const baseWeights = {
            material: 100,
            position: 10,
            mobility: 5,
            safety: 15,
            development: 8,
            centerControl: 12
        };

        switch (difficulty) {
            case 'easy':
                return {
                    ...baseWeights,
                    position: 5,
                    mobility: 2,
                    safety: 8,
                    development: 4,
                    centerControl: 6
                };
            case 'hard':
                return {
                    ...baseWeights,
                    position: 15,
                    mobility: 8,
                    safety: 20,
                    development: 12,
                    centerControl: 18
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
            if (this.difficulty === 'easy' && Math.random() < 0.4) {
                const move = this.getRandomMove(game);
                console.log(`Chess AI (${this.difficulty}) found move in ${Date.now() - startTime}ms`);
                return move;
            }

            // Set timeout for AI thinking
            this.startTime = startTime;
            this.maxThinkingTime = maxThinkingTime;
            this.nodesEvaluated = 0;

            const result = this.minimax(game, this.maxDepth, -Infinity, Infinity, true);
            
            console.log(`Chess AI (${this.difficulty}) found move in ${Date.now() - startTime}ms, evaluated ${this.nodesEvaluated} nodes`);
            
            // Fallback to random move if no move found
            if (!result.move) {
                console.warn('Chess AI minimax returned no move, falling back to random');
                return this.getRandomMove(game);
            }
            
            return result.move;
        } catch (error) {
            console.error('Chess AI error:', error);
            console.warn('Chess AI falling back to random move due to error');
            return this.getRandomMove(game);
        }
    }

    /**
     * Get maximum thinking time based on difficulty
     */
    getMaxThinkingTime() {
        switch (this.difficulty) {
            case 'easy': return 1000; // 1 second
            case 'normal': return 3000; // 3 seconds
            case 'hard': return 8000; // 8 seconds
            default: return 3000;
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
            const moves = game.getValidMovesForPiece(piece);
            
            for (const move of moves) {
                allMoves.push({
                    from: { row: piece.row, col: piece.col },
                    to: move,
                    piece: piece
                });
            }
        }

        if (allMoves.length === 0) return null;

        // Prefer captures if available
        const captures = allMoves.filter(move => {
            const targetPiece = game.board.getPiece(move.to.row, move.to.col);
            return targetPiece && targetPiece.player !== this.player;
        });
        
        if (captures.length > 0 && Math.random() < 0.7) {
            return captures[Math.floor(Math.random() * captures.length)];
        }

        return allMoves[Math.floor(Math.random() * allMoves.length)];
    }

    /**
     * Minimax algorithm with alpha-beta pruning for chess
     */
    minimax(game, depth, alpha, beta, maximizingPlayer) {
        // Increment nodes evaluated counter
        this.nodesEvaluated++;
        
        // Check for timeout to prevent getting stuck
        if (Date.now() - this.startTime > this.maxThinkingTime) {
            throw new Error('Chess AI thinking timeout exceeded');
        }

        // Check for maximum nodes evaluated to prevent infinite loops
        if (this.nodesEvaluated > 25000) {
            throw new Error('Chess AI evaluated too many nodes, preventing infinite loop');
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
                score: maximizingPlayer ? -9000 : 9000,
                move: null
            };
        }

        let bestMove = null;

        if (maximizingPlayer) {
            let maxScore = -Infinity;
            let movesEvaluated = 0;
            
            for (const piece of pieces) {
                const moves = game.getValidMovesForPiece(piece);
                
                for (const move of moves) {
                    movesEvaluated++;
                    
                    // Safety check: prevent evaluating too many moves at this level
                    if (movesEvaluated > 50) break;
                    
                    try {
                        const gameClone = this.cloneGame(game);
                        if (this.makeMove(gameClone, { from: { row: piece.row, col: piece.col }, to: move })) {
                            const result = this.minimax(gameClone, depth - 1, alpha, beta, false);
                            
                            if (result.score > maxScore) {
                                maxScore = result.score;
                                bestMove = { from: { row: piece.row, col: piece.col }, to: move };
                            }
                            
                            alpha = Math.max(alpha, result.score);
                            if (beta <= alpha) break; // Alpha-beta pruning
                        }
                    } catch (error) {
                        console.warn('Error evaluating chess move:', error.message);
                        continue;
                    }
                }
                if (beta <= alpha) break;
            }
            
            // If no move was found, try to get any valid move
            if (bestMove === null && maxScore === -Infinity) {
                const fallbackMove = this.getAnyValidMove(pieces, game);
                if (fallbackMove) {
                    bestMove = fallbackMove;
                    maxScore = -8999;
                }
            }
            
            return { score: maxScore, move: bestMove };
        } else {
            let minScore = Infinity;
            let movesEvaluated = 0;
            
            for (const piece of pieces) {
                const moves = game.getValidMovesForPiece(piece);
                
                for (const move of moves) {
                    movesEvaluated++;
                    
                    // Safety check: prevent evaluating too many moves at this level
                    if (movesEvaluated > 50) break;
                    
                    try {
                        const gameClone = this.cloneGame(game);
                        if (this.makeMove(gameClone, { from: { row: piece.row, col: piece.col }, to: move })) {
                            const result = this.minimax(gameClone, depth - 1, alpha, beta, true);
                            
                            if (result.score < minScore) {
                                minScore = result.score;
                                bestMove = { from: { row: piece.row, col: piece.col }, to: move };
                            }
                            
                            beta = Math.min(beta, result.score);
                            if (beta <= alpha) break; // Alpha-beta pruning
                        }
                    } catch (error) {
                        console.warn('Error evaluating chess move:', error.message);
                        continue;
                    }
                }
                if (beta <= alpha) break;
            }
            
            // If no move was found, try to get any valid move
            if (bestMove === null && minScore === Infinity) {
                const fallbackMove = this.getAnyValidMove(pieces, game);
                if (fallbackMove) {
                    bestMove = fallbackMove;
                    minScore = 8999;
                }
            }
            
            return { score: minScore, move: bestMove };
        }
    }

    /**
     * Evaluate chess position
     */
    evaluatePosition(game) {
        if (game.gameState === `${this.player}-wins`) return 9000;
        if (game.gameState === `${this.getOpponent()}-wins`) return -9000;
        if (game.gameState === 'draw') return 0;

        const myPieces = game.board.getPiecesForPlayer(this.player);
        const opponentPieces = game.board.getPiecesForPlayer(this.getOpponent());

        let score = 0;

        // Material evaluation
        score += this.evaluateMaterial(myPieces) - this.evaluateMaterial(opponentPieces);

        // Positional evaluation
        score += this.evaluatePosition_pieces(myPieces) - this.evaluatePosition_pieces(opponentPieces);

        // Mobility evaluation
        score += this.evaluateMobility(myPieces, game) - this.evaluateMobility(opponentPieces, game);

        // King safety
        score += this.evaluateKingSafety(myPieces, game) - this.evaluateKingSafety(opponentPieces, game);

        return score;
    }

    /**
     * Evaluate material value
     */
    evaluateMaterial(pieces) {
        let materialValue = 0;
        pieces.forEach(piece => {
            materialValue += piece.getValue();
        });
        return materialValue * this.evaluationWeights.material / 100;
    }

    /**
     * Evaluate piece positions
     */
    evaluatePosition_pieces(pieces) {
        let positionValue = 0;
        
        pieces.forEach(piece => {
            // Center control bonus
            const centerDistance = Math.abs(piece.row - 3.5) + Math.abs(piece.col - 3.5);
            positionValue += (7 - centerDistance) * this.evaluationWeights.centerControl / 70;

            // Development bonus for knights and bishops
            if (piece.pieceType === 'knight' || piece.pieceType === 'bishop') {
                const backRank = piece.player === 'white' ? 7 : 0;
                if (piece.row !== backRank) {
                    positionValue += this.evaluationWeights.development;
                }
            }
        });

        return positionValue;
    }

    /**
     * Evaluate mobility (number of legal moves)
     */
    evaluateMobility(pieces, game) {
        let mobility = 0;
        pieces.forEach(piece => {
            const moves = game.getValidMovesForPiece(piece);
            mobility += moves.length;
        });
        return mobility * this.evaluationWeights.mobility;
    }

    /**
     * Evaluate king safety
     */
    evaluateKingSafety(pieces, game) {
        const king = pieces.find(piece => piece.pieceType === 'king');
        if (!king) return -1000; // No king is very bad

        let safety = 0;
        
        // Penalty for king in center during opening/middlegame
        const centerDistance = Math.abs(king.row - 3.5) + Math.abs(king.col - 3.5);
        if (centerDistance < 4) {
            safety -= this.evaluationWeights.safety;
        }

        // Bonus for castled king (king on side files)
        if (king.col <= 2 || king.col >= 5) {
            safety += this.evaluationWeights.safety / 2;
        }

        return safety;
    }

    /**
     * Get any valid move from available pieces
     */
    getAnyValidMove(pieces, game) {
        for (const piece of pieces) {
            try {
                const moves = game.getValidMovesForPiece(piece);
                if (moves.length > 0) {
                    return {
                        from: { row: piece.row, col: piece.col },
                        to: moves[0]
                    };
                }
            } catch (error) {
                console.warn('Error getting moves for chess piece in fallback:', error);
                continue;
            }
        }
        return null;
    }

    /**
     * Make a move on the game clone
     */
    makeMove(game, move) {
        try {
            // Validate move parameters
            if (!move || !move.from || !move.to) {
                return false;
            }

            // Check if positions are valid
            if (!game.board.isValidPosition(move.from.row, move.from.col) ||
                !game.board.isValidPosition(move.to.row, move.to.col)) {
                return false;
            }

            // Try to make the move
            const selectSuccess = game.selectPiece(move.from.row, move.from.col);
            if (!selectSuccess) {
                return false;
            }

            return game.makeMove(move.to.row, move.to.col);
        } catch (error) {
            console.warn('Error making chess move:', error.message);
            return false;
        }
    }

    /**
     * Clone chess game state
     */
    cloneGame(game) {
        try {
            const cloned = new ChessGame();
            
            // Clone board state
            cloned.board = game.board.clone();
            
            // Copy game state
            cloned.currentPlayer = game.currentPlayer;
            cloned.gameState = game.gameState;
            cloned.moveHistory = [...game.moveHistory];
            cloned.selectedPiece = game.selectedPiece ? { ...game.selectedPiece } : null;
            cloned.validMoves = [...game.validMoves];
            cloned.gameMode = game.gameMode || 'human-vs-human';
            cloned.aiPlayer = null; // Don't clone AI to prevent recursion
            cloned.aiThinking = false;

            // Copy chess-specific state
            cloned.enPassantTarget = game.enPassantTarget ? { ...game.enPassantTarget } : null;
            cloned.castlingRights = JSON.parse(JSON.stringify(game.castlingRights));
            cloned.fiftyMoveRule = game.fiftyMoveRule;
            cloned.positionHistory = [...game.positionHistory];
            
            return cloned;
        } catch (error) {
            console.error('Error cloning chess game:', error);
            throw new Error('Failed to clone chess game state');
        }
    }

    /**
     * Get opponent player
     */
    getOpponent() {
        return this.player === 'white' ? 'black' : 'white';
    }

    /**
     * Get difficulty description
     */
    getDifficultyDescription() {
        switch (this.difficulty) {
            case 'easy':
                return 'Easy Chess AI - Makes random moves with preference for captures';
            case 'normal':
                return 'Normal Chess AI - Uses basic strategy and looks ahead 3 moves';
            case 'hard':
                return 'Hard Chess AI - Advanced strategy, looks ahead 4 moves, strong positional play';
            default:
                return 'Chess AI Player';
        }
    }
}