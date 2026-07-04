import {SerialPort} from "serialport";
import net from "net";
import pkg from '@xterm/headless';
const { Terminal } = pkg;


net.createServer((socket)=>{



})



const terminal = new Terminal({scrollOnUserInput:true, cols:256});
terminal.options.allowProposedApi=true;
const serial = new SerialPort({path:"COM4", baudRate: 9600});

serial.on("connection",(conn)=>{
    console.log(conn);
})

setTimeout(()=>{
    
    serial.write("\r\nsubghz chat\r\n");
    serial.drain((v)=>{console.log(v)});

},300)

serial.on('data', (chunk)=>receive(chunk));



let max_len = 64; //todo- find out what the actual limit is?

function chunkify(textData){
    let letters = textData.split("");
    let chunks = [];
    let currentChunk = [];
    for(let i = 0; i < letters.length;i++){
        currentChunk.push(letters.shift());
        if(currentChunk.length >= max_len){
            chunks.push(currentChunk.join(""));
        }
    }
    if(currentChunk.length>0){
        chunks.push(currentChunk.join(""));
    }
    return chunks;
}



async function sendPayload(payload){

    let wrapped = "<pkg>" + payload + "</pkg>";
    serial.write(wrapped);
    await serial.flush();

}

let receiveBuffer = "";
async function receive(chunk){
    terminal.write(chunk);

    receiveBuffer = receiveBuffer+chunk;

    let testChunk = getConsole();

    if(testChunk.includes("<pkg>") && testChunk.includes("</pkg>")){
        let extracted = testChunk.slice(testChunk.indexOf("<pkg>"), testChunk.indexOf("</pkg>"));
        //receiveBuffer = receiveBuffer.slice(receiveBuffer.indexOf("</pkg>"));
        console.log("extracted: ",extracted);
    }
}
function getConsole(){
        let rowStrings = [];
        for(let i = Math.max(0,terminal.buffer.active.length-2);i<terminal.buffer.active.length;i++){
            rowStrings.push(terminal.buffer.active.getLine(i).translateToString().trim());

        }
        let output = rowStrings.join("\n");
        console.log(output);
        return output.trim();
}

function getChecksum(string){
    let sum = Buffer.from(payload).reduce((a,b)=>a+b);

}

