import { TestFramework } from './testFramework.js';
import { Board } from '../core/board.js';
import { CheckersPiece } from '../games/checkers/checkersPiece.js';
import { CheckersGame } from '../games/checkers/checkersGame.js';
// Create test framework instance
const test = new TestFramework();
// Board Tests
test.describe('Board Class', () => {
    test.it('should create an 8x8 board by default', () => {
        const board = new Board();
        test.expect(board.width).toBe(8);
        test.expect(board.height).toBe(8);
    });
    test.it('should create custom sized board', () => {
        const board = new Board(6, 10);
        test.expect(board.width).toBe(6);
        test.expect(board.height).toBe(10);
    });
    test.it('should validate positions correctly', () => {
        const board = new Board();
        test.expect(board.isValidPosition(0, 0)).toBeTrue();
        test.expect(board.isValidPosition(7, 7)).toBeTrue();
        test.expect(board.isValidPosition(-1, 0)).toBeFalse();
        test.expect(board.isValidPosition(8, 0)).toBeFalse();
        test.expect(board.isValidPosition(0, 8)).toBeFalse();
    });
    test.it('should place and retrieve pieces', () => {
        const board = new Board();
        const piece = new CheckersPiece('red', 0, 0);
        test.expect(board.setPiece(0, 0, piece)).toBeTrue();
        test.expect(board.getPiece(0, 0)).toBe(piece);
        test.expect(piece.row).toBe(0);
        test.expect(piece.col).toBe(0);
    });
    test.it('should move pieces correctly', () => {
        const board = new Board();
        const piece = new CheckersPiece('red', 0, 0);
        board.setPiece(0, 0, piece);
        test.expect(board.movePiece(0, 0, 1, 1)).toBeTrue();
        test.expect(board.getPiece(0, 0)).toBeNull();
        test.expect(board.getPiece(1, 1)).toBe(piece);
        test.expect(piece.row).toBe(1);
        test.expect(piece.col).toBe(1);
    });
    test.it('should remove pieces correctly', () => {
        const board = new Board();
        const piece = new CheckersPiece('red', 0, 0);
        board.setPiece(0, 0, piece);
        const removed = board.removePiece(0, 0);
        test.expect(removed).toBe(piece);
        test.expect(board.getPiece(0, 0)).toBeNull();
    });
});
// Checkers Piece Tests
test.describe('CheckersPiece Class', () => {
    test.it('should create a checker piece with correct properties', () => {
        const piece = new CheckersPiece('red', 2, 3);
        test.expect(piece.player).toBe('red');
        test.expect(piece.row).toBe(2);
        test.expect(piece.col).toBe(3);
        test.expect(piece.type).toBe('checker');
        test.expect(piece.isKing).toBeFalse();
    });
    test.it('should get correct move directions for red piece', () => {
        const piece = new CheckersPiece('red', 4, 4);
        const directions = piece.getMoveDirections();
        test.expect(directions.length).toBe(2);
        test.expect(directions).toEqual([
            { row: -1, col: -1 },
            { row: -1, col: 1 }
        ]);
    });
    test.it('should get correct move directions for black piece', () => {
        const piece = new CheckersPiece('black', 4, 4);
        const directions = piece.getMoveDirections();
        test.expect(directions.length).toBe(2);
        test.expect(directions).toEqual([
            { row: 1, col: -1 },
            { row: 1, col: 1 }
        ]);
    });
    test.it('should get all directions for king pieces', () => {
        const piece = new CheckersPiece('red', 4, 4);
        piece.promote();
        const directions = piece.getMoveDirections();
        test.expect(directions.length).toBe(4);
        test.expect(directions).toEqual([
            { row: -1, col: -1 },
            { row: -1, col: 1 },
            { row: 1, col: -1 },
            { row: 1, col: 1 }
        ]);
    });
    test.it('should detect promotion conditions correctly', () => {
        const board = new Board();
        // Red piece at top row
        const redPiece = new CheckersPiece('red', 0, 1);
        test.expect(redPiece.canPromote(board)).toBeTrue();
        // Black piece at bottom row
        const blackPiece = new CheckersPiece('black', 7, 1);
        test.expect(blackPiece.canPromote(board)).toBeTrue();
        // Piece in middle
        const middlePiece = new CheckersPiece('red', 4, 4);
        test.expect(middlePiece.canPromote(board)).toBeFalse();
        // Already king
        const king = new CheckersPiece('red', 0, 1);
        king.promote();
        test.expect(king.canPromote(board)).toBeFalse();
    });
    test.it('should get valid moves on empty board', () => {
        const board = new Board();
        const piece = new CheckersPiece('red', 4, 4);
        board.setPiece(4, 4, piece);
        const moves = piece.getValidMoves(board);
        test.expect(moves.length).toBe(2);
        test.expect(moves[0].row).toBe(3);
        test.expect(moves[0].col).toBe(3);
        test.expect(moves[1].row).toBe(3);
        test.expect(moves[1].col).toBe(5);
    });
    test.it('should detect valid captures', () => {
        const board = new Board();
        const redPiece = new CheckersPiece('red', 4, 4);
        const blackPiece = new CheckersPiece('black', 3, 3);
        board.setPiece(4, 4, redPiece);
        board.setPiece(3, 3, blackPiece);
        const captures = redPiece.getValidCaptures(board);
        test.expect(captures.length).toBe(1);
        test.expect(captures[0].row).toBe(2);
        test.expect(captures[0].col).toBe(2);
        test.expect(captures[0].type).toBe('capture');
    });
});
// Checkers Game Tests
test.describe('CheckersGame Class', () => {
    test.it('should initialize game correctly', () => {
        const game = new CheckersGame();
        game.initialize();
        test.expect(game.currentPlayer).toBe('red');
        test.expect(game.gameState).toBe('playing');
        test.expect(game.moveHistory.length).toBe(0);
    });
    test.it('should setup board with correct piece positions', () => {
        const game = new CheckersGame();
        game.initialize();
        // Check black pieces (top 3 rows)
        let blackPieces = 0;
        for (let row = 0; row < 3; row++) {
            for (let col = 0; col < 8; col++) {
                if ((row + col) % 2 === 1) {
                    const piece = game.board.getPiece(row, col);
                    test.expect(piece).not.toBeNull();
                    if (piece) {
                        test.expect(piece.player).toBe('black');
                    }
                    blackPieces++;
                }
            }
        }
        test.expect(blackPieces).toBe(12);
        // Check red pieces (bottom 3 rows)
        let redPieces = 0;
        for (let row = 5; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                if ((row + col) % 2 === 1) {
                    const piece = game.board.getPiece(row, col);
                    test.expect(piece).not.toBeNull();
                    if (piece) {
                        test.expect(piece.player).toBe('red');
                    }
                    redPieces++;
                }
            }
        }
        test.expect(redPieces).toBe(12);
    });
    test.it('should select pieces correctly', () => {
        const game = new CheckersGame();
        game.initialize();
        // Should select red piece (current player)
        test.expect(game.selectPiece(5, 0)).toBeTrue();
        test.expect(game.selectedPiece).not.toBeNull();
        if (game.selectedPiece) {
            test.expect(game.selectedPiece.row).toBe(5);
            test.expect(game.selectedPiece.col).toBe(0);
        }
        // Should not select black piece
        test.expect(game.selectPiece(2, 1)).toBeFalse();
        // Should not select empty square
        test.expect(game.selectPiece(3, 0)).toBeFalse();
    });
    test.it('should make valid moves', () => {
        const game = new CheckersGame();
        game.initialize();
        // Select red piece and make valid move
        game.selectPiece(5, 0);
        const success = game.makeMove(4, 1);
        test.expect(success).toBeTrue();
        test.expect(game.board.getPiece(5, 0)).toBeNull();
        test.expect(game.board.getPiece(4, 1)).not.toBeNull();
        test.expect(game.currentPlayer).toBe('black');
        test.expect(game.moveHistory.length).toBe(1);
    });
    test.it('should handle captures correctly', () => {
        const game = new CheckersGame();
        game.initialize();
        // Setup capture scenario
        const redPiece = new CheckersPiece('red', 4, 1);
        const blackPiece = new CheckersPiece('black', 3, 2);
        game.board.clear();
        game.board.setPiece(4, 1, redPiece);
        game.board.setPiece(3, 2, blackPiece);
        // Make capture move
        game.selectPiece(4, 1);
        const success = game.makeMove(2, 3);
        test.expect(success).toBeTrue();
        test.expect(game.board.getPiece(4, 1)).toBeNull();
        test.expect(game.board.getPiece(3, 2)).toBeNull(); // Captured piece removed
        test.expect(game.board.getPiece(2, 3)).not.toBeNull(); // Piece moved
    });
    test.it('should detect win conditions', () => {
        const game = new CheckersGame();
        game.initialize();
        // Remove all black pieces except one
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = game.board.getPiece(row, col);
                if (piece && piece.player === 'black') {
                    game.board.removePiece(row, col);
                }
            }
        }
        game.checkGameEnd();
        test.expect(game.gameState).toBe('red-wins');
    });
    test.it('should handle promotions', () => {
        const game = new CheckersGame();
        const redPiece = new CheckersPiece('red', 1, 0);
        game.board.clear();
        game.board.setPiece(1, 0, redPiece);
        // Move piece to promotion square
        game.selectPiece(1, 0);
        game.makeMove(0, 1);
        const movedPiece = game.board.getPiece(0, 1);
        if (movedPiece) {
            test.expect(movedPiece.isKing).toBeTrue();
        }
    });
});
// Game Engine Tests
test.describe('GameEngine Base Class', () => {
    test.it('should initialize with correct default values', () => {
        const engine = new CheckersGame(); // Use concrete implementation
        test.expect(engine.currentPlayer).toBe('red');
        test.expect(engine.gameState).toBe('playing');
        test.expect(engine.moveHistory.length).toBe(0);
        test.expect(engine.selectedPiece).toBeNull();
        test.expect(engine.validMoves.length).toBe(0);
    });
    test.it('should switch turns correctly', () => {
        const engine = new CheckersGame(); // Use concrete implementation
        test.expect(engine.currentPlayer).toBe('red');
        engine.switchTurns();
        test.expect(engine.currentPlayer).toBe('black');
        engine.switchTurns();
        test.expect(engine.currentPlayer).toBe('red');
    });
});
// Run all tests function
export function runAllTests() {
    console.log('Running all tests...');
    test.renderResults();
    const totals = test.getTotalResults();
    console.log(`Tests completed: ${totals.passed} passed, ${totals.failed} failed`);
    if (totals.failed > 0) {
        console.warn('Some tests failed. Check the results above.');
    }
    else {
        console.log('All tests passed! ✅');
    }
}
if (typeof window !== 'undefined') {
    window.runAllTests = runAllTests;
}
// Auto-run tests when page loads
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(runAllTests, 100);
});
//# sourceMappingURL=tests.js.map