/**
 * Unit Tests for Board Game
 */

// Simple test framework
class TestFramework {
    constructor() {
        this.results = [];
        this.currentSuite = null;
    }

    describe(suiteName, testFunction) {
        this.currentSuite = suiteName;
        const suiteResults = {
            name: suiteName,
            tests: [],
            passed: 0,
            failed: 0
        };
        
        this.results.push(suiteResults);
        
        try {
            testFunction();
        } catch (error) {
            this.it('Suite execution', () => {
                throw error;
            });
        }
    }

    it(testName, testFunction) {
        const suite = this.results[this.results.length - 1];
        const test = {
            name: testName,
            passed: false,
            error: null
        };

        try {
            testFunction();
            test.passed = true;
            suite.passed++;
        } catch (error) {
            test.passed = false;
            test.error = error.message || error;
            suite.failed++;
        }

        suite.tests.push(test);
    }

    expect(value) {
        const matchers = {
            toBe: (expected) => {
                if (value !== expected) {
                    throw new Error(`Expected ${expected}, but got ${value}`);
                }
            },
            toEqual: (expected) => {
                if (JSON.stringify(value) !== JSON.stringify(expected)) {
                    throw new Error(`Expected ${JSON.stringify(expected)}, but got ${JSON.stringify(value)}`);
                }
            },
            toBeTrue: () => {
                if (value !== true) {
                    throw new Error(`Expected true, but got ${value}`);
                }
            },
            toBeFalse: () => {
                if (value !== false) {
                    throw new Error(`Expected false, but got ${value}`);
                }
            },
            toBeNull: () => {
                if (value !== null) {
                    throw new Error(`Expected null, but got ${value}`);
                }
            },
            toBeGreaterThan: (expected) => {
                if (value <= expected) {
                    throw new Error(`Expected ${value} to be greater than ${expected}`);
                }
            },
            toBeLessThan: (expected) => {
                if (value >= expected) {
                    throw new Error(`Expected ${value} to be less than ${expected}`);
                }
            },
            toBeTruthy: () => {
                if (!value) {
                    throw new Error(`Expected ${value} to be truthy`);
                }
            },
            toBeFalsy: () => {
                if (value) {
                    throw new Error(`Expected ${value} to be falsy`);
                }
            },
            toContain: (expected) => {
                if (!value.includes(expected)) {
                    throw new Error(`Expected ${value} to contain ${expected}`);
                }
            }
        };

        // Add 'not' property for negated matchers
        matchers.not = {
            toBe: (expected) => {
                if (value === expected) {
                    throw new Error(`Expected not to be ${expected}, but got ${value}`);
                }
            },
            toEqual: (expected) => {
                if (JSON.stringify(value) === JSON.stringify(expected)) {
                    throw new Error(`Expected not to equal ${JSON.stringify(expected)}, but got ${JSON.stringify(value)}`);
                }
            },
            toBeTrue: () => {
                if (value === true) {
                    throw new Error(`Expected not to be true, but got ${value}`);
                }
            },
            toBeFalse: () => {
                if (value === false) {
                    throw new Error(`Expected not to be false, but got ${value}`);
                }
            },
            toBeNull: () => {
                if (value === null) {
                    throw new Error(`Expected not to be null, but got ${value}`);
                }
            },
            toBeGreaterThan: (expected) => {
                if (value > expected) {
                    throw new Error(`Expected ${value} not to be greater than ${expected}`);
                }
            },
            toContain: (expected) => {
                if (value.includes(expected)) {
                    throw new Error(`Expected ${value} not to contain ${expected}`);
                }
            }
        };

        return matchers;
    }

    renderResults() {
        const container = document.getElementById('test-results');
        container.innerHTML = '';

        this.results.forEach(suite => {
            const suiteDiv = document.createElement('div');
            suiteDiv.className = 'test-suite';
            
            const header = document.createElement('h2');
            header.textContent = suite.name;
            suiteDiv.appendChild(header);

            suite.tests.forEach(test => {
                const testDiv = document.createElement('div');
                testDiv.className = `test-result ${test.passed ? 'test-pass' : 'test-fail'}`;
                
                let content = `${test.passed ? '✓' : '✗'} ${test.name}`;
                if (!test.passed && test.error) {
                    content += ` - ${test.error}`;
                }
                
                testDiv.textContent = content;
                suiteDiv.appendChild(testDiv);
            });

            const summary = document.createElement('div');
            summary.className = 'test-result test-summary';
            summary.textContent = `${suite.passed} passed, ${suite.failed} failed`;
            suiteDiv.appendChild(summary);

            container.appendChild(suiteDiv);
        });
    }

