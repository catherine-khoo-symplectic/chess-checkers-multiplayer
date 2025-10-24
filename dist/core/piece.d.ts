import { IBoard, IPiece, Player, Move, Direction } from '../types.js';
/**
 * Base Piece class for all game pieces
 */
export declare abstract class Piece implements IPiece {
    player: Player;
    row: number;
    col: number;
    type: string;
    isKing: boolean;
    constructor(player: Player, row: number, col: number, type?: string);
    /**
     * Get valid moves for this piece
     * To be overridden by specific game pieces
     */
    abstract getValidMoves(board: IBoard): Move[];
    /**
     * Get valid captures for this piece
     * To be overridden by specific game pieces
     */
    abstract getValidCaptures(board: IBoard): Move[];
    /**
     * Check if move is valid for this piece
     */
    isValidMove(board: IBoard, toRow: number, toCol: number): boolean;
    /**
     * Check if capture is valid for this piece
     */
    isValidCapture(board: IBoard, toRow: number, toCol: number): boolean;
    /**
     * Promote piece to king (for games that support it)
     */
    promote(): void;
    /**
     * Check if this piece can be promoted
     */
    canPromote(board: IBoard): boolean;
    /**
     * Create a copy of this piece
     */
    abstract clone(): IPiece;
    /**
     * Get string representation of piece
     */
    toString(): string;
    /**
     * Check if two pieces are equal
     */
    equals(other: IPiece | null): boolean;
    /**
     * Get opponent player
     */
    getOpponent(): Player;
    /**
     * Get movement directions for this piece
     * To be overridden by specific game pieces
     */
    protected abstract getMoveDirections(): Direction[];
    /**
     * Get capture directions for this piece
     * To be overridden by specific game pieces
     */
    protected abstract getCaptureDirections(): Direction[];
}
