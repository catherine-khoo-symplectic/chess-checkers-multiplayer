import { Board } from './board.js';
/**
 * Base Game Engine class for managing game state and rules
 */
export class GameEngine {
    constructor() {
        this.board = new Board();
        this.currentPlayer = 'red';
        this.gameState = 'playing';
        this.moveHistory = [];
        this.selectedPiece = null;
        this.validMoves = [];
        this.mustCapture = false;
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
        this.setupBoard();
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
            if (piece.canPromote(this.board)) {
                piece.promote();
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
        if (!piece) {
            return { success: false, isCapture: false };
        }
        let captured = undefined;
        let isCapture = false;
        // Handle capture moves
        if (this.isCapture(fromRow, fromCol, toRow, toCol)) {
            const capturedPiece = this.handleCapture(fromRow, fromCol, toRow, toCol);
            if (capturedPiece) {
                captured = capturedPiece;
                isCapture = true;
            }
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
        if (piece) {
            this.board.movePiece(lastMove.to.row, lastMove.to.col, lastMove.from.row, lastMove.from.col);
            // Restore captured piece if any
            if (lastMove.captured) {
                this.board.setPiece(lastMove.captured.row, lastMove.captured.col, lastMove.captured);
            }
            // Restore piece state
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
            moveCount: this.moveHistory.length
        };
    }
}
//# sourceMappingURL=gameEngine.js.map