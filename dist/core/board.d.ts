import { IBoard, IPiece, Player } from '../types.js';
/**
 * Base Board class for managing board state and operations
 */
export declare class Board implements IBoard {
    width: number;
    height: number;
    squares: (IPiece | null)[][];
    constructor(width?: number, height?: number);
    /**
     * Initialize empty board
     */
    initializeBoard(): (IPiece | null)[][];
    /**
     * Check if position is within board bounds
     */
    isValidPosition(row: number, col: number): boolean;
    /**
     * Get piece at position
     */
    getPiece(row: number, col: number): IPiece | null;
    /**
     * Set piece at position
     */
    setPiece(row: number, col: number, piece: IPiece | null): boolean;
    /**
     * Move piece from one position to another
     */
    movePiece(fromRow: number, fromCol: number, toRow: number, toCol: number): boolean;
    /**
     * Remove piece at position
     */
    removePiece(row: number, col: number): IPiece | null;
    /**
     * Get all pieces of a specific color/player
     */
    getPiecesForPlayer(player: Player): IPiece[];
    /**
     * Get all pieces on the board
     */
    getAllPieces(): IPiece[];
    /**
     * Create a deep copy of the board
     */
    clone(): IBoard;
    /**
     * Clear all pieces from the board
     */
    clear(): void;
    /**
     * Get board state as string for debugging
     */
    toString(): string;
}
