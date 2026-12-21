/* =====================================================================
 * guoapp modules -> TVBox spider  (auto-generated adapter)
 * Source module: 泰圈 (taiquan)
 * Emulates the guoapp `host` runtime API on TVBox QuickJS.
 * NOTE: no "use strict" — TVBox evals this file; entry functions (init/home/
 * category/detail/play/search) must become global declarations.
 * ===================================================================== */

/* ---------------------- source identity ---------------------- */
var GUO_SOURCE = "taiquan";

/* ---------------------- in-memory storage ---------------------- */
var GUO_CACHE = {};
var GUO_STATE = {};

function guoCacheGet(key) {
  try {
    var entry = GUO_CACHE[String(key)];
    if (!entry) return null;
    if (entry.exp > 0 && entry.exp <= Date.now()) { delete GUO_CACHE[String(key)]; return null; }
    return entry.value;
  } catch (e) { return null; }
}

function guoCacheSet(key, value, ttlMs) {
  try {
    GUO_CACHE[String(key)] = {
      value: value === undefined || value === null ? null : String(value),
      exp: ttlMs && ttlMs > 0 ? Date.now() + Number(ttlMs) : 0
    };
  } catch (e) {}
}

function guoLoadState(key) {
  var v = GUO_STATE[String(key)];
  if (v === undefined) throw new Error("guoapp: state not found");
  return v;
}

function guoSaveState(key, value) {
  GUO_STATE[String(key)] = value === undefined || value === null ? "" : String(value);
}

/* ---------------------- UTF-8 / base64 / hex ---------------------- */
function guoUtf8Encode(str) {
  str = String(str);
  var bytes = [];
  for (var i = 0; i < str.length; i++) {
    var code = str.charCodeAt(i);
    if (code >= 0xD800 && code <= 0xDBFF && i + 1 < str.length) {
      var lo = str.charCodeAt(i + 1);
      if (lo >= 0xDC00 && lo <= 0xDFFF) { code = 0x10000 + ((code - 0xD800) << 10) + (lo - 0xDC00); i++; }
    }
    if (code < 0x80) bytes.push(code);
    else if (code < 0x800) bytes.push(0xC0 | (code >> 6), 0x80 | (code & 63));
    else if (code < 0x10000) bytes.push(0xE0 | (code >> 12), 0x80 | ((code >> 6) & 63), 0x80 | (code & 63));
    else bytes.push(0xF0 | (code >> 18), 0x80 | ((code >> 12) & 63), 0x80 | ((code >> 6) & 63), 0x80 | (code & 63));
  }
  return new Uint8Array(bytes);
}

function guoUtf8Decode(input) {
  if (input === null || input === undefined) return "";
  if (typeof input === "string") return input;
  var bytes;
  try { bytes = input instanceof Uint8Array ? input : new Uint8Array(input); }
  catch (e) { return String(input); }
  var out = "";
  var i = 0;
  while (i < bytes.length) {
    var b = bytes[i], code;
    if (b < 0x80) { code = b; i += 1; }
    else if ((b & 0xE0) === 0xC0) { code = ((b & 31) << 6) | (bytes[i + 1] & 63); i += 2; }
    else if ((b & 0xF0) === 0xE0) { code = ((b & 15) << 12) | ((bytes[i + 1] & 63) << 6) | (bytes[i + 2] & 63); i += 3; }
    else if ((b & 0xF8) === 0xF0) { code = ((b & 7) << 18) | ((bytes[i + 1] & 63) << 12) | ((bytes[i + 2] & 63) << 6) | (bytes[i + 3] & 63); i += 4; }
    else { code = b; i += 1; }
    if (code >= 0x10000) {
      code -= 0x10000;
      out += String.fromCharCode(0xD800 + (code >> 10), 0xDC00 + (code & 0x3FF));
    } else out += String.fromCharCode(code);
  }
  return out;
}

var GUO_B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function guoBase64Encode(input) {
  var bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  var out = "";
  var i;
  for (i = 0; i + 2 < bytes.length; i += 3) {
    var v = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
    out += GUO_B64.charAt((v >> 18) & 63) + GUO_B64.charAt((v >> 12) & 63) + GUO_B64.charAt((v >> 6) & 63) + GUO_B64.charAt(v & 63);
  }
  var rest = bytes.length - i;
  if (rest === 1) {
    var v1 = bytes[i] << 16;
    out += GUO_B64.charAt((v1 >> 18) & 63) + GUO_B64.charAt((v1 >> 12) & 63) + "==";
  } else if (rest === 2) {
    var v2 = (bytes[i] << 16) | (bytes[i + 1] << 8);
    out += GUO_B64.charAt((v2 >> 18) & 63) + GUO_B64.charAt((v2 >> 12) & 63) + GUO_B64.charAt((v2 >> 6) & 63) + "=";
  }
  return out;
}

function guoBase64Decode(text) {
  var str = String(text).replace(/[\r\n\t\s]/g, "").replace(/-/g, "+").replace(/_/g, "/");
  var len = str.length;
  var pad = 0;
  if (len > 0 && str.charAt(len - 1) === "=") pad++;
  if (len > 1 && str.charAt(len - 2) === "=") pad++;
  var out = new Uint8Array(Math.floor(len * 3 / 4) - pad);
  var o = 0, buf = 0, bits = 0;
  for (var i = 0; i < len; i++) {
    var ch = str.charAt(i);
    if (ch === "=") break;
    var c = GUO_B64.indexOf(ch);
    if (c < 0) throw new Error("invalid base64 character");
    buf = (buf << 6) | c;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out[o++] = (buf >> bits) & 0xFF;
    }
  }
  return out.subarray(0, o);
}

var GUO_HEXC = "0123456789abcdef";

function guoHexEncode(input) {
  var bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  var out = "";
  for (var i = 0; i < bytes.length; i++) {
    out += GUO_HEXC.charAt(bytes[i] >> 4) + GUO_HEXC.charAt(bytes[i] & 15);
  }
  return out;
}

function guoHexDecode(text) {
  var str = String(text).replace(/[\r\n\t\s]/g, "").toLowerCase();
  if (str.length % 2 !== 0) throw new Error("invalid hex length");
  var out = new Uint8Array(str.length / 2);
  for (var i = 0; i < str.length; i += 2) {
    var hi = parseInt(str.charAt(i), 16), lo = parseInt(str.charAt(i + 1), 16);
    if (isNaN(hi) || isNaN(lo)) throw new Error("invalid hex character");
    out[i / 2] = (hi << 4) | lo;
  }
  return out;
}

function guoRandomBytes(count) {
  var out = new Uint8Array(count);
  for (var i = 0; i < count; i++) out[i] = Math.floor(Math.random() * 256) & 0xFF;
  return out;
}

function guoBytesOf(input) {
  if (typeof input === "string") return guoUtf8Encode(input);
  if (input instanceof Uint8Array) return input;
  return new Uint8Array(input);
}

