/**
 * Checkers Game class extending base GameEngine
 */
class CheckersGame extends GameEngine {
    constructor() {
        super();
        this.gameType = 'checkers';
    }

    /**
     * Setup initial checkers board
     */
    setupBoard() {
        this.board.clear();

        // Place black pieces (top 3 rows)
        for (let row = 0; row < 3; row++) {
            for (let col = 0; col < this.board.width; col++) {
                // Only place pieces on dark squares
                if ((row + col) % 2 === 1) {
                    this.board.setPiece(row, col, new CheckersPiece('black', row, col));
                }
            }
        }

        // Place red pieces (bottom 3 rows)
        for (let row = this.board.height - 3; row < this.board.height; row++) {
            for (let col = 0; col < this.board.width; col++) {
                // Only place pieces on dark squares
                if ((row + col) % 2 === 1) {
                    this.board.setPiece(row, col, new CheckersPiece('red', row, col));
                }
            }
        }
    }

    /**
     * Handle piece captures in checkers
     */
    handleCapture(fromRow, fromCol, toRow, toCol) {
        const capturedRow = Math.floor((fromRow + toRow) / 2);
        const capturedCol = Math.floor((fromCol + toCol) / 2);
        
        const capturedPiece = this.board.getPiece(capturedRow, capturedCol);
        if (capturedPiece && capturedPiece.player !== this.currentPlayer) {
            this.board.removePiece(capturedRow, capturedCol);
            return capturedPiece;
        }
        
        return null;
    }

    /**
     * Check if a move is a capture in checkers
     */
    isCapture(fromRow, fromCol, toRow, toCol) {
        // In checkers, captures are diagonal moves of distance 2
        const rowDiff = Math.abs(toRow - fromRow);
        const colDiff = Math.abs(toCol - fromCol);
        
        return rowDiff === 2 && colDiff === 2;
    }

    /**
     * Get valid moves for a piece, prioritizing captures
     */
    getValidMovesForPiece(piece) {
        const captures = piece.getValidCaptures(this.board);
        
        // In checkers, if any piece can capture, player must capture
        if (this.mustCapture || captures.length > 0) {
            return captures;
        }
        
        return piece.getValidMoves(this.board);
    }

    /**
     * Switch turns and check for mandatory captures
     */
    switchTurns() {
        this.currentPlayer = this.currentPlayer === 'red' ? 'black' : 'red';
        this.mustCapture = false;
        
        // Check if new player has any captures available
        const playerPieces = this.board.getPiecesForPlayer(this.currentPlayer);
        for (const piece of playerPieces) {
            if (piece.getValidCaptures(this.board).length > 0) {
                this.mustCapture = true;
                break;
            }
        }
    }

    /**
     * Check for checkers-specific win conditions
     */
    checkGameEnd() {
        const redPieces = this.board.getPiecesForPlayer('red');
        const blackPieces = this.board.getPiecesForPlayer('black');

        // Check if a player has no pieces left
        if (redPieces.length === 0) {
            this.gameState = 'black-wins';
            return;
        }
        
        if (blackPieces.length === 0) {
            this.gameState = 'red-wins';
            return;
        }

        // Check if current player has no valid moves
        const currentPlayerPieces = this.board.getPiecesForPlayer(this.currentPlayer);
        let hasValidMoves = false;
        
        for (const piece of currentPlayerPieces) {
            const moves = this.getValidMovesForPiece(piece);
            if (moves.length > 0) {
                hasValidMoves = true;
                break;
            }
        }

        if (!hasValidMoves) {
            this.gameState = this.currentPlayer === 'red' ? 'black-wins' : 'red-wins';
        }

        // Check for draw condition (50 moves without capture - simplified)
        if (this.moveHistory.length > 100) {
            const recentMoves = this.moveHistory.slice(-50);
            const hasCapture = recentMoves.some(move => move.captured);
            if (!hasCapture) {
                this.gameState = 'draw';
            }
        }
    }

