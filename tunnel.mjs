import {SerialPort} from "serialport";
import net from "net";
import pkg from '@xterm/headless';
const { Terminal } = pkg;

let sendQueue = [];
let listener = net.createServer((socket)=>{

    socket.on("data", async data=>{
        console.log(data.toString());
        let chunks = chunkify(data.toString());
        console.log(chunks);
        for(let i = 0; i < chunks.length;i++){
            let chunk = Buffer.from(chunks[i]).toString("base64");
            //let chunk = chunks[i];
            console.log("awaiting sendpayload:",chunk);
            queuePayload(chunk);
        }
    });

});
listener.listen(8989);

async function sleepAsync(time){
    return new Promise((resolve,reject)=>{
        setTimeout(()=>resolve(),time);
    })
}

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



let max_len = 32; //todo- find out what the actual limit is?

function chunkify(textData){
    let letters = textData.split("");
    let chunks = [];
    let currentChunk = [];
    for(let i = 0; i < letters.length;i++){
        currentChunk.push(letters.shift());
        if(currentChunk.length >= max_len){
            chunks.push(currentChunk.join(""));
            currentChunk=[];
        }
    }
    if(currentChunk.length>0){
        chunks.push(currentChunk.join(""));
    }
    return chunks;
}



function queuePayload(payload){
    sendQueue.push(payload);
}
async function sendPayload(payload){

    let wrapped = "<pkg>" + payload + "</pkg>\r\n";
    
    await sleepAsync(200);
    serial.write(wrapped);
    await serial.flush();
    await sleepAsync(400);

}

let sendRunning = false;
async function sendLoop(){
    if(!sendRunning){

        sendRunning = true;
        if(sendQueue.length>0){
            await sendPayload(sendQueue.shift());
        }
        if(sendQueue.length==0){
                serial.write("\r\n");
                await serial.flush();
                await sleepAsync(200);
        }

        sendRunning=false;
    }
}
setInterval(()=>sendQueue,200);


let receiveBuffer = "";
async function receive(chunk){
    terminal.write(chunk);

    receiveBuffer = receiveBuffer+chunk;

    let testChunk = getConsole()[0];

    if(testChunk.includes("<pkg>") && testChunk.includes("</pkg>")){
        
        let extracted = testChunk.slice(testChunk.indexOf("<pkg>")+5, testChunk.indexOf("</pkg>"));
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
        return rowStrings;
}

function getChecksum(string){
    let sum = Buffer.from(payload).reduce((a,b)=>a+b);

}

