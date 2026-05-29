function analyzeCommand(context, command) {
    let parsed = parseCommand(command);
    if (parsed == null) {
        return null;
    }
    let operation = parsed[0];
    let tReg = parsed[1];
    let targets = parsed[2];
    let isLd = operation.startsWith("ld");
    let operationWide = getOperationWide(operation);
    let registerUnitWidth = getRegisterWide(tReg[0]);
    let realWide =
        (operationWide == null ? registerUnitWidth : operationWide) *
        tReg.length;
    if (targets.length == 1) {
        let t = getDirectValue(context, targets[0]);
        return { ld: isLd, target: getTargets(t, realWide), reg: tReg };
    } else if (targets.length == 2) {
        let t =
            getDirectValue(context, targets[0]) +
            getDirectValue(context, targets[1]);
        return { ld: isLd, target: getTargets(t, realWide), reg: tReg };
    } else if (targets.length == 3) {
        let shl = getDirectValue(context, targets[2]);
        let t =
            getDirectValue(context, targets[0]) +
            (getDirectValue(context, targets[1]) << shl);
        return { ld: isLd, target: getTargets(t, realWide), reg: tReg };
    }
    return null;
}

function getTargets(start, len) {
    let i = 0;
    let out = [];
    for (; i < len; i++) {
        out.push(start + i);
    }
    return out;
}

function getDirectValue(context, value) {
    let insIndex = value.indexOf("#");
    if (insIndex == -1) {
        return getRegisterValue(context, value);
    }
    let ins = value.substring(insIndex + 1);
    return parseInt(ins, 16);
}

// Not supports Qx
function getRegisterValue(context, register) {
    if (register.startsWith("w")) {
        let r = "x" + register.substring(1);
        let x;
        eval(`x=context.${r};`);
        return parseInt(`${x}`, 16) & 0x00000000ffffffff;
    } else {
        let r = register.replace("x29", "fp");
        let x;
        eval(`x=context.${r};`);
        return parseInt(`${x}`, 16);
    }
}

function getRegisterWide(register) {
    if (register.startsWith("x")) {
        return 8;
    } else if (register.startsWith("w")) {
        return 4;
    } else if (register.startsWith("s")) {
        return 4;
    } else if (register.startsWith("d")) {
        return 8;
    } else if (register.startsWith("q")) {
        return 16;
    } else if (register.startsWith("sp")) {
        return 8;
    } else {
        console.error(`failed to detect width of register ${register}`);
    }
}

function getOperationWide(operation) {
    if (operation.includes("b")) {
        return 1;
    } else if (operation.includes("h")) {
        return 2;
    } else if (operation.includes("w")) {
        return 4;
    } else {
        return null;
    }
}

function parseCommand(command) {
    let isLd = command.startsWith("ld");
    let isSt = command.startsWith("st");
    if (!(isLd || isSt)) {
        return null;
    }
    let c = command.indexOf("]")+1;
    let index = command.indexOf(" ");
    let operation = command.substring(0, index);
    let paras = command.substring(index + 1, c).replaceAll(" ", "");
    let mem = paras.substring(paras.indexOf("[") + 1);
    mem = mem.substring(0, mem.length - 1).split(",");
    let tar = paras.substring(0, paras.indexOf(",[")).split(",");
    return [operation, tar, mem];
}

module.exports = {
    parseCommand,
    analyzeCommand,
    getDirectValue,
    getRegisterValue,
};
