const WebSocket = require('ws');
const express = require('express');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;
const WS_PORT = process.env.WS_PORT || 3002;

// Serve static files from the parent directory (the game files)
app.use(express.static(path.join(__dirname, '..')));

// Game rooms storage
const gameRooms = new Map();

// Player connections
const playerConnections = new Map();

class GameRoom {
    constructor(roomCode, hostPlayerId) {
        this.roomCode = roomCode;
        this.hostPlayerId = hostPlayerId;
        this.players = new Map();
        this.gameState = {
            board: null,
            currentPlayer: 'white',
            moves: [],
            gameStatus: 'waiting', // waiting, active, finished
            lastMoveTime: Date.now()
        };
        this.maxPlayers = 2;
    }

    addPlayer(playerId, playerName, connection) {
        if (this.players.size >= this.maxPlayers) {
            return false;
        }

        const playerColor = this.players.size === 0 ? 'white' : 'black';
        const player = {
            id: playerId,
            name: playerName,
            color: playerColor,
            connection: connection,
            isHost: playerId === this.hostPlayerId
        };

        this.players.set(playerId, player);
        
        // If we have 2 players, start the game
        if (this.players.size === 2) {
            this.gameState.gameStatus = 'active';
        }

        return player;
    }

    removePlayer(playerId) {
        const removed = this.players.delete(playerId);
        if (removed && this.players.size < 2) {
            this.gameState.gameStatus = 'waiting';
        }
        return removed;
    }

    broadcastToPlayers(message, excludePlayerId = null) {
        this.players.forEach((player, playerId) => {
            if (playerId !== excludePlayerId && player.connection.readyState === WebSocket.OPEN) {
                player.connection.send(JSON.stringify(message));
            }
        });
    }

    updateGameState(newState) {
        this.gameState = { ...this.gameState, ...newState };
        this.gameState.lastMoveTime = Date.now();
        
        // Broadcast updated game state to all players
        this.broadcastToPlayers({
            type: 'gameStateUpdate',
            gameState: this.gameState
        });
    }
}

// Create WebSocket server
const wss = new WebSocket.Server({ port: WS_PORT });

console.log(`WebSocket server started on ws://localhost:${WS_PORT}`);

wss.on('connection', (ws) => {
    let playerId = null;
    let currentRoom = null;

    ws.on('message', (data) => {
        try {
            const message = JSON.parse(data.toString());
            console.log('Received message:', message.type, message);

            switch (message.type) {
                case 'createRoom':
                    handleCreateRoom(ws, message);
                    break;
                case 'joinRoom':
                    handleJoinRoom(ws, message);
                    break;
                case 'makeMove':
                    handleMakeMove(ws, message);
                    break;
                case 'syncGameState':
                    handleSyncGameState(ws, message);
                    break;
                case 'disconnect':
                    handleDisconnect(ws);
                    break;
                default:
                    console.log('Unknown message type:', message.type);
            }
        } catch (error) {
            console.error('Error parsing message:', error);
            ws.send(JSON.stringify({
                type: 'error',
                message: 'Invalid message format'
            }));
        }
    });

    ws.on('close', () => {
        handleDisconnect(ws);
    });

    function handleCreateRoom(ws, message) {
        playerId = uuidv4();
        const roomCode = generateRoomCode();
        const playerName = message.playerName || 'Host Player';

        const room = new GameRoom(roomCode, playerId);
        const player = room.addPlayer(playerId, playerName, ws);

        gameRooms.set(roomCode, room);
        playerConnections.set(playerId, { ws, roomCode, player });
        currentRoom = room;

        ws.send(JSON.stringify({
            type: 'roomCreated',
            roomCode: roomCode,
            playerId: playerId,
            playerColor: player.color,
            gameState: room.gameState
        }));

        console.log(`Room ${roomCode} created by player ${playerId}`);
    }

    function handleJoinRoom(ws, message) {
        const roomCode = message.roomCode;
        const playerName = message.playerName || 'Joining Player';
        const room = gameRooms.get(roomCode);

        if (!room) {
            ws.send(JSON.stringify({
                type: 'error',
                message: 'Room not found'
            }));
            return;
        }

        playerId = uuidv4();
        const player = room.addPlayer(playerId, playerName, ws);

        if (!player) {
            ws.send(JSON.stringify({
                type: 'error',
                message: 'Room is full'
            }));
            return;
        }

        playerConnections.set(playerId, { ws, roomCode, player });
        currentRoom = room;

        // Notify joining player
        ws.send(JSON.stringify({
            type: 'roomJoined',
            roomCode: roomCode,
            playerId: playerId,
            playerColor: player.color,
            gameState: room.gameState
        }));

        // Notify other players
        room.broadcastToPlayers({
            type: 'playerJoined',
            playerName: playerName,
            playerColor: player.color,
            playersCount: room.players.size
        }, playerId);

        console.log(`Player ${playerId} joined room ${roomCode}`);
    }

    function handleMakeMove(ws, message) {
        if (!playerId || !currentRoom) {
            ws.send(JSON.stringify({
                type: 'error',
                message: 'Not in a game room'
            }));
            return;
        }

        const player = currentRoom.players.get(playerId);
        if (!player) {
            ws.send(JSON.stringify({
                type: 'error',
                message: 'Player not found in room'
            }));
            return;
        }

        // Validate it's the player's turn
        if (player.color !== currentRoom.gameState.currentPlayer) {
            ws.send(JSON.stringify({
                type: 'error',
                message: 'Not your turn'
            }));
            return;
        }

        // Add the move to game state
        const move = {
            from: message.from,
            to: message.to,
            piece: message.piece,
            player: player.color,
            timestamp: Date.now()
        };

        currentRoom.gameState.moves.push(move);
        currentRoom.gameState.currentPlayer = player.color === 'white' ? 'black' : 'white';

        // Update and broadcast game state
        currentRoom.updateGameState({
            moves: currentRoom.gameState.moves,
            currentPlayer: currentRoom.gameState.currentPlayer
        });

        console.log(`Move made in room ${currentRoom.roomCode}: ${JSON.stringify(move)}`);
    }

    function handleSyncGameState(ws, message) {
        if (!playerId || !currentRoom) {
            ws.send(JSON.stringify({
                type: 'error',
                message: 'Not in a game room'
            }));
            return;
        }

        ws.send(JSON.stringify({
            type: 'gameStateSync',
            gameState: currentRoom.gameState
        }));
    }

    function handleDisconnect(ws) {
        if (playerId && currentRoom) {
            currentRoom.removePlayer(playerId);
            
            // Notify other players
            currentRoom.broadcastToPlayers({
                type: 'playerDisconnected',
                playerId: playerId,
                playersCount: currentRoom.players.size
            });

            // Clean up empty rooms
            if (currentRoom.players.size === 0) {
                gameRooms.delete(currentRoom.roomCode);
                console.log(`Room ${currentRoom.roomCode} deleted (empty)`);
            }

            playerConnections.delete(playerId);
            console.log(`Player ${playerId} disconnected from room ${currentRoom.roomCode}`);
        }
    }
});

function generateRoomCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

// Start HTTP server for serving the game files
app.listen(PORT, () => {
    console.log(`HTTP server started on http://localhost:${PORT}`);
    console.log(`Game available at: http://localhost:${PORT}`);
    console.log(`WebSocket server running on ws://localhost:${WS_PORT}`);
});

// Handle server shutdown gracefully
process.on('SIGTERM', () => {
    console.log('Server shutting down...');
    wss.close(() => {
        process.exit(0);
    });
});