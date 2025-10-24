import { IBoard, IPiece, Player, Move, Direction } from '../../types.js';
import { Piece } from '../../core/piece.js';
/**
 * Checkers Piece class extending base Piece
 */
export declare class CheckersPiece extends Piece {
    constructor(player: Player, row: number, col: number);
    /**
     * Get valid moves for this checker piece
     */
    getValidMoves(board: IBoard): Move[];
    /**
     * Get valid captures for this checker piece
     */
    getValidCaptures(board: IBoard): Move[];
    /**
     * Check if a specific capture is valid
     */
    private isValidCaptureMove;
    /**
     * Get movement directions for this piece
     */
    protected getMoveDirections(): Direction[];
    /**
     * Get capture directions for this piece
     */
    protected getCaptureDirections(): Direction[];
    /**
     * Check if this piece can be promoted to king
     */
    canPromote(board: IBoard): boolean;
    /**
     * Create a copy of this checker piece
     */
    clone(): IPiece;
    /**
     * Get string representation of checker piece
     */
    toString(): string;
    /**
     * Get display symbol for the piece
     */
    getDisplaySymbol(): string;
}
