import { GameEngine } from '../../core/gameEngine.js';
import { CheckersPiece } from './checkersPiece.js';
/**
 * Checkers Game class extending base GameEngine
 */
export class CheckersGame extends GameEngine {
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
     * Get hint for next move
     */
    getHint() {
        const playerPieces = this.board.getPiecesForPlayer(this.currentPlayer);
        // Prioritize captures
        for (const piece of playerPieces) {
            const captures = piece.getValidCaptures(this.board);
            if (captures.length > 0) {
                return {
                    from: { row: piece.row, col: piece.col },
                    to: captures[0],
                    type: 'capture'
                };
            }
        }
        // Otherwise suggest any valid move
        for (const piece of playerPieces) {
            const moves = piece.getValidMoves(this.board);
            if (moves.length > 0) {
                return {
                    from: { row: piece.row, col: piece.col },
                    to: moves[0],
                    type: 'move'
                };
            }
        }
        return null;
    }
}
//# sourceMappingURL=checkersGame.js.map