import { CheckersGame } from '../games/checkers/checkersGame.js';
/**
 * Event Handlers for game interactions
 */
export class EventHandlers {
    constructor(game, renderer) {
        /**
         * Handle mouse down event
         */
        this.handleMouseDown = (event) => {
            event.preventDefault();
            const pos = this.renderer.getSquarePosition(event.target);
            if (!pos)
                return;
            const piece = this.game.board.getPiece(pos.row, pos.col);
            if (piece && piece.player === this.game.currentPlayer) {
                this.startDrag(event, pos, piece);
            }
        };
        /**
         * Handle mouse move event
         */
        this.handleMouseMove = (event) => {
            if (!this.dragState.isDragging || !this.dragState.draggedPiece)
                return;
            event.preventDefault();
            this.updateDragPosition(event.clientX, event.clientY);
        };
        /**
         * Handle mouse up event
         */
        this.handleMouseUp = (event) => {
            if (!this.dragState.isDragging)
                return;
            event.preventDefault();
            const pos = this.renderer.getSquarePosition(event.target);
            this.endDrag(pos);
        };
        /**
         * Handle touch start event
         */
        this.handleTouchStart = (event) => {
            if (event.touches.length !== 1)
                return;
            const touch = event.touches[0];
            const element = document.elementFromPoint(touch.clientX, touch.clientY);
            const pos = this.renderer.getSquarePosition(element);
            if (!pos)
                return;
            const piece = this.game.board.getPiece(pos.row, pos.col);
            if (piece && piece.player === this.game.currentPlayer) {
                event.preventDefault();
                this.startDrag(touch, pos, piece);
            }
        };
        /**
         * Handle touch move event
         */
        this.handleTouchMove = (event) => {
            if (!this.dragState.isDragging || event.touches.length !== 1)
                return;
            event.preventDefault();
            const touch = event.touches[0];
            this.updateDragPosition(touch.clientX, touch.clientY);
        };
        /**
         * Handle touch end event
         */
        this.handleTouchEnd = (event) => {
            if (!this.dragState.isDragging)
                return;
            event.preventDefault();
            let pos = null;
            if (event.changedTouches.length === 1) {
                const touch = event.changedTouches[0];
                const element = document.elementFromPoint(touch.clientX, touch.clientY);
                pos = this.renderer.getSquarePosition(element);
            }
            this.endDrag(pos);
        };
        /**
         * Handle click event (fallback for accessibility)
         */
        this.handleClick = (event) => {
            if (this.dragState.isDragging)
                return;
            const pos = this.renderer.getSquarePosition(event.target);
            if (!pos)
                return;
            // If a piece is already selected, try to move it
            if (this.game.selectedPiece) {
                if (this.game.selectedPiece.row === pos.row && this.game.selectedPiece.col === pos.col) {
                    // Clicking selected piece deselects it
                    this.game.selectedPiece = null;
                    this.game.validMoves = [];
                }
                else {
                    // Try to move to clicked square
                    this.attemptMove(this.game.selectedPiece.row, this.game.selectedPiece.col, pos.row, pos.col);
                }
            }
            else {
                // Try to select piece at clicked position
                this.game.selectPiece(pos.row, pos.col);
            }
            this.updateUI();
        };
        this.game = game;
        this.renderer = renderer;
        this.dragState = {
            isDragging: false,
            draggedPiece: null,
            dragStartPos: null
        };
    }
    /**
     * Initialize event listeners
     */
    initialize() {
        const boardElement = this.renderer.boardElement;
        // Mouse events
        boardElement.addEventListener('mousedown', this.handleMouseDown.bind(this));
        boardElement.addEventListener('mousemove', this.handleMouseMove.bind(this));
        boardElement.addEventListener('mouseup', this.handleMouseUp.bind(this));
        // Touch events for mobile
        boardElement.addEventListener('touchstart', this.handleTouchStart.bind(this));
        boardElement.addEventListener('touchmove', this.handleTouchMove.bind(this));
        boardElement.addEventListener('touchend', this.handleTouchEnd.bind(this));
        // Click events (fallback for accessibility)
        boardElement.addEventListener('click', this.handleClick.bind(this));
        // Prevent context menu on board
        boardElement.addEventListener('contextmenu', e => e.preventDefault());
        // Game control events
        this.initializeGameControls();
    }
    /**
     * Initialize game control event listeners
     */
    initializeGameControls() {
        const newGameBtn = document.getElementById('new-game-btn');
        const undoBtn = document.getElementById('undo-btn');
        const gameTypeSelect = document.getElementById('game-type');
        if (newGameBtn) {
            newGameBtn.addEventListener('click', this.handleNewGame.bind(this));
        }
        if (undoBtn) {
            undoBtn.addEventListener('click', this.handleUndo.bind(this));
        }
        if (gameTypeSelect) {
            gameTypeSelect.addEventListener('change', this.handleGameTypeChange.bind(this));
        }
    }
    /**
     * Start dragging a piece
     */
    startDrag(event, pos, piece) {
        this.dragState.isDragging = true;
        this.dragState.dragStartPos = pos;
        this.dragState.draggedPiece = piece;
        // Select the piece in the game
        this.game.selectPiece(pos.row, pos.col);
        // Get piece element and start visual drag
        const square = this.renderer.squareElements[pos.row][pos.col];
        const pieceElement = square.querySelector('.piece');
        if (pieceElement) {
            pieceElement.classList.add('dragging');
            this.updateDragPosition(event.clientX, event.clientY);
        }
        this.updateUI();
    }
    /**
     * Update drag position
     */
    updateDragPosition(clientX, clientY) {
        if (!this.dragState.draggedPiece || !this.dragState.dragStartPos)
            return;
        const square = this.renderer.squareElements[this.dragState.dragStartPos.row][this.dragState.dragStartPos.col];
        const pieceElement = square.querySelector('.piece');
        if (pieceElement) {
            const boardRect = this.renderer.boardElement.getBoundingClientRect();
            const x = clientX - boardRect.left - 30; // Center piece on cursor
            const y = clientY - boardRect.top - 30;
            pieceElement.style.position = 'absolute';
            pieceElement.style.left = x + 'px';
            pieceElement.style.top = y + 'px';
            pieceElement.style.pointerEvents = 'none';
            pieceElement.style.zIndex = '1000';
        }
    }
    /**
     * End dragging
     */
    endDrag(targetPos) {
        if (!this.dragState.isDragging || !this.dragState.dragStartPos)
            return;
        // Reset piece element
        const square = this.renderer.squareElements[this.dragState.dragStartPos.row][this.dragState.dragStartPos.col];
        const pieceElement = square.querySelector('.piece');
        if (pieceElement) {
            pieceElement.classList.remove('dragging');
            pieceElement.style.position = '';
            pieceElement.style.left = '';
            pieceElement.style.top = '';
            pieceElement.style.pointerEvents = '';
            pieceElement.style.zIndex = '';
        }
        // Attempt move if valid target
        if (targetPos &&
            (targetPos.row !== this.dragState.dragStartPos.row || targetPos.col !== this.dragState.dragStartPos.col)) {
            this.attemptMove(this.dragState.dragStartPos.row, this.dragState.dragStartPos.col, targetPos.row, targetPos.col);
        }
        // Reset drag state
        this.dragState.isDragging = false;
        this.dragState.draggedPiece = null;
        this.dragState.dragStartPos = null;
        this.updateUI();
    }
    /**
     * Attempt to make a move
     */
    attemptMove(fromRow, fromCol, toRow, toCol) {
        const success = this.game.makeMove(toRow, toCol);
        if (success) {
            // Animate the move
            this.renderer.animateMove(fromRow, fromCol, toRow, toCol, () => {
                this.updateUI();
                // Check for game end
                if (this.game.gameState !== 'playing') {
                    this.renderer.showGameResult(this.game.gameState);
                }
            });
        }
        else {
            // Move failed, provide feedback
            this.showMoveError(fromRow, fromCol, toRow, toCol);
        }
    }
    /**
     * Show move error feedback
     */
    showMoveError(fromRow, fromCol, toRow, toCol) {
        const targetSquare = this.renderer.squareElements[toRow][toCol];
        targetSquare.classList.add('invalid-move');
        setTimeout(() => {
            targetSquare.classList.remove('invalid-move');
        }, 500);
        // Add CSS for invalid move if not already present
        if (!document.querySelector('#invalid-move-styles')) {
            const style = document.createElement('style');
            style.id = 'invalid-move-styles';
            style.textContent = `
        .square.invalid-move {
          background-color: #e74c3c !important;
          animation: shake 0.5s ease-in-out;
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-3px); }
          75% { transform: translateX(3px); }
        }
      `;
            document.head.appendChild(style);
        }
    }
    /**
     * Handle new game button
     */
    handleNewGame() {
        this.game.initialize();
        this.updateUI();
    }
    /**
     * Handle undo button
     */
    handleUndo() {
        const success = this.game.undoMove();
        if (success) {
            this.updateUI();
        }
    }
    /**
     * Handle game type change
     */
    handleGameTypeChange(event) {
        const target = event.target;
        const gameType = target.value;
        // For now, only checkers is implemented
        if (gameType === 'checkers') {
            if (!(this.game instanceof CheckersGame)) {
                this.game = new CheckersGame();
                this.game.initialize();
                this.updateUI();
            }
        }
        // TODO: Add chess implementation
    }
    /**
     * Update UI elements
     */
    updateUI() {
        // Update board display
        this.renderer.render(this.game.board, this.game.getGameState());
        // Update game info
        this.updateGameInfo();
        // Update controls
        this.updateControls();
    }
    /**
     * Update game information display
     */
    updateGameInfo() {
        const currentPlayerElement = document.getElementById('current-player');
        const gameStatusElement = document.getElementById('game-status');
        if (currentPlayerElement) {
            currentPlayerElement.textContent = this.game.currentPlayer === 'red' ? 'Red' : 'Black';
            currentPlayerElement.style.color = this.game.currentPlayer === 'red' ? '#e74c3c' : '#2c3e50';
        }
        if (gameStatusElement) {
            let status = 'Playing';
            switch (this.game.gameState) {
                case 'red-wins':
                    status = 'Red Wins!';
                    break;
                case 'black-wins':
                    status = 'Black Wins!';
                    break;
                case 'draw':
                    status = 'Draw';
                    break;
                default:
                    if (this.game.mustCapture) {
                        status = 'Must Capture!';
                    }
            }
            gameStatusElement.textContent = status;
        }
    }
    /**
     * Update control buttons
     */
    updateControls() {
        const undoBtn = document.getElementById('undo-btn');
        if (undoBtn) {
            undoBtn.disabled = this.game.moveHistory.length === 0;
        }
    }
}
//# sourceMappingURL=eventHandlers.js.map