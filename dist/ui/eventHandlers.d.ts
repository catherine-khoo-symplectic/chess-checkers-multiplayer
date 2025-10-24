import { IGameEngine, DragState } from '../types.js';
import { BoardRenderer } from './boardRenderer.js';
/**
 * Event Handlers for game interactions
 */
export declare class EventHandlers {
    game: IGameEngine;
    renderer: BoardRenderer;
    dragState: DragState;
    constructor(game: IGameEngine, renderer: BoardRenderer);
    /**
     * Initialize event listeners
     */
    initialize(): void;
    /**
     * Initialize game control event listeners
     */
    private initializeGameControls;
    /**
     * Handle mouse down event
     */
    private handleMouseDown;
    /**
     * Handle mouse move event
     */
    private handleMouseMove;
    /**
     * Handle mouse up event
     */
    private handleMouseUp;
    /**
     * Handle touch start event
     */
    private handleTouchStart;
    /**
     * Handle touch move event
     */
    private handleTouchMove;
    /**
     * Handle touch end event
     */
    private handleTouchEnd;
    /**
     * Handle click event (fallback for accessibility)
     */
    private handleClick;
    /**
     * Start dragging a piece
     */
    private startDrag;
    /**
     * Update drag position
     */
    private updateDragPosition;
    /**
     * End dragging
     */
    private endDrag;
    /**
     * Attempt to make a move
     */
    private attemptMove;
    /**
     * Show move error feedback
     */
    private showMoveError;
    /**
     * Handle new game button
     */
    private handleNewGame;
    /**
     * Handle undo button
     */
    private handleUndo;
    /**
     * Handle game type change
     */
    private handleGameTypeChange;
    /**
     * Update UI elements
     */
    updateUI(): void;
    /**
     * Update game information display
     */
    private updateGameInfo;
    /**
     * Update control buttons
     */
    private updateControls;
}