    /**
     * Get game statistics
     */
    getGameStats() {
        const redPieces = this.board.getPiecesForPlayer('red');
        const blackPieces = this.board.getPiecesForPlayer('black');
        
        const redKings = redPieces.filter(piece => piece.isKing).length;
        const blackKings = blackPieces.filter(piece => piece.isKing).length;

        return {
            redPieces: redPieces.length,
            blackPieces: blackPieces.length,
            redKings,
            blackKings,
            totalMoves: this.moveHistory.length,
            currentPlayer: this.currentPlayer,
            gameState: this.gameState
        };
    }

    /**
     * Validate checkers rules for a move
     */
    validateMove(fromRow, fromCol, toRow, toCol) {
        const piece = this.board.getPiece(fromRow, fromCol);
        
        if (!piece || piece.player !== this.currentPlayer) {
            return { valid: false, reason: 'Invalid piece selection' };
        }

        // Check if destination is on a dark square
        if ((toRow + toCol) % 2 === 0) {
            return { valid: false, reason: 'Can only move to dark squares' };
        }

        // Check if move is in valid moves list
        const validMoves = this.getValidMovesForPiece(piece);
        const isValidMove = validMoves.some(move => move.row === toRow && move.col === toCol);
        
        if (!isValidMove) {
            if (this.mustCapture) {
                return { valid: false, reason: 'Must capture when possible' };
            }
            return { valid: false, reason: 'Invalid move for this piece' };
        }

        return { valid: true };
    }

    /**
     * Get hint for next move with strategic analysis
     */
    getHint() {
        const playerPieces = this.board.getPiecesForPlayer(this.currentPlayer);
        
        // 1. Prioritize mandatory captures
        const captureHints = this.getCaptureHints(playerPieces);
        if (captureHints.length > 0) {
            return this.selectBestCapture(captureHints);
        }

        // 2. Look for promotion opportunities
        const promotionHint = this.getPromotionHint(playerPieces);
        if (promotionHint) {
            return promotionHint;
        }

        // 3. Look for defensive moves
        const defensiveHint = this.getDefensiveHint(playerPieces);
        if (defensiveHint) {
            return defensiveHint;
        }

        // 4. Look for advancing moves
        const advancingHint = this.getAdvancingHint(playerPieces);
        if (advancingHint) {
            return advancingHint;
        }

        // 5. Fallback to any valid move
        return this.getAnyValidMove(playerPieces);
    }

    /**
     * Get all capture hints
     */
    getCaptureHints(playerPieces) {
        const hints = [];
        for (const piece of playerPieces) {
            const captures = piece.getValidCaptures(this.board);
            for (const capture of captures) {
                hints.push({
                    from: { row: piece.row, col: piece.col },
                    to: capture,
                    type: 'capture',
                    piece: piece,
                    priority: this.calculateCapturePriority(piece, capture)
                });
            }
        }
        return hints.sort((a, b) => b.priority - a.priority);
    }

    /**
     * Select the best capture based on priority
     */
    selectBestCapture(captureHints) {
        const bestCapture = captureHints[0];
        const capturedRow = Math.floor((bestCapture.from.row + bestCapture.to.row) / 2);
        const capturedCol = Math.floor((bestCapture.from.col + bestCapture.to.col) / 2);
        const capturedPiece = this.board.getPiece(capturedRow, capturedCol);
        
        let message = `Capture the ${capturedPiece.isKing ? 'king' : 'piece'}`;
        if (bestCapture.priority > 15) {
            message += ' - Multiple captures possible!';
        } else if (capturedPiece.isKing) {
            message += ' - Capture the king for advantage!';
        }
        
        return {
            ...bestCapture,
            message: message
        };
    }

