document.getElementById("send").addEventListener("click", sendScore);
let nickname
let interval
let scores
var moves = 0
var time = 0
var gameStart = false
var pickedCards = []
var pickedCardsLimit = 0
var goodPairs = 0
var pairsTable = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0]
]
const pairs = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8]

makeCards()
loadingScores()
///////////////tworzenie kart/////////////////////////
function makeCards() {
    const board = document.getElementById("board")
    for (let i = 0; i < 4; i++) {
        const row = document.createElement('div')
        row.classList.add('row')
        for (let j = 0; j < 4; j++) {
            const div = document.createElement('div')
            const span = document.createElement('span')
            div.classList.add('card')
            span.classList.add('cardspan')
            div.addEventListener("click", cardPick)
            div.id = `${i}x${j}`
            span.id = `s${i}x${j}`
            div.appendChild(span)
            row.appendChild(div)
        }
        board.appendChild(row)
    }
    addCardValues()
}

///////////////////////przypisywanie wartości do kart////////////////////
function addCardValues() {
    i = 0
    while (i < pairs.length) {
        randomX = Math.floor(Math.random() * 4)
        randomY = Math.floor(Math.random() * 4)
        //console.log(randomX);
        //console.log(randomY);

        if (pairsTable[randomX][randomY] == 0) {
            pairsTable[randomX][randomY] = pairs[i]
            span = document.getElementById(`s${randomX}x${randomY}`)
            span.innerText = pairs[i]
            i++
        }
    }
    //console.log(pairsTable);

}

///////////////wybieranie kart//////////////////
function cardPick(e) {
    if (gameStart == false) {
        startTimer()
    }
    if (pickedCardsLimit < 2) {
        span = document.getElementById(`s${e.target.id}`)
        span.style.display = 'block'
        if (pickedCardsLimit != 2) {
            pickedCards.push(e.target.id)
            pickedCardsLimit++
        }
        if (pickedCardsLimit == 2) {
            checkIfPair(pickedCards)

        }
    }
}

/////////////////sprawdzanie czy para////////////////////////
function checkIfPair(cards) {
    //console.log("sprawdzanie");
    const card1 = document.getElementById(cards[0])
    const card2 = document.getElementById(cards[1])
    if (card1.innerText === card2.innerText) {
        goodPairs++
        card1.style.backgroundColor = "green";
        card1.removeEventListener("click", cardPick);
        card2.style.backgroundColor = "green";
        card2.removeEventListener("click", cardPick);
        pickedCards = []
        pickedCardsLimit = 0
        if (goodPairs == 8) {
            //console.log("wygrałeś");
            stopGame()
        }
    } else {
        setTimeout(() => {
            span = document.getElementById(`s${cards[0]}`)
            span.style.display = 'none'
            span = document.getElementById(`s${cards[1]}`)
            span.style.display = 'none'
            pickedCards = []
            pickedCardsLimit = 0

        }, "1000");
    }
    updateMoves()
}
/////////////start timera/////////////////////////
function startTimer() {
    interval = setInterval(updateTimer, 1000);
    gameStart = true
}
////////////aktualizuj timer na stronie////////////////////////////
function updateTimer() {
    time++
    document.getElementById("time").innerText = `czas: ${time}s`
}
////////////aktualizuj ruchy na stronie//////////////////////
function updateMoves() {
    moves++
    div = document.getElementById("moves")
    div.innerText = `ruchy: ${moves}`
}

/////////zatrzymanie gry//////////////
function stopGame() {
    stopTimer()
    showSaveScoreWindow()
}

/////////////zatrzymaj timer//////////////////
function stopTimer() {
    clearInterval(interval)
}

/////////////wyświetlanie okna zapisywania wyniku/////////////////////
function showSaveScoreWindow() {

    const scoresave = document.getElementById("scoresave")
    scoresave.style.display = 'block'
}

/////////////Zapis wyniku do API za pomocą fetch()//////////////////////
function sendScore() {
    const nickname = document.getElementById('nickname').value;
    const loader = document.getElementById('loader');
    const errorDiv = document.getElementById('error');

    // Pokaż loader, ukryj poprzedni błąd
    loader.style.display = 'block';
    errorDiv.style.display = 'none';

    fetch("/api/scores", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            name: nickname,
            moves: moves,
            time: time,
        }),
    })
        .then((response) => {
            if (!response.ok) {
                throw new Error("Błąd serwera");
            }
            return response.json();
        })
        .then(() => {
            window.location.reload();
        })
        .catch((error) => {
            console.error("Błąd wysyłania:", error);
            loader.style.display = 'none';
            errorDiv.style.display = 'block';
        });
}


/////////////Pobieranie wyników z API///////////////////
function loadingScores() {
    fetch("/api/scores")
        .then((res) => res.json())
        .then((data) => scoreDataToScoreTable(data)
        );

}
//////przetwarzanie danych na tablicę wyników/////////////////////
function scoreDataToScoreTable(data) {
    var scoretable = []
    for (let i = 0; i < data.length; i++) {
        scoretable.push(data[i])
    }

    // Sortowanie wyników po czasie (rosnąco)
    scoretable.sort((a, b) => a.time - b.time);

    for (let i = 0; i < scoretable.length; i++) {
        if (i < 3) {
            const element = scoretable[i];
            const userscore = document.createElement('div');
            const nick = document.createElement('div');
            const timescore = document.createElement('div');
            const movescore = document.createElement('div');
            const deleteButton = document.createElement('button');

            nick.innerText = "imię: " + element.name;
            timescore.innerText = "czas: " + element.time + "s";
            movescore.innerText = "ruchy: " + element.moves;
            deleteButton.innerText = "Usuń";
            deleteButton.addEventListener("click", () => {
                fetch(`/api/scores/${element.id}`, {
                    method: "DELETE",
                })
                    .then(() => window.location.reload());
            });

            userscore.appendChild(nick);
            userscore.appendChild(timescore);
            userscore.appendChild(movescore);
            userscore.appendChild(deleteButton);
            userscore.classList.add('userscore');
            document.getElementById('scoretable').appendChild(userscore);
        }
    }
}