    getTotalResults() {
        const totals = { passed: 0, failed: 0 };
        this.results.forEach(suite => {
            totals.passed += suite.passed;
            totals.failed += suite.failed;
        });
        return totals;
    }
}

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
                    test.expect(piece.player).toBe('black');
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
                    test.expect(piece.player).toBe('red');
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
        test.expect(game.selectedPiece.row).toBe(5);
        test.expect(game.selectedPiece.col).toBe(0);
        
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
        test.expect(movedPiece.isKing).toBeTrue();
    });
});

// Game Engine Tests
test.describe('GameEngine Base Class', () => {
    test.it('should initialize with correct default values', () => {
        const engine = new GameEngine();
        
        test.expect(engine.currentPlayer).toBe('red');
        test.expect(engine.gameState).toBe('playing');
        test.expect(engine.moveHistory.length).toBe(0);
        test.expect(engine.selectedPiece).toBeNull();
        test.expect(engine.validMoves.length).toBe(0);
    });

    test.it('should switch turns correctly', () => {
        const engine = new GameEngine();
        
        test.expect(engine.currentPlayer).toBe('red');
        engine.switchTurns();
        test.expect(engine.currentPlayer).toBe('black');
        engine.switchTurns();
        test.expect(engine.currentPlayer).toBe('red');
    });
});

// Chess Tests
test.describe('Chess Piece', () => {
    test.it('should create chess pieces with correct properties', () => {
        const pawn = new ChessPiece('white', 6, 0, 'pawn');
        
        test.expect(pawn.player).toBe('white');
        test.expect(pawn.row).toBe(6);
        test.expect(pawn.col).toBe(0);
        test.expect(pawn.pieceType).toBe('pawn');
        test.expect(pawn.getValue()).toBe(1);
    });

    test.it('should calculate piece values correctly', () => {
        test.expect(new ChessPiece('white', 0, 0, 'pawn').getValue()).toBe(1);
        test.expect(new ChessPiece('white', 0, 0, 'rook').getValue()).toBe(5);
        test.expect(new ChessPiece('white', 0, 0, 'knight').getValue()).toBe(3);
        test.expect(new ChessPiece('white', 0, 0, 'bishop').getValue()).toBe(3);
        test.expect(new ChessPiece('white', 0, 0, 'queen').getValue()).toBe(9);
        test.expect(new ChessPiece('white', 0, 0, 'king').getValue()).toBe(1000);
    });

    test.it('should generate valid pawn moves', () => {
        const board = new Board(8, 8);
        const pawn = new ChessPiece('white', 6, 4, 'pawn');
        board.setPiece(6, 4, pawn);
        
        const moves = pawn.getValidMoves(board);
        test.expect(moves.length).toBeGreaterThan(0);
        
        // Should include forward move
        const hasForwardMove = moves.some(move => move.row === 5 && move.col === 4);
        test.expect(hasForwardMove).toBeTrue();
    });

    test.it('should generate valid rook moves', () => {
        const board = new Board(8, 8);
        const rook = new ChessPiece('white', 0, 0, 'rook');
        board.setPiece(0, 0, rook);
        
        const moves = rook.getValidMoves(board);
        test.expect(moves.length).toBe(14); // 7 horizontal + 7 vertical moves
    });
});