    /**
     * Calculate capture priority
     */
    calculateCapturePriority(piece, capture) {
        let priority = 10; // Base capture priority
        
        const capturedRow = Math.floor((piece.row + capture.row) / 2);
        const capturedCol = Math.floor((piece.col + capture.col) / 2);
        const capturedPiece = this.board.getPiece(capturedRow, capturedCol);
        
        if (capturedPiece) {
            // Prioritize capturing kings
            if (capturedPiece.isKing) priority += 10;
            
            // Check for multiple captures
            const tempBoard = this.board.clone();
            tempBoard.movePiece(piece.row, piece.col, capture.row, capture.col);
            tempBoard.removePiece(capturedRow, capturedCol);
            const tempPiece = tempBoard.getPiece(capture.row, capture.col);
            if (tempPiece) {
                const additionalCaptures = tempPiece.getValidCaptures(tempBoard);
                priority += additionalCaptures.length * 5;
            }
        }
        
        return priority;
    }

    /**
     * Get promotion hint
     */
    getPromotionHint(playerPieces) {
        for (const piece of playerPieces) {
            if (piece.isKing) continue;
            
            const moves = piece.getValidMoves(this.board);
            for (const move of moves) {
                // Check if this move would promote the piece
                const promotionRow = this.currentPlayer === 'red' ? 0 : 7;
                if (move.row === promotionRow) {
                    return {
                        from: { row: piece.row, col: piece.col },
                        to: move,
                        type: 'promotion',
                        message: 'Promote to king - gain more mobility!'
                    };
                }
            }
        }
        return null;
    }

    /**
     * Get defensive hint
     */
    getDefensiveHint(playerPieces) {
        const opponentPieces = this.board.getPiecesForPlayer(this.currentPlayer === 'red' ? 'black' : 'red');
        
        // Find pieces under threat
        for (const piece of playerPieces) {
            const isUnderThreat = this.isPieceUnderThreat(piece, opponentPieces);
            if (isUnderThreat) {
                // Try to move the threatened piece to safety
                const moves = piece.getValidMoves(this.board);
                for (const move of moves) {
                    const tempBoard = this.board.clone();
                    tempBoard.movePiece(piece.row, piece.col, move.row, move.col);
                    const tempPiece = tempBoard.getPiece(move.row, move.col);
                    
                    if (!this.isPieceUnderThreat(tempPiece, opponentPieces)) {
                        return {
                            from: { row: piece.row, col: piece.col },
                            to: move,
                            type: 'defensive',
                            message: 'Move to safety - avoid being captured!'
                        };
                    }
                }
            }
        }
        return null;
    }

    /**
     * Check if a piece is under threat
     */
    isPieceUnderThreat(piece, opponentPieces) {
        for (const opponent of opponentPieces) {
            const captures = opponent.getValidCaptures(this.board);
            if (captures.some(capture => capture.row === piece.row && capture.col === piece.col)) {
                return true;
            }
        }
        return false;
    }

    /**
     * Get advancing hint
     */
    getAdvancingHint(playerPieces) {
        const direction = this.currentPlayer === 'red' ? -1 : 1;
        let bestMove = null;
        let bestAdvancement = -1;
        
        for (const piece of playerPieces) {
            if (piece.isKing) continue; // Kings don't need to advance
            
            const moves = piece.getValidMoves(this.board);
            for (const move of moves) {
                const advancement = (move.row - piece.row) * direction;
                if (advancement > bestAdvancement) {
                    bestAdvancement = advancement;
                    bestMove = {
                        from: { row: piece.row, col: piece.col },
                        to: move,
                        type: 'advancing',
                        message: 'Advance toward the opponent\'s side'
                    };
                }
            }
        }
        
        return bestMove;
    }

    /**
     * Get any valid move as fallback
     */
    getAnyValidMove(playerPieces) {
        for (const piece of playerPieces) {
            const moves = piece.getValidMoves(this.board);
            if (moves.length > 0) {
                return {
                    from: { row: piece.row, col: piece.col },
                    to: moves[0],
                    type: 'move',
                    message: 'Make any valid move'
                };
            }
        }
        return null;
    }
}