/* ---------------------- MD5 ---------------------- */
function guoMd5(input) {
  var bytes = guoBytesOf(input);
  var S = [7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,
           5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,
           4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,
           6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
  var K = new Int32Array(64);
  for (var i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) | 0;
  var a0 = 0x67452301 | 0, b0 = 0xefcdab89 | 0, c0 = 0x98badcfe | 0, d0 = 0x10325476 | 0;
  var msgLen = bytes.length;
  var paddedLen = (((msgLen + 8) >> 6) + 1) << 6;
  var M = new Uint8Array(paddedLen);
  M.set(bytes);
  M[msgLen] = 0x80;
  var bitLen = msgLen * 8;
  for (var p = 0; p < 8; p++) M[paddedLen - 8 + p] = Math.floor(bitLen / Math.pow(2, p * 8)) & 0xFF;
  var X = new Int32Array(16);
  for (var chunk = 0; chunk < paddedLen; chunk += 64) {
    for (var j = 0; j < 16; j++) {
      X[j] = M[chunk + j * 4] | (M[chunk + j * 4 + 1] << 8) | (M[chunk + j * 4 + 2] << 16) | (M[chunk + j * 4 + 3] << 24);
    }
    var A = a0, B = b0, C = c0, D = d0;
    for (var k = 0; k < 64; k++) {
      var F, g;
      if (k < 16) { F = (B & C) | (~B & D); g = k; }
      else if (k < 32) { F = (D & B) | (~D & C); g = (5 * k + 1) % 16; }
      else if (k < 48) { F = B ^ C ^ D; g = (3 * k + 5) % 16; }
      else { F = C ^ (B | ~D); g = (7 * k) % 16; }
      F = (F + A + K[k] + X[g]) | 0;
      A = D; D = C; C = B;
      B = (B + ((F << S[k]) | (F >>> (32 - S[k])))) | 0;
    }
    a0 = (a0 + A) | 0; b0 = (b0 + B) | 0; c0 = (c0 + C) | 0; d0 = (d0 + D) | 0;
  }
  var out = new Uint8Array(16);
  var regs = [a0, b0, c0, d0];
  for (var r = 0; r < 4; r++) {
    out[r * 4] = regs[r] & 0xFF;
    out[r * 4 + 1] = (regs[r] >>> 8) & 0xFF;
    out[r * 4 + 2] = (regs[r] >>> 16) & 0xFF;
    out[r * 4 + 3] = (regs[r] >>> 24) & 0xFF;
  }
  return out;
}

/* ---------------------- SHA-256 ---------------------- */
function guoSha256(input) {
  var bytes = guoBytesOf(input);
  var K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
           0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
           0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
           0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
           0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
           0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
           0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
           0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  var msgLen = bytes.length;
  var paddedLen = (((msgLen + 8) >> 6) + 1) << 6;
  var M = new Uint8Array(paddedLen);
  M.set(bytes);
  M[msgLen] = 0x80;
  var bitLen = msgLen * 8;
  for (var p = 0; p < 8; p++) M[paddedLen - 1 - p] = Math.floor(bitLen / Math.pow(2, p * 8)) & 0xFF;
  var W = new Int32Array(64);
  function rotr(x, n) { return ((x >>> n) | (x << (32 - n))) | 0; }
  for (var chunk = 0; chunk < paddedLen; chunk += 64) {
    for (var t = 0; t < 16; t++) {
      W[t] = (M[chunk + t * 4] << 24) | (M[chunk + t * 4 + 1] << 16) | (M[chunk + t * 4 + 2] << 8) | M[chunk + t * 4 + 3];
    }
    for (var t2 = 16; t2 < 64; t2++) {
      var s0 = rotr(W[t2 - 15], 7) ^ rotr(W[t2 - 15], 18) ^ (W[t2 - 15] >>> 3);
      var s1 = rotr(W[t2 - 2], 17) ^ rotr(W[t2 - 2], 19) ^ (W[t2 - 2] >>> 10);
      W[t2] = (W[t2 - 16] + s0 + W[t2 - 7] + s1) | 0;
    }
    var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
    for (var k = 0; k < 64; k++) {
      var S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      var ch = (e & f) ^ (~e & g);
      var temp1 = (h + S1 + ch + K[k] + W[k]) | 0;
      var S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      var maj = (a & b) ^ (a & c) ^ (b & c);
      var temp2 = (S0 + maj) | 0;
      h = g; g = f; f = e; e = (d + temp1) | 0; d = c; c = b; b = a; a = (temp1 + temp2) | 0;
    }
    H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
    H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
  }
  var out = new Uint8Array(32);
  for (var r = 0; r < 8; r++) {
    out[r * 4] = (H[r] >>> 24) & 0xFF;
    out[r * 4 + 1] = (H[r] >>> 16) & 0xFF;
    out[r * 4 + 2] = (H[r] >>> 8) & 0xFF;
    out[r * 4 + 3] = H[r] & 0xFF;
  }
  return out;
}

/* ---------------------- AES-CBC ---------------------- */
var GUO_AES_SBOX = [0x63,0x7c,0x77,0x7b,0xf2,0x6b,0x6f,0xc5,0x30,0x01,0x67,0x2b,0xfe,0xd7,0xab,0x76,
0xca,0x82,0xc9,0x7d,0xfa,0x59,0x47,0xf0,0xad,0xd4,0xa2,0xaf,0x9c,0xa4,0x72,0xc0,
0xb7,0xfd,0x93,0x26,0x36,0x3f,0xf7,0xcc,0x34,0xa5,0xe5,0xf1,0x71,0xd8,0x31,0x15,
0x04,0xc7,0x23,0xc3,0x18,0x96,0x05,0x9a,0x07,0x12,0x80,0xe2,0xeb,0x27,0xb2,0x75,
0x09,0x83,0x2c,0x1a,0x1b,0x6e,0x5a,0xa0,0x52,0x3b,0xd6,0xb3,0x29,0xe3,0x2f,0x84,
0x53,0xd1,0x00,0xed,0x20,0xfc,0xb1,0x5b,0x6a,0xcb,0xbe,0x39,0x4a,0x4c,0x58,0xcf,
0xd0,0xef,0xaa,0xfb,0x43,0x4d,0x33,0x85,0x45,0xf9,0x02,0x7f,0x50,0x3c,0x9f,0xa8,
0x51,0xa3,0x40,0x8f,0x92,0x9d,0x38,0xf5,0xbc,0xb6,0xda,0x21,0x10,0xff,0xf3,0xd2,
0xcd,0x0c,0x13,0xec,0x5f,0x97,0x44,0x17,0xc4,0xa7,0x7e,0x3d,0x64,0x5d,0x19,0x73,
0x60,0x81,0x4f,0xdc,0x22,0x2a,0x90,0x88,0x46,0xee,0xb8,0x14,0xde,0x5e,0x0b,0xdb,
0xe0,0x32,0x3a,0x0a,0x49,0x06,0x24,0x5c,0xc2,0xd3,0xac,0x62,0x91,0x95,0xe4,0x79,
0xe7,0xc8,0x37,0x6d,0x8d,0xd5,0x4e,0xa9,0x6c,0x56,0xf4,0xea,0x65,0x7a,0xae,0x08,
0xba,0x78,0x25,0x2e,0x1c,0xa6,0xb4,0xc6,0xe8,0xdd,0x74,0x1f,0x4b,0xbd,0x8b,0x8a,
0x70,0x3e,0xb5,0x66,0x48,0x03,0xf6,0x0e,0x61,0x35,0x57,0xb9,0x86,0xc1,0x1d,0x9e,
0xe1,0xf8,0x98,0x11,0x69,0xd9,0x8e,0x94,0x9b,0x1e,0x87,0xe9,0xce,0x55,0x28,0xdf,
0x8c,0xa1,0x89,0x0d,0xbf,0xe6,0x42,0x68,0x41,0x99,0x2d,0x0f,0xb0,0x54,0xbb,0x16];
var GUO_AES_INV_SBOX = new Array(256);
for (var _si = 0; _si < 256; _si++) GUO_AES_INV_SBOX[GUO_AES_SBOX[_si]] = _si;
var GUO_AES_RCON = [0x01,0x02,0x04,0x08,0x10,0x20,0x40,0x80,0x1b,0x36];

function guoAesExpandKey(keyBytes) {
  var nk = keyBytes.length / 4;
  var nr = nk + 6;
  var w = new Array(4 * (nr + 1));
  for (var i = 0; i < nk; i++) {
    w[i] = [keyBytes[4 * i], keyBytes[4 * i + 1], keyBytes[4 * i + 2], keyBytes[4 * i + 3]];
  }
  for (var i2 = nk; i2 < 4 * (nr + 1); i2++) {
    var temp = [w[i2 - 1][0], w[i2 - 1][1], w[i2 - 1][2], w[i2 - 1][3]];
    if (i2 % nk === 0) {
      temp = [GUO_AES_SBOX[temp[1]] ^ GUO_AES_RCON[i2 / nk - 1], GUO_AES_SBOX[temp[2]], GUO_AES_SBOX[temp[3]], GUO_AES_SBOX[temp[0]]];
    } else if (nk > 6 && i2 % nk === 4) {
      temp = [GUO_AES_SBOX[temp[0]], GUO_AES_SBOX[temp[1]], GUO_AES_SBOX[temp[2]], GUO_AES_SBOX[temp[3]]];
    }
    w[i2] = [w[i2 - nk][0] ^ temp[0], w[i2 - nk][1] ^ temp[1], w[i2 - nk][2] ^ temp[2], w[i2 - nk][3] ^ temp[3]];
  }
  return { w: w, nr: nr };
}

function guoAesXtime(a) {
  var hi = a & 0x80;
  a = (a << 1) & 0xFF;
  return hi === 0x80 ? (a ^ 0x1B) & 0xFF : a;
}

function guoAesMul(a, b) {
  var result = 0;
  while (b > 0) {
    if ((b & 1) !== 0) result ^= a;
    a = guoAesXtime(a);
    b >>= 1;
  }
  return result & 0xFF;
}

function guoAesEncryptBlock(block, ctx) {
  var nr = ctx.nr, w = ctx.w;
  var s = new Array(16);
  for (var i = 0; i < 16; i++) s[i] = block[i] ^ w[0][Math.floor(i / 4)][i % 4];
  for (var round = 1; round <= nr; round++) {
    var t = new Array(16);
    // SubBytes + ShiftRows combined (state is column-major: s[col*4+row])
    for (var c = 0; c < 4; c++) {
      for (var r2 = 0; r2 < 4; r2++) {
        t[c * 4 + r2] = GUO_AES_SBOX[s[((c + r2) % 4) * 4 + r2]];
      }
    }
    if (round < nr) {
      // MixColumns
      for (var c2 = 0; c2 < 4; c2++) {
        var a0 = t[c2 * 4], a1 = t[c2 * 4 + 1], a2 = t[c2 * 4 + 2], a3 = t[c2 * 4 + 3];
        t[c2 * 4]     = guoAesMul(a0, 2) ^ guoAesMul(a1, 3) ^ a2 ^ a3;
        t[c2 * 4 + 1] = a0 ^ guoAesMul(a1, 2) ^ guoAesMul(a2, 3) ^ a3;
        t[c2 * 4 + 2] = a0 ^ a1 ^ guoAesMul(a2, 2) ^ guoAesMul(a3, 3);
        t[c2 * 4 + 3] = guoAesMul(a0, 3) ^ a1 ^ a2 ^ guoAesMul(a3, 2);
      }
    }
    var rk = w[round * 4];
    for (var i3 = 0; i3 < 16; i3++) s[i3] = t[i3] ^ rk[Math.floor(i3 / 4)][i3 % 4];
  }
  var out = new Uint8Array(16);
  for (var c3 = 0; c3 < 4; c3++) {
    for (var r3 = 0; r3 < 4; r3++) out[c3 * 4 + r3] = s[c3 * 4 + r3];
  }
  return out;
}

function guoAesDecryptBlock(block, ctx) {
  var nr = ctx.nr, w = ctx.w;
  var s = new Array(16);
  for (var i = 0; i < 16; i++) s[i] = block[i] ^ w[nr][Math.floor(i / 4)][i % 4];
  for (var round = nr - 1; round >= 0; round--) {
    var t = new Array(16);
    // InvShiftRows + InvSubBytes
    for (var c = 0; c < 4; c++) {
      for (var r2 = 0; r2 < 4; r2++) {
        t[c * 4 + r2] = GUO_AES_INV_SBOX[s[((c - r2 + 4) % 4) * 4 + r2]];
      }
    }
    var rk = w[round];
    for (var i2 = 0; i2 < 16; i2++) t[i2] ^= rk[Math.floor(i2 / 4)][i2 % 4];
    if (round > 0) {
      // InvMixColumns
      for (var c2 = 0; c2 < 4; c2++) {
        var a0 = t[c2 * 4], a1 = t[c2 * 4 + 1], a2 = t[c2 * 4 + 2], a3 = t[c2 * 4 + 3];
        t[c2 * 4]     = guoAesMul(a0, 14) ^ guoAesMul(a1, 11) ^ guoAesMul(a2, 13) ^ guoAesMul(a3, 9);
        t[c2 * 4 + 1] = guoAesMul(a0, 9) ^ guoAesMul(a1, 14) ^ guoAesMul(a2, 11) ^ guoAesMul(a3, 13);
        t[c2 * 4 + 2] = guoAesMul(a0, 13) ^ guoAesMul(a1, 9) ^ guoAesMul(a2, 14) ^ guoAesMul(a3, 11);
        t[c2 * 4 + 3] = guoAesMul(a0, 11) ^ guoAesMul(a1, 13) ^ guoAesMul(a2, 9) ^ guoAesMul(a3, 14);
      }
    }
    for (var i3 = 0; i3 < 16; i3++) s[i3] = t[i3];
  }
  var out = new Uint8Array(16);
  for (var c3 = 0; c3 < 4; c3++) {
    for (var r3 = 0; r3 < 4; r3++) out[c3 * 4 + r3] = s[c3 * 4 + r3];
  }
  return out;
}

function guoAesCbcEncrypt(key, iv, data) {
  var keyBytes = guoBytesOf(key), ivBytes = guoBytesOf(iv), dataBytes = guoBytesOf(data);
  if (keyBytes.length !== 16 && keyBytes.length !== 24 && keyBytes.length !== 32) throw new Error("invalid AES key length");
  if (ivBytes.length !== 16) throw new Error("invalid AES iv length");
  if (dataBytes.length === 0 || dataBytes.length % 16 !== 0) throw new Error("invalid AES data length");
  var ctx = guoAesExpandKey(keyBytes);
  var out = new Uint8Array(dataBytes.length);
  var prev = new Uint8Array(ivBytes);
  for (var off = 0; off < dataBytes.length; off += 16) {
    var block = new Uint8Array(16);
    for (var i = 0; i < 16; i++) block[i] = dataBytes[off + i] ^ prev[i];
    var enc = guoAesEncryptBlock(block, ctx);
    out.set(enc, off);
    prev = enc;
  }
  return out;
}

function guoAesCbcDecrypt(key, iv, data) {
  var keyBytes = guoBytesOf(key), ivBytes = guoBytesOf(iv), dataBytes = guoBytesOf(data);
  if (keyBytes.length !== 16 && keyBytes.length !== 24 && keyBytes.length !== 32) throw new Error("invalid AES key length");
  if (ivBytes.length !== 16) throw new Error("invalid AES iv length");
  if (dataBytes.length === 0 || dataBytes.length % 16 !== 0) throw new Error("invalid AES data length");
  var ctx = guoAesExpandKey(keyBytes);
  var out = new Uint8Array(dataBytes.length);
  var prev = new Uint8Array(ivBytes);
  for (var off = 0; off < dataBytes.length; off += 16) {
    var block = new Uint8Array(16);
    for (var i = 0; i < 16; i++) block[i] = dataBytes[off + i];
    var dec = guoAesDecryptBlock(block, ctx);
    for (var j = 0; j < 16; j++) out[off + j] = dec[j] ^ prev[j];
    prev = block;
  }
  return out;
}

/* ---------------------- URL parse / resolve ---------------------- */
function guoParseUrl(raw) {
  raw = String(raw);
  var m = /^(https?):\/\/(?:([^@\/?#]*)@)?([^\/?#]*)(\/[^?#]*)?(\?[^#]*)?([\s\S]*)?$/i.exec(raw);
  if (!m) throw new Error("invalid url: " + raw);
  var scheme = m[1].toLowerCase();
  var userInfo = m[2] || "";
  var hostPart = m[3] || "";
  var path = m[4] || "";
  var query = m[5] || "";
  var hash = m[6] || "";
  var port = "";
  var hostname = hostPart;
  var idx = hostPart.lastIndexOf(":");
  if (idx > 0) {
    var tail = hostPart.slice(idx + 1);
    if (/^\d+$/.test(tail)) { port = tail; hostname = hostPart.slice(0, idx); }
  }
  if (path === "") path = "/";
  return {
    scheme: scheme,
    protocol: scheme + ":",
    hostname: hostname,
    port: port,
    host: port !== "" ? hostname + ":" + port : hostname,
    path: path,
    pathname: path,
    search: query,
    query: query ? query.slice(1) : "",
    hash: hash,
    userInfo: userInfo,
    origin: scheme + "://" + hostPart,
    href: scheme + "://" + (userInfo ? userInfo + "@" : "") + hostPart + path + query + hash
  };
}

function guoResolveUrl(base, ref) {
  var b = guoParseUrl(base);
  ref = String(ref === undefined || ref === null ? "" : ref).trim();
  if (ref === "") return b.href;
  if (/^https?:\/\//i.test(ref)) return ref;
  if (ref.indexOf("//") === 0) return b.scheme + ":" + ref;
  var hash = "";
  var hIdx = ref.indexOf("#");
  if (hIdx >= 0) { hash = ref.slice(hIdx); ref = ref.slice(0, hIdx); }
  var query = "";
  var qIdx = ref.indexOf("?");
  if (qIdx >= 0) { query = ref.slice(qIdx); ref = ref.slice(0, qIdx); }
  var basePath = b.path || "/";
  var path;
  if (ref === "") {
    path = basePath;
  } else if (ref.charAt(0) === "/") {
    path = ref;
  } else {
    var dir = basePath.slice(0, basePath.lastIndexOf("/") + 1);
    if (dir === "") dir = "/";
    path = dir + ref;
  }
  var segs = path.split("/");
  var out = [];
  for (var i = 0; i < segs.length; i++) {
    var s = segs[i];
    if (s === "." || s === "") {
      if (s === "" && (i === 0 || i === segs.length - 1)) out.push(s);
      continue;
    }
    if (s === "..") {
      if (out.length > 1 || (out.length === 1 && out[0] !== "")) out.pop();
      continue;
    }
    out.push(s);
  }
  path = out.join("/");
  if (path.charAt(0) !== "/") path = "/" + path;
  return b.scheme + "://" + b.host + path + query + hash;
}

/* ---------------------- HTML parser ---------------------- */
var GUO_VOID_TAGS = { area: 1, base: 1, br: 1, col: 1, embed: 1, hr: 1, img: 1, input: 1, link: 1, meta: 1, param: 1, source: 1, track: 1, wbr: 1 };
var GUO_RAW_TAGS = { script: 1, style: 1 };

function guoParseHtml(html) {
  var root = { tag: "#root", attrs: {}, children: [] };
  var stack = [root];
  var i = 0, n = html.length;

  function addText(text, parent) {
    if (text === "") return;
    var p = parent || stack[stack.length - 1];
    var node = { tag: undefined, attrs: null, children: [], text: text, parent: p };
    p.children.push(node);
  }

  while (i < n) {
    var lt = html.indexOf("<", i);
    if (lt < 0) { addText(html.slice(i)); break; }
    if (lt > i) addText(html.slice(i, lt));
    if (html.indexOf("<!--", lt) === lt) {
      var end = html.indexOf("-->", lt + 4);
      i = end < 0 ? n : end + 3;
      continue;
    }
    if (html.indexOf("<![CDATA[", lt) === lt) {
      var end2 = html.indexOf("]]>", lt + 9);
      i = end2 < 0 ? n : end2 + 3;
      continue;
    }
    var next = html.charAt(lt + 1);
    if (next === "!" || next === "?") {
      var gt0 = html.indexOf(">", lt);
      i = gt0 < 0 ? n : gt0 + 1;
      continue;
    }
    if (next === "/") {
      var gt1 = html.indexOf(">", lt);
      if (gt1 < 0) { i = n; break; }
      var closeName = html.slice(lt + 2, gt1).replace(/\s+/g, "").toLowerCase();
      for (var s = stack.length - 1; s >= 1; s--) {
        if (stack[s].tag === closeName) { stack.length = s; break; }
      }
      i = gt1 + 1;
      continue;
    }
    var m = /^<([a-zA-Z][a-zA-Z0-9:_\-]*)/.exec(html.slice(lt));
    if (!m) { addText("<"); i = lt + 1; continue; }
    var tag = m[1].toLowerCase();
    var j = lt + m[0].length;
    var k = j, inQuote = 0;
    while (k < n) {
      var ch = html.charAt(k);
      if (inQuote === 1) { if (ch === '"') inQuote = 0; }
      else if (inQuote === 2) { if (ch === "'") inQuote = 0; }
      else if (ch === '"') inQuote = 1;
      else if (ch === "'") inQuote = 2;
      else if (ch === ">") break;
      k++;
    }
    var attrStr = html.slice(j, k);
    i = k + 1;
    var attrs = {};
    var attrRe = /([^\s"'=<>`]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|[^\s"'=<>`]+))?/g;
    var am;
    while ((am = attrRe.exec(attrStr)) !== null) {
      var name = am[1].toLowerCase();
      var value = am[2] !== undefined ? am[2] : (am[3] !== undefined ? am[3] : (am[4] !== undefined ? am[4] : ""));
      if (!(name in attrs)) attrs[name] = value;
    }
    var node = { tag: tag, attrs: attrs, children: [], parent: stack[stack.length - 1] };
    stack[stack.length - 1].children.push(node);
    if (GUO_RAW_TAGS[tag]) {
      var rest = html.slice(i);
      var closeRe = new RegExp("</" + tag + "\\s*>", "i");
      var cm = closeRe.exec(rest);
      var raw = cm ? rest.slice(0, cm.index) : rest;
      addText(raw, node);
      i = cm ? i + cm.index + cm[0].length : n;
    } else if (!GUO_VOID_TAGS[tag]) {
      stack.push(node);
    }
  }
  return root;
}

/* ---------------------- HTTP via TVBox req() ---------------------- */
var GUO_DEFAULT_UA = "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36";

function guoHttp(options) {
  options = options || {};
  var headers = {};
  var src = options.headers || {};
  for (var key in src) {
    if (src[key] !== undefined && src[key] !== null) headers[key] = String(src[key]);
  }
  var method = String(options.method || "GET").toUpperCase();
  var opt = { method: method, headers: headers };
  var body = options.body;
  if (body !== undefined && body !== null && body !== "" && method !== "GET") {
    opt.body = typeof body === "string" ? body : guoUtf8Decode(body);
  }
  var resp;
  try {
    if (typeof req === "function") {
      resp = req(options.url, opt);
    } else if (typeof fetch === "function") {
      resp = fetch(options.url, opt);
    } else {
      throw new Error("TVBox 未提供 req() 网络接口");
    }
  } catch (e) {
    throw new Error("HTTP 请求失败: " + (e && e.message ? e.message : String(e)));
  }
  var content = "", respHeaders = {}, status = 200, finalUrl = options.url;
  if (typeof resp === "string") {
    content = resp;
  } else if (resp && typeof resp === "object") {
    if (typeof resp.content === "string") content = resp.content;
    else if (typeof resp.body === "string") content = resp.body;
    else if (typeof resp.text === "string") content = resp.text;
    else if (resp.content !== undefined) content = String(resp.content);
    else if (resp.body !== undefined && resp.body !== null && typeof resp.body !== "object") content = String(resp.body);
    respHeaders = resp.headers || {};
    status = resp.code || resp.status || 200;
    if (typeof status !== "number") status = parseInt(status, 10) || 200;
    finalUrl = resp.url || resp.finalUrl || resp.location || options.url;
  }
  return { status: status, body: content, headers: respHeaders, url: finalUrl };
}

function guoFetchText(options) {
  options = options || {};
  var headers = {};
  headers["User-Agent"] = options.userAgent || GUO_DEFAULT_UA;
  if (options.referer) headers["Referer"] = options.referer;
  if (options.cookie) headers["Cookie"] = options.cookie;
  var resp = guoHttp({ url: options.url, method: "GET", headers: headers });
  return { body: resp.body, url: resp.url, headers: resp.headers, status: resp.status };
}

function guoFetchPlaylist(options) {
  options = options || {};
  var headers = {};
  if (options.referer) headers["Referer"] = options.referer;
  if (options.userAgent) headers["User-Agent"] = options.userAgent;
  var credentials = options.credentials || null;
  if (credentials) {
    if (credentials.referer) headers["Referer"] = credentials.referer;
    if (credentials.userAgent) headers["User-Agent"] = credentials.userAgent;
    var extra = credentials.headers || null;
    if (extra) { for (var hk in extra) headers[hk] = String(extra[hk]); }
    var cookie = credentials.cookie || credentials.cookies || "";
    if (cookie) {
      var cookieStr = typeof cookie === "string" ? cookie : (function () {
        var parts = [];
        for (var ck in cookie) parts.push(ck + "=" + cookie[ck]);
        return parts.join("; ");
      })();
      if (cookieStr) headers["Cookie"] = cookieStr;
    }
  }
  var url = options.url;
  var resp = guoHttp({ url: url, method: "GET", headers: headers });
  var playlist = String(resp.body).replace(/^\uFEFF/, "");
  if (playlist.indexOf("#EXT-X-STREAM-INF") >= 0) {
    var lines = playlist.split(/\r?\n/);
    var bestBw = -1, bestUri = "";
    for (var i = 0; i < lines.length; i++) {
      if (lines[i].indexOf("#EXT-X-STREAM-INF") === 0) {
        var bwMatch = lines[i].match(/BANDWIDTH=(\d+)/);
        var bw = bwMatch ? parseInt(bwMatch[1], 10) : 0;
        var j = i + 1;
        while (j < lines.length && lines[j].replace(/\s/g, "") === "") j++;
        if (j < lines.length && lines[j].charAt(0) !== "#") {
          var uri = lines[j].replace(/\s/g, "");
          if (bw >= bestBw) { bestBw = bw; bestUri = uri; }
        }
      }
    }
    if (bestUri !== "") {
      var mediaUrl = guoResolveUrl(url, bestUri);
      var resp2 = guoHttp({ url: mediaUrl, method: "GET", headers: headers });
      playlist = String(resp2.body).replace(/^\uFEFF/, "");
      url = mediaUrl;
    }
  }
  var durMs = 0;
  var infRe = /#EXTINF:([0-9.]+)/g;
  var mm;
  while ((mm = infRe.exec(playlist)) !== null) durMs += Math.round(parseFloat(mm[1]) * 1000);
  return { playlist: playlist, url: url, durationMs: durMs, status: resp.status };
}

function guoResolveRedirects(urls) {
  var out = [];
  for (var i = 0; i < urls.length; i++) {
    var resp = guoHttp({ url: urls[i], method: "GET", headers: { "User-Agent": GUO_DEFAULT_UA } });
    var finalUrl = resp.url;
    if (!finalUrl || finalUrl === urls[i]) throw new Error("redirect not resolved");
    out.push(finalUrl);
  }
  return out;
}

/* ---------------------- misc host helpers ---------------------- */
function guoPreserveIntegers(text) {
  return String(text).replace(/([:\[,]\s*)(-?\d{16,})\b/g, function (m0, p1, p2) { return p1 + '"' + p2 + '"'; });
}

function guoIdString(value) {
  return value === undefined || value === null ? "" : String(value);
}

/* ---------------------- host object (guoapp runtime emulation) ---------------------- */
var host = {
  source: GUO_SOURCE,
  fetch: function (request) {
    request = request || {};
    return guoHttp({
      url: request.url,
      method: request.method || "GET",
      headers: request.headers,
      body: request.body
    });
  },
  fetchText: function (options) { return guoFetchText(options || {}); },
  fetchPlaylist: function (options) { return guoFetchPlaylist(options || {}); },
  resolveRedirects: function (urls) { return guoResolveRedirects(urls); },
  parseUrl: function (raw) { return guoParseUrl(raw); },
  resolveUrl: function (base, ref) { return guoResolveUrl(base, ref); },
  parseHtml: function (body) { return guoParseHtml(String(body)); },
  dramaId: function (id) { return GUO_SOURCE + ":" + guoIdString(id); },
  chapterId: function (sourceId, key) { return GUO_SOURCE + ":" + guoIdString(sourceId) + ":" + guoIdString(key); },
  cacheGet: function (key) { return guoCacheGet(key); },
  cacheSet: function (key, value, ttlMs) { guoCacheSet(key, value, ttlMs); },
  loadState: function (key) { return guoLoadState(key); },
  saveState: function (key, value) { guoSaveState(key, value); },
  exclusive: function (fn) { return fn(); },
  preserveIntegers: function (text) { return guoPreserveIntegers(text); },
  preferredSite: function () { return ""; },
  reserve: function () { return null; },
  retries: function () { return 1; },
  sleep: function () {},
  log: function () {},
  finishMedia: function (media) { return media; },
  prepareWebMedia: function (media) { return media; },
  utf8Encode: function (text) { return guoUtf8Encode(text); },
  utf8Decode: function (bytes) { return guoUtf8Decode(bytes); },
  base64Encode: function (bytes) { return guoBase64Encode(bytes); },
  base64Decode: function (text) { return guoBase64Decode(text); },
  hexEncode: function (bytes) { return guoHexEncode(bytes); },
  hexDecode: function (text) { return guoHexDecode(text); },
  md5: function (input) { return guoMd5(input); },
  sha256: function (input) { return guoSha256(input); },
  aesCbcEncrypt: function (key, iv, data) { return guoAesCbcEncrypt(key, iv, data); },
  aesCbcDecrypt: function (key, iv, data) { return guoAesCbcDecrypt(key, iv, data); },
  randomBytes: function (count) { return guoRandomBytes(count); },
  gzip: function () { throw new Error("gzip not supported in TVBox runtime"); },
  gunzip: function () { throw new Error("gunzip not supported in TVBox runtime"); },
  toLowerCase: function (value) { return String(value === undefined || value === null ? "" : value).toLowerCase(); }
};

/* ---------------------- module scaffolding ---------------------- */
var module = { exports: {} };

const APP_ID = "317142890720681984";
const SIGN_SECRET = "df102b5f0aec55a5a6a4914312b86b59";
const MASTER_SECRET = "d36d10a9dd9a08cfcb44bd218cfcc0e9";
const DEVICE_ID_RE = /^[0-9a-f]{64}$/;
const HOSTS = ["qbfbf.zshtys888.com", "rgxbm.xiaoxiangkj.com"];
const TABLES_B64 = [
  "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",
].join("");

const B64_ALPHABET = host.utf8Encode("ghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/abcdef");
const ID_LIST = [0x19, 0x3b, 0x75, 0x82, 0x9a, 0xe4];
const ALGO_KEYS = { 0xe4: 8, 0x19: 16, 0x82: 0, 0x9a: 16, 0x3b: 44, 0x75: 16 };
const MASK_DOMAIN = host.utf8Encode("wire-code-mask");
const INTEGRITY_DOMAIN = host.utf8Encode("payload-integrity");
const CAPS = ["v2ts"];
const AD_SLOT_ID = "1418522685259468";
const AD_SLOT_CODE = "player_pre_roll";
const DEFAULT_PLAYER = "Taimi";

const PATHS = {
  "type.listActive": "/api/v1/app/client/type/listActive",
  "home.recommend": "/api/v1/app/client/home/recommend",
  "search.videos": "/api/v1/app/client/video/search",
  "video.detail": "/api/v1/app/client/video/detail",
  "resolve.episodes": "/api/v1/app/client/resolve/episodes",
  "resolve.qualities": "/api/v1/app/client/resolve/qualities",
  "resolve.exchange": "/api/v1/app/client/resolve/exchange",
  "ad.getSignature": "/api/v1/app/client/ad/getSignature",
  "ad.getConfig": "/api/v1/app/client/ad/getConfig",
  "ad.claimReward": "/api/v1/app/client/ad/claimReward",
};

function beBytes64(value) {
  const out = new Uint8Array(8);
  let rest = value;
  for (let i = 7; i >= 0; i--) {
    out[i] = rest & 0xff;
    rest = Math.floor(rest / 256);
  }
  return out;
}

function concatBytes(parts) {
  let total = 0;
  for (let i = 0; i < parts.length; i++) total += parts[i].length;
  const out = new Uint8Array(total);
  let offset = 0;
  for (let i = 0; i < parts.length; i++) {
    out.set(parts[i], offset);
    offset += parts[i].length;
  }
  return out;
}

function toBytes(value) {
  if (value instanceof Uint8Array) return value;
  if (value && value.buffer) return new Uint8Array(value.buffer, value.byteOffset || 0, value.byteLength);
  return new Uint8Array(value || []);
}

function rol8(x, n) {
  x &= 0xff;
  return ((x << n) | (x >>> (8 - n))) & 0xff;
}

function rol32(x, n) {
  return ((x << n) | (x >>> (32 - n))) >>> 0;
}

function sha256(data) {
  return toBytes(host.sha256(data));
}

function hmacSha256(key, data) {
  key = toBytes(key);
  if (key.length > 64) key = sha256(key);
  const pad = new Uint8Array(64);
  pad.set(key);
  const inner = new Uint8Array(64 + data.length);
  const outer = new Uint8Array(64 + 32);
  for (let i = 0; i < 64; i++) {
    inner[i] = pad[i] ^ 0x36;
    outer[i] = pad[i] ^ 0x5c;
  }
  inner.set(data, 64);
  outer.set(sha256(inner), 64);
  return sha256(outer);
}

function randomHex(bytes) {
  return host.hexEncode(host.randomBytes(bytes));
}

function xorCrypt(data, key, decrypt) {
  const out = new Uint8Array(data.length);
  let prev = 0x5a;
  for (let i = 0; i < data.length; i++) {
    if (decrypt) {
      out[i] = key[i & 7] ^ ((prev + i) & 0xff) ^ rol8(data[i], 5);
      prev = data[i];
    } else {
      const v = data[i] ^ ((prev + i) & 0xff) ^ key[i & 7];
      out[i] = rol8(v, 3);
      prev = out[i];
    }
  }
  return out;
}

function rc4Crypt(data, key, decrypt) {
  const s = new Uint8Array(256);
  for (let i = 0; i < 256; i++) s[i] = (i + 13) & 0xff;
  let j = 0;
  for (let i = 0; i < 256; i++) {
    const si = s[i];
    j = (si + (i ^ 0xaa) + j + key[i & 15]) & 0xff;
    s[i] = s[j];
    s[j] = si;
  }
  const out = new Uint8Array(data.length);
  let a = 17;
  let b = 34;
  for (let i = 0; i < data.length; i++) {
    const p = (a + b + 1) & 0xff;
    const pb = s[p];
    const q = (pb + b) & 0xff;
    s[p] = s[q];
    s[q] = pb;
    out[i] = s[((s[p] + pb) ^ key[i & 15]) & 0xff] ^ data[i];
    b = (b + pb) & 0xff;
    a = p;
  }
  return out;
}

function b64Encode(data) {
  const out = [];
  let i = 0;
  const n = data.length;
  for (; i + 3 <= n; i += 3) {
    const a = data[i];
    const b = data[i + 1];
    const c = data[i + 2];
    out.push(B64_ALPHABET[a >> 2]);
    out.push(B64_ALPHABET[((a & 3) << 4) | (b >> 4)]);
    out.push(B64_ALPHABET[((b & 15) << 2) | (c >> 6)]);
    out.push(B64_ALPHABET[c & 63]);
  }
  const rem = n - i;
  if (rem === 1) {
    const a = data[i];
    out.push(B64_ALPHABET[a >> 2]);
    out.push(B64_ALPHABET[(a & 3) << 4]);
  } else if (rem === 2) {
    const a = data[i];
    const b = data[i + 1];
    out.push(B64_ALPHABET[a >> 2]);
    out.push(B64_ALPHABET[((a & 3) << 4) | (b >> 4)]);
    out.push(B64_ALPHABET[(b & 15) << 2]);
  }
  return new Uint8Array(out);
}

function b64Decode(data) {
  const rev = new Uint8Array(256);
  for (let i = 0; i < B64_ALPHABET.length; i++) rev[B64_ALPHABET[i]] = i;
  const out = [];
  let i = 0;
  const n = data.length;
  for (; i + 4 <= n; i += 4) {
    const v = (rev[data[i]] << 18) | (rev[data[i + 1]] << 12) | (rev[data[i + 2]] << 6) | rev[data[i + 3]];
    out.push((v >> 16) & 0xff, (v >> 8) & 0xff, v & 0xff);
  }
  const rem = n - i;
  if (rem === 3) {
    const v = (rev[data[i]] << 18) | (rev[data[i + 1]] << 12) | (rev[data[i + 2]] << 6);
    out.push((v >> 16) & 0xff, (v >> 8) & 0xff);
  } else if (rem === 2) {
    const v = (rev[data[i]] << 18) | (rev[data[i + 1]] << 12);
    out.push((v >> 16) & 0xff);
  }
  return new Uint8Array(out);
}

function pad8(data) {
  const n = 8 - (data.length & 7);
  const out = new Uint8Array(data.length + n);
  out.set(data);
  out.fill(n, data.length);
  return out;
}

function stripPad(data) {
  if (!data.length) return data;
  const n = data[data.length - 1];
  if (n >= 1 && n <= 8) {
    let ok = true;
    for (let i = data.length - n; i < data.length; i++) {
      if (data[i] !== n) {
        ok = false;
        break;
      }
    }
    if (ok) return data.subarray(0, data.length - n);
  }
  return data;
}

const TEA_DELTA = 0xb7e15163;

function teaDecryptBlock(v0, v1, k) {
  let sum = (TEA_DELTA * 32) >>> 0;
  for (let i = 0; i < 32; i++) {
    v1 = (v1 - (((k[2] + (v0 << 5)) >>> 0) ^ ((v0 + sum) >>> 0) ^ ((k[3] + (v0 >>> 3)) >>> 0))) >>> 0;
    v0 = (v0 - (((k[0] + (v1 << 5)) >>> 0) ^ ((v1 + sum) >>> 0) ^ ((k[1] + (v1 >>> 3)) >>> 0))) >>> 0;
    sum = (sum - TEA_DELTA) >>> 0;
  }
  return [v0 >>> 0, v1 >>> 0];
}

function teaEncryptBlock(v0, v1, k) {
  let sum = TEA_DELTA >>> 0;
  for (let i = 0; i < 32; i++) {
    v0 = (v0 + (((k[0] + (v1 << 5)) >>> 0) ^ ((v1 + sum) >>> 0) ^ ((k[1] + (v1 >>> 3)) >>> 0))) >>> 0;
    v1 = (v1 + (((k[2] + (v0 << 5)) >>> 0) ^ ((v0 + sum) >>> 0) ^ ((k[3] + (v0 >>> 3)) >>> 0))) >>> 0;
    sum = (sum + TEA_DELTA) >>> 0;
  }
  return [v0 >>> 0, v1 >>> 0];
}

function teaCrypt(data, key, decrypt) {
  const k = [0, 0, 0, 0];
  for (let i = 0; i < 4; i++) {
    k[i] = ((key[i * 4] << 24) | (key[i * 4 + 1] << 16) | (key[i * 4 + 2] << 8) | key[i * 4 + 3]) >>> 0;
  }
  if (decrypt) {
    const out = new Uint8Array(data.length);
    for (let i = 0; i + 8 <= data.length; i += 8) {
      const v0 = ((data[i] << 24) | (data[i + 1] << 16) | (data[i + 2] << 8) | data[i + 3]) >>> 0;
      const v1 = ((data[i + 4] << 24) | (data[i + 5] << 16) | (data[i + 6] << 8) | data[i + 7]) >>> 0;
      const r = teaDecryptBlock(v0, v1, k);
      out[i] = (r[0] >>> 24) & 0xff;
      out[i + 1] = (r[0] >>> 16) & 0xff;
      out[i + 2] = (r[0] >>> 8) & 0xff;
      out[i + 3] = r[0] & 0xff;
      out[i + 4] = (r[1] >>> 24) & 0xff;
      out[i + 5] = (r[1] >>> 16) & 0xff;
      out[i + 6] = (r[1] >>> 8) & 0xff;
      out[i + 7] = r[1] & 0xff;
    }
    return stripPad(out);
  }
  const padded = pad8(data);
  const out = new Uint8Array(padded.length);
  for (let i = 0; i + 8 <= padded.length; i += 8) {
    const v0 = ((padded[i] << 24) | (padded[i + 1] << 16) | (padded[i + 2] << 8) | padded[i + 3]) >>> 0;
    const v1 = ((padded[i + 4] << 24) | (padded[i + 5] << 16) | (padded[i + 6] << 8) | padded[i + 7]) >>> 0;
    const r = teaEncryptBlock(v0, v1, k);
    out[i] = (r[0] >>> 24) & 0xff;
    out[i + 1] = (r[0] >>> 16) & 0xff;
    out[i + 2] = (r[0] >>> 8) & 0xff;
    out[i + 3] = r[0] & 0xff;
    out[i + 4] = (r[1] >>> 24) & 0xff;
    out[i + 5] = (r[1] >>> 16) & 0xff;
    out[i + 6] = (r[1] >>> 8) & 0xff;
    out[i + 7] = r[1] & 0xff;
  }
  return out;
}

const CHACHA_CONST = [0x6967416d, 0x48432063, 0x61684341, 0x754f5220];

function chachaBlock(key44, counter) {
  const st = CHACHA_CONST.slice();
  for (let i = 0; i < 8; i++) {
    const o = i * 4;
    st.push((key44[o] | (key44[o + 1] << 8) | (key44[o + 2] << 16) | (key44[o + 3] << 24)) >>> 0);
  }
  st.push(counter >>> 0);
  for (let i = 0; i < 3; i++) {
    const o = 32 + i * 4;
    st.push((key44[o] | (key44[o + 1] << 8) | (key44[o + 2] << 16) | (key44[o + 3] << 24)) >>> 0);
  }
  const x = st.slice();
  const rounds = [
    [0, 4, 8, 12], [1, 5, 9, 13], [2, 6, 10, 14], [3, 7, 11, 15],
    [0, 5, 10, 15], [1, 6, 11, 12], [2, 7, 8, 13], [3, 4, 9, 14],
  ];
  for (let d = 0; d < 10; d++) {
    for (let r = 0; r < rounds.length; r++) {
      const a = rounds[r][0];
      const b = rounds[r][1];
      const c = rounds[r][2];
      const dd = rounds[r][3];
      x[a] = (x[a] + x[b]) >>> 0;
      x[dd] = rol32(x[dd] ^ x[a], 15);
      x[c] = (x[c] + x[dd]) >>> 0;
      x[b] = rol32(x[b] ^ x[c], 11);
      x[a] = (x[a] + x[b]) >>> 0;
      x[dd] = rol32(x[dd] ^ x[a], 9);
      x[c] = (x[c] + x[dd]) >>> 0;
      x[b] = rol32(x[b] ^ x[c], 6);
    }
  }
  const out = new Uint8Array(64);
  for (let i = 0; i < 16; i++) {
    const v = (x[i] + st[i]) >>> 0;
    out[i * 4] = v & 0xff;
    out[i * 4 + 1] = (v >>> 8) & 0xff;
    out[i * 4 + 2] = (v >>> 16) & 0xff;
    out[i * 4 + 3] = (v >>> 24) & 0xff;
  }
  return out;
}

function chachaCrypt(data, key44, decrypt) {
  const out = new Uint8Array(data.length);
  let counter = 1;
  for (let offset = 0; offset < data.length; offset += 64) {
    const ks = chachaBlock(key44, counter);
    const limit = Math.min(64, data.length - offset);
    for (let i = 0; i < limit; i++) out[offset + i] = data[offset + i] ^ ks[i];
    counter += 1;
  }
  return out;
}

let BF_BASE = null;

function u32le(bytes, offset) {
  return (bytes[offset] | (bytes[offset + 1] << 8) | (bytes[offset + 2] << 16) | (bytes[offset + 3] << 24)) >>> 0;
}

function blowfishTables() {
  if (!BF_BASE) {
    const raw = toBytes(host.base64Decode(TABLES_B64));
    const p = new Uint32Array(18);
    for (let i = 0; i < 18; i++) p[i] = u32le(raw, i * 4);
    const s = [];
    for (let box = 0; box < 4; box++) {
      const values = new Uint32Array(256);
      for (let i = 0; i < 256; i++) values[i] = u32le(raw, 72 + box * 1024 + i * 4);
      s.push(values);
    }
    BF_BASE = { p, s };
  }
  return BF_BASE;
}

function blowfishInit(key) {
  const base = blowfishTables();
  const P = new Uint32Array(base.p);
  const S = base.s.map((box) => new Uint32Array(box));
  for (let i = 0; i < 18; i++) {
    const offset = (4 * i) % key.length;
    let word = 0;
    for (let j = 0; j < 4; j++) {
      word = ((word << 8) | (offset + j < key.length ? key[offset + j] : 0)) >>> 0;
    }
    P[i] = (P[i] ^ word) >>> 0;
  }
  let left = 0;
  let right = 0;
  function f(x) {
    return ((((S[0][(x >>> 24) & 255] + S[1][(x >>> 16) & 255]) >>> 0) ^ S[2][(x >>> 8) & 255]) + S[3][x & 255]) >>> 0;
  }
  function enc(l, r) {
    for (let i = 0; i < 16; i++) {
      l = (l ^ P[i]) >>> 0;
      r = (r ^ f(l)) >>> 0;
      const t = l;
      l = r;
      r = t;
    }
    const t = l;
    l = r;
    r = t;
    r = (r ^ P[16]) >>> 0;
    l = (l ^ P[17]) >>> 0;
    return [l >>> 0, r >>> 0];
  }
  function dec(l, r) {
    for (let i = 17; i > 1; i--) {
      l = (l ^ P[i]) >>> 0;
      r = (r ^ f(l)) >>> 0;
      const t = l;
      l = r;
      r = t;
    }
    const t = l;
    l = r;
    r = t;
    r = (r ^ P[1]) >>> 0;
    l = (l ^ P[0]) >>> 0;
    return [l >>> 0, r >>> 0];
  }
  for (let i = 0; i < 18; i += 2) {
    const r = enc(left, right);
    left = r[0];
    right = r[1];
    P[i] = left;
    P[i + 1] = right;
  }
  for (let box = 0; box < 4; box++) {
    for (let j = 0; j < 256; j += 2) {
      const r = enc(left, right);
      left = r[0];
      right = r[1];
      S[box][j] = left;
      S[box][j + 1] = right;
    }
  }
  return { P, S, f, enc, dec };
}

function blowfishCrypt(data, key, decrypt) {
  const bf = blowfishInit(key);
  function block(l, r) {
    return decrypt ? bf.dec(l, r) : bf.enc(l, r);
  }
  if (decrypt) {
    const out = new Uint8Array(data.length);
    for (let i = 0; i + 8 <= data.length; i += 8) {
      const l = ((data[i] << 24) | (data[i + 1] << 16) | (data[i + 2] << 8) | data[i + 3]) >>> 0;
      const r = ((data[i + 4] << 24) | (data[i + 5] << 16) | (data[i + 6] << 8) | data[i + 7]) >>> 0;
      const v = block(l, r);
      out[i] = (v[0] >>> 24) & 0xff;
      out[i + 1] = (v[0] >>> 16) & 0xff;
      out[i + 2] = (v[0] >>> 8) & 0xff;
      out[i + 3] = v[0] & 0xff;
      out[i + 4] = (v[1] >>> 24) & 0xff;
      out[i + 5] = (v[1] >>> 16) & 0xff;
      out[i + 6] = (v[1] >>> 8) & 0xff;
      out[i + 7] = v[1] & 0xff;
    }
    return stripPad(out);
  }
  const padded = pad8(data);
  const out = new Uint8Array(padded.length);
  for (let i = 0; i + 8 <= padded.length; i += 8) {
    const l = ((padded[i] << 24) | (padded[i + 1] << 16) | (padded[i + 2] << 8) | padded[i + 3]) >>> 0;
    const r = ((padded[i + 4] << 24) | (padded[i + 5] << 16) | (padded[i + 6] << 8) | padded[i + 7]) >>> 0;
    const v = block(l, r);
    out[i] = (v[0] >>> 24) & 0xff;
    out[i + 1] = (v[0] >>> 16) & 0xff;
    out[i + 2] = (v[0] >>> 8) & 0xff;
    out[i + 3] = v[0] & 0xff;
    out[i + 4] = (v[1] >>> 24) & 0xff;
    out[i + 5] = (v[1] >>> 16) & 0xff;
    out[i + 6] = (v[1] >>> 8) & 0xff;
    out[i + 7] = v[1] & 0xff;
  }
  return out;
}

const ALGO_FUNCS = {
  0xe4: xorCrypt,
  0x19: rc4Crypt,
  0x82: function (data, key, decrypt) { return decrypt ? b64Decode(data) : b64Encode(data); },
  0x9a: teaCrypt,
  0x3b: chachaCrypt,
  0x75: blowfishCrypt,
};

function applyChain(ids, keys, data, decrypt) {
  if (decrypt) {
    for (let i = ids.length - 1; i >= 0; i--) data = ALGO_FUNCS[ids[i]](data, keys[i], true);
  } else {
    for (let i = 0; i < ids.length; i++) data = ALGO_FUNCS[ids[i]](data, keys[i], false);
  }
  return data;
}

function deriveCode(secret, now) {
  const slot = Math.floor(now / 3600);
  let digest = hmacSha256(secret, beBytes64(slot));
  const n = Math.max(2, Math.min(8, (digest[1] % 3) + 2));
  const code = [n];
  for (let i = 1; i <= n; i++) {
    if (i > 1) {
      const input = new Uint8Array([i - 2]);
      digest = hmacSha256(digest, input);
    }
    code.push(ID_LIST[digest[0] % ID_LIST.length]);
  }
  return new Uint8Array(code);
}

function deriveMask(secret, slot) {
  return hmacSha256(secret, concatBytes([beBytes64(slot), MASK_DOMAIN]));
}

function encryptV3(secretText, plain, now) {
  const secret = host.utf8Encode(secretText);
  const slot = Math.floor(now / 3600);
  const code = deriveCode(secret, now);
  const ids = Array.from(code.subarray(1));
  const keys = ids.map((id) => toBytes(host.randomBytes(ALGO_KEYS[id])));
  const payload = applyChain(ids, keys, plain, false);
  const mask = deriveMask(secret, slot);
  const obf = new Uint8Array(code);
  for (let i = 1; i < obf.length; i++) obf[i] ^= mask[(i - 1) % mask.length];
  const keyBlobParts = [];
  for (let i = 0; i < keys.length; i++) {
    const len = new Uint8Array([(keys[i].length >> 8) & 0xff, keys[i].length & 0xff]);
    keyBlobParts.push(len, keys[i]);
  }
  const keyBlob = concatBytes(keyBlobParts);
  const header = concatBytes([
    new Uint8Array([3, 0]),
    beBytes64(slot),
    new Uint8Array([obf.length]),
    obf,
    new Uint8Array([(keyBlob.length >> 8) & 0xff, keyBlob.length & 0xff]),
    keyBlob,
    payload,
  ]);
  return concatBytes([header, hmacSha256(secret, concatBytes([INTEGRITY_DOMAIN, header]))]);
}

function decryptV3(secretText, wire) {
  const secret = host.utf8Encode(secretText);
  if (wire.length < 45 || wire[0] !== 3) throw new Error("泰圈响应格式错误");
  const flag = wire[1];
  const slot = (function () {
    let value = 0;
    for (let i = 2; i < 10; i++) value = value * 256 + wire[i];
    return value;
  })();
  const codeLen = wire[10];
  const obf = new Uint8Array(wire.subarray(11, 11 + codeLen));
  let pos = 11 + codeLen;
  const keyBlobLen = (wire[pos] << 8) | wire[pos + 1];
  pos += 2;
  const keyBlob = wire.subarray(pos, pos + keyBlobLen);
  pos += keyBlobLen;
  let payload = wire.subarray(pos, wire.length - 32);
  const mac = wire.subarray(wire.length - 32);
  const body = wire.subarray(0, wire.length - 32);
  const calc = hmacSha256(secret, concatBytes([INTEGRITY_DOMAIN, body]));
  let diff = 0;
  for (let i = 0; i < 32; i++) diff |= mac[i] ^ calc[i];
  if (diff !== 0) throw new Error("泰圈响应校验失败");
  let chunkCount = 0;
  let chunkFirst = 0;
  if (flag === 1) {
    if (payload.length < 16 || payload[0] !== 0x45 || payload[1] !== 0x43 || payload[2] !== 0x53 || payload[3] !== 0x4d) {
      throw new Error("泰圈分块头无效");
    }
    chunkCount = ((payload[8] << 24) | (payload[9] << 16) | (payload[10] << 8) | payload[11]) >>> 0;
    chunkFirst = ((payload[12] << 24) | (payload[13] << 16) | (payload[14] << 8) | payload[15]) >>> 0;
    payload = payload.subarray(16);
  }
  const mask = deriveMask(secret, slot);
  for (let i = 1; i < obf.length; i++) obf[i] ^= mask[(i - 1) % mask.length];
  const ids = Array.from(obf.subarray(1));
  const keys = [];
  let p = 0;
  while (p < keyBlobLen) {
    const kl = (keyBlob[p] << 8) | keyBlob[p + 1];
    p += 2;
    keys.push(keyBlob.subarray(p, p + kl));
    p += kl;
  }
  if (flag === 0) return applyChain(ids, keys, payload, true);
  const out = [];
  let offset = 0;
  let length = chunkFirst;
  const count = Math.max(1, chunkCount);
  for (let index = 0; index < count; index++) {
    if (index > 0) {
      if (offset + 4 > payload.length) throw new Error("泰圈分块长度无效");
      length = ((payload[offset] << 24) | (payload[offset + 1] << 16) | (payload[offset + 2] << 8) | payload[offset + 3]) >>> 0;
      offset += 4;
    }
    const chunk = payload.subarray(offset, offset + length);
    offset += length;
    out.push(applyChain(ids, keys, chunk, true));
  }
  return concatBytes(out);
}

function deviceCredentials() {
  let id = host.cacheGet("deviceId");
  if (!id || !DEVICE_ID_RE.test(id)) {
    id = host.exclusive(function () {
      let stored = host.cacheGet("deviceId");
      if (stored && DEVICE_ID_RE.test(stored)) return stored;
      try {
        stored = String(host.loadState("deviceId") || "").trim().toLowerCase();
      } catch (error) {
        stored = "";
      }
      if (!DEVICE_ID_RE.test(stored)) {
        stored = randomHex(32);
        try {
          host.saveState("deviceId", stored);
        } catch (error) {}
      }
      host.cacheSet("deviceId", stored, 0);
      return stored;
    });
  }
  const secretKey = "deviceSecret:" + id;
  let secret = host.cacheGet(secretKey);
  if (!secret) {
    secret = host.hexEncode(hmacSha256(host.utf8Encode(MASTER_SECRET), host.utf8Encode("device:" + id)));
    host.cacheSet(secretKey, secret, 0);
  }
  return { id, secret };
}

function request(op, params, extraHeaders) {
  const path = PATHS[op];
  if (!path) throw new Error("泰圈未知操作 " + op);
  const creds = deviceCredentials();
  let lastError = null;
  for (let i = 0; i < HOSTS.length; i++) {
    const hostName = HOSTS[i];
    try {
      const now = Math.floor(Date.now() / 1000);
      const wire = encryptV3(creds.secret, host.utf8Encode(JSON.stringify(params)), now);
      const ts = Date.now();
      const nonce = randomHex(16);
      const signature = host.hexEncode(host.md5(host.utf8Encode(String(ts) + nonce + APP_ID + SIGN_SECRET)));
      const headers = {
        "Content-Type": "application/octet-stream",
        Accept: "application/json",
        "X-App-Id": APP_ID,
        "X-Platform": "android",
        "X-Timestamp": String(ts),
        "X-Nonce": nonce,
        "X-Signature": signature,
        "X-Device-Id": creds.id,
        "X-Encrypted": "esdk-v3",
        "User-Agent": "Myuko Ktor Client",
      };
      if (extraHeaders) {
        const names = Object.keys(extraHeaders);
        for (let k = 0; k < names.length; k++) {
          const name = names[k];
          if (extraHeaders[name]) headers[name] = String(extraHeaders[name]);
        }
      }
      const response = host.fetch({
        url: "https://" + hostName + path,
        method: "POST",
        headers,
        body: wire,
        binary: true,
        anyStatus: true,
        timeoutMs: 20000,
      });
      if (response.status !== 200) {
        lastError = new Error("泰圈接口 " + response.status);
        continue;
      }
      const raw = toBytes(response.body);
      let text;
      if (raw.length && raw[0] === 0x7b) {
        text = host.utf8Decode(raw);
      } else {
        text = host.utf8Decode(decryptV3(creds.secret, raw));
      }
      const data = JSON.parse(text.replace(/\u0000+$/g, ""));
      if (data && data.code === 200) return data;
      lastError = new Error("泰圈接口返回 " + (data && data.code) + " " + (data && data.msg));
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error("泰圈接口不可用");
}

function qualityRank(value) {
  const text = String(value || "").toUpperCase();
  const match = text.match(/(\d{3,4})\s*P/);
  if (match) return Number(match[1]);
  if (text.indexOf("8K") >= 0) return 4320;
  if (text.indexOf("4K") >= 0) return 2160;
  if (text.indexOf("2K") >= 0) return 1440;
  const digits = text.match(/\d{3,4}/);
  return digits ? Number(digits[0]) : 0;
}

function playerCodeOf(video) {
  if (video && video.player && video.player.length && video.player[0].playerCode) {
    return String(video.player[0].playerCode);
  }
  const name = video && video.playerName ? String(video.playerName) : "";
  if (/^[A-Za-z][A-Za-z0-9]*$/.test(name)) return name;
  return DEFAULT_PLAYER;
}

function drama(video) {
  return {
    id: host.dramaId(video.id),
    source: host.source,
    sourceId: String(video.id),
    title: video.title || "",
    name: video.title || "",
    desc: video.description || video.subTitle || "",
    intro: video.description || "",
    cover: video.coverUrl || "",
    coverUrl: video.coverUrl || "",
    totalEpisode: video.currentEpisodes || video.totalEpisodes || 0,
    episodeCount: video.currentEpisodes || video.totalEpisodes || 0,
    categoryName: video.categoryName || "",
    remark: video.subTitle || "",
    score: video.score === undefined || video.score === null ? "" : String(video.score),
    tags: video.categories || [],
  };
}

function buildPlaylist(playlist) {
  const segments = playlist.segments || [];
  let target = 10;
  for (let i = 0; i < segments.length; i++) {
    const duration = Number(segments[i].duration || 0);
    if (duration > target) target = Math.ceil(duration);
  }
  const lines = [
    "#EXTM3U",
    "#EXT-X-VERSION:3",
    "#EXT-X-TARGETDURATION:" + target,
    "#EXT-X-MEDIA-SEQUENCE:0",
    "#EXT-X-PLAYLIST-TYPE:VOD",
  ];
  for (let i = 0; i < segments.length; i++) {
    const segment = segments[i];
    lines.push("#EXTINF:" + Number(segment.duration || 10).toFixed(3) + ",");
    lines.push(segment.url);
  }
  lines.push("#EXT-X-ENDLIST");
  return lines.join("\n") + "\n";
}

function resolveRedirects(urls) {
  if (!urls || !urls.length) return urls || [];
  try {
    const resolved = host.resolveRedirects(urls);
    if (resolved && resolved.length === urls.length) return resolved;
  } catch (error) {
    host.log("resolveRedirects failed: " + (error && error.message ? error.message : String(error)));
  }
  return urls;
}

function rewritePlaylistText(playlistText, baseUrl) {
  const lines = String(playlistText || "").replace(/\r\n/g, "\n").split("\n");
  while (lines.length && lines[lines.length - 1] === "") lines.pop();
  const gateLines = [];
  const gateUrls = [];
  let firstSegmentLine = -1;
  let hasEndlist = false;
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!trimmed) continue;
    if (trimmed.indexOf("#") === 0) {
      if (trimmed === "#EXT-X-ENDLIST") hasEndlist = true;
      continue;
    }
    const resolvedUrl = host.resolveUrl(baseUrl, trimmed);
    lines[i] = resolvedUrl;
    if (firstSegmentLine < 0) firstSegmentLine = i;
    if (resolvedUrl.indexOf("/sign/") >= 0) {
      gateLines.push(i);
      gateUrls.push(resolvedUrl);
    }
  }
  if (gateUrls.length) {
    const resolved = resolveRedirects(gateUrls);
    for (let i = 0; i < gateLines.length; i++) {
      const target = resolved[i];
      if (target && target.indexOf("/sign/") < 0) {
        lines[gateLines[i]] = target;
      }
    }
  }
  if (!hasEndlist) lines.push("#EXT-X-ENDLIST");
  return {
    url: firstSegmentLine >= 0 ? lines[firstSegmentLine] : baseUrl,
    playlist: lines.join("\n") + "\n",
  };
}

function page(result) {
  const data = result.data || {};
  return {
    items: (data.videos || []).map(drama),
    hasMore: data.pageinfo ? Number(data.pageinfo.pageIndex) < Number(data.pageinfo.pages) : false,
  };
}

const categories = [
  { id: "99", name: "推荐" },
  { id: "317200575545815040", name: "电影" },
  { id: "317200576606973952", name: "泰剧" },
  { id: "317200577131261952", name: "韩剧" },
  { id: "317200577512943628", name: "日剧" },
  { id: "317200577877848077", name: "美剧" },
  { id: "317200578452467712", name: "英剧" },
  { id: "317200578754457601", name: "华语" },
  { id: "325812097356431360", name: "短剧" },
];

module.exports = {
  validCategory(category) {
    return !category || categories.some((entry) => entry.id === category);
  },

  categories() {
    return categories;
  },

  catalogPage(pageNumber, category) {
    const result = request("home.recommend", {
      categoryId: category || "99",
      tags: [],
      pageIndex: pageNumber,
      pageSize: 20,
    });
    const data = result.data || {};
    const feed = data.guessYouLike || {};
    return {
      items: (feed.videos || []).map(drama),
      hasMore: feed.hasMore === true,
    };
  },

  search(pageNumber, keyword) {
    const text = String(keyword || "").trim();
    if (!text) return { items: [], hasMore: false };
    return page(request("search.videos", { keyword: text, pageIndex: pageNumber, pageSize: 20 }));
  },

  detail(sourceId) {
    const videoId = String(sourceId || "").trim();
    if (!videoId) throw new Error("泰圈剧集 ID 为空");
    const result = request("video.detail", { videoId });
    const video = result.data && result.data.video;
    if (!video) throw new Error("泰圈未找到该剧集");
    const code = playerCodeOf(video);
    const episodes = request("resolve.episodes", { videoId, code });
    const list = (episodes.data && episodes.data.episodes) || [];
    return {
      drama: drama(video),
      chapters: list.map((episode) => {
        const num = Number(episode.episodeNum) || 1;
        return {
          id: host.chapterId(videoId, String(num)),
          source: host.source,
          title: episode.displayName || episode.episodeName || "第 " + num + " 集",
          currentEpisode: num,
          videoUrl: "taiquan://" + videoId + "|" + num + "|" + (episode.code || code),
        };
      }),
    };
  },

  resolveMedia(task) {
    const chapter = task.chapter || {};
    const raw = String(chapter.videoUrl || "");
    let videoId = "";
    let episodeNum = 1;
    let code = DEFAULT_PLAYER;
    if (raw.indexOf("taiquan://") === 0) {
      const parts = raw.slice("taiquan://".length).split("|");
      videoId = parts[0] || "";
      episodeNum = Number(parts[1]) || 1;
      code = parts[2] || DEFAULT_PLAYER;
    } else {
      const parts = String(chapter.id || "").split(":");
      videoId = parts.length > 1 ? parts[1] : "";
      episodeNum = Number(chapter.currentEpisode) || 1;
    }
    if (!videoId) throw new Error("泰圈章节缺少视频 ID，请刷新剧集后重试");

    const qualities = request("resolve.qualities", { videoId, code, episodeNum, caps: CAPS });
    const qualityData = qualities.data || {};
    const exchangeToken = qualityData.exchangeToken;
    if (!exchangeToken) throw new Error("泰圈取流令牌缺失");
    const qualitiesList = qualityData.qualities || [];
    let quality = "720p";
    for (let i = 0; i < qualitiesList.length; i++) {
      const item = qualitiesList[i];
      if (!item || !item.quality) continue;
      if (item.isDefault || i === 0) quality = item.quality;
      if (item.isDefault) break;
    }

    let signature = null;
    try {
      const sig = request("ad.getSignature", {
        slotCode: AD_SLOT_CODE,
        slotId: AD_SLOT_ID,
        adSessionId: randomHex(8),
      });
      signature = sig.data ? sig.data.signature : null;
    } catch (error) {}
    let nonce = null;
    try {
      const config = request("ad.getConfig", {
        placementId: AD_SLOT_ID,
        slotCode: AD_SLOT_CODE,
        isVertical: true,
      });
      nonce = config.data ? config.data.nonce : null;
    } catch (error) {}
    let adToken = null;
    if (nonce) {
      try {
        const reward = request("ad.claimReward", { nonce, slotCode: AD_SLOT_CODE, taskCode: null });
        adToken = reward.data ? reward.data.adToken : null;
      } catch (error) {}
    }

    const exchange = request(
      "resolve.exchange",
      {
        videoId,
        code,
        episodeNum,
        quality,
        exchangeToken,
        adToken,
        caps: CAPS,
      },
      signature ? { "X-Ad-Signature": signature } : null
    );
    const exchangeData = exchange.data || {};
    const playlist = exchangeData.playlist;
    if (playlist && playlist.segments && playlist.segments.length) {
      const gateIndexes = [];
      const gateUrls = [];
      for (let i = 0; i < playlist.segments.length; i++) {
        const url = playlist.segments[i].url;
        if (url && url.indexOf("/sign/") >= 0) {
          gateIndexes.push(i);
          gateUrls.push(url);
        }
      }
      const resolved = resolveRedirects(gateUrls);
      for (let i = 0; i < gateIndexes.length; i++) {
        const target = resolved[i];
        if (target && target.indexOf("/sign/") < 0) {
          playlist.segments[gateIndexes[i]].url = target;
        }
      }
      const text = buildPlaylist(playlist);
      return {
        url: playlist.segments[0].url,
        playlist: text,
        quality: qualityRank(exchangeData.quality || quality),
        durationMs: Math.round(Number(playlist.totalDuration || 0) * 1000),
      };
    }
    if (exchangeData.playUrl) {
      const fetched = host.fetchPlaylist({ url: exchangeData.playUrl });
      const rewritten = rewritePlaylistText(fetched.playlist, fetched.url || exchangeData.playUrl);
      return {
        url: rewritten.url,
        playlist: rewritten.playlist,
        quality: qualityRank(exchangeData.quality || quality),
        durationMs: fetched.durationMs || 0,
      };
    }
    throw new Error("泰圈没有返回可播放的分段");
  },
};

/* =====================================================================
 * TVBox spider adapter (type 3, QuickJS)
 * ===================================================================== */

var GUO_MODULE = module.exports;
var GUO_DRAMA_PREFIX = GUO_SOURCE + ":";
var GUO_SOURCE_NAME = "泰圈";

function guoStripPrefix(id) {
  var value = String(id === undefined || id === null ? "" : id);
  if (value.lastIndexOf(GUO_DRAMA_PREFIX, 0) === 0) return value.slice(GUO_DRAMA_PREFIX.length);
  return value;
}

function guoCategoryList() {
  var result = null;
  try { result = GUO_MODULE.categories(); } catch (e) { result = null; }
  var items = Array.isArray(result) ? result : (result && Array.isArray(result.items) ? result.items : null);
  return items || [];
}

function guoVodFromItem(item) {
  item = item || {};
  var id = guoStripPrefix(item.id);
  var title = item.title || item.name || "";
  var cover = item.cover || item.coverUrl || item.pic || "";
  return {
    vod_id: id,
    vod_name: String(title),
    vod_pic: String(cover),
    vod_remarks: String(item.remark || "")
  };
}

function guoCleanEpName(name) {
  var value = String(name === undefined || name === null ? "" : name);
  value = value.replace(/[#\$\r\n]/g, " ").replace(/\s+/g, " ").trim();
  return value;
}

function guoHomeClasses() {
  var classes = [];
  var items = guoCategoryList();
  for (var i = 0; i < items.length; i++) {
    var entry = items[i];
    if (!entry || entry.id === undefined || entry.id === null) continue;
    classes.push({ type_id: String(entry.id), type_name: String(entry.name || entry.id) });
    if (classes.length >= 64) break;
  }
  return classes;
}

function guoPlayFrom() {
  return GUO_SOURCE_NAME;
}

function init(ext) {
  return "";
}

function home(filter) {
  var classes = guoHomeClasses();
  if (classes.length === 0) {
    classes.push({ type_id: "all", type_name: "推荐" });
  }
  return JSON.stringify({ class: classes });
}

function homeVod() {
  return JSON.stringify({ list: [] });
}

function category(tid, pg, filter, extend) {
  var page = parseInt(pg, 10);
  if (isNaN(page) || page < 1) page = 1;
  var catArg = tid === "all" ? "" : String(tid === undefined || tid === null ? "" : tid);
  var result = GUO_MODULE.catalogPage(page, catArg);
  var items = (result && Array.isArray(result.items)) ? result.items : [];
  var list = [];
  for (var i = 0; i < items.length; i++) {
    var vod = guoVodFromItem(items[i]);
    if (vod.vod_id !== "" && vod.vod_name !== "") list.push(vod);
  }
  return JSON.stringify({ list: list });
}

function search(wd, quick) {
  var query = String(wd === undefined || wd === null ? "" : wd).trim();
  if (query === "" || !GUO_MODULE.search) return JSON.stringify({ list: [] });
  var result = GUO_MODULE.search(1, query);
  var items = (result && Array.isArray(result.items)) ? result.items : [];
  var list = [];
  for (var i = 0; i < items.length; i++) {
    var vod = guoVodFromItem(items[i]);
    if (vod.vod_id !== "" && vod.vod_name !== "") list.push(vod);
  }
  return JSON.stringify({ list: list });
}

function detail(tid) {
  var sourceId = guoStripPrefix(tid);
  if (sourceId === "") return JSON.stringify({ list: [] });
  var result = GUO_MODULE.detail(sourceId);
  var drama = (result && result.drama) || {};
  var chapters = (result && Array.isArray(result.chapters)) ? result.chapters : [];
  var playUrls = [];
  for (var i = 0; i < chapters.length; i++) {
    var chapter = chapters[i] || {};
    var fullId = String(chapter.id || "");
    if (fullId === "") continue;
    var name = guoCleanEpName(chapter.title) || (chapter.currentEpisode ? "第" + chapter.currentEpisode + "集" : "第" + (i + 1) + "集");
    playUrls.push(name + "$" + fullId + "|" + String(chapter.pageUrl || ""));
  }
  var tags = Array.isArray(drama.tags) ? drama.tags : [];
  var year = "", area = "", director = "", actor = "";
  for (var t = 0; t < tags.length; t++) {
    var tagValue = String(tags[t] || "");
    if (/^\d{4}年$/.test(tagValue)) year = tagValue.replace("年", "");
    else if (tagValue.indexOf("导演 ") === 0) director = tagValue.slice(3).trim();
    else if (tagValue.indexOf("主演 ") === 0) actor = tagValue.slice(3).trim();
    else if (area === "" && tagValue !== "") area = tagValue;
  }
  var vod = {
    vod_id: sourceId,
    vod_name: String(drama.title || drama.name || ""),
    vod_pic: String(drama.cover || drama.coverUrl || ""),
    type_name: String(drama.categoryName || ""),
    vod_year: year,
    vod_area: area,
    vod_remarks: String(drama.remark || ""),
    vod_director: director,
    vod_actor: actor,
    vod_content: String(drama.desc || drama.intro || ""),
    vod_play_from: guoPlayFrom(),
    vod_play_url: playUrls.join("#")
  };
  return JSON.stringify({ list: [vod] });
}

function play(flag, id, flags) {
  var fullId = String(id === undefined || id === null ? "" : id);
  var bar = fullId.lastIndexOf("|");
  var chapterId = bar >= 0 ? fullId.slice(0, bar) : fullId;
  var pageUrl = bar >= 0 ? fullId.slice(bar + 1) : "";
  var p1 = chapterId.indexOf(":");
  var p2 = p1 >= 0 ? chapterId.indexOf(":", p1 + 1) : -1;
  if (p1 < 0 || p2 < 0) throw new Error("分集信息无效");
  var sourceId = chapterId.slice(p1 + 1, p2);
  var task = {
    dramaId: GUO_DRAMA_PREFIX + sourceId,
    chapter: {
      id: chapterId,
      pageUrl: pageUrl,
      title: "",
      currentEpisode: 1
    }
  };
  var media = GUO_MODULE.resolveMedia(task);
  if (!media || !media.url) throw new Error("未解析到播放地址");
  var header = {};
  if (media.referer) header["Referer"] = String(media.referer);
  if (media.userAgent) header["User-Agent"] = String(media.userAgent);
  if (media.credentials) {
    var credentials = media.credentials;
    if (credentials.userAgent) header["User-Agent"] = String(credentials.userAgent);
    if (credentials.referer) header["Referer"] = String(credentials.referer);
    var cookie = credentials.cookie || credentials.cookies || "";
    if (cookie) {
      var cookieStr = typeof cookie === "string" ? cookie : (function () {
        var parts = [];
        for (var ck in cookie) parts.push(ck + "=" + cookie[ck]);
        return parts.join("; ");
      })();
      if (cookieStr) header["Cookie"] = cookieStr;
    }
    var extraHeaders = credentials.headers || null;
    if (extraHeaders) { for (var hk in extraHeaders) header[hk] = String(extraHeaders[hk]); }
  }
  return JSON.stringify({ parse: 0, url: String(media.url), header: header });
}

function proxy(segments) {
  return [404, "text/plain", ""];
}

