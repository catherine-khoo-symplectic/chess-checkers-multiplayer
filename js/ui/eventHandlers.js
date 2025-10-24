/**
 * Event Handlers for game interactions
 */
class EventHandlers {
    constructor(game, renderer) {
        this.game = game;
        this.renderer = renderer;
        this.isDragging = false;
        this.draggedPiece = null;
        this.dragStartPos = null;
        this.hintTimeout = null;
        this.aiMoveInProgress = false;
        this.multiplayerManager = null;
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
        console.log('Adding click event listener to board element:', boardElement);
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
        const hintBtn = document.getElementById('hint-btn');
        const hideHintBtn = document.getElementById('hide-hint-btn');
        const historyBtn = document.getElementById('history-btn');
        const closeHistoryBtn = document.getElementById('close-history-btn');
        const exportHistoryBtn = document.getElementById('export-history-btn');
        const clearHistoryBtn = document.getElementById('clear-history-btn');
        const drawBtn = document.getElementById('draw-btn');
        const resignBtn = document.getElementById('resign-btn');
        const gameTypeSelect = document.getElementById('game-type');
        const gameModeSelect = document.getElementById('game-mode');

        if (newGameBtn) {
            newGameBtn.addEventListener('click', this.handleNewGame.bind(this));
        }

        if (undoBtn) {
            undoBtn.addEventListener('click', this.handleUndo.bind(this));
        }

        if (hintBtn) {
            hintBtn.addEventListener('click', this.handleGetHint.bind(this));
        }

        if (hideHintBtn) {
            hideHintBtn.addEventListener('click', this.handleHideHint.bind(this));
        }

        if (historyBtn) {
            historyBtn.addEventListener('click', this.handleShowHistory.bind(this));
        }

        if (closeHistoryBtn) {
            closeHistoryBtn.addEventListener('click', this.handleHideHistory.bind(this));
        }

        if (exportHistoryBtn) {
            exportHistoryBtn.addEventListener('click', this.handleExportHistory.bind(this));
        }

        if (clearHistoryBtn) {
            clearHistoryBtn.addEventListener('click', this.handleClearHistory.bind(this));
        }

        if (drawBtn) {
            drawBtn.addEventListener('click', this.handleOfferDraw.bind(this));
        }

        if (resignBtn) {
            resignBtn.addEventListener('click', this.handleResign.bind(this));
        }

        // Close modal when clicking outside
        const historyModal = document.getElementById('history-modal');
        if (historyModal) {
            historyModal.addEventListener('click', (e) => {
                if (e.target === historyModal) {
                    this.handleHideHistory();
                }
            });
        }

        if (gameTypeSelect) {
            gameTypeSelect.addEventListener('change', this.handleGameTypeChange.bind(this));
        }

        if (gameModeSelect) {
            gameModeSelect.addEventListener('change', this.handleGameModeChange.bind(this));
            
            // Ensure initial sync between dropdown and game state
            this.syncGameModeWithUI();
        }
    }

    /**
     * Synchronize game mode between UI and game state
     */
    syncGameModeWithUI() {
        const gameModeSelect = document.getElementById('game-mode');
        if (gameModeSelect) {
            // If game mode doesn't match dropdown, update game
            if (this.game.gameMode !== gameModeSelect.value) {
                console.log('Syncing game mode: UI =', gameModeSelect.value, ', Game =', this.game.gameMode);
                this.game.setGameMode(gameModeSelect.value);
            }
        }
    }

    /**
     * Handle mouse down event
     */
    handleMouseDown(event) {
        event.preventDefault();
        const pos = this.renderer.getSquarePosition(event.target);
        if (!pos) return;

        const piece = this.game.board.getPiece(pos.row, pos.col);
        if (piece && piece.player === this.game.currentPlayer) {
            this.startDrag(event, pos, piece);
        }
    }

    /**
     * Handle mouse move event
     */
    handleMouseMove(event) {
        if (!this.isDragging || !this.draggedPiece) return;
        
        event.preventDefault();
        this.updateDragPosition(event.clientX, event.clientY);
    }

    /**
     * Handle mouse up event
     */
    handleMouseUp(event) {
        if (!this.isDragging) return;
        
        event.preventDefault();
        const pos = this.renderer.getSquarePosition(event.target);
        this.endDrag(pos);
    }

