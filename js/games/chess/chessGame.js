/**
 * Chess Game class extending base GameEngine
 */
class ChessGame extends GameEngine {
    constructor() {
        super();
        this.gameType = 'chess';
        this.currentPlayer = 'white'; // Chess starts with white
        this.enPassantTarget = null; // For en passant captures
        this.castlingRights = {
            white: { kingside: true, queenside: true },
            black: { kingside: true, queenside: true }
        };
        this.fiftyMoveRule = 0; // For draw by fifty-move rule
        this.positionHistory = []; // For threefold repetition
    }

    /**
     * Initialize the chess game
     */
    initialize() {
        this.board = new Board();
        this.currentPlayer = 'white'; // Chess starts with white
        this.gameState = 'playing';
        this.moveHistory = [];
        this.selectedPiece = null;
        this.validMoves = [];
        this.mustCapture = false;
        this.aiThinking = false;
        this.enPassantTarget = null;
        this.castlingRights = {
            white: { kingside: true, queenside: true },
            black: { kingside: true, queenside: true }
        };
        this.fiftyMoveRule = 0;
        this.positionHistory = [];
        
        this.setupBoard();
        
        // Record initial position
        this.recordPosition();
        
        // Setup AI if needed
        if (this.gameMode !== 'human-vs-human') {
            this.setupAI();
        }
    }

    /**
     * Setup AI for chess
     */
    setupAI() {
        if (this.gameMode.includes('human-vs-ai')) {
            const difficulty = this.gameMode.split('-').pop(); // 'easy', 'normal', 'hard'
            this.aiPlayer = new ChessAI('black', difficulty);
        }
    }

    /**
     * Setup initial chess board
     */
    setupBoard() {
        this.board.clear();

        // Setup pawns
        for (let col = 0; col < 8; col++) {
            this.board.setPiece(1, col, new ChessPiece('black', 1, col, 'pawn'));
            this.board.setPiece(6, col, new ChessPiece('white', 6, col, 'pawn'));
        }

        // Setup back ranks
        const backRankPieces = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];
        
