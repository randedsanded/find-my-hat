// ToDO - Find your hat challenge project

// const prompt = require("prompt-sync")({ sigint: true });
import promptSync from 'prompt-sync';
import process from 'process';
const prompt = promptSync({ sigint: true });


// TODO: Game elements/assets constants
const HAT = '^';
const HOLE = 'O';
const GRASS = '░';
const PLAYER = '*';

// TODO: UP / DOWN / LEFT / RIGHT / QUIT keyboard constants
const UP = "W";
const DOWN = "S";
const LEFT = "A";
const RIGHT = "D";
const QUIT = "Q";

// TODO: MSG_UP / MSG_DOWN / MSG_LEFT / MSG_RIGHT / MSG_ QUIT / MSG_INVALID message constants
const FEEDBACK_UP = "You moved up.";
const FEEDBACK_DOWN = "You moved down.";
const FEEDBACK_LEFT = "You moved left.";
const FEEDBACK_RIGHT = "You moved right.";
const FEEDBACK_QUIT = "You have quit the game.";
const FEEDBACK_INVALID = "Invalid key.";

// TODO: WIN / LOSE / OUT / QUIT / MOVE messages constants
const FEEDBACK_WIN_MSG = "Congratulations, you won!";
const FEEDBACK_LOSE_MSG = "Game over. You fell into the hole!";
const FEEDBACK_OUT_MSG = "Game over. You stepped out of the field!";
const FEEDBACK_QUIT_MSG = "Thank you for playing. Good bye.";
const FEEDBACK_MOVE_MSG = "Enter (w)up, (s)down, (a)left, (d)right or (q) quit: ";

// TODO: MAP ROWS, COLUMNS AND PERCENTAGE
const ROWS = 10;
const COLS = 10;
const PERCENT = .2; // random number of holes in the field

class Field {
    // TODO: constructor, a built-in method of a class (invoked when an object of a class is instantiated)
    constructor(map) {
        this.gamePlay = false;  // prepare the start of the game
        this.field = map;       // prepare the field (map)
    }

    // TODO: generateField is a static method, returning a 2D array of the fields
    static generateField(rows, cols, percent) {
        const map = [];                     // map stores the 2D array
        for (let i = 0; i < rows; i++) {    // row
            map[i] = [];

            for (let j = 0; j < cols; j++) {                  // column
                map[i][j] = Math.random() < percent ? HOLE : GRASS; // 20% HOLES, 80% GRASS
            }
        }
        return map;                        // returns a 2D array of the game map
    }

    // TODO: welcomeMessage is a static method, displays a string
    static welcomeMessage(msg) {
        console.log(msg);
    }

    // TODO: setHat positions the hat along a random x and y position within field array
    // !! TODO: Ensure that that HAT does not sit on field[0][0]
    setHat() {
        let x = Math.floor(Math.random() * ROWS);
        let y = Math.floor(Math.random() * COLS);


        while (x === 0 && y === 0) {
            x = Math.floor(Math.random() * ROWS);
            y = Math.floor(Math.random() * COLS);
        }
        this.field[x][y] = HAT;
    }

    // TODO: printField displays the updated status of the field position
    printField() {
        this.field.forEach(row => {
            console.log(row.join(""));
        });
    }

    // TODO: updateMove displays the move (key) entered by the user
    updateMove(key) {

        let feedback = "";

        switch (key.toUpperCase()) {
            case UP:
                feedback = FEEDBACK_UP;
                break;
            case DOWN:
                feedback = FEEDBACK_DOWN;
                break;
            case LEFT:
                feedback = FEEDBACK_LEFT;
                break;
            case RIGHT:
                feedback = FEEDBACK_RIGHT;
                break;
            case QUIT:
                feedback = FEEDBACK_QUIT;
                break;
            default:
                feedback = FEEDBACK_INVALID;
                break;
        }

        console.log(feedback);

        // !! TODO: call updateGame here
        this.updateGame(key);
    }

