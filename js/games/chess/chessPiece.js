/**
 * Chess Piece class extending base Piece
 */
class ChessPiece extends Piece {
    constructor(player, row, col, pieceType = 'pawn') {
        super(player, row, col, 'chess');
        this.pieceType = pieceType; // pawn, rook, knight, bishop, queen, king
        this.hasMoved = false; // For castling and pawn double move
        this.moveCount = 0;
    }

    /**
     * Get valid moves for this chess piece
     */
    getValidMoves(board) {
        const moves = [];
        
        switch (this.pieceType) {
            case 'pawn':
                moves.push(...this.getPawnMoves(board));
                break;
            case 'rook':
                moves.push(...this.getRookMoves(board));
                break;
            case 'knight':
                moves.push(...this.getKnightMoves(board));
                break;
            case 'bishop':
                moves.push(...this.getBishopMoves(board));
                break;
            case 'queen':
                moves.push(...this.getQueenMoves(board));
                break;
            case 'king':
                moves.push(...this.getKingMoves(board));
                break;
        }

        return moves.filter(move => 
            board.isValidPosition(move.row, move.col) && 
            this.isValidDestination(board, move.row, move.col)
        );
    }

    /**
     * Get valid captures for this chess piece
     */
    getValidCaptures(board) {
        const captures = [];
        
        switch (this.pieceType) {
            case 'pawn':
                captures.push(...this.getPawnCaptures(board));
                break;
            default:
                // Other pieces capture the same way they move
                const moves = this.getValidMoves(board);
                captures.push(...moves.filter(move => {
                    const targetPiece = board.getPiece(move.row, move.col);
                    return targetPiece && targetPiece.player !== this.player;
                }));
        }

        return captures.filter(move => 
            board.isValidPosition(move.row, move.col)
        );
    }

    /**
     * Get pawn moves
     */
    getPawnMoves(board) {
        const moves = [];
        const direction = this.player === 'white' ? -1 : 1;
        const startRow = this.player === 'white' ? 6 : 1;

        // Forward move
        const oneStep = { row: this.row + direction, col: this.col };
        if (board.isValidPosition(oneStep.row, oneStep.col) && 
            !board.getPiece(oneStep.row, oneStep.col)) {
            moves.push(oneStep);

            // Double move from starting position
            if (this.row === startRow) {
                const twoStep = { row: this.row + (2 * direction), col: this.col };
                if (board.isValidPosition(twoStep.row, twoStep.col) && 
                    !board.getPiece(twoStep.row, twoStep.col)) {
                    moves.push(twoStep);
                }
            }
        }

        return moves;
    }

    /**
     * Get pawn captures
     */
    getPawnCaptures(board) {
        const captures = [];
        const direction = this.player === 'white' ? -1 : 1;

        // Diagonal captures
        const captureLeft = { row: this.row + direction, col: this.col - 1 };
        const captureRight = { row: this.row + direction, col: this.col + 1 };

        [captureLeft, captureRight].forEach(capture => {
            if (board.isValidPosition(capture.row, capture.col)) {
                const targetPiece = board.getPiece(capture.row, capture.col);
                if (targetPiece && targetPiece.player !== this.player) {
                    captures.push(capture);
                }
            }
        });

        return captures;
    }

    /**
     * Get rook moves
     */
    getRookMoves(board) {
        const moves = [];
        const directions = [
            { row: -1, col: 0 }, // up
            { row: 1, col: 0 },  // down
            { row: 0, col: -1 }, // left
            { row: 0, col: 1 }   // right
        ];

        directions.forEach(dir => {
            for (let i = 1; i < 8; i++) {
                const newRow = this.row + (dir.row * i);
                const newCol = this.col + (dir.col * i);

                if (!board.isValidPosition(newRow, newCol)) break;

                const piece = board.getPiece(newRow, newCol);
                if (piece) {
                    if (piece.player !== this.player) {
                        moves.push({ row: newRow, col: newCol });
                    }
                    break; // Can't move past any piece
                }

                moves.push({ row: newRow, col: newCol });
            }
        });

        return moves;
    }

