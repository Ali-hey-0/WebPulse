export default {
    async encrypt(data, key) {
        const s = JSON.stringify(data);
        let o = "";
        for (let i = 0; i < s.length; i++) {
            o += String.fromCharCode(s.charCodeAt(i) ^ key.charCodeAt(i % key.length));
        }
        const d = btoa(o);
        let h = 0;
        for (let i = 0; i < d.length; i++) {
            h += d.charCodeAt(i);
        }
        h %= 256;
        return { data: d, hmac: h.toString(16).padStart(2, "0") };
    },
    async encryptWasm(data, pk) {
        try {
            const m = await WebAssembly.instantiateStreaming(fetch("/crypto.wasm"));
            const e = m.instance.exports;
            const d = new TextEncoder().encode(JSON.stringify(data));
            const b = new Uint8Array(e.memory.buffer, e.alloc(d.length), d.length);
            b.set(d);
            e.encrypt(b.byteOffset, d.length, new TextEncoder().encode(pk).byteOffset);
            return btoa(String.fromCharCode(...b));
        } catch (e) {
            return this.encrypt(data, "x-s-k").data;
        }
    }
};