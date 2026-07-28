import audioBufferToWav from "audiobuffer-to-wav";
import "./style.css";

const inputForm = document.querySelector<HTMLFormElement>("#input");
const inputFile = document.querySelector<HTMLInputElement>("#file");
const inputBitrate = document.querySelector<HTMLInputElement>("#bitrate");
const inputBitrateLabel = document.querySelector<HTMLInputElement>('label[for="bitrate"]');
const output = document.querySelector<HTMLDivElement>("#output");

updateSampleRateLabel();

inputForm?.addEventListener("submit", event => {
    event.preventDefault();

    const file = inputFile?.files?.[0];

    const filename = file?.name ?? "untitled";

    const fileReader = new FileReader;
    fileReader.addEventListener("load", () => {
        const buffer = fileReader.result;

        if(buffer instanceof ArrayBuffer) {
            process(buffer, +(inputBitrate?.value ?? 0), filename);
        }
    });

    if(file != null) {
        fileReader.readAsArrayBuffer(file);
    }
});
inputBitrate?.addEventListener("input", () => updateSampleRateLabel());

function updateSampleRateLabel() {
    if(inputBitrateLabel != null) {
        inputBitrateLabel.textContent = "Sample rate: " + (inputBitrate?.value ?? 0);
    }
}

function process(buffer: ArrayBuffer, bitrate: number, filename: string) {
    const context = new AudioContext;
    
    const samples = new Float32Array(buffer.byteLength);

    const bufferView = new Int8Array(buffer);
    for(let i = 0; i < bufferView.length; i++) {
        samples[i] = bufferView[i] / 128;
    }

    const audioBuffer = context.createBuffer(1, buffer.byteLength, bitrate);
    audioBuffer.copyToChannel(samples, 0);

    const fileBuffer = audioBufferToWav(audioBuffer);
    const blob = new Blob([ fileBuffer ], { type: "audio/wav" });
    const blobURL = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.textContent = "Download";
    a.download = filename + ".wav";
    a.href = blobURL;

    const audio = document.createElement("audio");
    audio.src = blobURL;
    audio.controls = true;

    console.log(audio, a);
    output?.replaceChildren(audio, a);
}