test.describe('Chess Game', () => {
    test.it('should initialize with correct starting position', () => {
        const game = new ChessGame();
        game.initialize();
        
        // Check white pieces
        const whiteKing = game.board.getPiece(7, 4);
        test.expect(whiteKing).toBeTruthy();
        test.expect(whiteKing.pieceType).toBe('king');
        test.expect(whiteKing.player).toBe('white');
        
        // Check black pieces
        const blackKing = game.board.getPiece(0, 4);
        test.expect(blackKing).toBeTruthy();
        test.expect(blackKing.pieceType).toBe('king');
        test.expect(blackKing.player).toBe('black');
        
        // Check pawns
        const whitePawn = game.board.getPiece(6, 0);
        test.expect(whitePawn).toBeTruthy();
        test.expect(whitePawn.pieceType).toBe('pawn');
        
        const blackPawn = game.board.getPiece(1, 0);
        test.expect(blackPawn).toBeTruthy();
        test.expect(blackPawn.pieceType).toBe('pawn');
    });

    test.it('should allow valid pawn moves', () => {
        const game = new ChessGame();
        game.initialize();
        
        // White starts, move pawn
        const success = game.selectPiece(6, 4);
        test.expect(success).toBeTrue();
        
        const moveSuccess = game.makeMove(4, 4); // Two squares forward
        test.expect(moveSuccess).toBeTrue();
        
        const movedPiece = game.board.getPiece(4, 4);
        test.expect(movedPiece).toBeTruthy();
        test.expect(movedPiece.pieceType).toBe('pawn');
    });

    test.it('should detect check conditions', () => {
        const game = new ChessGame();
        game.board = new Board(8, 8);
        
        // Set up a simple check scenario
        const blackKing = new ChessPiece('black', 0, 4, 'king');
        const whiteRook = new ChessPiece('white', 0, 0, 'rook');
        
        game.board.setPiece(0, 4, blackKing);
        game.board.setPiece(0, 0, whiteRook);
        
        const inCheck = game.isInCheck('black');
        test.expect(inCheck).toBeTrue();
    });

    test.it('should handle castling rights', () => {
        const game = new ChessGame();
        game.initialize();
        
        // Initially should have all castling rights
        test.expect(game.castlingRights.white.kingside).toBeTrue();
        test.expect(game.castlingRights.white.queenside).toBeTrue();
        test.expect(game.castlingRights.black.kingside).toBeTrue();
        test.expect(game.castlingRights.black.queenside).toBeTrue();
    });
});

test.describe('Chess AI', () => {
    test.it('should create AI with correct difficulty settings', () => {
        const ai = new ChessAI('black', 'easy');
        
        test.expect(ai.player).toBe('black');
        test.expect(ai.difficulty).toBe('easy');
        test.expect(ai.maxDepth).toBe(2);
    });

    test.it('should find valid moves for AI', () => {
        const game = new ChessGame();
        game.initialize();
        game.currentPlayer = 'black'; // Set to AI's turn
        
        const ai = new ChessAI('black', 'easy');
        const move = ai.getBestMove(game);
        
        test.expect(move).toBeTruthy();
        test.expect(move.from).toBeTruthy();
        test.expect(move.to).toBeTruthy();
    });

    test.it('should evaluate positions correctly', () => {
        const game = new ChessGame();
        game.initialize();
        
        const ai = new ChessAI('white', 'normal');
        const score = ai.evaluatePosition(game);
        
        // Starting position should be roughly equal
        test.expect(Math.abs(score)).toBeLessThan(100);
    });
});

// Additional Chess Integration Tests
test.describe('Chess Game Integration', () => {
    test.it('should start with white player', () => {
        const game = new ChessGame();
        game.initialize();
        
        test.expect(game.currentPlayer).toBe('white');
    });

    test.it('should switch players after valid move', () => {
        const game = new ChessGame();
        game.initialize();
        
        test.expect(game.currentPlayer).toBe('white');
        
        // Make a valid pawn move
        game.selectPiece(6, 4);
        const success = game.makeMove(4, 4);
        
        test.expect(success).toBeTrue();
        test.expect(game.currentPlayer).toBe('black');
    });

    test.it('should have correct initial piece count', () => {
        const game = new ChessGame();
        game.initialize();
        
        const whitePieces = game.board.getPiecesForPlayer('white');
        const blackPieces = game.board.getPiecesForPlayer('black');
        
        test.expect(whitePieces.length).toBe(16);
        test.expect(blackPieces.length).toBe(16);
    });

    test.it('should validate piece movement', () => {
        const game = new ChessGame();
        game.initialize();
        
        // Valid pawn move
        const validSelection = game.selectPiece(6, 4);
        test.expect(validSelection).toBeTrue();
        test.expect(game.validMoves.length).toBeGreaterThan(0);
        
        // Invalid piece selection (empty square)
        const invalidSelection = game.selectPiece(4, 4);
        test.expect(invalidSelection).toBeFalse();
    });
});

