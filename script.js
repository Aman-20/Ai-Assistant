console.log("Voice Ai");

let ask = document.querySelector("#ask");
let input = document.querySelector("#input");
let send = document.querySelector("#send");
let stop = document.querySelector("#stop");
let clear = document.querySelector("#clear");
let response = document.querySelector("#response");
let volume = document.querySelector("#volume");

//clear response 
clear.addEventListener("click", () => {
    response.innerText = "";
});

// voice to text input code
const speech = window.SpeechRecognition || window.webkitSpeechRecognition
const recognition = new speech();

recognition.lang = 'en-US';
recognition.interimResults = false;
recognition.continuous = false;

recognition.onresult = (event) => {
    const transcript = event.results[event.results.length - 1][0].transcript;
    console.log(transcript);
    input.value += transcript + " ";
}

recognition.onerror = (event) => {
    console.log("error", event.error);
}

recognition.onend = () => {
    listening = false;
    console.log("recognition ended ");
    ask.innerText = "Ask";
}

let listening = false;
ask.addEventListener("click", () => {
    if (!listening) {
        listening = true;
        recognition.start();
        ask.innerText = "Now";
        console.log("Recognition started");
    } else {
        recognition.stop();
        console.log("stopping.... ");
    }
});

// text to voice code 
function toVoice(text) {
    console.log("speaking...");
    speechSynthesis.cancel();
    const suno = new SpeechSynthesisUtterance(text);
    suno.rate = 1.5;
    suno.pitch = 1;
    speechSynthesis.speak(suno);
}

// now api integration 
import { GoogleGenerativeAI } from "https://esm.run/@google/generative-ai";

// add your api
const API_KEY = "";
const genAI = new GoogleGenerativeAI(API_KEY);

async function runTest(answer) {
    try {
        const model = genAI.getGenerativeModel({ model: "gemma-3-27b-it" });
        const result = await model.generateContent({
            contents: [{ role: "user", parts: [{ text: answer }] }],
            generationConfig: { maxOutputTokens: 10, temperature: 0.7 }
        });

        const responseAi = await result.response;
        let data = responseAi.text()

        response.innerHTML += `<div><b>🤖:</b> ${data}</div>`;
        toVoice(data);

    } catch (error) {
        console.error("API Error:", error);
    }
}


// send text to response section and Ai
send.addEventListener("click",()=>{
    if(input.value === "") return;
    console.log("just sent..");
    response.innerHTML += `<div><b>👦:</b> ${input.value}</div>`;
    runTest(input.value);
    input.value = "";
});


// stop the response
stop.addEventListener("click", ()=>{
    speechSynthesis.cancel();
})