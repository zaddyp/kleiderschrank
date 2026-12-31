import { rechne, schreib } from './rechnen.js';
onmessage = e => { try { const b = schreib(rechne(e.data.s)); postMessage({ nr: e.data.nr, b }, [b]); } catch (_) { postMessage({ nr: e.data.nr }); } };
