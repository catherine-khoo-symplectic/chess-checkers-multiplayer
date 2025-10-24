import { IBoard, IGameState, Position, AnimationCallback, GameState } from '../types.js';
/**
 * Board Renderer class for managing UI display
 */
export declare class BoardRenderer {
    boardElement: HTMLElement;
    squareElements: HTMLElement[][];
    draggedElement: HTMLElement | null;
    dragOffset: {
        x: number;
        y: number;
    };
    constructor(boardElement: HTMLElement);
    /**
     * Initialize the board display
     */
    initialize(board: IBoard): void;
    /**
     * Create a square element
     */
    private createSquareElement;
    /**
     * Create a piece element
     */
    private createPieceElement;
    /**
     * Render the current board state
     */
    render(board: IBoard, gameState?: IGameState): void;
    /**
     * Highlight squares
     */
    highlightSquares(positions: Position[], className?: string): void;
    /**
     * Clear all highlights
     */
    clearHighlights(): void;
    /**
     * Add move animation
     */
    animateMove(fromRow: number, fromCol: number, toRow: number, toCol: number, callback?: AnimationCallback): void;
    /**
     * Add capture animation
     */
    animateCapture(capturedRow: number, capturedCol: number, callback?: AnimationCallback): void;
    /**
     * Add promotion animation
     */
    animatePromotion(row: number, col: number, callback?: AnimationCallback): void;
    /**
     * Show game result overlay
     */
    showGameResult(result: GameState): void;
    /**
     * Get result text for display
     */
    private getResultText;
    /**
     * Get square position from element
     */
    getSquarePosition(element: HTMLElement): Position | null;
    /**
     * Get piece position from element
     */
    getPiecePosition(element: HTMLElement): Position | null;
}