    // !! TODO: updateGame Assessment Challenge
    updateGame(key) {
        this.field[this.gameRow][this.gameCol] = GRASS;

        switch (key.toUpperCase()) {
            case QUIT:
                console.log(FEEDBACK_QUIT_MSG);
                process.exit();
                break;

            case DOWN:

                this.gameRow += 1;
                break;

            case UP:
                this.gameRow -= 1;
                break;

            case LEFT:
                this.gameCol -= 1;
                break;

            case RIGHT:
                this.gameCol += 1;
                break;

            default:
                break;
        }

        if (this.gameRow < 0 || this.gameCol > COLS -1 || this.gameCol < 0 || this.gameRow > ROWS -1) {
            // 1. print the "out of the field" message
            console.log(FEEDBACK_OUT_MSG);
            // 2. stop the loop
            this.gamePlay = false;

        } else if (this.field[this.gameRow][this.gameCol] === HOLE) {
            console.log(FEEDBACK_LOSE_MSG);
            this.gamePlay = false;

        } else if (this.field[this.gameRow][this.gameCol] === HAT) {
            console.log(FEEDBACK_WIN_MSG);
            this.gamePlay = false;
        } else {
            this.field[this.gameRow][this.gameCol] = PLAYER;
        }

    }

    //  TODO: start() a public method of the class to start the game
    start() {
        this.gamePlay = true;       // set the gameplay to true
        this.field[0][0] = PLAYER;  // set the play at row 0, col 0
        this.field[1][0] = GRASS;   //set grass to row 1, col 0  to prevent player blocked off
        this.field[0][1] = GRASS;   //set grass to row 0 , col 1 to prevent player blocked off
        this.setHat();              // call method setHat() to set the random hat position
        while (!this.isHatReachable()) {
             this.field = Field.generateField(ROWS, COLS, PERCENT);
             this.field[0][0] = PLAYER;
             this.field[1][0] = GRASS;
             this.field[0][1] = GRASS;
             this.setHat(); 
        }
        this.gameRow = 0;
        this.gameCol = 0;

        // while loop to track the player and game status
        while (this.gamePlay) {
            this.printField();                        // print the map
            const input = prompt(FEEDBACK_MOVE_MSG);  // prompt user to move
            this.updateMove(input);
            // // !! TODO: call updateGame here
            // this.updateGame(input);
        }
    }
    //Check if the path to hat exists, paints on player position and spread to adjacent grass tiles towards the hat
    isHatReachable() {

        let originPoint = [0, 0];

        //array of painted path to be stored here
        const paintedGrass = [];
        for (let i = 0; i < ROWS; i++) {
            paintedGrass[i] = [];

            for (let j = 0; j < COLS; j++) {
                paintedGrass[i][j] = false; //not painted yet
            }
        }

        const toDo = [originPoint];
        paintedGrass[0][0] = true;

        while (toDo.length > 0) { //keep going as long as there are squares left in the toDo list
            const current = toDo.shift(); //removes 1 square from front of list

            const row = current[0];
            const col = current[1];

            if (this.field[row][col] === HAT) {
                return true;
            }
            const neighbours = [
                [row - 1, col], //up
                [row + 1, col], //down
                [row, col - 1],//left
                [row, col + 1], //right
            ]
            for (const n of neighbours) {
                const r = n[0];
                const c = n[1];

                if (r >= 0 && r < ROWS && c >= 0 && c < COLS && this.field[r][c] !== HOLE && !paintedGrass[r][c]) {
                    // mark it as painted
                    paintedGrass[r][c] = true;
                    // add it to toDo
                    toDo.push([r, c]);
                }

            }
        }
        return false;
    }
}


// TODO: Generate a new field - using Field's static method: generateField
const map = Field.generateField(ROWS, COLS, PERCENT);

// TODO: Generate a welcome message
Field.welcomeMessage("\n ********** WELCOME TO FIND YOUR HAT ********** \n");

// TODO: Create a new instance of the game
const field = new Field(map);

// TODO: Invoke method start(...) from the instance of game object
field.start();
