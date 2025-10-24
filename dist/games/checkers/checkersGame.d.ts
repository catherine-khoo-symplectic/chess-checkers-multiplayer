import { IPiece, Move, GameStats, MoveValidation, Hint } from '../../types.js';
import { GameEngine } from '../../core/gameEngine.js';
/**
 * Checkers Game class extending base GameEngine
 */
export declare class CheckersGame extends GameEngine {
    gameType: string;
    constructor();
    /**
     * Setup initial checkers board
     */
    setupBoard(): void;
    /**
     * Handle piece captures in checkers
     */
    handleCapture(fromRow: number, fromCol: number, toRow: number, toCol: number): IPiece | null;
    /**
     * Check if a move is a capture in checkers
     */
    isCapture(fromRow: number, fromCol: number, toRow: number, toCol: number): boolean;
    /**
     * Get valid moves for a piece, prioritizing captures
     */
    getValidMovesForPiece(piece: IPiece): Move[];
    /**
     * Switch turns and check for mandatory captures
     */
    switchTurns(): void;
    /**
     * Check for checkers-specific win conditions
     */
    checkGameEnd(): void;
    /**
     * Get game statistics
     */
    getGameStats(): GameStats;
    /**
     * Validate checkers rules for a move
     */
    validateMove(fromRow: number, fromCol: number, toRow: number, toCol: number): MoveValidation;
    /**
     * Get hint for next move
     */
    getHint(): Hint | null;
}
