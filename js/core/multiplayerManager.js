/**
 * Multiplayer Manager for online chess games
 * Uses WebSocket connection for real online multiplayer
 */
class MultiplayerManager {
    constructor(game, eventHandlers) {
        this.game = game;
        this.eventHandlers = eventHandlers;
        this.isHost = false;
        this.isConnected = false;
        this.playerColor = null;
        this.roomCode = null;
        this.playerId = null;
        this.ws = null;
        this.remotePlayerName = 'Opponent';
        
        // WebSocket server configuration
        this.wsUrl = 'ws://localhost:3002'; // WebSocket server URL
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        this.reconnectInterval = null;
        
        this.setupEventListeners();
    }

    /**
     * Setup UI event listeners for multiplayer
     */
    setupEventListeners() {
        const copyRoomCodeBtn = document.getElementById('copy-room-code');
        const joinGameBtn = document.getElementById('join-game-btn');
        const closePanelBtn = document.getElementById('close-multiplayer-panel');
        const joinRoomCodeInput = document.getElementById('join-room-code');

        if (copyRoomCodeBtn) {
            copyRoomCodeBtn.addEventListener('click', () => this.copyRoomCode());
        }

        if (joinGameBtn) {
            joinGameBtn.addEventListener('click', () => this.joinGame());
        }

        if (closePanelBtn) {
            closePanelBtn.addEventListener('click', () => this.cancelMultiplayer());
        }

        if (joinRoomCodeInput) {
            joinRoomCodeInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.joinGame();
                }
            });
        }
    }

    /**
     * Connect to WebSocket server
     */
    async connectToServer() {
        return new Promise((resolve, reject) => {
            try {
                console.log('Connecting to WebSocket server:', this.wsUrl);
                this.ws = new WebSocket(this.wsUrl);
                
                this.ws.onopen = () => {
                    console.log('Connected to WebSocket server');
                    this.isConnected = true;
                    this.reconnectAttempts = 0;
                    resolve(true);
                };
                
                this.ws.onmessage = (event) => {
                    this.handleServerMessage(JSON.parse(event.data));
                };
                
                this.ws.onclose = (event) => {
                    console.log('WebSocket connection closed:', event.code, event.reason);
                    this.isConnected = false;
                    this.handleDisconnection();
                };
                
                this.ws.onerror = (error) => {
                    console.error('WebSocket error:', error);
                    this.isConnected = false;
                    reject(error);
                };
                
                // Timeout for connection
                setTimeout(() => {
                    if (!this.isConnected) {
                        reject(new Error('Connection timeout'));
                    }
                }, 5000);
                
            } catch (error) {
                console.error('Failed to create WebSocket connection:', error);
                reject(error);
            }
        });
    }

    /**
     * Handle messages from the server
     */
    handleServerMessage(message) {
        console.log('Received server message:', message.type, message);
        
        switch (message.type) {
            case 'roomCreated':
                this.handleRoomCreated(message);
                break;
            case 'roomJoined':
                this.handleRoomJoined(message);
                break;
            case 'playerJoined':
                this.handlePlayerJoined(message);
                break;
            case 'playerDisconnected':
                this.handlePlayerDisconnected(message);
                break;
            case 'gameStateUpdate':
                this.handleGameStateUpdate(message);
                break;
            case 'gameStateSync':
                this.handleGameStateSync(message);
                break;
            case 'error':
                this.handleServerError(message);
                break;
            default:
                console.log('Unknown server message type:', message.type);
        }
    }

    /**
     * Send message to server
     */
    sendMessage(message) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify(message));
            console.log('Sent message to server:', message.type, message);
        } else {
            console.error('WebSocket not connected, cannot send message:', message);
        }
    }

    /**
     * Host a multiplayer game
     */
    hostGame() {
        this.isHost = true;
        this.playerColor = 'white'; // Host plays as white
        
        this.showMultiplayerPanel('host');
        this.updateStatus('host-status', 'Connecting to server...');
        
        // Start hosting
        this.startHosting();
        
        console.log('Starting to host multiplayer game...');
    }

    /**
     * Start hosting a multiplayer game
     */
    async startHosting(playerName = 'Host Player') {
        try {
            console.log('Connecting to WebSocket server to host game...');
            
            // Connect to WebSocket server
            if (!await this.connectToServer()) {
                throw new Error('Failed to connect to server');
            }
            
            // Send create room request
            this.sendMessage({
                type: 'createRoom',
                playerName: playerName
            });
            
            this.updateStatus('host-status', 'Creating room...', 'info');
            return true;
            
        } catch (error) {
            console.error('Failed to start hosting:', error);
            this.updateStatus('host-status', 'Failed to connect to server. Make sure the server is running.', 'error');
            return false;
        }
    }

    /**
     * Handle room created response
     */
    handleRoomCreated(message) {
        this.roomCode = message.roomCode;
        this.playerId = message.playerId;
        this.playerColor = message.playerColor;
        
        document.getElementById('room-code').value = this.roomCode;
        this.updateStatus('host-status', `Room created! Waiting for opponent... Room Code: ${this.roomCode}`, 'connected');
        
        console.log(`Room created successfully: ${this.roomCode}`);
    }

    /**
     * Join a multiplayer game setup
     */
    joinGameSetup() {
        this.isHost = false;
        this.playerColor = 'black'; // Joiner plays as black
        this.showMultiplayerPanel('join');
        
        this.updateStatus('join-status', 'Enter room code to connect');
    }

    /**
     * Actually join the game with room code
     */
    async joinGame() {
        const roomCodeInput = document.getElementById('join-room-code');
        const roomCode = roomCodeInput.value.trim().toUpperCase();
        
        console.log('Attempting to join game with room code:', roomCode);
        
        if (!roomCode) {
            this.updateStatus('join-status', 'Please enter a room code', 'error');
            return;
        }

        this.updateStatus('join-status', 'Connecting to server...');
        
        try {
            // Connect to WebSocket server
            if (!await this.connectToServer()) {
                throw new Error('Failed to connect to server');
            }
            
            // Send join room request
            this.sendMessage({
                type: 'joinRoom',
                roomCode: roomCode,
                playerName: 'Joining Player'
            });
            
        } catch (error) {
            console.error('Failed to join game:', error);
            this.updateStatus('join-status', 'Failed to connect to server. Make sure the server is running.', 'error');
        }
    }

    /**
     * Handle room joined response
     */
    handleRoomJoined(message) {
        this.roomCode = message.roomCode;
        this.playerId = message.playerId;
        this.playerColor = message.playerColor;
        
        this.updateStatus('join-status', 'Connected! Starting game...', 'connected');
        
        setTimeout(() => {
            this.closePanel();
            this.startMultiplayerGame();
        }, 1500);
        
        console.log(`Successfully joined room: ${this.roomCode}`);
    }

    /**
     * Handle player joined notification
     */
    handlePlayerJoined(message) {
        if (this.isHost) {
            this.updateStatus('host-status', `Player joined! Starting game...`, 'connected');
            
            setTimeout(() => {
                this.closePanel();
                this.startMultiplayerGame();
            }, 1500);
        }
        
        console.log('Player joined the game:', message.playerName);
    }

    /**
     * Handle player disconnected
     */
    handlePlayerDisconnected(message) {
        console.log('Player disconnected:', message.playerId);
        this.showConnectionStatus('Player Disconnected', 'Your opponent has left the game.', 'error');
        
        // Reset to single player mode
        setTimeout(() => {
            this.disconnect();
            if (this.eventHandlers && this.eventHandlers.setGameMode) {
                this.eventHandlers.setGameMode('ai');
            }
        }, 3000);
    }

    /**
     * Handle game state updates from server
     */
    handleGameStateUpdate(message) {
        const gameState = message.gameState;
        console.log('Received game state update:', gameState);
        
        // Apply moves that we haven't processed yet
        if (gameState.moves && gameState.moves.length > 0) {
            const lastMove = gameState.moves[gameState.moves.length - 1];
            console.log('Processing last move from server:', lastMove);
            
            // Apply the move from server (server is source of truth)
            // This includes both our own moves (confirmed by server) and opponent moves
            this.applyServerMove(lastMove);
        }
        
        // Update current player indicator
        if (this.eventHandlers && this.eventHandlers.updateCurrentPlayerDisplay) {
            this.eventHandlers.updateCurrentPlayerDisplay(gameState.currentPlayer);
        }
    }

    /**
     * Handle game state sync response
     */
    handleGameStateSync(message) {
        console.log('Received game state sync:', message.gameState);
        // Handle full game state synchronization if needed
    }

    /**
     * Handle server errors
     */
    handleServerError(message) {
        console.error('Server error:', message.message);
        this.updateStatus(this.isHost ? 'host-status' : 'join-status', message.message, 'error');
    }

    /**
     * Apply an opponent's move to the local game
     */
    applyOpponentMove(move) {
        if (this.game && this.game.makeMove) {
            const success = this.game.makeMove(move.from, move.to);
            if (success) {
                console.log('Successfully applied opponent move');
                
                // Update the UI
                if (this.eventHandlers && this.eventHandlers.boardRenderer) {
                    this.eventHandlers.boardRenderer.render();
                }
                
                // Update current player display
                if (this.eventHandlers && this.eventHandlers.updateCurrentPlayerDisplay) {
                    this.eventHandlers.updateCurrentPlayerDisplay(this.game.currentPlayer);
                }
            } else {
                console.error('Failed to apply opponent move:', move);
            }
        }
    }

    /**
     * Apply a move from the server (could be our own move confirmed, or opponent's move)
     */
    applyServerMove(move) {
        console.log('Applying server move:', move);
        console.log('Move player:', move.player, 'My color:', this.playerColor);
        
        if (this.game && move.from && move.to) {
            // Select the piece at the from position
            this.game.selectPiece(move.from.row, move.from.col);
            console.log('Selected piece for server move:', this.game.selectedPiece);
            
            // Make the move
            const success = this.game.makeMove(move.to.row, move.to.col);
            console.log('Server move success:', success);
            
            if (success) {
                console.log('Successfully applied server move');
                
                // Update the UI with animation
                if (this.eventHandlers && this.eventHandlers.renderer) {
                    this.eventHandlers.renderer.animateMove(
                        move.from.row, move.from.col, 
                        move.to.row, move.to.col, 
                        () => {
                            if (this.eventHandlers.updateUI) {
                                this.eventHandlers.updateUI();
                            }
                        }
                    );
                } else {
                    // Fallback: just re-render the board
                    if (this.eventHandlers && this.eventHandlers.boardRenderer) {
                        this.eventHandlers.boardRenderer.render();
                    }
                }
            } else {
                console.error('Failed to apply server move:', move);
            }
        }
    }

    /**
     * Make a move in multiplayer game
     */
    makeMove(from, to, piece) {
        if (!this.isConnected || !this.playerId) {
            console.error('Not connected to multiplayer game');
            return false;
        }
        
        // Check if it's our turn
        if (this.game.currentPlayer !== this.playerColor) {
            console.log('Not your turn');
            return false;
        }
        
        // Send move to server
        this.sendMessage({
            type: 'makeMove',
            from: from,
            to: to,
            piece: piece
        });
        
        return true;
    }

    /**
     * Start the multiplayer game
     */
    startMultiplayerGame() {
        console.log('Starting multiplayer game...');
        
        if (this.eventHandlers && this.eventHandlers.startGame) {
            this.eventHandlers.startGame();
        }
        
        // Show player color announcement
        const colorMessage = this.playerColor === 'white' ? 'You are playing as White (you go first)' : 'You are playing as Black (opponent goes first)';
        this.showConnectionStatus('Game Started!', colorMessage, 'connected');
        
        // Hide the status after a few seconds
        setTimeout(() => {
            this.hideConnectionStatus();
        }, 3000);
    }

    /**
     * Handle disconnection and attempt to reconnect
     */
    handleDisconnection() {
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
            
            this.reconnectInterval = setTimeout(() => {
                this.connectToServer().catch(() => {
                    this.handleDisconnection();
                });
            }, 2000 * this.reconnectAttempts); // Exponential backoff
        } else {
            console.log('Max reconnection attempts reached');
            this.showConnectionStatus('Connection Lost', 'Unable to reconnect to server. Please refresh and try again.', 'error');
        }
    }

    /**
     * Disconnect from multiplayer
     */
    disconnect() {
        console.log('Disconnecting from multiplayer...');
        
        if (this.ws) {
            this.sendMessage({ type: 'disconnect' });
            this.ws.close();
            this.ws = null;
        }
        
        if (this.reconnectInterval) {
            clearTimeout(this.reconnectInterval);
            this.reconnectInterval = null;
        }
        
        this.isConnected = false;
        this.isHost = false;
        this.roomCode = null;
        this.playerId = null;
        this.playerColor = null;
        this.reconnectAttempts = 0;
        
        this.hideConnectionStatus();
        this.closePanel();
    }

    /**
     * Show multiplayer panel
     */
    showMultiplayerPanel(mode) {
        const panel = document.getElementById('multiplayer-panel');
        const hostSection = document.getElementById('multiplayer-host');
        const joinSection = document.getElementById('multiplayer-join');

        if (panel && hostSection && joinSection) {
            panel.style.display = 'flex';
            
            if (mode === 'host') {
                hostSection.style.display = 'block';
                joinSection.style.display = 'none';
            } else {
                hostSection.style.display = 'none';
                joinSection.style.display = 'block';
            }
        }
    }

    /**
     * Close multiplayer panel
     */
    closePanel() {
        const panel = document.getElementById('multiplayer-panel');
        if (panel) {
            panel.style.display = 'none';
        }
    }

    /**
     * Cancel multiplayer setup
     */
    cancelMultiplayer() {
        this.disconnect();
    }

    /**
     * Copy room code to clipboard
     */
    async copyRoomCode() {
        const roomCodeElement = document.getElementById('room-code');
        if (roomCodeElement && roomCodeElement.value) {
            try {
                await navigator.clipboard.writeText(roomCodeElement.value);
                
                // Show visual feedback
                const button = document.getElementById('copy-room-code');
                const originalText = button.textContent;
                button.textContent = 'Copied!';
                button.style.background = '#28a745';
                
                setTimeout(() => {
                    button.textContent = originalText;
                    button.style.background = '';
                }, 2000);
                
            } catch (error) {
                console.error('Failed to copy room code:', error);
                // Fallback: select the text
                roomCodeElement.select();
                roomCodeElement.setSelectionRange(0, 99999);
            }
        }
    }

    /**
     * Update status message
     */
    updateStatus(elementId, message, type = 'info') {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = message;
            element.className = `status-message ${type}`;
        }
    }

    /**
     * Show connection status modal
     */
    showConnectionStatus(title, message, type = 'info') {
        // Create or update status modal
        let modal = document.getElementById('connection-status-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'connection-status-modal';
            modal.className = 'connection-status-modal';
            document.body.appendChild(modal);
        }

        modal.innerHTML = `
            <div class="connection-status-content ${type}">
                <h3>${title}</h3>
                <p>${message}</p>
            </div>
        `;
        
        modal.style.display = 'flex';
    }

    /**
     * Hide connection status modal
     */
    hideConnectionStatus() {
        const modal = document.getElementById('connection-status-modal');
        if (modal) {
            modal.style.display = 'none';
        }
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MultiplayerManager;
}