    /**
     * Get knight moves
     */
    getKnightMoves(board) {
        const moves = [];
        const knightMoves = [
            { row: -2, col: -1 }, { row: -2, col: 1 },
            { row: -1, col: -2 }, { row: -1, col: 2 },
            { row: 1, col: -2 },  { row: 1, col: 2 },
            { row: 2, col: -1 },  { row: 2, col: 1 }
        ];

        knightMoves.forEach(move => {
            const newRow = this.row + move.row;
            const newCol = this.col + move.col;
            
            if (board.isValidPosition(newRow, newCol)) {
                moves.push({ row: newRow, col: newCol });
            }
        });

        return moves;
    }

    /**
     * Get bishop moves
     */
    getBishopMoves(board) {
        const moves = [];
        const directions = [
            { row: -1, col: -1 }, // up-left
            { row: -1, col: 1 },  // up-right
            { row: 1, col: -1 },  // down-left
            { row: 1, col: 1 }    // down-right
        ];

        directions.forEach(dir => {
            for (let i = 1; i < 8; i++) {
                const newRow = this.row + (dir.row * i);
                const newCol = this.col + (dir.col * i);

                if (!board.isValidPosition(newRow, newCol)) break;

                const piece = board.getPiece(newRow, newCol);
                if (piece) {
                    if (piece.player !== this.player) {
                        moves.push({ row: newRow, col: newCol });
                    }
                    break; // Can't move past any piece
                }

                moves.push({ row: newRow, col: newCol });
            }
        });

        return moves;
    }

    /**
     * Get queen moves (combination of rook and bishop)
     */
    getQueenMoves(board) {
        return [...this.getRookMoves(board), ...this.getBishopMoves(board)];
    }

    /**
     * Get king moves
     */
    getKingMoves(board) {
        const moves = [];
        const kingMoves = [
            { row: -1, col: -1 }, { row: -1, col: 0 }, { row: -1, col: 1 },
            { row: 0, col: -1 },                       { row: 0, col: 1 },
            { row: 1, col: -1 },  { row: 1, col: 0 },  { row: 1, col: 1 }
        ];

        kingMoves.forEach(move => {
            const newRow = this.row + move.row;
            const newCol = this.col + move.col;
            
            if (board.isValidPosition(newRow, newCol)) {
                moves.push({ row: newRow, col: newCol });
            }
        });

        return moves;
    }

    /**
     * Check if destination is valid (not occupied by own piece)
     */
    isValidDestination(board, row, col) {
        const piece = board.getPiece(row, col);
        return !piece || piece.player !== this.player;
    }

    /**
     * Check if this pawn can be promoted
     */
    canPromote(board) {
        if (this.pieceType !== 'pawn') return false;
        
        const promotionRow = this.player === 'white' ? 0 : 7;
        return this.row === promotionRow;
    }

    /**
     * Promote pawn to specified piece type
     */
    promote(newPieceType = 'queen') {
        if (this.pieceType === 'pawn') {
            this.pieceType = newPieceType;
            this.isKing = (newPieceType === 'king'); // For compatibility
        }
    }

    /**
     * Create a copy of this chess piece
     */
    clone() {
        const cloned = new ChessPiece(this.player, this.row, this.col, this.pieceType);
        cloned.hasMoved = this.hasMoved;
        cloned.moveCount = this.moveCount;
        cloned.isKing = this.isKing;
        return cloned;
    }

    /**
     * Get string representation of chess piece
     */
    toString() {
        const symbols = {
            'white': { 'pawn': '♙', 'rook': '♖', 'knight': '♘', 'bishop': '♗', 'queen': '♕', 'king': '♔' },
            'black': { 'pawn': '♟', 'rook': '♜', 'knight': '♞', 'bishop': '♝', 'queen': '♛', 'king': '♚' }
        };
        return symbols[this.player][this.pieceType] || '?';
    }

    /**
     * Get piece value for evaluation
     */
    getValue() {
        const values = {
            'pawn': 1,
            'knight': 3,
            'bishop': 3,
            'rook': 5,
            'queen': 9,
            'king': 1000
        };
        return values[this.pieceType] || 0;
    }

    /**
     * Mark piece as moved (for castling and pawn logic)
     */
    markAsMoved() {
        this.hasMoved = true;
        this.moveCount++;
    }
}