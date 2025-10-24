/**
 * Base Game Engine class for managing game state and rules
 */
class GameEngine {
    constructor() {
        this.board = new Board();
        this.currentPlayer = 'red';
        this.gameState = 'playing'; // 'playing', 'red-wins', 'black-wins', 'draw'
        this.moveHistory = [];
        this.selectedPiece = null;
        this.validMoves = [];
        this.mustCapture = false;
        this.gameMode = 'human-vs-human';
        this.aiPlayer = null;
        this.aiThinking = false;
    }

    /**
     * Initialize the game
     */
    initialize() {
        this.board = new Board();
        this.currentPlayer = 'red';
        this.gameState = 'playing';
        this.moveHistory = [];
        this.selectedPiece = null;
        this.validMoves = [];
        this.mustCapture = false;
        this.aiThinking = false;
        this.setupBoard();
        
        // Setup AI if needed
        if (this.gameMode !== 'human-vs-human') {
            this.setupAI();
        }
    }

    /**
     * Setup initial board state (to be overridden by specific games)
     */
    setupBoard() {
        // Override in specific game implementations
    }

    /**
     * Select a piece at the given position
     */
    selectPiece(row, col) {
        const piece = this.board.getPiece(row, col);
        
        // Can't select empty square or opponent's piece
        if (!piece || piece.player !== this.currentPlayer) {
            this.selectedPiece = null;
            this.validMoves = [];
            return false;
        }

        // If must capture, only allow pieces that can capture
        if (this.mustCapture) {
            const captures = piece.getValidCaptures(this.board);
            if (captures.length === 0) {
                return false;
            }
        }

        this.selectedPiece = { row, col, piece };
        this.validMoves = this.getValidMovesForPiece(piece);
        return true;
    }

    /**
     * Attempt to move the selected piece to the target position
     */
    makeMove(toRow, toCol) {
        if (!this.selectedPiece) {
            return false;
        }

        const { row: fromRow, col: fromCol, piece } = this.selectedPiece;
        
        // Check if move is valid
        if (!this.isValidMove(fromRow, fromCol, toRow, toCol)) {
            return false;
        }

        // Execute the move
        const moveResult = this.executeMove(fromRow, fromCol, toRow, toCol);
        
        if (moveResult.success) {
            // Record move in history
            this.moveHistory.push({
                from: { row: fromRow, col: fromCol },
                to: { row: toRow, col: toCol },
                piece: piece.clone(),
                captured: moveResult.captured,
                timestamp: Date.now()
            });

            // Handle promotions
            let promoted = false;
            if (piece.canPromote(this.board)) {
                piece.promote();
                promoted = true;
            }

            // Update move history with promotion info
            if (this.moveHistory.length > 0) {
                this.moveHistory[this.moveHistory.length - 1].promoted = promoted;
            }

            // Check for additional captures
            if (moveResult.isCapture) {
                const additionalCaptures = piece.getValidCaptures(this.board);
                if (additionalCaptures.length > 0) {
                    // Player must continue capturing
                    this.selectedPiece = { row: toRow, col: toCol, piece };
                    this.validMoves = additionalCaptures;
                    return true;
                }
            }

            // Switch turns
            this.switchTurns();
            
            // Clear selection
            this.selectedPiece = null;
            this.validMoves = [];
            
            // Check game end conditions
            this.checkGameEnd();
            
            return true;
        }

        return false;
    }

    /**
     * Execute a move on the board
     */
    executeMove(fromRow, fromCol, toRow, toCol) {
        const piece = this.board.getPiece(fromRow, fromCol);
        const targetPiece = this.board.getPiece(toRow, toCol);
        
        let captured = null;
        let isCapture = false;

        // Handle capture moves
        if (this.isCapture(fromRow, fromCol, toRow, toCol)) {
            captured = this.handleCapture(fromRow, fromCol, toRow, toCol);
            isCapture = true;
        }

        // Move the piece
        this.board.movePiece(fromRow, fromCol, toRow, toCol);

        return {
            success: true,
            captured,
            isCapture
        };
    }

    /**
     * Handle piece captures (to be overridden by specific games)
     */
    handleCapture(fromRow, fromCol, toRow, toCol) {
        // Override in specific game implementations
        return null;
    }

    /**
     * Check if a move is a capture
     */
    isCapture(fromRow, fromCol, toRow, toCol) {
        // Override in specific game implementations
        return false;
    }

    /**
     * Check if a move is valid
     */
    isValidMove(fromRow, fromCol, toRow, toCol) {
        const piece = this.board.getPiece(fromRow, fromCol);
        if (!piece || piece.player !== this.currentPlayer) {
            return false;
        }

        return this.validMoves.some(move => move.row === toRow && move.col === toCol);
    }

    /**
     * Get valid moves for a piece
     */
    getValidMovesForPiece(piece) {
        if (this.mustCapture) {
            return piece.getValidCaptures(this.board);
        }
        
        const captures = piece.getValidCaptures(this.board);
        if (captures.length > 0) {
            this.mustCapture = true;
            return captures;
        }
        
        return piece.getValidMoves(this.board);
    }

