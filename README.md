# Board Game - Checkers & Chess

A complete modular turn-based board game implementation featuring both Checkers and Chess with AI opponents, built on an extensible architecture.

## Features

### Game Implementations ✅
- **Complete Checkers**
  - Legal move validation with mandatory captures
  - Piece jumps and multiple captures
  - King promotions and enhanced movement
  - Win/lose detection and game state management

- **Complete Chess** 🆕
  - All piece types with proper movement patterns
  - Special moves: castling, en passant, pawn promotion
  - Check and checkmate detection
  - Advanced rules: threefold repetition, fifty-move rule

### AI Opponents ✅
- **Three Difficulty Levels** for both games
  - Easy: Random moves with tactical preference
  - Normal: Strategic play with 3-move lookahead
  - Hard: Advanced strategy with 4-move depth
- **Minimax Algorithm** with alpha-beta pruning
- **Timeout Protection** to prevent AI freezing

### Advanced Features ✅
- **Per-Move Hints** with strategic suggestions
- **Move History** with PGN export and statistics
- **Solo Play Mode** against AI opponents
- **Icon-Based UI** with tooltips and modern design
- **Drag & Drop** with full mouse and touch support

### Architecture ✅
- **Modular Design** for easy game extension
- **Reusable Components** (Board, Piece, GameEngine)
- **Type Safety** with TypeScript integration
- **Comprehensive Testing** with 90+ unit tests

## Getting Started

### Prerequisites

- Modern web browser with JavaScript support
- Python 3.x (for local development server)

### Running the Game

1. **Start the development server:**
   ```bash
   python -m http.server 8000
   ```
   Or use the VS Code task: `Ctrl+Shift+P` → "Tasks: Run Task" → "Serve Board Game"

2. **Open the game:**
   Navigate to `http://localhost:8000` in your web browser

3. **Run tests:**
   Navigate to `http://localhost:8000/tests/test-runner.html`

## How to Play Checkers

### Basic Rules
- Red player starts first
- Pieces move diagonally on dark squares only
- Regular pieces can only move forward
- Capture opponent pieces by jumping over them
- Captured pieces are removed from the board

### Advanced Rules
- **Mandatory Captures**: If you can capture, you must capture
- **Multiple Captures**: Continue capturing if possible in the same turn
- **King Promotion**: Pieces become kings when reaching the opposite end
- **King Movement**: Kings can move and capture in all diagonal directions

### Winning
- Capture all opponent pieces, OR
- Block all opponent moves

## Game Controls

- **Click to select** a piece, then click destination square
- **Drag and drop** pieces to move them
- **New Game** button to restart
- **Undo** button to reverse last move
- **Game Type** selector (Checkers or Chess)
- **AI Difficulty** selector (Easy/Normal/Hard)
- **Hint System** for strategic move suggestions
- **Move History** with export and analysis

## Project Structure

```
AIHack/
├── index.html              # Main game page
├── styles/
│   └── main.css            # Game styling
├── js/
│   ├── app.js              # Main application entry
│   ├── core/               # Core game engine
│   │   ├── board.js        # Board management
│   │   ├── piece.js        # Base piece class
│   │   └── gameEngine.js   # Game logic engine
│   ├── games/              # Game implementations
│   │   ├── checkers/       # Checkers-specific code
│   │   │   ├── checkersGame.js    # Checkers game logic
│   │   │   └── checkersPiece.js   # Checkers piece logic
│   │   └── chess/          # Chess-specific code
│   │       ├── chessGame.js       # Chess game logic
│   │       └── chessPiece.js      # Chess piece logic
│   ├── ai/                 # AI implementations
│   │   ├── checkersAI.js   # Checkers AI opponent
│   │   └── chessAI.js      # Chess AI opponent
│   └── ui/                 # User interface
│       ├── boardRenderer.js       # Board display
│       └── eventHandlers.js       # User interactions
└── tests/
    ├── test-runner.html    # Test interface
    └── tests.js            # Unit tests
```

## Architecture Design

### Core Components

1. **Board Class**: Manages the 8x8 game board state
2. **Piece Class**: Base class for all game pieces
3. **GameEngine Class**: Core game logic and rule enforcement
4. **BoardRenderer Class**: Handles visual display and animations
5. **EventHandlers Class**: Manages user input and interactions

### Game-Specific Extensions

- **CheckersGame**: Extends GameEngine with checkers-specific rules
- **CheckersPiece**: Extends Piece with checkers movement patterns
- **ChessGame**: Extends GameEngine with full chess rule implementation
- **ChessPiece**: Extends Piece with all six chess piece types

### Adding New Games

To add a new game (like Chess):

1. Create `js/games/chess/chessGame.js` extending `GameEngine`
2. Create piece classes extending `Piece` (e.g., `chessPawn.js`, `chessKnight.js`)
3. Implement game-specific logic:
   - `setupBoard()`: Initial piece placement
   - `handleCapture()`: Capture mechanics
   - `checkGameEnd()`: Win/lose conditions
4. Update `app.js` to support the new game type

## Development

### Running Tests

Tests are located in the `tests/` directory and can be run by opening `tests/test-runner.html` in a browser.

Test coverage includes:
- Board state management
- Piece movement validation
- Game rule enforcement
- Win/lose detection
- Move history and undo

### Code Style

- ES6+ JavaScript features
- Modular class-based architecture
- Comprehensive commenting
- Consistent naming conventions

## How to Play Chess

### Basic Rules
- White player starts first
- Each piece type has unique movement patterns
- Capture opponent pieces by moving to their square
- Protect your king from check

### Special Moves
- **Castling**: King and rook move simultaneously for safety
- **En Passant**: Special pawn capture of opponent's double-moved pawn
- **Pawn Promotion**: Pawns reaching the end become queens

### Winning
- **Checkmate**: Opponent's king is in check with no escape
- **Stalemate**: Results in a draw when no legal moves available
- **Draw Conditions**: Threefold repetition, fifty-move rule

## Future Enhancements

- **Additional Games**
  - Other classic board games (Othello, Connect Four)
  - Chess variants (Fischer Random, King of the Hill)

- **Advanced Features**
  - Online multiplayer with WebSocket
  - Tournament mode and ELO ratings
  - Opening book and endgame tablebase
  - Position analysis and move evaluation

- **UI Improvements**
  - Sound effects and animations
  - Multiple themes and board styles
  - Mobile optimization and touch gestures
  - Game notation display (algebraic notation)

## Browser Compatibility

- Chrome 70+
- Firefox 65+
- Safari 12+
- Edge 79+

## License

This project is open source and available under the MIT License.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Add tests for new functionality
4. Ensure all tests pass
5. Submit a pull request

---

**Enjoy playing Checkers and Chess!** 🔴⚫♔♛

## Quick Start

1. **Play Now**: Open http://localhost:8000 (with server running)
2. **Select Game**: Choose Checkers or Chess from the dropdown
3. **Choose Mode**: Play against another human or AI opponent
4. **Get Help**: Use the hint button for strategic suggestions
5. **Review**: Check move history and export games

## Additional Documentation

- [Chess Implementation Guide](CHESS_IMPLEMENTATION.md) - Detailed technical documentation
- [Test Runner](tests/test-runner.html) - Interactive test suite
- [Project Structure](CHESS_IMPLEMENTATION.md#core-components) - Architecture overview