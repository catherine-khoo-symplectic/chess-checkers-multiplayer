/**
 * Base Board class for managing board state and operations
 */
class Board {
    constructor(width = 8, height = 8) {
        this.width = width;
        this.height = height;
        this.squares = this.initializeBoard();
    }

    /**
     * Initialize empty board
     */
    initializeBoard() {
        const board = [];
        for (let row = 0; row < this.height; row++) {
            board[row] = [];
            for (let col = 0; col < this.width; col++) {
                board[row][col] = null;
            }
        }
        return board;
    }

    /**
     * Check if position is within board bounds
     */
    isValidPosition(row, col) {
        return row >= 0 && row < this.height && col >= 0 && col < this.width;
    }

    /**
     * Get piece at position
     */
    getPiece(row, col) {
        if (!this.isValidPosition(row, col)) {
            return null;
        }
        return this.squares[row][col];
    }

    /**
     * Set piece at position
     */
    setPiece(row, col, piece) {
        if (!this.isValidPosition(row, col)) {
            return false;
        }
        this.squares[row][col] = piece;
        if (piece) {
            piece.row = row;
            piece.col = col;
        }
        return true;
    }

    /**
     * Move piece from one position to another
     */
    movePiece(fromRow, fromCol, toRow, toCol) {
        const piece = this.getPiece(fromRow, fromCol);
        if (!piece) {
            return false;
        }

        this.setPiece(toRow, toCol, piece);
        this.setPiece(fromRow, fromCol, null);
        return true;
    }

    /**
     * Remove piece at position
     */
    removePiece(row, col) {
        if (!this.isValidPosition(row, col)) {
            return null;
        }
        const piece = this.squares[row][col];
        this.squares[row][col] = null;
        return piece;
    }

    /**
     * Get all pieces of a specific color/player
     */
    getPiecesForPlayer(player) {
        const pieces = [];
        for (let row = 0; row < this.height; row++) {
            for (let col = 0; col < this.width; col++) {
                const piece = this.squares[row][col];
                if (piece && piece.player === player) {
                    pieces.push(piece);
                }
            }
        }
        return pieces;
    }

    /**
     * Get all pieces on the board
     */
    getAllPieces() {
        const pieces = [];
        for (let row = 0; row < this.height; row++) {
            for (let col = 0; col < this.width; col++) {
                const piece = this.squares[row][col];
                if (piece) {
                    pieces.push(piece);
                }
            }
        }
        return pieces;
    }

    /**
     * Create a deep copy of the board
     */
    clone() {
        const clonedBoard = new Board(this.width, this.height);
        for (let row = 0; row < this.height; row++) {
            for (let col = 0; col < this.width; col++) {
                const piece = this.squares[row][col];
                if (piece) {
                    clonedBoard.squares[row][col] = piece.clone();
                }
            }
        }
        return clonedBoard;
    }

    /**
     * Clear all pieces from the board
     */
    clear() {
        for (let row = 0; row < this.height; row++) {
            for (let col = 0; col < this.width; col++) {
                this.squares[row][col] = null;
            }
        }
    }

    /**
     * Get board state as string for debugging
     */
    toString() {
        let result = '';
        for (let row = 0; row < this.height; row++) {
            for (let col = 0; col < this.width; col++) {
                const piece = this.squares[row][col];
                result += piece ? piece.toString() : '.';
                result += ' ';
            }
            result += '\n';
        }
        return result;
    }
}