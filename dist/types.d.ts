/**
 * Type definitions for the Board Game application
 */
export type Player = 'red' | 'black';
export type GameState = 'playing' | 'red-wins' | 'black-wins' | 'draw';
export interface Position {
    row: number;
    col: number;
}
export interface Move extends Position {
    type: 'move' | 'capture';
    capturedPiece?: CapturedPiece;
}
export interface CapturedPiece {
    row: number;
    col: number;
    piece: IPiece;
}
export interface MoveHistory {
    from: Position;
    to: Position;
    piece: IPiece;
    captured?: IPiece;
    timestamp: number;
}
export interface GameStats {
    redPieces: number;
    blackPieces: number;
    redKings: number;
    blackKings: number;
    totalMoves: number;
    currentPlayer: Player;
    gameState: GameState;
}
export interface SelectedPiece {
    row: number;
    col: number;
    piece: IPiece;
}
export interface IGameState {
    board: IBoard;
    currentPlayer: Player;
    gameState: GameState;
    selectedPiece: SelectedPiece | null;
    validMoves: Move[];
    mustCapture: boolean;
    moveCount: number;
}
export interface MoveValidation {
    valid: boolean;
    reason?: string;
}
export interface Hint {
    from: Position;
    to: Move;
    type: 'move' | 'capture';
}
export interface DragState {
    isDragging: boolean;
    draggedPiece: IPiece | null;
    dragStartPos: Position | null;
}
export interface IBoard {
    width: number;
    height: number;
    squares: (IPiece | null)[][];
    initializeBoard(): (IPiece | null)[][];
    isValidPosition(row: number, col: number): boolean;
    getPiece(row: number, col: number): IPiece | null;
    setPiece(row: number, col: number, piece: IPiece | null): boolean;
    movePiece(fromRow: number, fromCol: number, toRow: number, toCol: number): boolean;
    removePiece(row: number, col: number): IPiece | null;
    getPiecesForPlayer(player: Player): IPiece[];
    getAllPieces(): IPiece[];
    clone(): IBoard;
    clear(): void;
    toString(): string;
}
export interface IPiece {
    player: Player;
    row: number;
    col: number;
    type: string;
    isKing: boolean;
    getValidMoves(board: IBoard): Move[];
    getValidCaptures(board: IBoard): Move[];
    isValidMove(board: IBoard, toRow: number, toCol: number): boolean;
    isValidCapture(board: IBoard, toRow: number, toCol: number): boolean;
    promote(): void;
    canPromote(board: IBoard): boolean;
    clone(): IPiece;
    toString(): string;
    equals(other: IPiece | null): boolean;
    getOpponent(): Player;
}
export interface IGameEngine {
    board: IBoard;
    currentPlayer: Player;
    gameState: GameState;
    moveHistory: MoveHistory[];
    selectedPiece: SelectedPiece | null;
    validMoves: Move[];
    mustCapture: boolean;
    initialize(): void;
    setupBoard(): void;
    selectPiece(row: number, col: number): boolean;
    makeMove(toRow: number, toCol: number): boolean;
    executeMove(fromRow: number, fromCol: number, toRow: number, toCol: number): {
        success: boolean;
        captured?: IPiece;
        isCapture: boolean;
    };
    handleCapture(fromRow: number, fromCol: number, toRow: number, toCol: number): IPiece | null;
    isCapture(fromRow: number, fromCol: number, toRow: number, toCol: number): boolean;
    isValidMove(fromRow: number, fromCol: number, toRow: number, toCol: number): boolean;
    getValidMovesForPiece(piece: IPiece): Move[];
    switchTurns(): void;
    checkGameEnd(): void;
    undoMove(): boolean;
    getGameState(): IGameState;
}
export interface Direction {
    row: number;
    col: number;
}
export type MouseEventHandler = (event: MouseEvent) => void;
export type TouchEventHandler = (event: TouchEvent) => void;
export type ClickEventHandler = (event: MouseEvent) => void;
export type AnimationCallback = () => void;
export interface TestResult {
    name: string;
    passed: boolean;
    error: string | null;
}
export interface TestSuite {
    name: string;
    tests: TestResult[];
    passed: number;
    failed: number;
}
export interface IExpectation {
    toBe(expected: any): void;
    toEqual(expected: any): void;
    toBeTrue(): void;
    toBeFalse(): void;
    toBeNull(): void;
    toBeGreaterThan(expected: number): void;
    toContain(expected: any): void;
    not: IExpectation;
}
