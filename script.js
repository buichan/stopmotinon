"use strict";

/* ============================================================
   ストップモーションアニメ診断 script.js
   ① データ(作品・質問・点数)
   ② 診断ロジック(点数の集計・結果の判定)
   ③ 画面の操作(ボタン・表示の切り替え)
   ============================================================ */

/* ---------- ① データ ---------- */

// 作品一覧。description は結果画面に出す紹介文なので、自分の言葉で書く
const WORKS = [
  { id: "wallace",   name: "ウォレスとグルミット",             description: "ここに紹介文を書く" },
  { id: "fox",       name: "ファンタスティック Mr.FOX",       description: "ここに紹介文を書く" },
  { id: "nightmare", name: "ナイトメア・ビフォア・クリスマス", description: "ここに紹介文を書く" },
  { id: "faust",     name: "ファウスト",                       description: "ここに紹介文を書く" },
  { id: "crocodile", name: "ストリート・オブ・クロコダイル",   description: "ここに紹介文を書く" },
  { id: "tea",       name: "血のお茶と赤い糸",                 description: "ここに紹介文を書く" } // 邦題表記は公式情報で要確認
];

// 質問一覧。yes / no は「選んだ側で作品に入る点数」(書いていない作品は0点)
const QUESTIONS = [
  { text: "ストップモーションアニメに人の会話は不要",
    yes: { crocodile: 2, tea: 2, faust: 1 },
    no:  { fox: 2, wallace: 1, nightmare: 1 } },
  { text: "少しガタついていなければ、ストップモーションの意味がない",
    yes: { crocodile: 2, faust: 1, tea: 1, fox: 1 },
    no:  { nightmare: 2, wallace: 1 } },
  { text: "突然歌い出すくらいがちょうどいい",
    yes: { nightmare: 2, fox: 1 },
    no:  { faust: 1, crocodile: 1, tea: 1 } },
  { text: "粘土に残った指紋は愛嬌であって、消す必要はない",
    yes: { wallace: 2, tea: 1 },
    no:  { nightmare: 1, fox: 1 } },
  { text: "コマごとの照明のちらつきは愛嬌であって、直す必要はない",
    yes: { crocodile: 2, faust: 1, tea: 1 },
    no:  { nightmare: 1, fox: 1 } },
  { text: "食べ物は、おいしそうに見えるより少し腐っているほうが映像として誠実だ",
    yes: { crocodile: 2, faust: 2, tea: 1 },
    no:  { wallace: 1, fox: 1 } },
  { text: "主人公の悩みは、月にチーズがあるかどうか程度の規模でいい",
    yes: { wallace: 2, fox: 1 },
    no:  { nightmare: 1, tea: 1 } },
  { text: "商業主義に負けたくない。グッズ化されない作品にこそ価値がある",
    yes: { tea: 1, crocodile: 2, faust: 2 },
    no:  { nightmare: 2, wallace: 2, fox: 1 } },
  { text: "布や木、毛糸のような素朴な素材の人形には、粘土にはない色気がある",
    yes: { tea: 2, crocodile: 1 },
    no:  { nightmare: 1, fox: 1, wallace: 1 } },
  { text: "ひとりの作家が何年もかけて作る個人制作に弱い",
    yes: { tea: 2, crocodile: 1, faust: 1 },
    no:  { fox: 1, nightmare: 1, wallace: 1 } },
  { text: "生身の俳優と人形が同じ画面にいても平気だ",
    yes: { faust: 2 },
    no:  { wallace: 1, fox: 1 } },
  { text: "古典文学の原作は、壊すくらい自由に解釈してほしい",
    yes: { faust: 2, crocodile: 1 },
    no:  { wallace: 1, nightmare: 1 } },
  { text: "画面は左右対称で、色味が決まっているほど気持ちいい",
    yes: { fox: 2 },
    no:  { crocodile: 1, faust: 1, tea: 1 } },
];

/* ---------- ② 診断ロジック ---------- */

// answers は "yes" か "no" の配列(質問と同じ順番)。作品ごとの合計点を返す
function calcScores(answers) {
  const scores = {};
  WORKS.forEach((work) => { scores[work.id] = 0; });

  answers.forEach((answer, i) => {
    const points = QUESTIONS[i][answer];
    Object.keys(points).forEach((workId) => {
      scores[workId] += points[workId];
    });
  });
  return scores;
}

// 最高点の作品を配列で返す(同点なら複数。同点のルールはここで決める)
function getWinners(scores) {
  const max = Math.max(...Object.values(scores));
  return WORKS.filter((work) => scores[work.id] === max);
}

/* ---------- ③ 画面の操作 ---------- */

function initApp() {
  const startScreen  = document.getElementById("start-screen");
  const quizScreen   = document.getElementById("quiz-screen");
  const resultScreen = document.getElementById("result-screen");
  const progressEl   = document.getElementById("progress");
  const questionEl   = document.getElementById("question-text");
  const resultList   = document.getElementById("result-list");

  let currentIndex = 0;
  let answers = [];

  function showScreen(screen) {
    [startScreen, quizScreen, resultScreen].forEach((el) => { el.hidden = true; });
    screen.hidden = false;
  }

  function showQuestion() {
    progressEl.textContent = `${currentIndex + 1} / ${QUESTIONS.length}`;
    questionEl.textContent = QUESTIONS[currentIndex].text;
  }

  function showResult() {
    const winners = getWinners(calcScores(answers));
    resultList.textContent = "";
    winners.forEach((work) => {
      const item = document.createElement("div");
      item.className = "result-item";
      const name = document.createElement("h2");
      name.textContent = work.name;
      const desc = document.createElement("p");
      desc.textContent = work.description;
      item.append(name, desc);
      resultList.append(item);
    });
    showScreen(resultScreen);
  }

  function answer(choice) {
    answers.push(choice);
    currentIndex += 1;
    if (currentIndex < QUESTIONS.length) {
      showQuestion();
    } else {
      showResult();
    }
  }

  function start() {
    currentIndex = 0;
    answers = [];
    showQuestion();
    showScreen(quizScreen);
  }

  document.getElementById("start-button").addEventListener("click", start);
  document.getElementById("yes-button").addEventListener("click", () => answer("yes"));
  document.getElementById("no-button").addEventListener("click", () => answer("no"));
  document.getElementById("retry-button").addEventListener("click", () => showScreen(startScreen));

  showScreen(startScreen);
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", initApp);
}

// 動作確認(Node.js)用。ブラウザでは使われない
if (typeof module !== "undefined") {
  module.exports = { WORKS, QUESTIONS, calcScores, getWinners };
}
