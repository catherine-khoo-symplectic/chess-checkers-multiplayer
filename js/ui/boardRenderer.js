/**
 * Board Renderer class for managing UI display
 */
class BoardRenderer {
    constructor(boardElement) {
        this.boardElement = boardElement;
        this.squareElements = [];
        this.draggedElement = null;
        this.dragOffset = { x: 0, y: 0 };
    }

    /**
     * Initialize the board display
     */
    initialize(board) {
        this.boardElement.innerHTML = '';
        this.squareElements = [];

        // Create squares
        for (let row = 0; row < board.height; row++) {
            this.squareElements[row] = [];
            for (let col = 0; col < board.width; col++) {
                const square = this.createSquareElement(row, col);
                this.squareElements[row][col] = square;
                this.boardElement.appendChild(square);
            }
        }

        this.render(board);
    }

    /**
     * Create a square element
     */
    createSquareElement(row, col) {
        const square = document.createElement('div');
        square.classList.add('square');
        square.classList.add((row + col) % 2 === 0 ? 'light' : 'dark');
        square.dataset.row = row;
        square.dataset.col = col;
        
        return square;
    }

    /**
     * Create a piece element
     */
    createPieceElement(piece) {
        const pieceElement = document.createElement('div');
        pieceElement.classList.add('piece');
        pieceElement.classList.add(piece.player);
        
        // Handle chess pieces
        if (piece.pieceType) {
            pieceElement.classList.add('chess');
            pieceElement.classList.add(piece.pieceType);
            
            // Special handling for chess king vs checkers king
            if (piece.pieceType === 'king') {
                pieceElement.classList.add('chess');
            }
        }
        // Handle checkers pieces
        else if (piece.isKing) {
            pieceElement.classList.add('king');
        }

        // Add piece symbol for pieces with display symbols
        if (piece.getDisplaySymbol && piece.getDisplaySymbol()) {
            pieceElement.textContent = piece.getDisplaySymbol();
        }

        pieceElement.dataset.player = piece.player;
        pieceElement.dataset.row = piece.row;
        pieceElement.dataset.col = piece.col;
        
        // Add piece type for chess pieces
        if (piece.pieceType) {
            pieceElement.dataset.pieceType = piece.pieceType;
        }

        return pieceElement;
    }

    /**
     * Render the current board state
     */
    render(board, gameState = {}) {
        // Update board state for AI thinking
        if (gameState.aiThinking) {
            this.boardElement.classList.add('ai-thinking');
        } else {
            this.boardElement.classList.remove('ai-thinking');
        }
        
        // Clear all squares
        for (let row = 0; row < board.height; row++) {
            for (let col = 0; col < board.width; col++) {
                const square = this.squareElements[row][col];
                square.innerHTML = '';
                
                // Reset square classes
                square.className = 'square ' + ((row + col) % 2 === 0 ? 'light' : 'dark');
            }
        }

        // Place pieces
        for (let row = 0; row < board.height; row++) {
            for (let col = 0; col < board.width; col++) {
                const piece = board.getPiece(row, col);
                if (piece) {
                    const pieceElement = this.createPieceElement(piece);
                    this.squareElements[row][col].appendChild(pieceElement);
                }
            }
        }

        // Highlight selected piece
        if (gameState.selectedPiece) {
            const { row, col } = gameState.selectedPiece;
            this.squareElements[row][col].classList.add('selected');
        }

        // Highlight valid moves
        if (gameState.validMoves) {
            gameState.validMoves.forEach(move => {
                if (this.squareElements[move.row] && this.squareElements[move.row][move.col]) {
                    this.squareElements[move.row][move.col].classList.add('valid-move');
                }
            });
        }
    }

    /**
     * Highlight squares
     */
    highlightSquares(positions, className = 'highlighted') {
        positions.forEach(pos => {
            if (this.squareElements[pos.row] && this.squareElements[pos.row][pos.col]) {
                this.squareElements[pos.row][pos.col].classList.add(className);
            }
        });
    }

    /**
     * Clear all highlights
     */
    clearHighlights() {
        for (let row = 0; row < this.squareElements.length; row++) {
            for (let col = 0; col < this.squareElements[row].length; col++) {
                const square = this.squareElements[row][col];
                square.classList.remove('highlighted', 'valid-move', 'selected');
            }
        }
    }

