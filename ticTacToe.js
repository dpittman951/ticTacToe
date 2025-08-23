function Gameboard() {
    const rows = 3;
    const columns = 3;
    const board = [];
    for(let i = 0; i < rows; i++){//grabs the board and adds cells to rows by columns
        board[i] = [];
        for(let j = 0; j < columns; j++){
            board[i].push(Cell())
        }
    }

    const getBoard = () => board;

    let lastMove = null;

    const placeXOrO = (row, column, player) =>{
        const cell = board[row][column];
        const currentValue = cell.getValue();
        if(currentValue === 0){
            cell.setValue(player);
            // lastMove = {row, column, player};
            return true;
        }
        // if(lastMove && lastMove.player === player && lastMove.row === row && lastMove.column === column){
        //     cell.setValue(0);
        //     lastMove = null;
        //     return true;
        // }
        return false;
    };

    const printBoard = () => {
        const boardWithCellValues = board.map((row) => row.map((cell) => cell.getValue()))
        console.log(boardWithCellValues);
    };
    return {getBoard, placeXOrO, printBoard};
}
    
function Cell(){//cell creation
    let value = 0;
    const setValue = (player) => {
        value = player;
    };
    const getValue = () => value;
    return{setValue, getValue};
}
    


function GameController(playerOneName = "Player One", playerTwoName = "Player Two"){
    const board = Gameboard();
    const players = [
        {
            name:playerOneName, 
            piece: "x"
        },
        {
            name:playerTwoName,
            piece: "o"
        }
    ];

    let activePlayer = players[0];
    let gameOver = false;
    
    const switchPlayerTurn = () => {
        activePlayer = activePlayer === players[0] ? players[1]: players[0];
    };

    const getActivePlayer = () => activePlayer;

    const setPlayerNames = (name1, name2) =>{
        players[0].name = name1 || "Player One";
        players[1].name = name2 || "Player Two";
    };

    const printNewRound = () =>{
        board.printBoard();
        console.log(`${getActivePlayer().name}'s turn.`)
    };

    const winningCombos = [
        //Rows
        [[0,0],[0,1],[0,2]],//Top Row
        [[1,0],[1,1],[1,2]],//Middle Row
        [[2,0],[2,1],[2,2]],//Bottom Row
        //Columns
        [[0,0],[1,0],[2,0]],//first columm
        [[0,1],[1,1],[2,1]],//middle column
        [[0,2],[1,2],[2,2]],//last column
        //Diagonals
        [[0,0],[1,1],[2,2]],//top left to bottom right
        [[0,2],[1,1],[2,0]]//top right to bottom left
    ];

    const checkWinner = (board) =>{
        for(let combo of winningCombos){
            const[a,b,c] = combo.map(([r, c]) => board[r][c].getValue());
            if(a !== 0 && a === b && a === c){
                return a;
            }
        }
        return null;
    }

    const getPlayerByPiece = (piece) => players.find(player => player.piece === piece);

    const playRound = (row, column) =>{
        if(gameOver)return;

        console.log(`Placing ${getActivePlayer().name}'s piece into row ${row}, column ${column}...`);
        const success = board.placeXOrO(row, column, getActivePlayer().piece);
        if(!success){
        console.log('Cell already taken, try another!');
        return;
        }

        const winner = checkWinner(board.getBoard());
        if(winner){
            const winningPlayer = getPlayerByPiece(getActivePlayer().piece);
            console.log(`${winningPlayer.name} wins!`);
            gameOver = true;
            return;
        }

        const allFilled = board.getBoard().every(row => row.every(cell => cell.getValue() !== 0));
        if(allFilled){
            console.log("It's a draw!");
            gameOver = true;
            return;
        }

        //Switch player turn
        switchPlayerTurn();
        printNewRound();
    };
    const getWinner = () =>{
        const piece = checkWinner(board.getBoard());
        return piece ? getPlayerByPiece(piece) : null;
    };

    const isGameOver = () => gameOver;

    const resetGame = () =>{
        board.getBoard().forEach(row => row.forEach(cell => cell.setValue(0)));
        gameOver = false;
        activePlayer = players[0];
        printNewRound();
    };

    //Intial play game message
    printNewRound();

    return{playRound, getActivePlayer, getBoard: board.getBoard, isGameOver, getWinner, resetGame, setPlayerNames};
}

function ScreenController(){
    const game = GameController();
    const playerTurnDiv = document.querySelector('.turn');
    const boardDiv = document.querySelector('.board');
    const newGameButton = document.querySelector('.new-game');
    const startGameButton = document.querySelector('.start-game');
    const player1Input = document.getElementById('player1');
    const player2Input = document.getElementById('player2');


    const updateScreen = () =>{
        boardDiv.textContent = "";//clear board

        //get the newest version of the board and player turn
        const board = game.getBoard();
        const activePlayer = game.getActivePlayer();

        //Display player turn
        if(game.isGameOver()){
            const winner = game.getWinner();
            playerTurnDiv.textContent = winner ? `${winner.name} wins!`: `It's a draw`;
        }else{
            playerTurnDiv.textContent =  `${activePlayer.name}'s turn...`
        }

        //Render board
        board.forEach((row , rowIndex)=>{
            row.forEach((cell, colIndex) =>{
                //Anything clickable should be a button
                const cellButton = document.createElement("button");
                cellButton.classList.add("cell");
                //cretae a data attribute to identify the column
                //This makes it easier to pass into our playRound function
                cellButton.dataset.row = rowIndex;
                cellButton.dataset.column = colIndex;
                cellButton.textContent = cell.getValue() === 0 ? "": cell.getValue();
                if(game.isGameOver()){
                    cellButton.disabled = true;
                }
                boardDiv.appendChild(cellButton);
            })
        })
    }

    //Add event listene for the board
    function clickHandlerBoard(e) {
        const selectedRow = e.target.dataset.row;
        const selectedColumn = e.target.dataset.column;
        //make sure i've clicked a column and not the gaps in between
        if(selectedColumn === undefined || selectedRow === undefined) return;

        game.playRound(parseInt(selectedRow), parseInt(selectedColumn));
        updateScreen();
    }
    boardDiv.addEventListener("click", clickHandlerBoard);

    newGameButton.addEventListener('click', () =>{
        game.resetGame();
        updateScreen();
    });

    startGameButton.addEventListener('click', () => {
        game.setPlayerNames(player1Input.value, player2Input.value);
        game.resetGame();
        updateScreen();
    });

    //Initial Render
    updateScreen();
}

ScreenController();