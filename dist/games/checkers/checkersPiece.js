import { Piece } from '../../core/piece.js';
/**
 * Checkers Piece class extending base Piece
 */
export class CheckersPiece extends Piece {
    constructor(player, row, col) {
        super(player, row, col, 'checker');
    }
    /**
     * Get valid moves for this checker piece
     */
    getValidMoves(board) {
        const moves = [];
        const directions = this.getMoveDirections();
        for (const direction of directions) {
            const newRow = this.row + direction.row;
            const newCol = this.col + direction.col;
            // Check if position is valid and empty
            if (board.isValidPosition(newRow, newCol) && !board.getPiece(newRow, newCol)) {
                moves.push({ row: newRow, col: newCol, type: 'move' });
            }
        }
        return moves;
    }
    /**
     * Get valid captures for this checker piece
     */
    getValidCaptures(board) {
        const captures = [];
        const directions = this.getCaptureDirections();
        for (const direction of directions) {
            const captureRow = this.row + direction.row;
            const captureCol = this.col + direction.col;
            const landingRow = this.row + (direction.row * 2);
            const landingCol = this.col + (direction.col * 2);
            // Check if capture is valid
            if (this.isValidCaptureMove(board, captureRow, captureCol, landingRow, landingCol)) {
                const capturedPiece = board.getPiece(captureRow, captureCol);
                if (capturedPiece) {
                    captures.push({
                        row: landingRow,
                        col: landingCol,
                        type: 'capture',
                        capturedPiece: {
                            row: captureRow,
                            col: captureCol,
                            piece: capturedPiece
                        }
                    });
                }
            }
        }
        return captures;
    }
    /**
     * Check if a specific capture is valid
     */
    isValidCaptureMove(board, captureRow, captureCol, landingRow, landingCol) {
        // Check if positions are within bounds
        if (!board.isValidPosition(captureRow, captureCol) ||
            !board.isValidPosition(landingRow, landingCol)) {
            return false;
        }
        // Check if there's an opponent piece to capture
        const capturedPiece = board.getPiece(captureRow, captureCol);
        if (!capturedPiece || capturedPiece.player === this.player) {
            return false;
        }
        // Check if landing square is empty
        if (board.getPiece(landingRow, landingCol)) {
            return false;
        }
        return true;
    }
    /**
     * Get movement directions for this piece
     */
    getMoveDirections() {
        if (this.isKing) {
            // Kings can move in all diagonal directions
            return [
                { row: -1, col: -1 }, // up-left
                { row: -1, col: 1 }, // up-right
                { row: 1, col: -1 }, // down-left
                { row: 1, col: 1 } // down-right
            ];
        }
        else {
            // Regular pieces move forward only
            if (this.player === 'red') {
                // Red moves up the board (decreasing row numbers)
                return [
                    { row: -1, col: -1 }, // up-left
                    { row: -1, col: 1 } // up-right
                ];
            }
            else {
                // Black moves down the board (increasing row numbers)
                return [
                    { row: 1, col: -1 }, // down-left
                    { row: 1, col: 1 } // down-right
                ];
            }
        }
    }
    /**
     * Get capture directions for this piece
     */
    getCaptureDirections() {
        // Capture directions are the same as move directions for checkers
        return this.getMoveDirections();
    }
    /**
     * Check if this piece can be promoted to king
     */
    canPromote(board) {
        if (this.isKing) {
            return false;
        }
        // Red pieces promote when reaching the top row (row 0)
        if (this.player === 'red' && this.row === 0) {
            return true;
        }
        // Black pieces promote when reaching the bottom row (row 7)
        if (this.player === 'black' && this.row === board.height - 1) {
            return true;
        }
        return false;
    }
    /**
     * Create a copy of this checker piece
     */
    clone() {
        const cloned = new CheckersPiece(this.player, this.row, this.col);
        cloned.isKing = this.isKing;
        return cloned;
    }
    /**
     * Get string representation of checker piece
     */
    toString() {
        if (this.isKing) {
            return this.player === 'red' ? 'R♔' : 'B♔';
        }
        return this.player === 'red' ? 'R' : 'B';
    }
    /**
     * Get display symbol for the piece
     */
    getDisplaySymbol() {
        return this.isKing ? '♔' : '';
    }
}
//# sourceMappingURL=checkersPiece.js.map