/**
 * Base Piece class for all game pieces
 */
class Piece {
    constructor(player, row, col, type = 'piece') {
        this.player = player; // 'red' or 'black'
        this.row = row;
        this.col = col;
        this.type = type;
        this.isKing = false;
    }

    /**
     * Get valid moves for this piece
     * To be overridden by specific game pieces
     */
    getValidMoves(board) {
        return [];
    }

    /**
     * Get valid captures for this piece
     * To be overridden by specific game pieces
     */
    getValidCaptures(board) {
        return [];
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
     * Create a copy of this piece
     */
    clone() {
        const cloned = new this.constructor(this.player, this.row, this.col, this.type);
        cloned.isKing = this.isKing;
        return cloned;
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
        return other && 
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