    /**
     * Switch to the next player's turn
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
     * Check for game end conditions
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
            const moves = piece.getValidMoves(this.board);
            const captures = piece.getValidCaptures(this.board);
            if (moves.length > 0 || captures.length > 0) {
                hasValidMoves = true;
                break;
            }
        }

        if (!hasValidMoves) {
            this.gameState = this.currentPlayer === 'red' ? 'black-wins' : 'red-wins';
        }
    }

    /**
     * Undo the last move
     */
    undoMove() {
        if (this.moveHistory.length === 0) {
            return false;
        }

        const lastMove = this.moveHistory.pop();
        
        // Restore piece to original position
        const piece = this.board.getPiece(lastMove.to.row, lastMove.to.col);
        this.board.movePiece(lastMove.to.row, lastMove.to.col, lastMove.from.row, lastMove.from.col);
        
        // Restore captured piece if any
        if (lastMove.captured) {
            this.board.setPiece(lastMove.captured.row, lastMove.captured.col, lastMove.captured);
        }

        // Restore piece state
        if (piece) {
            piece.isKing = lastMove.piece.isKing;
        }

        // Switch back to previous player
        this.currentPlayer = this.currentPlayer === 'red' ? 'black' : 'red';
        this.gameState = 'playing';
        this.selectedPiece = null;
        this.validMoves = [];
        this.mustCapture = false;

        return true;
    }

    /**
     * Set game mode and difficulty
     */
    setGameMode(gameMode) {
        this.gameMode = gameMode;
        if (gameMode !== 'human-vs-human' && !gameMode.startsWith('multiplayer')) {
            this.setupAI();
        } else {
            this.aiPlayer = null;
        }
    }

    /**
     * Setup AI player based on game mode
     */
    setupAI() {
        if (this.gameMode.includes('human-vs-ai')) {
            const difficulty = this.gameMode.split('-').pop(); // 'easy', 'normal', 'hard'
            this.aiPlayer = new CheckersAI('black', difficulty);
        }
    }

    /**
     * Check if current player is AI
     */
    isAITurn() {
        return this.aiPlayer && this.currentPlayer === this.aiPlayer.player && this.gameState === 'playing';
    }

    /**
     * Make AI move with timeout protection
     */
    async makeAIMove() {
        if (!this.isAITurn() || this.aiThinking) {
            return false;
        }

        this.aiThinking = true;
        
        try {
            // Add a small delay to make AI thinking visible
            await new Promise(resolve => setTimeout(resolve, 500));
            
            // Create a timeout promise to prevent AI from getting stuck
            const timeoutPromise = new Promise((_, reject) => {
                setTimeout(() => reject(new Error('AI timeout')), 15000); // 15 second absolute timeout
            });
            
            // Race between AI calculation and timeout
            const aiMovePromise = new Promise((resolve) => {
                try {
                    const aiMove = this.aiPlayer.getBestMove(this);
                    resolve(aiMove);
                } catch (error) {
                    console.error('AI calculation error:', error);
                    resolve(null);
                }
            });
            
            const aiMove = await Promise.race([aiMovePromise, timeoutPromise]);
            
            if (aiMove) {
                // Validate the AI move before executing
                if (this.validateAIMove(aiMove)) {
                    // Select the piece and make the move
                    if (this.selectPiece(aiMove.from.row, aiMove.from.col)) {
                        const success = this.makeMove(aiMove.to.row, aiMove.to.col);
                        this.aiThinking = false;
                        return success;
                    }
                }
            }
            
            // If we get here, AI move failed - try a random move
            console.warn('AI move failed, attempting random move');
            const randomMove = this.getRandomValidMove();
            if (randomMove) {
                if (this.selectPiece(randomMove.from.row, randomMove.from.col)) {
                    const success = this.makeMove(randomMove.to.row, randomMove.to.col);
                    this.aiThinking = false;
                    return success;
                }
            }
            
        } catch (error) {
            console.error('AI move error:', error);
        }
        
        this.aiThinking = false;
        return false;
    }

    /**
     * Validate AI move before execution
     */
    validateAIMove(move) {
        if (!move || !move.from || !move.to) {
            console.warn('Invalid AI move structure');
            return false;
        }

        const { from, to } = move;
        
        // Check if positions are valid
        if (!this.board.isValidPosition(from.row, from.col) ||
            !this.board.isValidPosition(to.row, to.col)) {
            console.warn('AI move has invalid positions');
            return false;
        }

        // Check if piece exists and belongs to AI
        const piece = this.board.getPiece(from.row, from.col);
        if (!piece || piece.player !== this.currentPlayer) {
            console.warn('AI move piece validation failed');
            return false;
        }

        return true;
    }

    /**
     * Get a random valid move as fallback
     */
    getRandomValidMove() {
        const pieces = this.board.getPiecesForPlayer(this.currentPlayer);
        const allMoves = [];

        for (const piece of pieces) {
            try {
                const captures = piece.getValidCaptures(this.board);
                const moves = piece.getValidMoves(this.board);
                const validMoves = captures.length > 0 ? captures : moves;
                
                for (const move of validMoves) {
                    allMoves.push({
                        from: { row: piece.row, col: piece.col },
                        to: move
                    });
                }
            } catch (error) {
                console.warn('Error getting moves for piece:', error);
                continue;
            }
        }

        if (allMoves.length > 0) {
            return allMoves[Math.floor(Math.random() * allMoves.length)];
        }

        return null;
    }

    /**
     * Get current game state
     */
    getGameState() {
        return {
            board: this.board,
            currentPlayer: this.currentPlayer,
            gameState: this.gameState,
            selectedPiece: this.selectedPiece,
            validMoves: this.validMoves,
            mustCapture: this.mustCapture,
            moveCount: this.moveHistory.length,
            gameMode: this.gameMode,
            isAITurn: this.isAITurn(),
            aiThinking: this.aiThinking
        };
    }
}