import { IGameEngine } from './types.js';
import { CheckersGame } from './games/checkers/checkersGame.js';
import { BoardRenderer } from './ui/boardRenderer.js';
import { EventHandlers } from './ui/eventHandlers.js';
/**
 * Main Application Entry Point
 */
export declare class BoardGameApp {
    game: IGameEngine | null;
    renderer: BoardRenderer | null;
    eventHandlers: EventHandlers | null;
    constructor();
    /**
     * Initialize the application
     */
    initialize(): void;
    /**
     * Internal initialization
     */
    private init;
    /**
     * Show error message to user
     */
    private showError;
    /**
     * Get current game instance
     */
    getGame(): IGameEngine | null;
    /**
     * Get current renderer instance
     */
    getRenderer(): BoardRenderer | null;
    /**
     * Get current event handlers instance
     */
    getEventHandlers(): EventHandlers | null;
}
declare global {
    interface Window {
        BoardGameApp: typeof BoardGameApp;
        CheckersGame: typeof CheckersGame;
        app: BoardGameApp;
    }
}
