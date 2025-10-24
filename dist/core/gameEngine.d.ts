import { IGameEngine, IBoard, IPiece, Player, GameState, Move, MoveHistory, SelectedPiece, IGameState } from '../types.js';
/**
 * Base Game Engine class for managing game state and rules
 */
export declare abstract class GameEngine implements IGameEngine {
    board: IBoard;
    currentPlayer: Player;
    gameState: GameState;
    moveHistory: MoveHistory[];
    selectedPiece: SelectedPiece | null;
    validMoves: Move[];
    mustCapture: boolean;
    constructor();
    /**
     * Initialize the game
     */
    initialize(): void;
    /**
     * Setup initial board state (to be overridden by specific games)
     */
    abstract setupBoard(): void;
    /**
     * Select a piece at the given position
     */
    selectPiece(row: number, col: number): boolean;
    /**
     * Attempt to move the selected piece to the target position
     */
    makeMove(toRow: number, toCol: number): boolean;
    /**
     * Execute a move on the board
     */
    executeMove(fromRow: number, fromCol: number, toRow: number, toCol: number): {
        success: boolean;
        captured?: IPiece;
        isCapture: boolean;
    };
    /**
     * Handle piece captures (to be overridden by specific games)
     */
    abstract handleCapture(fromRow: number, fromCol: number, toRow: number, toCol: number): IPiece | null;
    /**
     * Check if a move is a capture
     */
    abstract isCapture(fromRow: number, fromCol: number, toRow: number, toCol: number): boolean;
    /**
     * Check if a move is valid
     */
    isValidMove(fromRow: number, fromCol: number, toRow: number, toCol: number): boolean;
    /**
     * Get valid moves for a piece
     */
    getValidMovesForPiece(piece: IPiece): Move[];
    /**
     * Switch to the next player's turn
     */
    switchTurns(): void;
    /**
     * Check for game end conditions
     */
    checkGameEnd(): void;
    /**
     * Undo the last move
     */
    undoMove(): boolean;
    /**
     * Get current game state
     */
    getGameState(): IGameState;
}
