const display = document.querySelector('#display');
const logContainer = document.querySelector('#consoleLogs');

// Функция для логирования сообщений в консоль и на страницу
function customLog(message) {
    console.log(message);
    logContainer.innerHTML += `> ${message}<br>`;
    logContainer.scrollTop = logContainer.scrollHeight;
}

// Демонстрация порядка выполнения синхронного кода, микрозадач и макрозадач (event loop)
function runEventLoopDemo(){
    logContainer.innerHTML = "> Консоль браузера:<br>";
    customLog("Начало синхронного кода")

    setTimeout(() => {
        customLog("Макрозадача: setTimeout (0 ms)");
    }, 0);

    Promise.resolve().then(() => {
        customLog("Микрозадача: Promise.then");
    });

    customLog("Конец синхронного кода");
    display.textContent = "Смотри порядок в консоли браузера";
}

// Функция, которая блокирует основной поток на 3 секунды, демонстрируя "мертвую блокировку"
function runDeadlock(){
    display.textContent = "Браузер завис на 3 сек...";
    customLog("Начало тяжелого кода");

    const start = Date.now();
    while (Date.now() - start < 3000) {
        // Пустой цикл, блокирующий основной поток
    }
    customLog("Цикл завершен, браузер снова отзывчив");
    display.textContent = "Ожил!";
}


function checkLuck(){
    return new Promise((resolve, reject) => {
        display.textContent = "Гадаем..."
        setTimeout(() => {
            const isHappy = Math.random() > 0.5;
            
            isHappy ? resolve("Успех!") : reject("oshibka(");
        }, 1500);
    });
}

function runPromiseRace(){
    checkLuck()
        .then(res => {
            display.textContent = res
            customLog(res)
        })
        .catch(err => {
            display.textContent = err
            customLog(err)
        })
        .finally(() => {
            customLog("proverka zavershena")
        });
}


const fakeFetch = (id, time) =>{
    return new Promise(resolve =>{
        setTimeout(() => {
            customLog(`Данные ${id} получены за ${time} ms`);
            resolve(`Данные ${id}`);
        }, time);
    })
}

async function runParallelTasks(){
    display.textContent = "Загрузка сразу 3 файла..."
    customLog("Запуск параллельных задач");

    const startTime = Date.now();

    try {
        //запускаем все задачи одновременно
        const results = await Promise.all([
            fakeFetch("User", 2000),
            fakeFetch("Posts", 1000),
            fakeFetch("Settings", 1500)
        ]);

        const duration = (Date.now() - startTime) / 1000;
        display.textContent = `Все данные загружены за ${duration} сек`;
        customLog(`Результаты: ${results.join(", ")}`);
    } catch (e) {
        customLog("Ошибка в одной из задач");
    }
}



const timerInput = document.querySelector('#timerInput');
const startBtn = document.querySelector('#startTimerBtn');
const resetBtn = document.querySelector('#resetTimerBtn');
const timerDisplay = document.querySelector('#timerDisplay');

let countdownInterval;
let rejectTimer;

function wait(seconds) {
    return new Promise((resolve, reject) => {
        rejectTimer = reject; 

        setTimeout(() => {
            resolve("Время вышло!");
        }, seconds * 1000);
    });
}

async function startTimer() {
    resetTimer(); 

    let seconds = parseInt(timerInput.value);
    if (isNaN(seconds) || seconds <= 0) return;

    timerDisplay.textContent = seconds;

    countdownInterval = setInterval(() => {
        seconds--;
        timerDisplay.textContent = seconds;
        if (seconds <= 0) clearInterval(countdownInterval);
    }, 1000);

    try {
        const message = await wait(seconds);
        customLog(message);
    } catch (e) {
        customLog(e);
    }
}

function resetTimer() {
    clearInterval(countdownInterval);
    
    if (rejectTimer) {
        rejectTimer("Таймер сброшен"); 
        rejectTimer = null; 
    }

    timerDisplay.textContent = "0";
}

startBtn.addEventListener('click', startTimer);
resetBtn.addEventListener('click', resetTimer);