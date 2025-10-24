/**
 * Base Piece class for all game pieces
 */
export class Piece {
    constructor(player, row, col, type = 'piece') {
        this.player = player;
        this.row = row;
        this.col = col;
        this.type = type;
        this.isKing = false;
    }
    /**
     * Check if move is valid for this piece
     */
    isValidMove(board, toRow, toCol) {
        const validMoves = this.getValidMoves(board);
        return validMoves.some(move => move.row === toRow && move.col === toCol);
    }
    /**
     * Check if capture is valid for this piece
     */
    isValidCapture(board, toRow, toCol) {
        const validCaptures = this.getValidCaptures(board);
        return validCaptures.some(capture => capture.row === toRow && capture.col === toCol);
    }
    /**
     * Promote piece to king (for games that support it)
     */
    promote() {
        this.isKing = true;
    }
    /**
     * Check if this piece can be promoted
     */
    canPromote(board) {
        return false; // Override in specific games
    }
    /**
     * Get string representation of piece
     */
    toString() {
        const symbol = this.player === 'red' ? 'R' : 'B';
        return this.isKing ? symbol.toLowerCase() : symbol;
    }
    /**
     * Check if two pieces are equal
     */
    equals(other) {
        return other !== null &&
            this.player === other.player &&
            this.type === other.type &&
            this.isKing === other.isKing;
    }
    /**
     * Get opponent player
     */
    getOpponent() {
        return this.player === 'red' ? 'black' : 'red';
    }
}
//# sourceMappingURL=piece.js.map