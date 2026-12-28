// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(
      await _compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

let _isCompileStreamingSupported;
async function _compileStreaming(source, builtins) {
  _isCompileStreamingSupported ??= WebAssembly.compileStreaming(
    new Response(
      new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,2,23,1,14,119,97,115,109,58,106,115,45,115,116,114,105,110,103,4,99,97,115,116,0,0]),
      {headers: {'Content-Type': 'application/wasm'}},
    ),
    builtins,
  ).then(() => false, (e) => e instanceof WebAssembly.CompileError);
  if (await _isCompileStreamingSupported) {
    return WebAssembly.compileStreaming(source, builtins);
  }
  return WebAssembly.compile(await (await source).arrayBuffer(), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves when the module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves when the module is
  //   instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: x0 => new Int16Array(x0),
      AC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      AD: x0 => x0.tabIndex,
      AE: x0 => x0.matches,
      AF: x0 => x0.pressure,
      AG: x0 => x0.current(),
      AH: (x0,x1) => x0.add(x1),
      AI: x0 => x0.stopPropagation(),
      AJ: () => globalThis.globalThis.crossOriginIsolated,
      AK: x0 => x0.numberOfChannels,
      AL: x0 => x0.body,
      AM: x0 => x0.timeZone,
      B: s => printToConsole(s),
      BB: x0 => new Uint16Array(x0),
      BC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      BD: (x0,x1) => x0.contains(x1),
      BE: (x0,x1) => x0.matchMedia(x1),
      BF: x0 => x0.tiltY,
      BG: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      BH: x0 => x0.data,
      BI: x0 => x0.disabled,
      BJ: () => globalThis.self.flutter_soloud_build,
      BK: (x0,x1,x2,x3,x4) => globalThis.Module_soloud._loadMem(x0,x1,x2,x3,x4),
      BL: x0 => x0.headers,
      BM: () => globalThis.removeSplashFromWeb(),
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: x0 => new Int32Array(x0),
      CC: (x0,x1) => x0.querySelector(x1),
      CD: x0 => x0.activeElement,
      CE: x0 => x0.matches,
      CF: x0 => x0.tiltX,
      CG: x0 => x0.v8BreakIterator,
      CH: (x0,x1) => x0.removeAttribute(x1),
      CI: (x0,x1) => { x0.min = x1 },
      CJ: () => globalThis.self.Module_soloud,
      CK: (a, l) => a.length = l,
      CL: x0 => x0.signal,
      CM: (x0,x1,x2) => globalThis.firebase_core.registerVersion(x0,x1,x2),
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      DC: (x0,x1) => x0.item(x1),
      DD: x0 => x0.parentNode,
      DE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      DF: x0 => x0.pointerType,
      DG: () => globalThis.Intl,
      DH: (x0,x1) => { x0.value = x1 },
      DI: (x0,x1) => { x0.max = x1 },
      DJ: x0 => globalThis.Module_soloud._setGlobalVolume(x0),
      DK: (x0,x1) => globalThis.Module_soloud._setPause(x0,x1),
      DL: x0 => x0.canvasKitMaximumSurfaces,
      DM: x0 => x0.sessionStorage,
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: x0 => new Uint32Array(x0),
      EC: x0 => x0.length,
      ED: x0 => x0.tagName,
      EE: f => f.dartFunction,
      EF: x0 => x0.pointerId,
      EG: (x0,x1) => x0.segment(x1),
      EH: (x0,x1) => { x0.value = x1 },
      EI: (x0,x1) => { x0.disabled = x1 },
      EJ: () => globalThis.Module_soloud._startAudioDevice(),
      EK: (x0,x1,x2) => globalThis.Module_soloud._setPauseWithFade(x0,x1,x2),
      EL: x0 => x0.hostElement,
      EM: x0 => x0.extraAssets,
      F: () => new Error().stack,
      FB: x0 => new Float32Array(x0),
      FC: (x0,x1) => x0.querySelectorAll(x1),
      FD: x0 => x0.target,
      FE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      FF: x0 => x0.getCoalescedEvents(),
      FG: x0 => x0.index,
      FH: x0 => x0.value,
      FI: (x0,x1) => { x0.scrollLeft = x1 },
      FJ: x0 => globalThis.Module_soloud._setMaxActiveVoiceCount(x0),
      FK: (x0,x1) => globalThis.Module_soloud._setRelativePlaySpeed(x0,x1),
      FL: x0 => x0.location,
      FM: x0 => x0.fontManifest,
      G: s => JSON.stringify(s),
      GB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      GC: (x0,x1) => x0.getAttribute(x1),
      GD: x0 => x0.clientY,
      GE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      GF: s => s.trimLeft(),
      GG: x0 => x0.next(),
      GH: x0 => x0.selectionDirection,
      GI: (x0,x1) => { x0.spellcheck = x1 },
      GJ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3,x4) { return wasmFunction(f,arguments.length,x0,x1,x2,x3,x4) }),
      GK: x0 => globalThis.Module_soloud._countAudioSource(x0),
      GL: (x0,x1) => x0.getModifierState(x1),
      GM: x0 => x0.assetManifest,
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: x0 => new Float64Array(x0),
      HC: x0 => x0.remove(),
      HD: x0 => x0.clientX,
      HE: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      HF: s => s.toUpperCase(),
      HG: x0 => x0.value,
      HH: x0 => x0.selectionStart,
      HI: (x0,x1) => { x0.disabled = x1 },
      HJ: () => globalThis.globalThis,
      HK: x0 => globalThis.Module_soloud._stopAudioSource(x0),
      HL: x0 => x0.metaKey,
      HM: x0 => x0.buildConfig,
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      IC: (x0,x1) => x0.appendChild(x1),
      ID: (x0,x1,x2) => x0.addEventListener(x1,x2),
      IE: (o, i) => o[i],
      IF: (x0,x1) => x0.test(x1),
      IG: x0 => x0.done,
      IH: x0 => x0.selectionEnd,
      II: x0 => x0.close(),
      IJ: () => globalThis.Module_soloud.HEAPF32,
      IK: (x0,x1) => globalThis.Module_soloud._stopAudioSourceWithFade(x0,x1),
      IL: x0 => x0.altKey,
      IM: x0 => x0.length,
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: x0 => new ArrayBuffer(x0),
      JC: (x0,x1) => x0.append(x1),
      JD: (x0,x1,x2) => x0.setAttribute(x1,x2),
      JE: o => o.length,
      JF: (x0,x1) => x0[x1],
      JG: (o, m, a) => o[m].apply(o, a),
      JH: x0 => x0.value,
      JI: (o, p, v) => o[p] = v,
      JJ: () => globalThis.Module_soloud._createWorkerInWasm(),
      JK: () => globalThis.Module_soloud._getActiveVoiceCount(),
      JL: x0 => x0.ctrlKey,
      JM: x0 => x0.getReader(),
      K: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      KB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      KC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      KD: (x0,x1) => x0.closest(x1),
      KE: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      KF: x0 => x0.index,
      KG: x0 => x0.iterator,
      KH: x0 => x0.selectionDirection,
      KI: x0 => x0.height,
      KJ: x0 => globalThis.Module_soloud._setMixerOutputCallback(x0),
      KK: x0 => globalThis.Module_soloud._getLength(x0),
      KL: x0 => x0.isComposing,
      KM: x0 => x0.value,
      L: o => o === undefined,
      LB: (x0,x1,x2) => new DataView(x0,x1,x2),
      LC: x0 => x0.style,
      LD: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      LE: x0 => x0.language,
      LF: x0 => x0.flags,
      LG: () => globalThis.Symbol,
      LH: x0 => x0.selectionStart,
      LI: x0 => x0.width,
      LJ: x0 => globalThis.Module_soloud._advanceMixerCaptureReadPosition(x0),
      LK: x0 => globalThis.Module_soloud._getPosition(x0),
      LL: x0 => x0.code,
      LM: x0 => x0.done,
      M: o => String(o),
      MB: (o, p) => o[p],
      MC: x0 => x0.debugShowSemanticsNodes,
      MD: (handle) => clearTimeout(handle),
      ME: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      MF: (a, s) => a.join(s),
      MG: (x0,x1) => new Intl.Segmenter(x0,x1),
      MH: x0 => x0.selectionEnd,
      MI: (x0,x1,x2,x3,x4,x5) => x0.createImageBitmap(x1,x2,x3,x4,x5),
      MJ: () => globalThis.Module_soloud.HEAPU8,
      MK: (x0,x1) => globalThis.Module_soloud._setVolume(x0,x1),
      ML: x0 => x0.repeat,
      MM: x0 => x0.read(),
      N: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      NB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      NC: o => o,
      ND: x0 => x0.maxTouchPoints,
      NE: () => globalThis.window.FinalizationRegistry,
      NF: (x0,x1) => x0.error(x1),
      NG: x0 => x0.Segmenter,
      NH: (x0,x1) => { x0.name = x1 },
      NI: (x0,x1,x2) => x0.createImageBitmap(x1,x2),
      NJ: (x0,x1,x2) => globalThis.Module_soloud._takeMixerOutputPacket(x0,x1,x2),
      NK: (x0,x1,x2,x3) => x0.putImageData(x1,x2,x3),
      NL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      NM: x0 => x0.body,
      O: (x0,x1) => x0.didCreateEngineInitializer(x1),
      OB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      OC: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      OD: x0 => x0.platform,
      OE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      OF: () => globalThis.console,
      OG: x0 => x0.buffer,
      OH: (x0,x1) => { x0.placeholder = x1 },
      OI: (x0,x1) => x0.createImageBitmap(x1),
      OJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      OK: x0 => x0.arrayBuffer(),
      OL: (x0,x1) => x0.canShare(x1),
      OM: x0 => x0.assetBase,
      P: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      PB: o => o.byteOffset,
      PC: (x0,x1) => x0.warn(x1),
      PD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      PE: x0 => new window.FinalizationRegistry(x0),
      PF: s => s.trimRight(),
      PG: x0 => x0.wasmMemory,
      PH: (x0,x1) => { x0.autocomplete = x1 },
      PI: x0 => new Blob(x0),
      PJ: (x0,x1) => { x0.onmessage = x1 },
      PK: (x0,x1) => x0.transferFromImageBitmap(x1),
      PL: (x0,x1) => x0.share(x1),
      PM: x0 => x0.loader,
      Q: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      QB: o => o.buffer,
      QC: x0 => x0.console,
      QD: Date.now,
      QE: (x0,x1) => x0.unregister(x1),
      QF: x0 => x0.blur(),
      QG: () => globalThis.window._flutter_skwasmInstance,
      QH: (x0,x1) => { x0.type = x1 },
      QI: x0 => x0.close(),
      QJ: x0 => x0.data,
      QK: x0 => x0.rasterEndMilliseconds,
      QL: x0 => x0.message,
      QM: () => globalThis._flutter,
      R: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      RB: Function.prototype.call.bind(DataView.prototype.getUint8),
      RC: () => globalThis.window,
      RD: (x0,x1) => x0.contains(x1),
      RE: x0 => x0.preventDefault(),
      RF: x0 => x0.button,
      RG: () => new TextDecoder(),
      RH: (x0,x1) => { x0.name = x1 },
      RI: x0 => x0.naturalHeight,
      RJ: () => globalThis.Module_soloud.wasmWorker,
      RK: x0 => x0.rasterStartMilliseconds,
      RL: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      S: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      SB: (b, o) => new DataView(b, o),
      SC: (o, c) => o instanceof c,
      SD: (decoder, codeUnits) => decoder.decode(codeUnits),
      SE: x0 => x0.parent,
      SF: (x0,x1) => x0.prepend(x1),
      SG: (map, o, v) => map.set(o, v),
      SH: (x0,x1) => { x0.placeholder = x1 },
      SI: x0 => x0.naturalWidth,
      SJ: () => globalThis.Module_soloud._getVisualizationEnabled(),
      SK: x0 => x0.imageBitmaps,
      SL: (x0,x1) => ({files: x0,text: x1}),
      T: x0 => new Promise(x0),
      TB: (b, o, l) => new DataView(b, o, l),
      TC: (x0,x1) => x0.exec(x1),
      TD: () => new TextDecoder("utf-8", {fatal: true}),
      TE: x0 => x0.timeStamp,
      TF: x0 => x0.parentElement,
      TG: (map, o) => map.get(o),
      TH: (x0,x1) => { x0.scrollTop = x1 },
      TI: (x0,x1) => { x0.src = x1 },
      TJ: () => globalThis.Module_soloud._getEngineGeneration(),
      TK: (x0,x1) => { x0.height = x1 },
      TL: x0 => ({files: x0}),
      U: (x0,x1,x2) => x0.call(x1,x2),
      UB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      UC: x0 => x0.length,
      UD: () => new TextDecoder("utf-8", {fatal: false}),
      UE: (x0,x1) => x0.hasAttribute(x1),
      UF: x0 => x0.innerHeight,
      UG: () => new WeakMap(),
      UH: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      UI: x0 => x0.displayHeight,
      UJ: (x0,x1,x2,x3,x4) => globalThis.Module_soloud._initEngine(x0,x1,x2,x3,x4),
      UK: (x0,x1) => { x0.width = x1 },
      UL: x0 => ({text: x0}),
      V: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      VB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      VC: (x0,x1) => { x0.lastIndex = x1 },
      VD: (a, i, v) => a[i] = v,
      VE: x0 => x0.type,
      VF: x0 => x0.innerWidth,
      VG: (d, digits) => d.toFixed(digits),
      VH: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      VI: x0 => x0.displayWidth,
      VJ: x0 => globalThis.Module_soloud._changeDevice(x0),
      VK: x0 => x0.convertToBlob(),
      VL: x0 => x0.navigator,
      W: x0 => new Array(x0),
      WB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      WC: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      WD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      WE: (x0,x1) => x0.getModifierState(x1),
      WF: x0 => x0.height,
      WG: x0 => x0.maxHeight,
      WH: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      WI: x0 => x0.duration,
      WJ: (x0,x1,x2,x3,x4) => globalThis.Module_soloud.ccall(x0,x1,x2,x3,x4),
      WK: (x0,x1,x2) => new ImageData(x0,x1,x2),
      WL: () => globalThis.window,
      X: o => [o],
      XB: (t, s) => t.set(s),
      XC: o => o instanceof RegExp,
      XD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      XE: x0 => x0.buttons,
      XF: x0 => x0.width,
      XG: x0 => x0.maxWidth,
      XH: x0 => x0.keyCode,
      XI: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      XJ: () => globalThis.self.flutter_soloud_has_asyncify,
      XK: (x0,x1) => x0.getContext(x1),
      XL: x0 => x0.userAgent,
      Y: (o0, o1) => [o0, o1],
      YB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      YC: (string, times) => string.repeat(times),
      YD: (s) => +s,
      YE: x0 => x0.ctrlKey,
      YF: x0 => x0.clientHeight,
      YG: x0 => x0.minHeight,
      YH: (x0,x1) => x0.scrollIntoView(x1),
      YI: (x0,x1) => x0.decode(x1),
      YJ: () => globalThis.self.flutter_soloud_ready,
      YK: (x0,x1) => new OffscreenCanvas(x0,x1),
      YL: (x0,x1) => x0.removeItem(x1),
      Z: (o0, o1, o2) => [o0, o1, o2],
      ZB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      ZC: x0 => x0.dotAll,
      ZD: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      ZE: x0 => x0.getBoundingClientRect(),
      ZF: x0 => x0.clientWidth,
      ZG: x0 => x0.minWidth,
      ZH: x0 => x0.multiViewEnabled,
      ZI: x0 => x0.image,
      ZJ: x0 => globalThis.BigInt(x0),
      ZK: x0 => x0.allocationSize(),
      ZL: x0 => x0.localStorage,
      a: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      aB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      aC: x0 => x0.unicode,
      aD: s => s.trim(),
      aE: x0 => x0.y,
      aF: x0 => x0.isConnected,
      aG: x0 => x0.debugSkipFontRetryDelay,
      aH: (x0,x1) => x0.replaceWith(x1),
      aI: x0 => x0.close(),
      aJ: x0 => globalThis.Module_soloud._prepareEngineInit(x0),
      aK: (x0,x1) => x0.copyTo(x1),
      aL: (x0,x1,x2) => x0.setItem(x1,x2),
      b: (x0,x1,x2) => { x0[x1] = x2 },
      bB: Function.prototype.call.bind(DataView.prototype.getUint32),
      bC: x0 => x0.ignoreCase,
      bD: x0 => x0.classList,
      bE: x0 => x0.x,
      bF: x0 => x0.head,
      bG: x0 => x0.status,
      bH: (x0,x1) => { x0.className = x1 },
      bI: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      bJ: () => globalThis.Module_soloud._dispose(),
      bK: (x0,x1) => { x0.height = x1 },
      bL: (x0,x1) => x0.getItem(x1),
      c: o => o,
      cB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      cC: x0 => x0.multiline,
      cD: x0 => x0.relatedTarget,
      cE: x0 => x0.top,
      cF: (x0,x1) => { x0.content = x1 },
      cG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      cH: (x0,x1) => { x0.tabIndex = x1 },
      cI: x0 => new window.ImageDecoder(x0),
      cJ: (x0,x1,x2,x3) => globalThis.Module_soloud._setVisualizationEnabled(x0,x1,x2,x3),
      cK: (x0,x1) => { x0.width = x1 },
      cL: (x0,x1) => x0.key(x1),
      d: (o, p) => o[p],
      dB: Function.prototype.call.bind(DataView.prototype.getInt32),
      dC: (string, token) => string.split(token),
      dD: x0 => x0.hasFocus(),
      dE: x0 => x0.left,
      dF: (x0,x1) => { x0.name = x1 },
      dG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      dH: (x0,x1) => { x0.action = x1 },
      dI: x0 => x0.name,
      dJ: () => globalThis.Module_soloud._stopMixerCapture(),
      dK: (x0,x1) => x0.toDataURL(x1),
      dL: x0 => x0.length,
      e: () => globalThis,
      eB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      eC: o => o instanceof Array,
      eD: x0 => x0.shiftKey,
      eE: x0 => x0.scrollTop,
      eF: (x0,x1) => x0.removeChild(x1),
      eG: (x0,x1,x2) => x0.set(x1,x2),
      eH: (x0,x1) => { x0.method = x1 },
      eI: x0 => x0.repetitionCount,
      eJ: () => globalThis.Module_soloud._getMixerCaptureBufferPointer(),
      eK: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      eL: x0 => x0.message,
      f: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      fB: o => o instanceof Uint16Array,
      fC: (a, i) => a[i],
      fD: x0 => x0.body,
      fE: x0 => x0.offsetTop,
      fF: x0 => x0.firstChild,
      fG: x0 => x0.arrayBuffer(),
      fH: (x0,x1) => { x0.noValidate = x1 },
      fI: x0 => x0.frameCount,
      fJ: () => globalThis.Module_soloud._getMixerCaptureReadOffset(),
      fK: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      fL: x0 => x0.name,
      g: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      gB: Function.prototype.call.bind(DataView.prototype.getUint16),
      gC: a => a.length,
      gD: x0 => x0.visibilityState,
      gE: x0 => x0.scrollLeft,
      gF: x0 => x0.viewConstraints,
      gG: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      gH: x0 => x0.click(),
      gI: x0 => x0.selectedTrack,
      gJ: () => globalThis.Module_soloud._getMixerCaptureBufferSize(),
      gK: (x0,x1) => x0.getContext(x1),
      gL: x0 => ({frequency: x0}),
      h: (x0,x1) => ({addView: x0,removeView: x1}),
      hB: o => o instanceof Int16Array,
      hC: x0 => x0.userAgent,
      hD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      hE: x0 => x0.offsetLeft,
      hF: x0 => x0.hostElement,
      hG: (x0,x1) => x0.fetch(x1),
      hH: (x0,x1) => x0.getElementsByClassName(x1),
      hI: x0 => x0.completed,
      hJ: () => globalThis.Module_soloud._getMixerCaptureAvailableBytes(),
      hK: x0 => x0.format,
      hL: x0 => new LinearAccelerationSensor(x0),
      i: (l, r) => l === r,
      iB: Function.prototype.call.bind(DataView.prototype.getInt16),
      iC: x0 => x0.navigator,
      iD: x0 => x0.disconnect(),
      iE: x0 => x0.offsetParent,
      iF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      iG: x0 => x0.fontFallbackBaseUrl,
      iH: (x0,x1) => x0.dispatchEvent(x1),
      iI: x0 => x0.ready,
      iJ: () => globalThis.Module_soloud._isMixerCaptureRunning(),
      iK: (x0,x1,x2,x3,x4) => x0.getImageData(x1,x2,x3,x4),
      iL: x0 => x0.start(),
      j: x0 => x0.random(),
      jB: o => o instanceof Uint8ClampedArray,
      jC: Function.prototype.call.bind(String.prototype.toLowerCase),
      jD: x0 => new Intl.Locale(x0),
      jE: x0 => x0.offsetY,
      jF: x0 => ({runApp: x0}),
      jG: (handle) => clearInterval(handle),
      jH: (x0,x1) => x0.createEvent(x1),
      jI: x0 => x0.tracks,
      jJ: () => globalThis.Module_soloud._requestEngineShutdown(),
      jK: x0 => x0.data,
      jL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      k: o => o,
      kB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      kC: Object.is,
      kD: x0 => x0.region,
      kE: x0 => x0.offsetX,
      kF: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      kG: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      kH: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      kI: () => globalThis.window.ImageDecoder,
      kJ: (x0,x1) => globalThis.Module_soloud._setProtectVoice(x0,x1),
      kK: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      kL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      l: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      lB: Function.prototype.call.bind(DataView.prototype.setInt32),
      lC: x0 => x0.vendor,
      lD: x0 => x0.script,
      lE: (o, p, r) => o.replace(p, () => r),
      lF: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      lG: () => Date.now(),
      lH: x0 => x0.readText(),
      lI: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      lJ: x0 => globalThis.Module_soloud._stop(x0),
      lK: () => new AbortController(),
      lL: (x0,x1) => { x0.onerror = x1 },
      m: () => globalThis.Math,
      mB: Function.prototype.call.bind(DataView.prototype.setUint32),
      mC: (x0,x1) => x0.createTextNode(x1),
      mD: x0 => x0.language,
      mE: (o, p, r) => o.replaceAll(p, () => r),
      mF: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      mG: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      mH: x0 => x0.clipboard,
      mI: (a, s, e) => a.slice(s, e),
      mJ: (x0,x1) => globalThis.Module_soloud._stopWithFade(x0,x1),
      mK: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      mL: x0 => x0.error,
      n: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      nB: Function.prototype.call.bind(DataView.prototype.setInt16),
      nC: (x0,x1) => { x0.id = x1 },
      nD: x0 => x0.languages,
      nE: x0 => x0.deltaMode,
      nF: () => typeof dartUseDateNowForTicks !== "undefined",
      nG: x0 => x0.history,
      nH: (x0,x1) => x0.writeText(x1),
      nI: x0 => x0.pop(),
      nJ: x0 => globalThis.Module_soloud._isVoiceGroupEmpty(x0),
      nK: (x0,x1) => globalThis.fetch(x0,x1),
      nL: (x0,x1) => { x0.onreading = x1 },
      o: b => !!b,
      oB: Function.prototype.call.bind(DataView.prototype.setUint16),
      oC: (x0,x1) => { x0.nonce = x1 },
      oD: (x0,x1) => x0.observe(x1),
      oE: x0 => x0.deltaY,
      oF: () => Date.now(),
      oG: x0 => x0.search,
      oH: x0 => x0.unlock(),
      oI: (a, i) => a.splice(i, 1),
      oJ: x0 => globalThis.Module_soloud._isVoiceGroup(x0),
      oK: (x0,x1) => x0.get(x1),
      oL: x0 => x0.z,
      p: () => globalThis.document,
      pB: Function.prototype.call.bind(DataView.prototype.setUint8),
      pC: x0 => x0.nonce,
      pD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      pE: x0 => x0.deltaX,
      pF: () => 1000 * performance.now(),
      pG: x0 => x0.location,
      pH: (x0,x1) => x0.lock(x1),
      pI: a => a.pop(),
      pJ: (x0,x1) => globalThis.Module_soloud._getBufferSize(x0,x1),
      pK: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      pL: x0 => x0.y,
      q: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      qB: Function.prototype.call.bind(DataView.prototype.setInt8),
      qC: () => globalThis.window.flutterConfiguration,
      qD: x0 => new ResizeObserver(x0),
      qE: x0 => x0.wheelDeltaY,
      qF: (x0,x1) => x0.requestAnimationFrame(x1),
      qG: x0 => x0.pathname,
      qH: x0 => x0.orientation,
      qI: x0 => new WeakRef(x0),
      qJ: x0 => globalThis.Module_soloud._setDataIsEnded(x0),
      qK: (x0,x1) => x0.forEach(x1),
      qL: x0 => x0.x,
      r: (x0,x1) => x0.focus(x1),
      rB: Function.prototype.call.bind(DataView.prototype.getInt8),
      rC: (x0,x1) => x0.attachShadow(x1),
      rD: (x0,x1) => x0.getPropertyValue(x1),
      rE: x0 => x0.wheelDeltaX,
      rF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      rG: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      rH: (x0,x1) => x0.querySelector(x1),
      rI: x0 => x0.deref(),
      rJ: x0 => globalThis.Module_soloud._disposeSound(x0),
      rK: x0 => x0.name,
      rL: (x0,x1) => x0.querySelector(x1),
      s: () => ({}),
      sB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      sC: (x0,x1) => x0.createElement(x1),
      sD: x0 => globalThis.parseFloat(x0),
      sE: x0 => x0.bottom,
      sF: x0 => x0.now(),
      sG: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      sH: (x0,x1) => { x0.title = x1 },
      sI: () => globalThis.WeakRef,
      sJ: (x0,x1,x2) => globalThis.Module_soloud._addAudioDataStream(x0,x1,x2),
      sK: x0 => x0.statusText,
      sL: (x0,x1) => x0.createElement(x1),
      t: (o, p, v) => o[p] = v,
      tB: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      tC: x0 => x0.scale,
      tD: (x0,x1) => x0.getComputedStyle(x1),
      tE: x0 => x0.right,
      tF: x0 => x0.performance,
      tG: o => Object.keys(o),
      tH: (x0,x1) => x0.vibrate(x1),
      tI: x0 => globalThis.Module_soloud._getIsValidVoiceHandle(x0),
      tJ: (x0,x1,x2,x3,x4,x5,x6,x7,x8) => globalThis.Module_soloud._setBufferStream(x0,x1,x2,x3,x4,x5,x6,x7,x8),
      tK: x0 => x0.url,
      tL: (x0,x1) => x0.append(x1),
      u: () => [],
      uB: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      uC: x0 => x0.visualViewport,
      uD: x0 => x0.documentElement,
      uE: x0 => x0.clientY,
      uF: x0 => new Uint8Array(x0),
      uG: x0 => x0.state,
      uH: x0 => x0.content,
      uI: x0 => globalThis.Module_soloud._malloc(x0),
      uJ: (x0,x1,x2) => ({numberOfChannels: x0,length: x1,sampleRate: x2}),
      uK: x0 => x0.status,
      uL: x0 => x0.body,
      v: (a, i) => a.push(i),
      vB: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      vC: x0 => x0.devicePixelRatio,
      vD: x0 => x0.computedStyleMap(),
      vE: x0 => x0.clientX,
      vF: (x0,x1,x2) => x0.slice(x1,x2),
      vG: x0 => x0.hash,
      vH: x0 => x0.document,
      vI: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9,x10,x11,x12) => globalThis.Module_soloud._playWithFadeIn(x0,x1,x2,x3,x4,x5,x6,x7,x8,x9,x10,x11,x12),
      vJ: x0 => new OfflineAudioContext(x0),
      vK: x0 => x0.getReader(),
      vL: (x0,x1) => { x0.id = x1 },
      w: x0 => new Int8Array(x0),
      wB: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      wC: x0 => x0.height,
      wD: (x0,x1) => x0.get(x1),
      wE: x0 => x0.changedTouches,
      wF: (x0,x1) => x0.decode(x1),
      wG: x0 => x0.state,
      wH: (x0,x1,x2) => x0.insertBefore(x1,x2),
      wI: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9,x10,x11) => globalThis.Module_soloud._play(x0,x1,x2,x3,x4,x5,x6,x7,x8,x9,x10,x11),
      wJ: (x0,x1) => x0.decodeAudioData(x1),
      wK: x0 => x0.read(),
      wL: () => globalThis.document,
      x: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      xB: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      xC: x0 => x0.width,
      xD: (o, p) => p in o,
      xE: x0 => x0.key,
      xF: (x0,x1) => x0.adoptText(x1),
      xG: (x0,x1) => x0.go(x1),
      xH: x0 => x0.id,
      xI: (x0,x1) => globalThis.Module_soloud.getValue(x0,x1),
      xJ: (x0,x1) => x0.getChannelData(x1),
      xK: x0 => x0.value,
      xL: x0 => globalThis.Intl.supportedValuesOf(x0),
      y: x0 => new Uint8Array(x0),
      yB: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      yC: x0 => x0.screen,
      yD: (x0,x1) => { x0.textContent = x1 },
      yE: x0 => x0.identifier,
      yF: x0 => x0.first(),
      yG: (x0,x1) => x0.querySelectorAll(x1),
      yH: x0 => x0.offsetHeight,
      yI: x0 => globalThis.Module_soloud._free(x0),
      yJ: x0 => x0.sampleRate,
      yK: x0 => x0.done,
      yL: () => globalThis.Intl.DateTimeFormat(),
      z: x0 => new Uint8ClampedArray(x0),
      zB: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      zC: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      zD: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      zE: x0 => x0.touches,
      zF: x0 => x0.next(),
      zG: (x0,x1) => x0.removeProperty(x1),
      zH: x0 => x0.offsetWidth,
      zI: () => globalThis.Module_soloud._isInited(),
      zJ: x0 => x0.length,
      zK: x0 => x0.cancel(),
      zL: x0 => x0.resolvedOptions(),

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}