    /**
     * Handle touch start event
     */
    handleTouchStart(event) {
        if (event.touches.length !== 1) return;
        
        const touch = event.touches[0];
        const element = document.elementFromPoint(touch.clientX, touch.clientY);
        const pos = this.renderer.getSquarePosition(element);
        
        if (!pos) return;

        const piece = this.game.board.getPiece(pos.row, pos.col);
        if (piece && piece.player === this.game.currentPlayer) {
            event.preventDefault();
            this.startDrag(touch, pos, piece);
        }
    }

    /**
     * Handle touch move event
     */
    handleTouchMove(event) {
        if (!this.isDragging || event.touches.length !== 1) return;
        
        event.preventDefault();
        const touch = event.touches[0];
        this.updateDragPosition(touch.clientX, touch.clientY);
    }

    /**
     * Handle touch end event
     */
    handleTouchEnd(event) {
        if (!this.isDragging) return;
        
        event.preventDefault();
        let pos = null;
        
        if (event.changedTouches.length === 1) {
            const touch = event.changedTouches[0];
            const element = document.elementFromPoint(touch.clientX, touch.clientY);
            pos = this.renderer.getSquarePosition(element);
        }
        
        this.endDrag(pos);
    }

    /**
     * Handle click event (fallback for accessibility)
     */
    handleClick(event) {
        console.log('=== CLICK DEBUG ===');
        console.log('Click event:', event.target);
        console.log('AI Thinking:', this.game.aiThinking);
        console.log('Is AI Turn:', this.game.isAITurn());
        console.log('Board classes:', document.getElementById('game-board')?.className);
        
        if (this.isDragging) {
            console.log('Currently dragging, ignoring click');
            return;
        }
        
        const pos = this.renderer.getSquarePosition(event.target);
        console.log('Click position:', pos);
        
        if (!pos) {
            console.log('No valid position found');
            return;
        }

        console.log('Current selected piece:', this.game.selectedPiece);
        console.log('Current player:', this.game.currentPlayer);
        console.log('Game mode:', this.game.gameMode);

        // If a piece is already selected, try to move it
        if (this.game.selectedPiece) {
            console.log('Piece already selected');
            if (this.game.selectedPiece.row === pos.row && this.game.selectedPiece.col === pos.col) {
                console.log('Clicking selected piece - deselecting');
                // Clicking selected piece deselects it
                this.game.selectedPiece = null;
                this.game.validMoves = [];
            } else {
                console.log('Attempting move from selected piece to clicked square');
                // Try to move to clicked square
                this.attemptMove(this.game.selectedPiece.row, this.game.selectedPiece.col, pos.row, pos.col);
            }
        } else {
            console.log('No piece selected - trying to select piece at clicked position');
            // Try to select piece at clicked position
            const piece = this.game.board.getPiece(pos.row, pos.col);
            console.log('Piece at clicked position:', piece);
            
            const selectionResult = this.game.selectPiece(pos.row, pos.col);
            console.log('Selection result:', selectionResult);
            console.log('Selected piece after selection:', this.game.selectedPiece);
        }

        this.updateUI();
    }

    /**
     * Start dragging a piece
     */
    startDrag(event, pos, piece) {
        this.isDragging = true;
        this.dragStartPos = pos;
        this.draggedPiece = piece;
        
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
        if (!this.draggedPiece || !this.dragStartPos) return;

        const square = this.renderer.squareElements[this.dragStartPos.row][this.dragStartPos.col];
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
        if (!this.isDragging || !this.dragStartPos) return;

        // Reset piece element
        const square = this.renderer.squareElements[this.dragStartPos.row][this.dragStartPos.col];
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
            (targetPos.row !== this.dragStartPos.row || targetPos.col !== this.dragStartPos.col)) {
            this.attemptMove(this.dragStartPos.row, this.dragStartPos.col, targetPos.row, targetPos.col);
        }

        // Reset drag state
        this.isDragging = false;
        this.draggedPiece = null;
        this.dragStartPos = null;

