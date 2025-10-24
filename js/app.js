/**
 * Main Application Entry Point
 */
class BoardGameApp {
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
        } else {
            this.init();
        }
    }

    /**
     * Internal initialization
     */
    init() {
        try {
            // Restore saved settings first, before any UI initialization
            this.restoreSettings();
            
            // Get board element
            const boardElement = document.getElementById('game-board');
            if (!boardElement) {
                throw new Error('Game board element not found');
            }

            // Initialize renderer first
            this.renderer = new BoardRenderer(boardElement);

            // Initialize game based on game type selector
            this.initializeGame();

            // Setup event listeners for game type changes
            this.setupGameTypeListener();

            console.log('Board Game App initialized successfully');
            
        } catch (error) {
            console.error('Failed to initialize Board Game App:', error);
            this.showError(`Failed to initialize game: ${error.message}. Please refresh the page.`);
        }
    }

    /**
     * Initialize game based on selected type
     */
    initializeGame() {
        try {
            // Get game type from selector
            const gameTypeSelect = document.getElementById('game-type');
            const gameType = gameTypeSelect ? gameTypeSelect.value : 'checkers';

            // Create appropriate game instance
            if (gameType === 'chess') {
                this.game = new ChessGame();
            } else {
                this.game = new CheckersGame();
            }

            // Initialize event handlers
            this.eventHandlers = new EventHandlers(this.game, this.renderer);

            // Check initial game mode from dropdown
            const gameModeSelect = document.getElementById('game-mode');
            if (gameModeSelect && gameModeSelect.value !== 'human-vs-human') {
                console.log('Setting initial game mode:', gameModeSelect.value);
                this.game.setGameMode(gameModeSelect.value);
            } else {
                console.log('Initial game mode: human-vs-human');
            }

            // Setup game
            this.game.initialize();
            this.renderer.initialize(this.game.board);
            this.eventHandlers.initialize();

            // Initial UI update
            this.eventHandlers.updateUI();

            // If AI should go first, trigger AI move
            if (this.game.isAITurn()) {
                setTimeout(() => {
                    this.eventHandlers.makeAIMove();
                }, 1000);
            }

            console.log(`${gameType} game initialized successfully`);
            
        } catch (error) {
            console.error('Failed to initialize game:', error);
            this.showError(`Failed to initialize game: ${error.message}. Please refresh the page.`);
        }
    }

    /**
     * Setup game type change listener
     */
    setupGameTypeListener() {
        // Note: Game type and mode change handling is now done in EventHandlers
        // to properly handle confirmations and game state preservation
        console.log('Game type listener setup delegated to EventHandlers');
    }

    /**
     * Save current settings to localStorage
     */
    saveSettings() {
        try {
            const settings = {
                gameType: document.getElementById('game-type')?.value || 'checkers',
                gameMode: document.getElementById('game-mode')?.value || 'human-vs-human',
                timestamp: Date.now()
            };
            
            localStorage.setItem('boardGameSettings', JSON.stringify(settings));
            console.log('Settings saved:', settings);
        } catch (error) {
            console.warn('Failed to save settings:', error);
        }
    }

    /**
     * Restore settings from localStorage
     */
    restoreSettings() {
        try {
            const savedSettings = localStorage.getItem('boardGameSettings');
            if (!savedSettings) {
                console.log('No saved settings found, using defaults');
                return;
            }

            const settings = JSON.parse(savedSettings);
            console.log('Restoring settings:', settings);

            // Restore game type
            const gameTypeSelect = document.getElementById('game-type');
            if (gameTypeSelect && settings.gameType) {
                gameTypeSelect.value = settings.gameType;
            }

            // Restore game mode
            const gameModeSelect = document.getElementById('game-mode');
            if (gameModeSelect && settings.gameMode) {
                gameModeSelect.value = settings.gameMode;
            }

        } catch (error) {
            console.warn('Failed to restore settings:', error);
            // Clear corrupted settings
            localStorage.removeItem('boardGameSettings');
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

// Export for testing or external access
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { BoardGameApp, CheckersGame, CheckersPiece, Board, Piece, GameEngine };
}