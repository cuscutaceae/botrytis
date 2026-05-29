function printRegisters(context) {
    console.log("\n=== Registers ===");
    console.log(`x0 : ${context.x0}  x1 : ${context.x1}`);
    console.log(`x2 : ${context.x2}  x3 : ${context.x3}`);
    console.log(`x4 : ${context.x4}  x5 : ${context.x5}`);
    console.log(`x6 : ${context.x6}  x7 : ${context.x7}`);
    console.log(`x8 : ${context.x8}  x9 : ${context.x9}`);
    console.log(`x10: ${context.x10} x11: ${context.x11}`);
    console.log(`x12: ${context.x12} x13: ${context.x13}`);
    console.log(`x14: ${context.x14} x15: ${context.x15}`);
    console.log(`x16: ${context.x16} x17: ${context.x17}`);
    console.log(`x18: ${context.x18} x19: ${context.x19}`);
    console.log(`x20: ${context.x20} x21: ${context.x21}`);
    console.log(`x22: ${context.x22} x23: ${context.x23}`);
    console.log(`x24: ${context.x24} x25: ${context.x25}`);
    console.log(`x26: ${context.x26} x27: ${context.x27}`);
    console.log(`x28: ${context.x28}`);
    console.log(`q0: ${arrayBufferToHex2(context.q0)}`);
    console.log(`q1: ${arrayBufferToHex2(context.q1)}`);
    console.log(`q2: ${arrayBufferToHex2(context.q2)}`);
    console.log(`q3: ${arrayBufferToHex2(context.q3)}`);
    console.log(`q4: ${arrayBufferToHex2(context.q4)}`);
    console.log(`q5: ${arrayBufferToHex2(context.q5)}`);
    console.log(`q6: ${arrayBufferToHex2(context.q6)}`);
    console.log(`q7: ${arrayBufferToHex2(context.q7)}`);
    console.log(`q8: ${arrayBufferToHex2(context.q8)}`);
    console.log(`q9: ${arrayBufferToHex2(context.q9)}`);
    console.log(`q10: ${arrayBufferToHex2(context.q10)}`);
    console.log(`q11: ${arrayBufferToHex2(context.q11)}`);
    console.log(`q12: ${arrayBufferToHex2(context.q12)}`);
    console.log(`q13: ${arrayBufferToHex2(context.q13)}`);
    console.log(`q14: ${arrayBufferToHex2(context.q14)}`);
    console.log(`q15: ${arrayBufferToHex2(context.q15)}`);
    console.log(`q16: ${arrayBufferToHex2(context.q16)}`);
    console.log(`q17: ${arrayBufferToHex2(context.q17)}`);
    console.log(`q18: ${arrayBufferToHex2(context.q18)}`);
    console.log(`q19: ${arrayBufferToHex2(context.q19)}`);
    console.log(`q20: ${arrayBufferToHex2(context.q20)}`);
    console.log(`q21: ${arrayBufferToHex2(context.q21)}`);
    console.log(`q22: ${arrayBufferToHex2(context.q22)}`);
    console.log(`q23: ${arrayBufferToHex2(context.q23)}`);
    console.log(`q24: ${arrayBufferToHex2(context.q24)}`);
    console.log(`q25: ${arrayBufferToHex2(context.q25)}`);
    console.log(`q26: ${arrayBufferToHex2(context.q26)}`);
    console.log(`q27: ${arrayBufferToHex2(context.q27)}`);
    console.log(`q28: ${arrayBufferToHex2(context.q28)}`);
    console.log(`q29: ${arrayBufferToHex2(context.q29)}`);
    console.log(`q30: ${arrayBufferToHex2(context.q30)}`);
    console.log(`q31: ${arrayBufferToHex2(context.q31)}`);
    console.log(`fp : ${context.fp}  lr : ${context.lr}`);
    console.log(`sp : ${context.sp}  pc : ${context.pc}`);
    console.log(`nzcv: ${context.nzcv}`);
}

function printStack(context, offset, len) {
    let sp = context.sp;
    console.log(
        hexdump(ptr(sp), {
            offset: offset,
            length: len,
            header: true,
            ansi: false,
        })
    );
}

function printRegister(context, register) {
    if (register.startsWith("w")) {
        let r = "x" + register.substring(1);
        let x;
        eval(`x=context.${r};`);
        return (parseInt(`${x}`, 16) & 0x00000000ffffffff).toString(16);
    } else {
        let r = register.replace("x29", "fp");
        let x;
        eval(`x=context.${r};`);
        if (register.startsWith("q")) {
            return arrayBufferToHex2(x);
        }
        return `${x}`;
    }
}

function dumpSerials(memorySerial) {
    let s = "> ";
    memorySerial.forEach((it, _, __) => {
        s += ptr(it).readU8().toString(16).padStart(2, "0");
    });
    return s;
}

function arrayBufferToHex2(buffer) {
    return Array.from(new Uint8Array(buffer))
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("");
}

function waitForModule(name, callback) {
    var timer = setInterval(function () {
        let module = Process.findModuleByName(name);
        if (module !== null) {
            clearInterval(timer);
            callback(module);
        }
    }, 50);
}

function printModule(module) {
    console.log("[+] Module found: " + module.name);
    console.log("    Base address: " + module.base);
    console.log("    Size: " + module.size);
    console.log("    Path: " + module.path);
}

function stringToHexString(str) {
    let hex = "";
    for (let i = 0; i < str.length; i++) {
        hex += str.charCodeAt(i).toString(16);
    }
    return hex;
}

function justMonitorMemory(addr, len, message) {
    MemoryAccessMonitor.enable(
        {
            base: addr,
            size: len,
        },
        {
            onAccess: function (details) {
                console.log(`[*] ${message} hit point reached:`);
                console.log("    Address:", details.address);
                console.log("    Operation:", details.operation);
                console.log("    Call stack:");
                console.log(
                    Thread.backtrace(details.context, Backtracer.FUZZY)
                        .map(DebugSymbol.fromAddress)
                        .join("\n")
                );
                console.log(
                    hexdump(details.address, {
                        length: len,
                        header: true,
                        ansi: false,
                    })
                );
            },
        }
    );
}

function justMonitorFunction(addr, message) {
    Interceptor.attach(addr, {
        onEnter: function (args) {
            console.log(`[*] ${message} function point reached`);
            console.log("    Call stack:");
            console.log(
                Thread.backtrace(this.context, Backtracer.FUZZY)
                    .map(DebugSymbol.fromAddress)
                    .join("\n")
            );
        },
    });
}

function scanData(plain) {
    const pattern = plain;
    console.log("[*] UTF-8 pattern:", pattern);

    const ranges = Process.enumerateRanges({
        protection: "r--",
        coalesce: true,
    });
    console.log("[*] ranges:", ranges.length);
    let list = [];
    let hits = 0;
    for (const r of ranges) {
        try {
            Memory.scanSync(r.base, r.size, pattern).forEach((m) => {
                hits++;
                console.log(
                    `[+] hit #${hits} @ ${m.address} in range ${r.base}..+${r.size}`
                );
                console.log(
                    hexdump(m.address.add(-64), {
                        length: 128,
                        header: true,
                        ansi: false,
                    })
                );
                console.log("");
                list.push(m.address);
            });
        } catch (e) {}
    }
    console.log("[*] total hits:", hits);
    return list;
}

module.exports = {
    printRegisters,
    arrayBufferToHex2,
    printStack,
    waitForModule,
    printModule,
    printRegister,
    dumpSerials,
    stringToHexString,
    justMonitorFunction,
    justMonitorMemory,
    scanData,
};