        this.updateUI();
    }

    /**
     * Attempt to make a move
     */
    attemptMove(fromRow, fromCol, toRow, toCol) {
        console.log('=== ATTEMPT MOVE DEBUG ===');
        console.log('From:', fromRow, fromCol, 'To:', toRow, toCol);
        console.log('AI Turn:', this.game.isAITurn());
        console.log('AI Thinking:', this.game.aiThinking);
        console.log('Game Mode:', this.game.gameMode);
        console.log('Has Multiplayer Manager:', !!this.multiplayerManager);
        if (this.multiplayerManager) {
            console.log('Multiplayer Connected:', this.multiplayerManager.isConnected);
        }
        
        // Don't allow human moves during AI turn
        if (this.game.isAITurn() || this.game.aiThinking) {
            console.log('Blocking move: AI turn or AI thinking');
            return;
        }

        // In multiplayer mode, check if it's our turn and handle move differently
        if (this.multiplayerManager && this.multiplayerManager.isConnected) {
            console.log('Multiplayer mode: checking turn and sending move...');
            console.log('Current player:', this.game.currentPlayer);
            console.log('My color:', this.multiplayerManager.playerColor);
            console.log('Is connected:', this.multiplayerManager.isConnected);
            
            // Check if it's our turn BEFORE making any local changes
            if (this.game.currentPlayer !== this.multiplayerManager.playerColor) {
                console.log('Not my turn, blocking move');
                return;
            }
            
            console.log('My turn - validating move locally first...');
            
            // Validate the move locally without applying it
            this.game.selectPiece(fromRow, fromCol);
            const selectedPiece = this.game.selectedPiece;
            console.log('Selected piece:', selectedPiece);
            
            if (!selectedPiece) {
                console.log('No piece selected, invalid move');
                return;
            }
            
            // Check if the move is valid (without actually making it)
            const isValidMove = this.game.isValidMove(fromRow, fromCol, toRow, toCol);
            console.log('Is valid move:', isValidMove);
            
            if (!isValidMove) {
                console.log('Invalid move, not sending to server');
                return;
            }
            
            console.log('Valid move - sending to server...');
            // Send move to server (don't make it locally yet - server will tell us to apply it)
            const moveResult = this.multiplayerManager.makeMove(
                { row: fromRow, col: fromCol },
                { row: toRow, col: toCol },
                selectedPiece.type
            );
            console.log('Move sent to server result:', moveResult);
            
            return;
        }

        // Single player mode
        console.log('Single player mode - making move...');
        console.log('Selected piece before move:', this.game.selectedPiece);
        
        const success = this.game.makeMove(toRow, toCol);
        console.log('Single player move success:', success);
        
        if (success) {
            // Animate the move
            this.renderer.animateMove(fromRow, fromCol, toRow, toCol, () => {
                this.updateUI();
                
                // Check for game end
                if (this.game.gameState !== 'playing') {
                    this.renderer.showGameResult(this.game.gameState);
                } else if (this.game.isAITurn()) {
                    // AI's turn - make AI move after a short delay
                    setTimeout(() => {
                        this.makeAIMove();
                    }, 750);
                }
            });
        } else {
            // Move failed, provide feedback
            this.showMoveError(fromRow, fromCol, toRow, toCol);
        }
    }

    /**
     * Make AI move with safety checks
     */
    async makeAIMove() {
        // Safety check: prevent multiple AI move calls
        if (!this.game.isAITurn() || this.game.aiThinking || this.aiMoveInProgress) {
            return;
        }

        this.aiMoveInProgress = true;
        this.updateUI(); // Show "AI thinking..." state
        
        try {
            const success = await this.game.makeAIMove();
            
            if (success) {
                this.updateUI();
                
                // Check for game end
                if (this.game.gameState !== 'playing') {
                    this.renderer.showGameResult(this.game.gameState);
                } else if (this.game.isAITurn()) {
                    // AI has another turn (multiple captures)
                    // Add a reasonable delay and prevent infinite recursion
                    setTimeout(() => {
                        this.aiMoveInProgress = false;
                        this.makeAIMove();
                    }, 750);
                    return; // Don't set aiMoveInProgress to false yet
                }
            } else {
                console.warn('AI move failed');
                // Force turn switch if AI can't move
                if (this.game.gameState === 'playing') {
                    this.game.switchTurns();
                    this.updateUI();
                }
            }
        } catch (error) {
            console.error('Error in AI move execution:', error);
            // Force turn switch on error
            if (this.game.gameState === 'playing') {
                this.game.switchTurns();
                this.updateUI();
            }
        }
        
        this.aiMoveInProgress = false;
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
        // Only show confirmation if there are actually moves made
        if (this.game.moveHistory.length > 0 && !this.confirmGameChange('start a new game')) {
            return; // User cancelled, don't start new game
        }
        
        // Reset AI state flags
        this.aiMoveInProgress = false;
        this.game.aiThinking = false;
        
        this.game.initialize();
        this.updateUI();
        
        // If AI goes first, make AI move
        if (this.game.isAITurn()) {
            setTimeout(() => {
                this.makeAIMove();
            }, 1000);
        }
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
     * Handle get hint button
     */
    async handleGetHint() {
        if (this.game.gameState !== 'playing') {
            return;
        }

        // Show loading state
        this.showHintLoading();
        
        try {
            // Add a small delay to ensure loading animation is visible
            await new Promise(resolve => setTimeout(resolve, 100));
            
            // Calculate hint asynchronously
            const hint = await this.calculateHintAsync();
            
            if (hint) {
                this.showHint(hint);
            } else {
                this.showHint({
                    message: 'No valid moves available!',
                    type: 'no-moves'
                });
            }
        } catch (error) {
            console.error('Error calculating hint:', error);
            this.showHint({
                message: 'Unable to calculate hint. Please try again.',
                type: 'error'
            });
        } finally {
            // Hide loading state
            this.hideHintLoading();
        }
    }

    /**
     * Calculate hint asynchronously to avoid blocking UI
     */
    async calculateHintAsync() {
        return new Promise((resolve) => {
            // Use setTimeout to make hint calculation async
            setTimeout(() => {
                const hint = this.game.getHint();
                resolve(hint);
            }, 0);
        });
    }

    /**
     * Show loading animation on hint button
     */
    showHintLoading() {
        const hintBtn = document.getElementById('hint-btn');
        const hintIcon = hintBtn?.querySelector('.icon');
        
        if (hintBtn && hintIcon) {
            // Disable button during calculation
            hintBtn.disabled = true;
            hintBtn.classList.add('loading');
            
            // Store original icon and show spinner
            this.originalHintIcon = hintIcon.textContent;
            hintIcon.textContent = '⏳';
            hintIcon.classList.add('spinning');
            
            // Update title
            hintBtn.setAttribute('title', 'Calculating best move...');
        }
    }

    /**
     * Hide loading animation on hint button
     */
    hideHintLoading() {
        const hintBtn = document.getElementById('hint-btn');
        const hintIcon = hintBtn?.querySelector('.icon');
        
        if (hintBtn && hintIcon) {
            // Re-enable button
            hintBtn.disabled = false;
            hintBtn.classList.remove('loading');
            
            // Restore original icon
            if (this.originalHintIcon) {
                hintIcon.textContent = this.originalHintIcon;
            }
            hintIcon.classList.remove('spinning');
            
            // Restore title
            hintBtn.setAttribute('title', 'Get Hint');
        }
    }

    /**
     * Handle hide hint button
     */
    handleHideHint() {
        this.hideHint();
    }

    /**
     * Show hint to the user
     */
    showHint(hint) {
        const hintDisplay = document.getElementById('hint-display');
        const hintText = document.getElementById('hint-text');
        
        if (!hintDisplay || !hintText) return;

        // Clear any previous hint highlighting
        this.clearHintHighlighting();

        // Set hint message
        hintText.textContent = hint.message || this.getHintMessage(hint);
        
        // Show hint display
        hintDisplay.style.display = 'block';

        // Highlight squares if hint has positions
        if (hint.from && hint.to) {
            this.highlightHintSquares(hint.from, hint.to);
            
            // Auto-hide hint after 10 seconds
            if (this.hintTimeout) {
                clearTimeout(this.hintTimeout);
            }
            this.hintTimeout = setTimeout(() => {
                this.hideHint();
            }, 10000);
        }
    }

    /**
     * Hide hint display
     */
    hideHint() {
        const hintDisplay = document.getElementById('hint-display');
        if (hintDisplay) {
            hintDisplay.style.display = 'none';
        }
        
        this.clearHintHighlighting();
        
        if (this.hintTimeout) {
            clearTimeout(this.hintTimeout);
            this.hintTimeout = null;
        }
    }

    /**
     * Get hint message based on hint type
     */
    getHintMessage(hint) {
        switch (hint.type) {
            case 'capture':
                return 'Capture the opponent\'s piece!';
            case 'promotion':
                return 'Move to promote your piece to a king!';
            case 'defensive':
                return 'Move to defend your piece!';
            case 'advancing':
                return 'Advance toward the opponent\'s side!';
            case 'move':
                return 'Make this move to continue the game.';
            default:
                return 'Consider this move.';
        }
    }

    /**
     * Highlight hint squares
     */
    highlightHintSquares(from, to) {
        if (!this.renderer.squareElements) return;

        const fromSquare = this.renderer.squareElements[from.row]?.[from.col];
        const toSquare = this.renderer.squareElements[to.row]?.[to.col];

        if (fromSquare) {
            fromSquare.classList.add('hint-from');
        }
        
        if (toSquare) {
            toSquare.classList.add('hint-to');
        }
    }

    /**
     * Clear hint highlighting
     */
    clearHintHighlighting() {
        if (!this.renderer.squareElements) return;

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const square = this.renderer.squareElements[row]?.[col];
                if (square) {
                    square.classList.remove('hint-from', 'hint-to');
                }
            }
        }
    }

    /**
     * Handle game mode change
     */
    handleGameModeChange(event) {
        const newGameMode = event.target.value;
        const currentGameMode = this.game.gameMode;
        
        // If trying to change from current mode and game is in progress, ask for confirmation
        if (newGameMode !== currentGameMode && this.game.moveHistory.length > 0 && !this.confirmGameChange('change opponent')) {
            // Revert the selection if user cancels
            event.target.value = currentGameMode;
            return;
        }
        
        // Handle multiplayer modes
        if (newGameMode === 'multiplayer-host') {
            this.setupMultiplayerHost();
            return;
        } else if (newGameMode === 'multiplayer-join') {
            this.setupMultiplayerJoin();
            return;
        }
        
        // Disconnect from multiplayer if switching away from it
        if (this.multiplayerManager && this.multiplayerManager.isConnected) {
            this.multiplayerManager.disconnect();
            this.multiplayerManager = null;
        }
        
        // Save settings to localStorage
        this.saveSettings();
        
        // Reset AI state flags
        this.aiMoveInProgress = false;
        this.game.aiThinking = false;
        
        const gameMode = newGameMode;
        this.game.setGameMode(gameMode);
        
        // If user confirmed the change (or no confirmation was needed), start a new game
        this.game.initialize();
        
        this.updateUI();
        
        // If AI goes first, make AI move
        if (this.game.isAITurn()) {
            setTimeout(() => {
                this.makeAIMove();
            }, 1000);
        }
    }

    /**
     * Handle show move history
     */
    handleShowHistory() {
        this.showMoveHistory();
    }

    /**
     * Handle hide move history
     */
    handleHideHistory() {
        this.hideMoveHistory();
    }

    /**
     * Handle export move history
     */
    handleExportHistory() {
        this.exportMoveHistory();
    }

    /**
     * Handle clear move history
     */
    handleClearHistory() {
        if (confirm('Are you sure you want to clear the move history?')) {
            this.game.moveHistory = [];
            this.updateMoveHistoryDisplay();
            this.updateUI();
        }
    }

    /**
     * Show move history modal
     */
    showMoveHistory() {
        const modal = document.getElementById('history-modal');
        if (modal) {
            this.updateMoveHistoryDisplay();
            modal.style.display = 'flex';
        }
    }

    /**
     * Hide move history modal
     */
    hideMoveHistory() {
        const modal = document.getElementById('history-modal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    /**
     * Update move history display
     */
    updateMoveHistoryDisplay() {
        const historyContent = document.getElementById('history-content');
        if (!historyContent) return;

        const moveHistory = this.game.moveHistory;
        
        if (moveHistory.length === 0) {
            historyContent.innerHTML = '<p class="no-moves">No moves yet - start playing!</p>';
            return;
        }

        // Create history stats
        const stats = this.calculateGameStats();
        
        let html = `
            <div class="history-stats">
                <div class="stat-item">
                    <div class="stat-value">${stats.totalMoves}</div>
                    <div class="stat-label">Total Moves</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">${stats.captures}</div>
                    <div class="stat-label">Captures</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">${stats.promotions}</div>
                    <div class="stat-label">Promotions</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">${this.formatDuration(stats.gameDuration)}</div>
                    <div class="stat-label">Game Time</div>
                </div>
            </div>
        `;

        // Create move entries
        moveHistory.forEach((move, index) => {
            const moveNumber = index + 1;
            const notation = this.getMoveNotation(move);
            const moveType = this.getMoveType(move);
            const timestamp = this.formatTimestamp(move.timestamp);
            const player = move.piece.player;

            html += `
                <div class="move-entry">
                    <div class="move-number">${moveNumber}.</div>
                    <div class="move-player ${player}">${this.getPlayerDisplayName(player)}</div>
                    <div class="move-details">
                        <div class="move-notation">${notation}</div>
                        <div class="move-type ${moveType.toLowerCase()}">${moveType}</div>
                        <div class="move-timestamp">${timestamp}</div>
                    </div>
                </div>
            `;
        });

        historyContent.innerHTML = html;
    }

    /**
     * Calculate game statistics
     */
    calculateGameStats() {
        const moveHistory = this.game.moveHistory;
        let captures = 0;
        let promotions = 0;
        let startTime = null;
        let endTime = null;

        moveHistory.forEach((move, index) => {
            if (move.captured) captures++;
            if (move.promoted) promotions++;
            
            if (index === 0) startTime = move.timestamp;
            endTime = move.timestamp;
        });

        return {
            totalMoves: moveHistory.length,
            captures,
            promotions,
            gameDuration: endTime && startTime ? endTime - startTime : 0
        };
    }

    /**
     * Get move notation (algebraic notation style)
     */
    getMoveNotation(move) {
        const fromSquare = this.getSquareNotation(move.from.row, move.from.col);
        const toSquare = this.getSquareNotation(move.to.row, move.to.col);
        
        if (move.captured) {
            return `${fromSquare}x${toSquare}`;
        } else {
            return `${fromSquare}-${toSquare}`;
        }
    }

    /**
     * Get square notation (like chess algebraic notation)
     */
    getSquareNotation(row, col) {
        const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
        const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];
        return files[col] + ranks[row];
    }

    /**
     * Get move type
     */
    getMoveType(move) {
        if (move.captured && move.promoted) {
            return 'Capture+King';
        } else if (move.captured) {
            return 'Capture';
        } else if (move.promoted) {
            return 'Promotion';
        } else {
            return 'Move';
        }
    }

    /**
     * Format timestamp
     */
    formatTimestamp(timestamp) {
        if (!timestamp) return '--:--';
        
        const date = new Date(timestamp);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    /**
     * Format duration
     */
    formatDuration(milliseconds) {
        if (!milliseconds || milliseconds <= 0) return '0:00';
        
        const seconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    /**
     * Export move history as PGN format
     */
    exportMoveHistory() {
        const moveHistory = this.game.moveHistory;
        if (moveHistory.length === 0) {
            alert('No moves to export!');
            return;
        }

        // Create PGN header
        const date = new Date().toISOString().split('T')[0];
        const gameMode = this.game.gameMode === 'human-vs-human' ? 'Human vs Human' : 'Human vs AI';
        
        const gameTitle = this.game instanceof ChessGame ? "Chess Game" : "Checkers Game";
        const firstPlayer = this.game instanceof ChessGame ? "White" : "Red";
        const secondPlayer = "Black";
        
        let pgn = `[Event "${gameTitle}"]
[Date "${date}"]
[White "${firstPlayer}"]
[Black "${secondPlayer}"]
[GameMode "${gameMode}"]
[Result "*"]

`;

        // Add moves
        let moveNumber = 1;
        let isFirstPlayerMove = true;

        moveHistory.forEach((move, index) => {
            if (isFirstPlayerMove) {
                pgn += `${moveNumber}. `;
            }

            const notation = this.getMoveNotation(move);
            pgn += notation;

            if (!isFirstPlayerMove) {
                pgn += ' ';
                moveNumber++;
            } else {
                pgn += ' ';
            }

            isFirstPlayerMove = !isFirstPlayerMove;
        });

        // Add game result
        switch (this.game.gameState) {
            case 'red-wins':
            case 'white-wins':
                pgn += '1-0';
                break;
            case 'black-wins':
                pgn += '0-1';
                break;
            case 'draw':
            case 'stalemate':
                pgn += '1/2-1/2';
                break;
            default:
                pgn += '*';
        }

        // Download the PGN file
        this.downloadFile(pgn, 'checkers-game.pgn', 'text/plain');
    }

    /**
     * Download file utility
     */
    downloadFile(content, filename, contentType) {
        const blob = new Blob([content], { type: contentType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    /**
     * Handle game type change
     */
    handleGameTypeChange(event) {
        const newGameType = event.target.value;
        const currentGameType = this.game instanceof ChessGame ? 'chess' : 'checkers';
        
        // If trying to change from current game type and game is in progress, ask for confirmation
        if (newGameType !== currentGameType && this.game.moveHistory.length > 0 && !this.confirmGameChange('change game type')) {
            // Revert the selection if user cancels
            event.target.value = currentGameType;
            return;
        }
        
        // Save settings to localStorage
        this.saveSettings();
        
        // Create appropriate game instance
        if (newGameType === 'chess') {
            if (!(this.game instanceof ChessGame)) {
                const currentGameMode = this.game.gameMode;
                this.game = new ChessGame();
                this.game.setGameMode(currentGameMode);
                this.game.initialize();
                this.updateUI();
            }
        } else if (newGameType === 'checkers') {
            if (!(this.game instanceof CheckersGame)) {
                const currentGameMode = this.game.gameMode;
                this.game = new CheckersGame();
                this.game.setGameMode(currentGameMode);
                this.game.initialize();
                this.updateUI();
            }
        }
    }

    /**
     * Update UI elements
     */
    updateUI() {
        // Ensure game mode is synchronized
        this.syncGameModeWithUI();
        
        // Update board display
        this.renderer.render(this.game.board, this.game.getGameState());
        
        // Update game info
        this.updateGameInfo();
        
        // Update controls
        this.updateControls();
        
        // Hide hint if game state changed
        this.hideHint();
        
        // Check if AI should move (in case it was missed)
        if (this.game.isAITurn() && !this.game.aiThinking && !this.aiMoveInProgress) {
            setTimeout(() => {
                this.makeAIMove();
            }, 100);
        }
    }

    /**
     * Update game information display
     */
    updateGameInfo() {
        const currentPlayerElement = document.getElementById('current-player');
        const gameStatusElement = document.getElementById('game-status');
        const roomInfoElement = document.getElementById('room-info');
        const roomDisplayElement = document.getElementById('room-display');
        
        if (currentPlayerElement) {
            let playerText = this.getPlayerDisplayName(this.game.currentPlayer);
            
            // Handle multiplayer mode display
            if (this.multiplayerManager && this.multiplayerManager.isConnected) {
                const isMyTurn = this.game.currentPlayer === this.multiplayerManager.playerColor;
                if (isMyTurn) {
                    playerText = `${playerText} (You)`;
                } else {
                    playerText = `${playerText} (Opponent)`;
                }
            } else if (this.game.gameMode !== 'human-vs-human' && this.game.currentPlayer === this.getSecondPlayer()) {
                playerText = `AI (${this.getPlayerDisplayName(this.game.currentPlayer)})`;
            }
            
            currentPlayerElement.textContent = playerText;
            currentPlayerElement.style.color = this.getPlayerColor(this.game.currentPlayer);
        }
        
        // Show/hide room info for multiplayer
        if (roomInfoElement && roomDisplayElement) {
            if (this.multiplayerManager && this.multiplayerManager.isConnected && this.multiplayerManager.roomCode) {
                roomInfoElement.style.display = 'block';
                roomDisplayElement.textContent = this.multiplayerManager.roomCode;
            } else {
                roomInfoElement.style.display = 'none';
            }
        }
        
        if (gameStatusElement) {
            let status = 'Playing';
            
            if (this.game.aiThinking) {
                status = 'AI Thinking...';
            } else {
                switch (this.game.gameState) {
                    case 'red-wins':
                    case 'white-wins':
                        const firstPlayerName = this.game instanceof ChessGame ? 'White' : 'Red';
                        status = this.game.gameMode === 'human-vs-human' ? `${firstPlayerName} Wins!` : 'You Win!';
                        break;
                    case 'black-wins':
                        status = this.game.gameMode === 'human-vs-human' ? 'Black Wins!' : 'AI Wins!';
                        break;
                    case 'draw':
                    case 'stalemate':
                        status = this.game.gameState === 'stalemate' ? 'Stalemate - Draw' : 'Draw';
                        break;
                    default:
                        if (this.game.mustCapture) {
                            status = 'Must Capture!';
                        } else if (this.game.isAITurn()) {
                            status = 'AI Turn';
                        }
                }
            }
            
            gameStatusElement.textContent = status;
            
            // Add special styling for AI thinking
            if (this.game.aiThinking) {
                gameStatusElement.classList.add('ai-thinking');
            } else {
                gameStatusElement.classList.remove('ai-thinking');
            }
        }
    }

    /**
     * Update control buttons
     */
    updateControls() {
        const undoBtn = document.getElementById('undo-btn');
        const hintBtn = document.getElementById('hint-btn');
        const historyBtn = document.getElementById('history-btn');
        const drawBtn = document.getElementById('draw-btn');
        const resignBtn = document.getElementById('resign-btn');
        const gameModeSelect = document.getElementById('game-mode');
        
        // Show/hide chess-specific buttons
        const isChessGame = this.game instanceof ChessGame || this.game?.gameType === 'chess';
        const chessButtons = [drawBtn, resignBtn];
        
        chessButtons.forEach(btn => {
            if (btn) {
                btn.style.display = isChessGame ? 'inline-flex' : 'none';
            }
        });
        
        if (undoBtn) {
            undoBtn.disabled = this.game.moveHistory.length === 0 || this.game.aiThinking;
        }
        
        if (hintBtn) {
            // Disable hint button during AI turn or when game is over
            hintBtn.disabled = this.game.gameState !== 'playing' || 
                              this.game.isAITurn() || 
                              this.game.aiThinking;
        }

        if (historyBtn) {
            // History button is always enabled, but shows different content based on history
            historyBtn.disabled = this.game.aiThinking;
        }

        // Chess-specific button controls
        if (drawBtn && isChessGame) {
            drawBtn.disabled = this.game.gameState !== 'playing' || this.game.aiThinking;
        }

        if (resignBtn && isChessGame) {
            resignBtn.disabled = this.game.gameState !== 'playing' || this.game.aiThinking;
        }

        if (gameModeSelect) {
            gameModeSelect.disabled = this.game.aiThinking;
            // Ensure dropdown value matches game state
            if (gameModeSelect.value !== this.game.gameMode) {
                gameModeSelect.value = this.game.gameMode;
            }
        }
    }

    /**
     * Get display name for player based on game type
     */
    getPlayerDisplayName(player) {
        if (this.game instanceof ChessGame || this.game?.gameType === 'chess') {
            return player === 'white' ? 'White' : 'Black';
        } else {
            return player === 'red' ? 'Red' : 'Black';
        }
    }

    /**
     * Get color for player display
     */
    getPlayerColor(player) {
        if (this.game instanceof ChessGame || this.game?.gameType === 'chess') {
            return player === 'white' ? '#4a5568' : '#2c3e50'; // Changed white to dark gray
        } else {
            return player === 'red' ? '#e74c3c' : '#2c3e50';
        }
    }

    /**
     * Get the second player name based on game type
     */
    getSecondPlayer() {
        if (this.game instanceof ChessGame || this.game?.gameType === 'chess') {
            return 'black';
        } else {
            return 'black'; // For checkers, second player is also 'black'
        }
    }

    /**
     * Check if a game is currently in progress
     */
    isGameInProgress() {
        // Game is in progress if:
        // 1. There are moves in the history, OR
        // 2. A piece is currently selected, OR
        // 3. Game state is not 'playing' (game has ended)
        return this.game.moveHistory.length > 0 || 
               this.game.selectedPiece !== null ||
               (this.game.gameState !== 'playing' && this.game.moveHistory.length > 0);
    }

    /**
     * Show confirmation dialog for game changes
     */
    confirmGameChange(actionType) {
        const gameTypeName = this.game instanceof ChessGame ? 'Chess' : 'Checkers';
        const moveCount = this.game.moveHistory.length;
        
        let message = `You have a ${gameTypeName} game in progress`;
        
        if (moveCount > 0) {
            message += ` with ${moveCount} move${moveCount === 1 ? '' : 's'}`;
        }
        
        message += `.\n\nIf you ${actionType}, your current game will be lost.\n\nAre you sure you want to continue?`;
        
        return confirm(message);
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
     * Handle offer draw button
     */
    handleOfferDraw() {
        if (this.game instanceof ChessGame) {
            const drawOffered = this.game.offerDraw();
            if (drawOffered) {
                this.updateUI();
            }
        }
    }

    /**
     * Handle resign button
     */
    handleResign() {
        if (this.game instanceof ChessGame) {
            const resigned = this.game.resign();
            if (resigned) {
                this.updateUI();
            }
        }
    }

    /**
     * Setup multiplayer host mode
     */
    setupMultiplayerHost() {
        if (!this.multiplayerManager) {
            this.multiplayerManager = new MultiplayerManager(this.game, this);
        }
        this.multiplayerManager.hostGame();
    }

    /**
     * Setup multiplayer join mode
     */
    setupMultiplayerJoin() {
        if (!this.multiplayerManager) {
            this.multiplayerManager = new MultiplayerManager(this.game, this);
        }
        this.multiplayerManager.joinGameSetup();
    }

    /**
     * Start a multiplayer game (called by multiplayer manager)
     */
    startGame() {
        console.log('Starting multiplayer game from eventHandlers...');
        
        // Set game to multiplayer mode
        this.game.setGameMode('multiplayer');
        
        // Initialize the game
        this.game.initialize();
        
        // Ensure correct current player for the game type
        if (this.game.gameType === 'chess') {
            this.game.currentPlayer = 'white'; // Chess always starts with white
        } else {
            this.game.currentPlayer = 'red'; // Checkers starts with red
        }
        
        // Set the multiplayer manager reference in the game
        this.game.multiplayerManager = this.multiplayerManager;
        
        // Re-render the board
        this.renderer.render();
        
        // Update UI
        this.updateUI();
        
        console.log('Multiplayer game started successfully');
        console.log('Current player after start:', this.game.currentPlayer);
        console.log('Game type:', this.game.gameType);
        console.log('Board state:', this.game.board);
        console.log('First few pieces on board:', this.game.board.grid[0]);
        console.log('Last few pieces on board:', this.game.board.grid[7]);
    }

}