    /**
     * Add move animation
     */
    animateMove(fromRow, fromCol, toRow, toCol, callback) {
        const fromSquare = this.squareElements[fromRow][fromCol];
        const toSquare = this.squareElements[toRow][toCol];
        const piece = fromSquare.querySelector('.piece');

        if (!piece) {
            if (callback) callback();
            return;
        }

        // Calculate movement distance
        const fromRect = fromSquare.getBoundingClientRect();
        const toRect = toSquare.getBoundingClientRect();
        const deltaX = toRect.left - fromRect.left;
        const deltaY = toRect.top - fromRect.top;

        // Apply animation
        piece.style.transition = 'transform 0.3s ease-in-out';
        piece.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
        piece.style.zIndex = '1000';

        // Reset after animation
        setTimeout(() => {
            piece.style.transition = '';
            piece.style.transform = '';
            piece.style.zIndex = '';
            if (callback) callback();
        }, 300);
    }

    /**
     * Add capture animation
     */
    animateCapture(capturedRow, capturedCol, callback) {
        const capturedSquare = this.squareElements[capturedRow][capturedCol];
        const capturedPiece = capturedSquare.querySelector('.piece');

        if (!capturedPiece) {
            if (callback) callback();
            return;
        }

        // Fade out animation
        capturedPiece.style.transition = 'opacity 0.2s ease-out, transform 0.2s ease-out';
        capturedPiece.style.opacity = '0';
        capturedPiece.style.transform = 'scale(0.8)';

        setTimeout(() => {
            capturedPiece.remove();
            if (callback) callback();
        }, 200);
    }

    /**
     * Add promotion animation
     */
    animatePromotion(row, col, callback) {
        const square = this.squareElements[row][col];
        const piece = square.querySelector('.piece');

        if (!piece) {
            if (callback) callback();
            return;
        }

        // Scale animation for promotion
        piece.style.transition = 'transform 0.3s ease-in-out';
        piece.style.transform = 'scale(1.3)';

        setTimeout(() => {
            piece.style.transform = 'scale(1)';
            setTimeout(() => {
                piece.style.transition = '';
                if (callback) callback();
            }, 100);
        }, 200);
    }

    /**
     * Show game result overlay
     */
    showGameResult(result) {
        const overlay = document.createElement('div');
        overlay.classList.add('game-result-overlay');
        overlay.innerHTML = `
            <div class="game-result-content">
                <h2>${this.getResultText(result)}</h2>
                <button onclick="this.parentElement.parentElement.remove()">Continue</button>
            </div>
        `;

        document.body.appendChild(overlay);

        // Add CSS if not already present
        if (!document.querySelector('#game-result-styles')) {
            const style = document.createElement('style');
            style.id = 'game-result-styles';
            style.textContent = `
                .game-result-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0, 0, 0, 0.8);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 10000;
                }
                .game-result-content {
                    background: white;
                    padding: 2rem;
                    border-radius: 12px;
                    text-align: center;
                    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
                }
                .game-result-content h2 {
                    margin-bottom: 1rem;
                    color: #333;
                }
                .game-result-content button {
                    background: #3498db;
                    color: white;
                    border: none;
                    padding: 0.75rem 1.5rem;
                    border-radius: 6px;
                    cursor: pointer;
                    font-size: 1rem;
                }
            `;
            document.head.appendChild(style);
        }
    }

    /**
     * Get result text for display
     */
    getResultText(result) {
        switch (result) {
            case 'red-wins':
                return '🔴 Red Player Wins!';
            case 'black-wins':
                return '⚫ Black Player Wins!';
            case 'draw':
                return '🤝 It\'s a Draw!';
            default:
                return 'Game Over';
        }
    }

    /**
     * Get square position from element
     */
    getSquarePosition(element) {
        const square = element.closest('.square');
        if (!square) return null;

        return {
            row: parseInt(square.dataset.row),
            col: parseInt(square.dataset.col)
        };
    }

    /**
     * Get piece position from element
     */
    getPiecePosition(element) {
        const piece = element.closest('.piece');
        if (!piece) return null;

        return {
            row: parseInt(piece.dataset.row),
            col: parseInt(piece.dataset.col)
        };
    }
}