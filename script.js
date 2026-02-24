console.log("Voice Ai");
let processing = false;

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
    ask.innerText = "speak";
    listening = false;
    console.log("recognition ended ");
}

let listening = false;
ask.addEventListener("click", () => {
    if (processing) return;

    if (!listening) {
        listening = true;
        recognition.start();
        speechSynthesis.cancel();
        ask.innerText = "👦";
        console.log("Recognition started");
    } else {
        ask.innerText = "speak";
        recognition.stop();
        console.log("stopping.... ");
    }
});

// text to voice code 
function toVoice(text) {
    console.log("speaking...");
    speechSynthesis.cancel();
    const suno = new SpeechSynthesisUtterance(text);
    suno.rate = 1.1;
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
        //set processing true to stop user sending another request
        processing = true;
        send.innerText = "wait";
        ask.innerText = "🤖";

        const model = genAI.getGenerativeModel({ model: "gemma-3-27b-it" });
        const result = await model.generateContent({
            contents: [{ role: "user", parts: [{ text: answer }] }],
            generationConfig: { maxOutputTokens: 50, temperature: 0.7 }
        });

        const responseAi = await result.response;
        let data = responseAi.text()

        response.innerHTML += `<div><b>🤖:</b> ${data}</div>`;
        response.scrollTop = response.scrollHeight;
        toVoice(data);

        //user can send another request after text appear
        processing = false;
        send.innerText = "send";
        ask.innerText = "speak";


    } catch (error) {
        console.error("API Error:", error);
        response.innerHTML += `<div><b>🤖:Some Error Occured! Try Again Later.....</b></div>`;
        response.scrollTop = response.scrollHeight;
        toVoice("I am Not feeling Well!");
        //user can send another request after error
        processing = false;
        send.innerText = "send";
        ask.innerText = "speak";
    }
}


// send text to response section and Ai
send.addEventListener("click", () => {
    if (input.value === "") return;
    if (processing) return;

    //when send response speech will stop 
    speechSynthesis.cancel();
    //And speech recognition will also stop
    recognition.stop();

    response.innerHTML += `<div><b>👦:</b> ${input.value.trim()}</div>`;
    runTest(input.value.trim());
    input.value = "";
});


// stop the response
stop.addEventListener("click", () => {
    speechSynthesis.cancel();
})