// Castling Tests
test.describe('Chess Castling', () => {
    test.it('should allow kingside castling when conditions are met', () => {
        const game = new ChessGame();
        game.board.clear();
        
        // Set up castling position for white
        const whiteKing = new ChessPiece('white', 7, 4, 'king');
        const whiteRook = new ChessPiece('white', 7, 7, 'rook');
        
        game.board.setPiece(7, 4, whiteKing);
        game.board.setPiece(7, 7, whiteRook);
        game.currentPlayer = 'white';
        
        // King should have castling moves available
        const validMoves = game.getValidMovesForPiece(whiteKing);
        const castlingMove = validMoves.find(move => move.row === 7 && move.col === 6);
        
        test.expect(castlingMove).toBeTruthy();
    });

    test.it('should allow queenside castling when conditions are met', () => {
        const game = new ChessGame();
        game.board.clear();
        
        // Set up castling position for white
        const whiteKing = new ChessPiece('white', 7, 4, 'king');
        const whiteRook = new ChessPiece('white', 7, 0, 'rook');
        
        game.board.setPiece(7, 4, whiteKing);
        game.board.setPiece(7, 0, whiteRook);
        game.currentPlayer = 'white';
        
        // King should have castling moves available
        const validMoves = game.getValidMovesForPiece(whiteKing);
        const castlingMove = validMoves.find(move => move.row === 7 && move.col === 2);
        
        test.expect(castlingMove).toBeTruthy();
    });

    test.it('should not allow castling when king has moved', () => {
        const game = new ChessGame();
        game.board.clear();
        
        // Set up castling position but king has moved
        const whiteKing = new ChessPiece('white', 7, 4, 'king');
        const whiteRook = new ChessPiece('white', 7, 7, 'rook');
        whiteKing.markAsMoved(); // King has moved
        
        game.board.setPiece(7, 4, whiteKing);
        game.board.setPiece(7, 7, whiteRook);
        game.currentPlayer = 'white';
        
        // King should not have castling moves available
        const validMoves = game.getValidMovesForPiece(whiteKing);
        const castlingMove = validMoves.find(move => move.row === 7 && move.col === 6);
        
        test.expect(castlingMove).toBeFalsy();
    });

    test.it('should not allow castling when rook has moved', () => {
        const game = new ChessGame();
        game.board.clear();
        
        // Set up castling position but rook has moved
        const whiteKing = new ChessPiece('white', 7, 4, 'king');
        const whiteRook = new ChessPiece('white', 7, 7, 'rook');
        whiteRook.markAsMoved(); // Rook has moved
        
        game.board.setPiece(7, 4, whiteKing);
        game.board.setPiece(7, 7, whiteRook);
        game.currentPlayer = 'white';
        
        // King should not have castling moves available
        const validMoves = game.getValidMovesForPiece(whiteKing);
        const castlingMove = validMoves.find(move => move.row === 7 && move.col === 6);
        
        test.expect(castlingMove).toBeFalsy();
    });

    test.it('should not allow castling when path is blocked', () => {
        const game = new ChessGame();
        game.board.clear();
        
        // Set up castling position but path is blocked
        const whiteKing = new ChessPiece('white', 7, 4, 'king');
        const whiteRook = new ChessPiece('white', 7, 7, 'rook');
        const blockingPiece = new ChessPiece('white', 7, 5, 'bishop');
        
        game.board.setPiece(7, 4, whiteKing);
        game.board.setPiece(7, 7, whiteRook);
        game.board.setPiece(7, 5, blockingPiece); // Blocking piece
        game.currentPlayer = 'white';
        
        // King should not have castling moves available
        const validMoves = game.getValidMovesForPiece(whiteKing);
        const castlingMove = validMoves.find(move => move.row === 7 && move.col === 6);
        
        test.expect(castlingMove).toBeFalsy();
    });

    test.it('should execute castling move correctly', () => {
        const game = new ChessGame();
        game.board.clear();
        
        // Set up castling position
        const whiteKing = new ChessPiece('white', 7, 4, 'king');
        const whiteRook = new ChessPiece('white', 7, 7, 'rook');
        
        game.board.setPiece(7, 4, whiteKing);
        game.board.setPiece(7, 7, whiteRook);
        game.currentPlayer = 'white';
        
        // Execute castling
        const selectSuccess = game.selectPiece(7, 4);
        test.expect(selectSuccess).toBeTrue();
        
        const moveSuccess = game.makeMove(7, 6);
        test.expect(moveSuccess).toBeTrue();
        
        // Check final positions
        const kingFinalPos = game.board.getPiece(7, 6);
        const rookFinalPos = game.board.getPiece(7, 5);
        
        test.expect(kingFinalPos).toBeTruthy();
        test.expect(kingFinalPos.pieceType).toBe('king');
        test.expect(rookFinalPos).toBeTruthy();
        test.expect(rookFinalPos.pieceType).toBe('rook');
        
        // Original positions should be empty
        test.expect(game.board.getPiece(7, 4)).toBeFalsy();
        test.expect(game.board.getPiece(7, 7)).toBeFalsy();
    });
});

