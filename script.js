console.log("Voice Ai");
let processing = false;

let ask = document.querySelector("#ask");
let input = document.querySelector("#input");
let send = document.querySelector("#send");
let stop = document.querySelector("#stop");
let clear = document.querySelector("#clear");
let response = document.querySelector("#response");
let volume = document.querySelector("#volume");
let avatar = document.querySelector("#image");

//enable and disable tovoice function when volume button click
let vol = false;
volume.addEventListener("click", () => {
    if (vol) {
        console.log("voice enabled");
        vol = false;
        volume.innerText = "🔊"
    } else {
        console.log("voice disabled");
        vol = true;
        volume.innerText = "🔈";
    }
})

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
    ask.classList.add("idle");
    ask.classList.remove("speaking");
    console.log("Recognition ended");
}

let listening = false;
ask.addEventListener("click", () => {
    if (processing) return;

    if (!listening) {
        //stop speech when user click to speak
        speechSynthesis.cancel();
        avatar.classList.remove("speaking");
        avatar.classList.add("idle");

        recognition.start();
        listening = true;

        //add classlist when listening 
        ask.classList.add("speaking");
        ask.classList.remove("idle");
        console.log("Recognition started");

    } else {
        recognition.abort();
        listening = false;

        //add classlist when stopped listening
        ask.classList.add("idle");
        ask.classList.remove("speaking");
        console.log("Recognition stopped");

    }
});

// text to voice code 
function toVoice(text) {
    //return when voice is diabled
    if (vol) return;

    console.log("speaking...");

    // reset class list and previous text
    avatar.classList.remove("speaking");
    avatar.classList.add("idle");
    speechSynthesis.cancel();

    const suno = new SpeechSynthesisUtterance(text);
    suno.rate = 1.1;
    suno.pitch = 1;

    // 🟢 when speaking starts
    suno.onstart = () => {
        avatar.classList.add("speaking");
        avatar.classList.remove("idle");
    };

    // 🔴 when speaking ends
    suno.onend = () => {
        avatar.classList.remove("speaking");
        avatar.classList.add("idle");
    };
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
        ask.innerText = "🎧";


    } catch (error) {
        console.error("API Error:", error);
        response.innerHTML += `<div>🤖:Some Error Occured! Try Again Later.....</div>`;
        response.scrollTop = response.scrollHeight;
        toVoice("I am Not feeling Well!");

        //user can send another request after error
        processing = false;
        send.innerText = "send";
        ask.innerText = "🎧";
    }
}


// send text to response section and Ai
send.addEventListener("click", () => {
    if (!input.value.trim()) return;
    if (processing) return;

    //when send, response speech will stop 
    speechSynthesis.cancel();
    avatar.classList.remove("speaking");
    avatar.classList.add("idle");

    //And speech recognition will also stop
    recognition.abort();
    listening = false;
    ask.classList.add("idle");
    ask.classList.remove("speaking");

    response.innerHTML += `<div><b>👦:</b> ${input.value.trim()}</div>`;
    runTest(input.value.trim());
    input.value = "";
});


// stop the response
stop.addEventListener("click", () => {
    speechSynthesis.cancel();
    avatar.classList.remove("speaking");
    avatar.classList.add("idle");
})