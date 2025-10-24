import { CheckersGame } from './games/checkers/checkersGame.js';
import { BoardRenderer } from './ui/boardRenderer.js';
import { EventHandlers } from './ui/eventHandlers.js';
/**
 * Main Application Entry Point
 */
export class BoardGameApp {
    constructor() {
        this.game = null;
        this.renderer = null;
        this.eventHandlers = null;
    }
    /**
     * Initialize the application
     */
    initialize() {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.init());
        }
        else {
            this.init();
        }
    }
    /**
     * Internal initialization
     */
    init() {
        try {
            // Get board element
            const boardElement = document.getElementById('game-board');
            if (!boardElement) {
                throw new Error('Game board element not found');
            }
            // Initialize components
            this.renderer = new BoardRenderer(boardElement);
            this.game = new CheckersGame();
            this.eventHandlers = new EventHandlers(this.game, this.renderer);
            // Setup game
            this.game.initialize();
            this.renderer.initialize(this.game.board);
            this.eventHandlers.initialize();
            // Initial UI update
            this.eventHandlers.updateUI();
            console.log('Board Game App initialized successfully');
        }
        catch (error) {
            console.error('Failed to initialize Board Game App:', error);
            this.showError('Failed to initialize game. Please refresh the page.');
        }
    }
    /**
     * Show error message to user
     */
    showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: #e74c3c;
      color: white;
      padding: 1rem;
      border-radius: 6px;
      box-shadow: 0 4px 8px rgba(0,0,0,0.2);
      z-index: 10000;
      font-family: inherit;
    `;
        errorDiv.textContent = message;
        document.body.appendChild(errorDiv);
        // Auto remove after 5 seconds
        setTimeout(() => {
            errorDiv.remove();
        }, 5000);
    }
    /**
     * Get current game instance
     */
    getGame() {
        return this.game;
    }
    /**
     * Get current renderer instance
     */
    getRenderer() {
        return this.renderer;
    }
    /**
     * Get current event handlers instance
     */
    getEventHandlers() {
        return this.eventHandlers;
    }
}
// Create global app instance
const app = new BoardGameApp();
// Initialize when script loads
app.initialize();
if (typeof window !== 'undefined') {
    window.BoardGameApp = BoardGameApp;
    window.CheckersGame = CheckersGame;
    window.app = app;
}
//# sourceMappingURL=app.js.map