// En Passant Tests
test.suite('En Passant Tests', () => {
    test.test('En passant target set after pawn double move', () => {
        const game = new ChessGame();
        game.board.clear();
        
        // Place white pawn on starting position
        const whitePawn = new ChessPiece('white', 6, 4, 'pawn');
        game.board.setPiece(6, 4, whitePawn);
        game.currentPlayer = 'white';
        
        // Make double move
        const selectSuccess = game.selectPiece(6, 4);
        test.expect(selectSuccess).toBeTrue();
        
        const moveSuccess = game.makeMove(4, 4);
        test.expect(moveSuccess).toBeTrue();
        
        // En passant target should be set
        test.expect(game.enPassantTarget).toBeTruthy();
        test.expect(game.enPassantTarget.row).toBe(5);
        test.expect(game.enPassantTarget.col).toBe(4);
    });
    
    test.test('En passant capture by white pawn', () => {
        const game = new ChessGame();
        game.board.clear();
        
        // Set up en passant situation
        const whitePawn = new ChessPiece('white', 3, 4, 'pawn');
        const blackPawn = new ChessPiece('black', 3, 5, 'pawn');
        
        game.board.setPiece(3, 4, whitePawn);
        game.board.setPiece(3, 5, blackPawn);
        game.currentPlayer = 'white';
        
        // Set en passant target (as if black pawn just moved)
        game.enPassantTarget = { row: 2, col: 5 };
        
        // White pawn captures en passant
        const selectSuccess = game.selectPiece(3, 4);
        test.expect(selectSuccess).toBeTrue();
        
        const moveSuccess = game.makeMove(2, 5);
        test.expect(moveSuccess).toBeTrue();
        
        // White pawn should be at target position
        const capturingPawn = game.board.getPiece(2, 5);
        test.expect(capturingPawn).toBeTruthy();
        test.expect(capturingPawn.player).toBe('white');
        
        // Black pawn should be captured (removed from board)
        test.expect(game.board.getPiece(3, 5)).toBeFalsy();
        
        // Original white pawn position should be empty
        test.expect(game.board.getPiece(3, 4)).toBeFalsy();
    });
    
    test.test('En passant capture by black pawn', () => {
        const game = new ChessGame();
        game.board.clear();
        
        // Set up en passant situation
        const blackPawn = new ChessPiece('black', 4, 3, 'pawn');
        const whitePawn = new ChessPiece('white', 4, 2, 'pawn');
        
        game.board.setPiece(4, 3, blackPawn);
        game.board.setPiece(4, 2, whitePawn);
        game.currentPlayer = 'black';
        
        // Set en passant target (as if white pawn just moved)
        game.enPassantTarget = { row: 5, col: 2 };
        
        // Black pawn captures en passant
        const selectSuccess = game.selectPiece(4, 3);
        test.expect(selectSuccess).toBeTrue();
        
        const moveSuccess = game.makeMove(5, 2);
        test.expect(moveSuccess).toBeTrue();
        
        // Black pawn should be at target position
        const capturingPawn = game.board.getPiece(5, 2);
        test.expect(capturingPawn).toBeTruthy();
        test.expect(capturingPawn.player).toBe('black');
        
        // White pawn should be captured (removed from board)
        test.expect(game.board.getPiece(4, 2)).toBeFalsy();
        
        // Original black pawn position should be empty
        test.expect(game.board.getPiece(4, 3)).toBeFalsy();
    });
    
    test.test('En passant target reset after other moves', () => {
        const game = new ChessGame();
        game.board.clear();
        
        // Place pawns and set en passant target
        const whitePawn = new ChessPiece('white', 6, 4, 'pawn');
        const blackPawn = new ChessPiece('black', 1, 0, 'pawn');
        
        game.board.setPiece(6, 4, whitePawn);
        game.board.setPiece(1, 0, blackPawn);
        game.currentPlayer = 'white';
        
        // Make double move to set en passant target
        game.selectPiece(6, 4);
        game.makeMove(4, 4);
        
        // Verify en passant target is set
        test.expect(game.enPassantTarget).toBeTruthy();
        
        // Make another move (not en passant)
        game.selectPiece(1, 0);
        game.makeMove(2, 0);
        
        // En passant target should be reset
        test.expect(game.enPassantTarget).toBeFalsy();
    });
    
    test.test('En passant only available immediately after double move', () => {
        const game = new ChessGame();
        game.board.clear();
        
        // Set up position
        const whitePawn = new ChessPiece('white', 3, 4, 'pawn');
        const blackPawn = new ChessPiece('black', 3, 5, 'pawn');
        const blackKnight = new ChessPiece('black', 0, 1, 'knight');
        
        game.board.setPiece(3, 4, whitePawn);
        game.board.setPiece(3, 5, blackPawn);
        game.board.setPiece(0, 1, blackKnight);
        game.currentPlayer = 'white';
        
        // Set en passant target manually
        game.enPassantTarget = { row: 2, col: 5 };
        
        // Make a different move (not en passant)
        game.selectPiece(0, 1);
        game.makeMove(2, 2);
        
        // En passant target should be reset
        test.expect(game.enPassantTarget).toBeFalsy();
        
        // Now white pawn should not be able to capture en passant
        game.selectPiece(3, 4);
        const availableMoves = game.getValidMoves(3, 4);
        const enPassantMove = availableMoves.find(move => move.row === 2 && move.col === 5);
        test.expect(enPassantMove).toBeFalsy();
    });
    
    test.test('En passant move generation', () => {
        const game = new ChessGame();
        game.board.clear();
        
        // Set up en passant situation
        const whitePawn = new ChessPiece('white', 3, 4, 'pawn');
        const blackPawn = new ChessPiece('black', 3, 5, 'pawn');
        
        game.board.setPiece(3, 4, whitePawn);
        game.board.setPiece(3, 5, blackPawn);
        game.currentPlayer = 'white';
        
        // Set en passant target
        game.enPassantTarget = { row: 2, col: 5 };
        
        // Get valid moves for white pawn
        const validMoves = game.getValidMoves(3, 4);
        
        // Should include en passant capture
        const enPassantMove = validMoves.find(move => move.row === 2 && move.col === 5);
        test.expect(enPassantMove).toBeTruthy();
    });
});