        for (let col = 0; col < 8; col++) {
            this.board.setPiece(0, col, new ChessPiece('black', 0, col, backRankPieces[col]));
            this.board.setPiece(7, col, new ChessPiece('white', 7, col, backRankPieces[col]));
        }
    }

    /**
     * Switch turns (override to use white/black)
     */
    switchTurns() {
        this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';
        this.enPassantTarget = null; // Reset en passant each turn
        this.selectedPiece = null;
        this.validMoves = [];
        this.mustCapture = false;
        
        this.checkGameEnd();
    }

    /**
     * Make a move in chess
     */
    makeMove(toRow, toCol) {
        if (!this.selectedPiece) {
            return false;
        }

        const { row: fromRow, col: fromCol, piece } = this.selectedPiece;
        
        // Check if move is in valid moves list
        if (!this.isValidMove(fromRow, fromCol, toRow, toCol)) {
            return false;
        }

        // Store the original state for undo
        const capturedPiece = this.board.getPiece(toRow, toCol);
        const originalFiftyMoveRule = this.fiftyMoveRule;
        
        // Handle special moves
        const specialMove = this.handleSpecialMoves(fromRow, fromCol, toRow, toCol, piece);
        
        // Execute the move
        this.board.movePiece(fromRow, fromCol, toRow, toCol);
        piece.markAsMoved();

        // Update fifty-move rule
        if (piece.pieceType === 'pawn' || capturedPiece) {
            this.fiftyMoveRule = 0;
        } else {
            this.fiftyMoveRule++;
        }

        // Record move in history
        this.moveHistory.push({
            from: { row: fromRow, col: fromCol },
            to: { row: toRow, col: toCol },
            piece: piece.clone(),
            captured: capturedPiece,
            specialMove: specialMove,
            castlingRights: JSON.parse(JSON.stringify(this.castlingRights)),
            enPassantTarget: this.enPassantTarget,
            fiftyMoveRule: originalFiftyMoveRule,
            timestamp: Date.now()
        });

        // Record position for threefold repetition
        this.recordPosition();

        // Handle pawn promotion
        if (piece.canPromote(this.board)) {
            this.handlePawnPromotion(piece);
        }

        // Update castling rights
        this.updateCastlingRights(piece, fromRow, fromCol);

        // Check if this move puts opponent in check
        const opponentKing = this.findKing(this.currentPlayer === 'white' ? 'black' : 'white');
        if (opponentKing && this.isSquareAttacked(opponentKing.row, opponentKing.col, this.currentPlayer)) {
            // Move puts opponent in check
            console.log(`${this.currentPlayer === 'white' ? 'Black' : 'White'} is in check!`);
        }

        // Switch turns
        this.switchTurns();
        
        return true;
    }

    /**
     * Handle special chess moves (castling, en passant)
     */
    handleSpecialMoves(fromRow, fromCol, toRow, toCol, piece) {
        // Castling
        if (piece.pieceType === 'king' && Math.abs(toCol - fromCol) === 2) {
            return this.handleCastling(fromRow, fromCol, toRow, toCol);
        }

        // En passant
        if (piece.pieceType === 'pawn' && toCol !== fromCol && !this.board.getPiece(toRow, toCol)) {
            return this.handleEnPassant(fromRow, fromCol, toRow, toCol);
        }

        // Pawn double move (set en passant target)
        if (piece.pieceType === 'pawn' && Math.abs(toRow - fromRow) === 2) {
            this.enPassantTarget = { row: fromRow + (toRow - fromRow) / 2, col: fromCol };
            return 'pawn-double';
        }

        return null;
    }

    /**
     * Handle castling move
     */
    handleCastling(fromRow, fromCol, toRow, toCol) {
        const isKingside = toCol > fromCol;
        const rookFromCol = isKingside ? 7 : 0;
        const rookToCol = isKingside ? 5 : 3;
        
        // Move the rook
        const rook = this.board.getPiece(fromRow, rookFromCol);
        this.board.movePiece(fromRow, rookFromCol, fromRow, rookToCol);
        rook.markAsMoved();
        
        return isKingside ? 'castle-kingside' : 'castle-queenside';
    }

    /**
     * Handle en passant capture
     */
    handleEnPassant(fromRow, fromCol, toRow, toCol) {
        // Remove the captured pawn
        const capturedPawn = this.board.getPiece(fromRow, toCol);
        this.board.removePiece(fromRow, toCol);
        
        return 'en-passant';
    }

    /**
     * Handle pawn promotion with user choice
     */
    handlePawnPromotion(piece) {
        // For AI players, auto-promote to queen (best choice in most cases)
        if (this.gameMode !== 'human-vs-human' && this.currentPlayer !== 'white') {
            piece.promote('queen');
            return;
        }

        // For human players, show promotion choice dialog
        this.showPromotionDialog(piece);
    }

    /**
     * Show promotion dialog for piece selection
     */
    showPromotionDialog(piece) {
        const promotionOptions = ['queen', 'rook', 'bishop', 'knight'];
        const playerName = piece.player === 'white' ? 'White' : 'Black';
        
        // Create promotion choice message
        let message = `${playerName} pawn promotion!\n\nChoose your new piece:\n\n`;
        message += '1. Queen (Q) - Most powerful\n';
        message += '2. Rook (R) - Strong in endgames\n';  
        message += '3. Bishop (B) - Good for tactics\n';
        message += '4. Knight (N) - Unique movement\n\n';
        message += 'Enter 1, 2, 3, or 4:';

        const choice = prompt(message);
        let selectedPiece = 'queen'; // Default

        switch(choice) {
            case '1':
            case 'q':
            case 'Q':
                selectedPiece = 'queen';
                break;
            case '2': 
            case 'r':
            case 'R':
                selectedPiece = 'rook';
                break;
            case '3':
            case 'b':
            case 'B':
                selectedPiece = 'bishop';
                break;
            case '4':
            case 'n':
            case 'N':
                selectedPiece = 'knight';
                break;
            default:
                selectedPiece = 'queen'; // Default to queen for invalid input
        }

        piece.promote(selectedPiece);
        
        // Add promotion info to move history
        if (this.moveHistory.length > 0) {
            const lastMove = this.moveHistory[this.moveHistory.length - 1];
            lastMove.promotion = selectedPiece;
        }
    }

    /**
     * Handle simple promotion (kept for backward compatibility)
     */
    handlePromotion(piece, promoteTo = 'queen') {
        piece.promote(promoteTo);
        return true;
    }

    /**
     * Update castling rights based on move
     */
    updateCastlingRights(piece, fromRow, fromCol) {
        const player = piece.player;
        
        // King moved - lose all castling rights
        if (piece.pieceType === 'king') {
            this.castlingRights[player].kingside = false;
            this.castlingRights[player].queenside = false;
        }
        
        // Rook moved - lose castling rights for that side
        if (piece.pieceType === 'rook') {
            if (fromCol === 0) {
                this.castlingRights[player].queenside = false;
            } else if (fromCol === 7) {
                this.castlingRights[player].kingside = false;
            }
        }
    }

    /**
     * Get valid moves for a piece, filtering out moves that would put own king in check
     */
    getValidMovesForPiece(piece) {
        const pseudoLegalMoves = piece.getValidMoves(this.board);
        const legalMoves = [];

        // Add castling moves for king
        if (piece.pieceType === 'king') {
            pseudoLegalMoves.push(...this.getCastlingMoves(piece));
        }

        // Add en passant moves for pawns
        if (piece.pieceType === 'pawn') {
            pseudoLegalMoves.push(...this.getEnPassantMoves(piece));
        }

        // Filter out moves that would leave king in check
        for (const move of pseudoLegalMoves) {
            if (this.isMoveLegal(piece.row, piece.col, move.row, move.col)) {
                legalMoves.push(move);
            }
        }

        return legalMoves;
    }

    /**
     * Get castling moves for king
     */
    getCastlingMoves(king) {
        const moves = [];
        const player = king.player;
        const row = king.row;

        if (king.hasMoved) return moves;

        // Kingside castling
        if (this.castlingRights[player].kingside) {
            if (this.canCastle(row, 4, 7, true)) {
                moves.push({ row: row, col: 6 });
            }
        }

        // Queenside castling
        if (this.castlingRights[player].queenside) {
            if (this.canCastle(row, 4, 0, false)) {
                moves.push({ row: row, col: 2 });
            }
        }

        return moves;
    }

    /**
     * Check if castling is possible
     */
    canCastle(row, kingCol, rookCol, isKingside) {
        // Check if rook exists and hasn't moved
        const rook = this.board.getPiece(row, rookCol);
        if (!rook || rook.pieceType !== 'rook' || rook.hasMoved) {
            return false;
        }

        // Check if squares between king and rook are empty
        const start = Math.min(kingCol, rookCol) + 1;
        const end = Math.max(kingCol, rookCol);
        
        for (let col = start; col < end; col++) {
            if (this.board.getPiece(row, col)) {
                return false;
            }
        }

        // Check if king is in check or would pass through check
        const opponent = this.currentPlayer === 'white' ? 'black' : 'white';
        const checkCols = isKingside ? [4, 5, 6] : [4, 3, 2];
        
        for (const col of checkCols) {
            if (this.isSquareAttacked(row, col, opponent)) {
                return false;
            }
        }

        return true;
    }

    /**
     * Get en passant moves for pawn
     */
    getEnPassantMoves(pawn) {
        const moves = [];
        
        if (!this.enPassantTarget) return moves;

        const direction = pawn.player === 'white' ? -1 : 1;
        const targetRow = pawn.row + direction;
        
        // Check if pawn can capture en passant
        if (this.enPassantTarget.row === targetRow &&
            Math.abs(this.enPassantTarget.col - pawn.col) === 1) {
            moves.push({ row: targetRow, col: this.enPassantTarget.col });
        }

        return moves;
    }

    /**
     * Check if a move is legal (doesn't put own king in check)
     */
    isMoveLegal(fromRow, fromCol, toRow, toCol) {
        // Make a temporary move
        const piece = this.board.getPiece(fromRow, fromCol);
        const capturedPiece = this.board.getPiece(toRow, toCol);
        
        this.board.movePiece(fromRow, fromCol, toRow, toCol);
        
        // Find our king
        const king = this.findKing(piece.player);
        let isLegal = true;
        
        if (king) {
            const opponent = piece.player === 'white' ? 'black' : 'white';
            isLegal = !this.isSquareAttacked(king.row, king.col, opponent);
        }
        
        // Undo the temporary move
        this.board.movePiece(toRow, toCol, fromRow, fromCol);
        if (capturedPiece) {
            this.board.setPiece(toRow, toCol, capturedPiece);
        }
        
        return isLegal;
    }

    /**
     * Check if a square is attacked by a player
     */
    isSquareAttacked(row, col, attackingPlayer) {
        const pieces = this.board.getPiecesForPlayer(attackingPlayer);
        
        for (const piece of pieces) {
            const attacks = piece.pieceType === 'pawn' ? 
                piece.getPawnCaptures(this.board) : 
                piece.getValidMoves(this.board);
                
            if (attacks.some(attack => attack.row === row && attack.col === col)) {
                return true;
            }
        }
        
        return false;
    }

    /**
     * Check if a player is in check
     */
    isInCheck(player) {
        const king = this.findKing(player);
        if (!king) return false;
        
        const opponent = player === 'white' ? 'black' : 'white';
        return this.isSquareAttacked(king.row, king.col, opponent);
    }

    /**
     * Find king of specified player
     */
    findKing(player) {
        const pieces = this.board.getPiecesForPlayer(player);
        return pieces.find(piece => piece.pieceType === 'king');
    }

    /**
     * Check for chess-specific win conditions
     */
    checkGameEnd() {
        const currentPlayerPieces = this.board.getPiecesForPlayer(this.currentPlayer);
        const king = this.findKing(this.currentPlayer);
        
        if (!king) {
            // No king - game over (shouldn't happen in normal play)
            this.gameState = this.currentPlayer === 'white' ? 'black-wins' : 'white-wins';
            return;
        }

        // Check if current player has any legal moves
        let hasLegalMoves = false;
        for (const piece of currentPlayerPieces) {
            const moves = this.getValidMovesForPiece(piece);
            if (moves.length > 0) {
                hasLegalMoves = true;
                break;
            }
        }

        const isInCheck = this.isSquareAttacked(king.row, king.col, 
            this.currentPlayer === 'white' ? 'black' : 'white');

        if (!hasLegalMoves) {
            if (isInCheck) {
                // Checkmate
                this.gameState = this.currentPlayer === 'white' ? 'black-wins' : 'white-wins';
            } else {
                // Stalemate
                this.gameState = 'draw';
            }
            return;
        }

        // Check for draw conditions
        if (this.fiftyMoveRule >= 50) {
            this.gameState = 'draw'; // Fifty-move rule
            return;
        }

        // Check for threefold repetition
        if (this.isThreefoldRepetition()) {
            this.gameState = 'draw'; // Threefold repetition
            return;
        }

        // Check for insufficient material
        if (this.isInsufficientMaterial()) {
            this.gameState = 'draw';
            return;
        }
    }

    /**
     * Check for insufficient material draw
     */
    isInsufficientMaterial() {
        const whitePieces = this.board.getPiecesForPlayer('white');
        const blackPieces = this.board.getPiecesForPlayer('black');
        
        // King vs King
        if (whitePieces.length === 1 && blackPieces.length === 1) {
            return true;
        }
        
        // King vs King + Knight/Bishop
        if ((whitePieces.length === 1 && blackPieces.length === 2) ||
            (blackPieces.length === 1 && whitePieces.length === 2)) {
            const pieces = whitePieces.length === 2 ? whitePieces : blackPieces;
            const nonKing = pieces.find(p => p.pieceType !== 'king');
            return nonKing && (nonKing.pieceType === 'knight' || nonKing.pieceType === 'bishop');
        }
        
        return false;
    }

    /**
     * Record current position for threefold repetition detection
     */
    recordPosition() {
        const positionKey = this.generatePositionKey();
        this.positionHistory.push(positionKey);
    }

    /**
     * Generate a unique key representing the current position
     * Includes: piece positions, current player, castling rights, en passant target
     */
    generatePositionKey() {
        let key = '';
        
        // Add piece positions
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board.getPiece(row, col);
                if (piece) {
                    key += `${piece.player[0]}${piece.pieceType[0]}${row}${col}`;
                } else {
                    key += '--';
                }
            }
        }
        
        // Add current player
        key += `|${this.currentPlayer}`;
        
        // Add castling rights
        key += `|${this.castlingRights.white.kingside ? 'K' : ''}${this.castlingRights.white.queenside ? 'Q' : ''}`;
        key += `${this.castlingRights.black.kingside ? 'k' : ''}${this.castlingRights.black.queenside ? 'q' : ''}`;
        
        // Add en passant target
        if (this.enPassantTarget) {
            key += `|ep${this.enPassantTarget.row}${this.enPassantTarget.col}`;
        } else {
            key += '|ep--';
        }
        
        return key;
    }

    /**
     * Check if current position has occurred three times (threefold repetition)
     */
    isThreefoldRepetition() {
        if (this.positionHistory.length < 3) {
            return false;
        }
        
        const currentPosition = this.generatePositionKey();
        let repetitionCount = 0;
        
        // Count occurrences of current position in history
        for (const historicalPosition of this.positionHistory) {
            if (historicalPosition === currentPosition) {
                repetitionCount++;
            }
        }
        
        // Include current position in count
        repetitionCount++;
        
        return repetitionCount >= 3;
    }

    /**
     * Get hint for chess move using AI engine
     */
    getHint() {
        try {
            // Create a temporary AI to calculate the best move
            const hintAI = new ChessAI(this.currentPlayer, 'normal'); // Use normal difficulty for hints
            
            // Get the best move from AI
            const bestMove = hintAI.getBestMove(this);
            
            if (bestMove) {
                // Determine the move type and create appropriate message
                let message = this.generateHintMessage(bestMove);
                
                return {
                    from: bestMove.from,
                    to: bestMove.to,
                    type: bestMove.type || 'move',
                    message: message
                };
            }
        } catch (error) {
            console.warn('AI hint calculation failed, falling back to simple hint:', error);
        }
        
        // Fallback to simple rule-based hint if AI fails
        return this.getSimpleHint();
    }

    /**
     * Generate contextual hint message based on the move
     */
    generateHintMessage(move) {
        const fromPiece = this.board.getPiece(move.from.row, move.from.col);
        const toPiece = this.board.getPiece(move.to.row, move.to.col);
        
        // Check if it's a capture
        if (toPiece) {
            const pieceValue = this.getPieceValue(toPiece);
            if (pieceValue >= 5) { // Rook or Queen
                return `Excellent! Capture the ${toPiece.pieceType} for major material advantage!`;
            } else if (pieceValue >= 3) { // Bishop or Knight
                return `Good move! Capture the ${toPiece.pieceType} for material advantage!`;
            } else {
                return `Capture the ${toPiece.pieceType} to gain material!`;
            }
        }
        
        // Check if it's a checking move
        const tempBoard = this.board.clone();
        tempBoard.movePiece(move.from.row, move.from.col, move.to.row, move.to.col);
        const opponent = this.currentPlayer === 'white' ? 'black' : 'white';
        const opponentKing = this.findKingOnBoard(tempBoard, opponent);
        
        if (opponentKing && this.isSquareAttackedOnBoard(tempBoard, opponentKing.row, opponentKing.col, this.currentPlayer)) {
            return `Excellent! This move puts the opponent in check!`;
        }
        
        // Check if we're getting out of check
        const king = this.findKing(this.currentPlayer);
        if (king && this.isSquareAttacked(king.row, king.col, opponent)) {
            return `Important! This move gets your king out of check!`;
        }
        
        // Check piece type for general advice
        if (fromPiece.pieceType === 'pawn') {
            if (Math.abs(move.to.row - move.from.row) === 2) {
                return `Good opening! Advance your pawn to control the center!`;
            } else {
                return `Advance your pawn to support your position!`;
            }
        } else if (fromPiece.pieceType === 'knight' || fromPiece.pieceType === 'bishop') {
            const startRow = this.currentPlayer === 'white' ? 7 : 0;
            if (move.from.row === startRow) {
                return `Great! Develop your ${fromPiece.pieceType} to improve your position!`;
            } else {
                return `Reposition your ${fromPiece.pieceType} for better control!`;
            }
        } else if (fromPiece.pieceType === 'king' && Math.abs(move.to.col - move.from.col) === 2) {
            return `Smart! Castle to protect your king and activate your rook!`;
        }
        
        // Default message for best AI move
        return `Best move according to analysis! This improves your position!`;
    }

    /**
     * Simple rule-based hint as fallback
     */
    getSimpleHint() {
        const playerPieces = this.board.getPiecesForPlayer(this.currentPlayer);
        
        // 1. Check for checkmate threats
        const checkmateMove = this.findCheckmateMove(playerPieces);
        if (checkmateMove) {
            return {
                ...checkmateMove,
                message: 'Checkmate! Win the game with this move!'
            };
        }

        // 2. Check if we need to get out of check
        const king = this.findKing(this.currentPlayer);
        if (king && this.isSquareAttacked(king.row, king.col, 
            this.currentPlayer === 'white' ? 'black' : 'white')) {
            const escapeMove = this.findCheckEscapeMove(playerPieces);
            if (escapeMove) {
                return {
                    ...escapeMove,
                    message: 'Get out of check! Your king is in danger!'
                };
            }
        }

        // 3. Look for captures
        const captureMove = this.findBestCapture(playerPieces);
        if (captureMove) {
            return {
                ...captureMove,
                message: 'Capture the opponent\'s piece for material advantage!'
            };
        }

        // 4. Fallback to any legal move
        for (const piece of playerPieces) {
            const moves = this.getValidMovesForPiece(piece);
            if (moves.length > 0) {
                return {
                    from: { row: piece.row, col: piece.col },
                    to: moves[0],
                    type: 'move',
                    message: 'Make any legal move to continue the game.'
                };
            }
        }

        return null;
    }

    /**
     * Find a move that delivers checkmate
     */
    findCheckmateMove(pieces) {
        // This is a simplified checkmate detection
        // In a full implementation, this would be more sophisticated
        for (const piece of pieces) {
            const moves = this.getValidMovesForPiece(piece);
            for (const move of moves) {
                if (this.wouldBeCheckmate(piece, move)) {
                    return {
                        from: { row: piece.row, col: piece.col },
                        to: move,
                        type: 'checkmate'
                    };
                }
            }
        }
        return null;
    }

    /**
     * Check if a move would result in checkmate
     */
    wouldBeCheckmate(piece, move) {
        // Simplified checkmate detection
        // This would need more sophisticated logic for a full implementation
        return false;
    }

    /**
     * Find move to escape check
     */
    findCheckEscapeMove(pieces) {
        for (const piece of pieces) {
            const moves = this.getValidMovesForPiece(piece);
            if (moves.length > 0) {
                return {
                    from: { row: piece.row, col: piece.col },
                    to: moves[0],
                    type: 'check-escape'
                };
            }
        }
        return null;
    }

    /**
     * Find best capture move
     */
    findBestCapture(pieces) {
        let bestCapture = null;
        let bestValue = 0;

        for (const piece of pieces) {
            const moves = this.getValidMovesForPiece(piece);
            for (const move of moves) {
                const targetPiece = this.board.getPiece(move.row, move.col);
                if (targetPiece && targetPiece.player !== this.currentPlayer) {
                    const value = targetPiece.getValue();
                    if (value > bestValue) {
                        bestValue = value;
                        bestCapture = {
                            from: { row: piece.row, col: piece.col },
                            to: move,
                            type: 'capture'
                        };
                    }
                }
            }
        }

        return bestCapture;
    }

    /**
     * Find development move
     */
    findDevelopmentMove(pieces) {
        // Look for pieces that can move to center squares
        const centerSquares = [
            { row: 3, col: 3 }, { row: 3, col: 4 },
            { row: 4, col: 3 }, { row: 4, col: 4 }
        ];

        for (const piece of pieces) {
            if (piece.pieceType === 'knight' || piece.pieceType === 'bishop') {
                const moves = this.getValidMovesForPiece(piece);
                for (const move of moves) {
                    if (centerSquares.some(sq => sq.row === move.row && sq.col === move.col)) {
                        return {
                            from: { row: piece.row, col: piece.col },
                            to: move,
                            type: 'development'
                        };
                    }
                }
            }
        }

        return null;
    }

    /**
     * Find king for specific player on a specific board
     */
    findKingOnBoard(board, player) {
        const pieces = board.getPiecesForPlayer(player);
        return pieces.find(piece => piece.pieceType === 'king');
    }

    /**
     * Check if square is attacked on a specific board
     */
    isSquareAttackedOnBoard(board, row, col, attackingPlayer) {
        const attackingPieces = board.getPiecesForPlayer(attackingPlayer);
        
        for (const piece of attackingPieces) {
            const moves = piece.getValidMoves(board);
            for (const move of moves) {
                if (move.row === row && move.col === col) {
                    return true;
                }
            }
        }
        return false;
    }

    /**
     * Get piece value for evaluation
     */
    getPieceValue(piece) {
        const values = {
            'pawn': 1,
            'knight': 3,
            'bishop': 3,
            'rook': 5,
            'queen': 9,
            'king': 1000
        };
        return values[piece.pieceType] || 0;
    }

    /**
     * Offer draw to opponent
     */
    offerDraw() {
        if (this.gameState !== 'playing') {
            return false;
        }

        const currentPlayerName = this.getPlayerDisplayName(this.currentPlayer);
        const opponentName = this.getPlayerDisplayName(this.currentPlayer === 'white' ? 'black' : 'white');
        
        const accepted = confirm(
            `${currentPlayerName} offers a draw.\n\n` +
            `${opponentName}, do you accept the draw?`
        );

        if (accepted) {
            this.gameState = 'draw';
            this.drawReason = 'agreement';
            return true;
        }

        return false;
    }

    /**
     * Player resigns the game
     */
    resign() {
        if (this.gameState !== 'playing') {
            return false;
        }

        const currentPlayerName = this.getPlayerDisplayName(this.currentPlayer);
        const confirmed = confirm(`${currentPlayerName}, are you sure you want to resign?`);

        if (confirmed) {
            const winner = this.currentPlayer === 'white' ? 'black' : 'white';
            this.gameState = `${winner}-wins`;
            this.resignedPlayer = this.currentPlayer;
            return true;
        }

        return false;
    }

    /**
     * Get player display name
     */
    getPlayerDisplayName(player) {
        return player === 'white' ? 'White' : 'Black';
    }

    /**
     * Add algebraic notation to move
     */
    addAlgebraicNotation(move) {
        const piece = move.piece;
        const fromSquare = this.getSquareNotation(move.from.row, move.from.col);
        const toSquare = this.getSquareNotation(move.to.row, move.to.col);
        
        let notation = '';

        // Handle castling
        if (move.specialMove === 'castling') {
            notation = move.to.col > move.from.col ? 'O-O' : 'O-O-O';
        } else {
            // Piece symbol (except for pawns)
            if (piece.pieceType !== 'pawn') {
                notation += piece.pieceType.charAt(0).toUpperCase();
            }

            // Capture notation
            if (move.captured) {
                if (piece.pieceType === 'pawn') {
                    notation += fromSquare.charAt(0); // File of capturing pawn
                }
                notation += 'x';
            }

            // Destination square
            notation += toSquare;

            // En passant
            if (move.specialMove === 'en-passant') {
                notation += ' e.p.';
            }

            // Promotion
            if (move.promotion) {
                notation += '=' + move.promotion.charAt(0).toUpperCase();
            }
        }

        move.algebraicNotation = notation;
        return notation;
    }

    /**
     * Convert board coordinates to algebraic notation
     */
    getSquareNotation(row, col) {
        const files = 'abcdefgh';
        const rank = 8 - row;
        return files.charAt(col) + rank;
    }

    /**
     * Export game in PGN (Portable Game Notation) format
     */
    exportPGN() {
        let pgn = '[Event "Chess Game"]\n';
        pgn += '[Site "Board Game App"]\n';
        pgn += '[Date "' + new Date().toISOString().split('T')[0] + '"]\n';
        pgn += '[White "White Player"]\n';
        pgn += '[Black "Black Player"]\n';
        
        if (this.gameState.includes('wins')) {
            pgn += '[Result "' + (this.gameState === 'white-wins' ? '1-0' : '0-1') + '"]\n';
        } else if (this.gameState === 'draw') {
            pgn += '[Result "1/2-1/2"]\n';
        } else {
            pgn += '[Result "*"]\n';
        }
        
        pgn += '\n';

        // Add moves
        let moveNumber = 1;
        for (let i = 0; i < this.moveHistory.length; i++) {
            const move = this.moveHistory[i];
            
            if (i % 2 === 0) {
                pgn += moveNumber + '. ';
            }
            
            // Add algebraic notation if not present
            if (!move.algebraicNotation) {
                this.addAlgebraicNotation(move);
            }
            
            pgn += move.algebraicNotation + ' ';
            
            if (i % 2 === 1) {
                moveNumber++;
            }
        }

        // Add game result
        if (this.gameState === 'white-wins') {
            pgn += '1-0';
        } else if (this.gameState === 'black-wins') {
            pgn += '0-1';
        } else if (this.gameState === 'draw') {
            pgn += '1/2-1/2';
        }

        return pgn.trim();
    }
}