// Threefold Repetition Tests
test.suite('Threefold Repetition Tests', () => {
    test.test('Position key generation includes all relevant factors', () => {
        const game = new ChessGame();
        game.initialize();
        
        // Generate initial position key
        const key1 = game.generatePositionKey();
        test.expect(typeof key1).toBe('string');
        test.expect(key1.length).toBeGreaterThan(0);
        
        // Make a move and verify key changes
        game.selectPiece(6, 4);
        game.makeMove(4, 4);
        
        const key2 = game.generatePositionKey();
        test.expect(key2).not.toBe(key1);
        
        // Different current player should produce different key
        test.expect(key2.includes('black')).toBeTrue();
    });
    
    test.test('Position recorded after each move', () => {
        const game = new ChessGame();
        game.initialize();
        
        // Should have initial position recorded
        test.expect(game.positionHistory.length).toBe(1);
        
        // Make a move
        game.selectPiece(6, 4);
        game.makeMove(4, 4);
        
        // Should have 2 positions now
        test.expect(game.positionHistory.length).toBe(2);
        
        // Make another move
        game.selectPiece(1, 4);
        game.makeMove(3, 4);
        
        // Should have 3 positions now
        test.expect(game.positionHistory.length).toBe(3);
    });
    
    test.test('Threefold repetition detected correctly', () => {
        const game = new ChessGame();
        game.board.clear();
        
        // Set up a simple position with just kings and a knight
        const whiteKing = new ChessPiece('white', 7, 4, 'king');
        const blackKing = new ChessPiece('black', 0, 4, 'king');
        const whiteKnight = new ChessPiece('white', 7, 1, 'knight');
        
        game.board.setPiece(7, 4, whiteKing);
        game.board.setPiece(0, 4, blackKing);
        game.board.setPiece(7, 1, whiteKnight);
        
        game.currentPlayer = 'white';
        game.castlingRights = {
            white: { kingside: false, queenside: false },
            black: { kingside: false, queenside: false }
        };
        game.enPassantTarget = null;
        
        // Record initial position
        game.recordPosition();
        
        // Should not be threefold repetition yet
        test.expect(game.isThreefoldRepetition()).toBeFalse();
        
        // Make moves that will repeat the position
        // Knight: b1 -> c3 -> b1 -> c3 -> b1
        
        // Move 1: Knight b1 to c3
        game.selectPiece(7, 1);
        game.makeMove(5, 2);
        test.expect(game.isThreefoldRepetition()).toBeFalse();
        
        // Move 2: Black king moves (any move)
        game.currentPlayer = 'black';
        game.selectPiece(0, 4);
        game.makeMove(0, 5);
        test.expect(game.isThreefoldRepetition()).toBeFalse();
        
        // Move 3: Knight c3 back to b1
        game.currentPlayer = 'white';
        game.selectPiece(5, 2);
        game.makeMove(7, 1);
        test.expect(game.isThreefoldRepetition()).toBeFalse();
        
        // Move 4: Black king back
        game.currentPlayer = 'black';
        game.selectPiece(0, 5);
        game.makeMove(0, 4);
        test.expect(game.isThreefoldRepetition()).toBeFalse();
        
        // Move 5: Knight b1 to c3 again
        game.currentPlayer = 'white';
        game.selectPiece(7, 1);
        game.makeMove(5, 2);
        test.expect(game.isThreefoldRepetition()).toBeFalse();
        
        // Move 6: Black king moves
        game.currentPlayer = 'black';
        game.selectPiece(0, 4);
        game.makeMove(0, 5);
        test.expect(game.isThreefoldRepetition()).toBeFalse();
        
        // Move 7: Knight c3 back to b1 (third repetition)
        game.currentPlayer = 'white';
        game.selectPiece(5, 2);
        game.makeMove(7, 1);
        
        // This should trigger threefold repetition
        test.expect(game.isThreefoldRepetition()).toBeTrue();
        test.expect(game.gameState).toBe('draw');
    });
    
    test.test('Threefold repetition only counts identical positions', () => {
        const game = new ChessGame();
        game.board.clear();
        
        // Set up position
        const whiteKing = new ChessPiece('white', 7, 4, 'king');
        const blackKing = new ChessPiece('black', 0, 4, 'king');
        const whiteRook = new ChessPiece('white', 7, 0, 'rook');
        
        game.board.setPiece(7, 4, whiteKing);
        game.board.setPiece(0, 4, blackKing);
        game.board.setPiece(7, 0, whiteRook);
        
        game.currentPlayer = 'white';
        game.castlingRights = {
            white: { kingside: false, queenside: true },
            black: { kingside: false, queenside: false }
        };
        
        game.recordPosition();
        const key1 = game.generatePositionKey();
        
        // Move rook and change castling rights
        game.board.movePiece(7, 0, 6, 0);
        game.castlingRights.white.queenside = false;
        
        const key2 = game.generatePositionKey();
        test.expect(key1).not.toBe(key2);
        
        // Move rook back to same position but castling rights changed
        game.board.movePiece(6, 0, 7, 0);
        
        const key3 = game.generatePositionKey();
        test.expect(key1).not.toBe(key3); // Should be different due to castling rights
    });
    
    test.test('En passant target affects position key', () => {
        const game = new ChessGame();
        game.board.clear();
        
        // Set up position with pawns
        const whitePawn = new ChessPiece('white', 6, 4, 'pawn');
        const blackKing = new ChessPiece('black', 0, 4, 'king');
        const whiteKing = new ChessPiece('white', 7, 4, 'king');
        
        game.board.setPiece(6, 4, whitePawn);
        game.board.setPiece(0, 4, blackKing);
        game.board.setPiece(7, 4, whiteKing);
        
        game.currentPlayer = 'white';
        game.enPassantTarget = null;
        
        const key1 = game.generatePositionKey();
        
        // Set en passant target
        game.enPassantTarget = { row: 5, col: 4 };
        
        const key2 = game.generatePositionKey();
        test.expect(key1).not.toBe(key2);
    });
});

// Run all tests function
function runAllTests() {
    console.log('Running all tests...');
    test.renderResults();
    
    const totals = test.getTotalResults();
    console.log(`Tests completed: ${totals.passed} passed, ${totals.failed} failed`);
    
    if (totals.failed > 0) {
        console.warn('Some tests failed. Check the results above.');
    } else {
        console.log('All tests passed! ✅');
    }
}

// Auto-run tests when page loads
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(runAllTests, 100);
});