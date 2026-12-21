/* =====================================================================
 * guoapp modules -> TVBox spider  (auto-generated adapter)
 * Source module: 野果 (yeguo)
 * Emulates the guoapp `host` runtime API on TVBox QuickJS.
 * NOTE: no "use strict" — TVBox evals this file; entry functions (init/home/
 * category/detail/play/search) must become global declarations.
 * ===================================================================== */

/* ---------------------- source identity ---------------------- */
var GUO_SOURCE = "yeguo";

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

const baseUrl = "https://attract.wgssxzmb.cc";
const transitUrl = "https://ygdj32.com";
const backupSites = ["https://as.wgssxzmb.cc", "https://anyway.wgssxzmb.cc", "https://analyze.wgssxzmb.cc"];
const aliases = ["yeguo", "attract.wgssxzmb.cc", "as.wgssxzmb.cc", "anyway.wgssxzmb.cc", "analyze.wgssxzmb.cc", "yeguodj.com", "www.yeguodj.com", "ygdj32.com"];
const activeSuffixes = [".wgssxzmb.cc", ".ukbitjmg.cc"];
const userAgent = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.6 Mobile/15E148 Safari/604.1";
const filterFields = ["theme", "setting", "background", "time", "recommend"];
const accessTtlMs = 12 * 60 * 60 * 1000;
const channel = "野果";
const decodeFailure = "野果接口响应校验或解码失败";

const numericIdPattern = /^[1-9][0-9]{0,17}$/;
const moduleImportPattern = /import\s*\{([^{};]+)\}\s*from\s*["'`]([^"'`]+)["'`]/g;
const scriptBaseCallPattern = /baseURL:([a-zA-Z_$][a-zA-Z0-9_$]*)\([a-zA-Z_$]?[a-zA-Z0-9_$]*\)/g;
const publicFieldPattern = /\b(version|mode|padding|key|iv|sign_key)\s*:\s*(?:[a-zA-Z_$][a-zA-Z0-9_$]*\(\s*)?["'`]([^"'`\\\r\n]{1,512})["'`]/g;
const transitBase64Pattern = /Base64\.decode\(["']([A-Za-z0-9+/=]{128,})["']\)/g;
const transitSuffixPattern = /\+\s*["']\.([a-z0-9-]+(?:\.[a-z0-9-]+)+)["']/gi;
const transitWordsPattern = /\bwords\s*=\s*["']([^"']+)["']\s*\.split\(["'],["']\)/;
const transitLiteralPattern = /https?:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)+\/?/g;
const transitHostLabel = /^[a-z0-9][a-z0-9-]{0,62}$/;

function truncate(text, limit) {
  const trimmed = text.trim();
  const characters = Array.from(trimmed);
  return characters.length <= limit ? trimmed : characters.slice(0, limit).join("") + "...";
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function byteLength(text) {
  return host.utf8Encode(text).length;
}

function firstNonEmpty(...values) {
  for (const value of values) {
    if (typeof value === "string" && value.trim() !== "") {
      return value.trim();
    }
  }
  return "";
}

function mapString(row, ...keys) {
  if (!isRecord(row)) {
    return "";
  }
  for (const key of keys) {
    const value = row[key];
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (trimmed !== "") {
        return trimmed;
      }
    } else if (typeof value === "boolean" || typeof value === "number") {
      return String(value);
    }
  }
  return "";
}

function nativeText(value) {
  if (typeof value === "string") {
    return value.trim();
  }
  if (typeof value === "number") {
    return String(value);
  }
  if (Array.isArray(value)) {
    for (const entry of value) {
      const text = nativeText(entry);
      if (text !== "") {
        return text;
      }
    }
  } else if (isRecord(value)) {
    for (const key of ["url", "src", "cover", "image", "pic"]) {
      const text = nativeText(value[key]);
      if (text !== "") {
        return text;
      }
    }
  }
  return "";
}

function webInteger(value, maximum) {
  const text = nativeText(value);
  const valid = /^[+-]?\d+$/.test(text);
  const number = valid ? parseInt(text, 10) : 0;
  return { value: number, valid: valid && number >= 0 && number <= maximum };
}

function firstPresent(values, ...keys) {
  for (const key of keys) {
    const value = values[key];
    if (value !== undefined && value !== null && nativeText(value) !== "") {
      return value;
    }
  }
  return null;
}

function flagOf(value) {
  if (typeof value === "boolean") {
    return { value, known: true };
  }
  const text = nativeText(value);
  if (text === "0" || text === "false") {
    return { value: false, known: true };
  }
  if (text === "1" || text === "true") {
    return { value: true, known: true };
  }
  return { value: false, known: false };
}

function htmlUnescape(text) {
  const named = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0" };
  return text.replace(/&(#[xX][0-9a-fA-F]+|#[0-9]+|[a-zA-Z]+);/g, (entity, body) => {
    if (body[0] === "#") {
      const code = body[1] === "x" || body[1] === "X" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : entity;
    }
    return Object.prototype.hasOwnProperty.call(named, body) ? named[body] : entity;
  });
}

function cleanText(text) {
  text = text.replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<style\b[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ");
  return htmlUnescape(text).replace(/[\t\n\f\r ]+/g, " ").trim();
}

function normalizeViews(text) {
  text = text.trim();
  if (text === "") {
    return "";
  }
  if (text.includes("次播放")) {
    return text;
  }
  if (/[w万]/.test(text.toLowerCase())) {
    return text + "次播放";
  }
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(text)) {
    return text;
  }
  const number = Number(text);
  return number <= 0 ? "" : String(number) + "次播放";
}

function pad2(value) {
  return value < 10 ? "0" + value : String(value);
}

function normalizeDate(text) {
  const matches = String(text).trim().match(/\d{4}-\d{1,2}-\d{1,2}/g) || [];
  for (const match of matches) {
    const [year, month, day] = match.split("-").map((part) => parseInt(part, 10));
    if (year >= 2000 && year <= 2100 && month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return year + "-" + pad2(month) + "-" + pad2(day);
    }
  }
  return "";
}

function validDate(date) {
  const [year, month, day] = date.split("-").map((part) => parseInt(part, 10));
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
}

function releaseDate(value) {
  value = String(value || "").trim();
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value)) {
    const stamp = Date.parse(value.replace(/(\.\d{3})\d+/, "$1"));
    if (!isNaN(stamp)) {
      const date = new Date(stamp + 8 * 3600 * 1000);
      value = date.getUTCFullYear() + "-" + pad2(date.getUTCMonth() + 1) + "-" + pad2(date.getUTCDate());
    }
  }
  const date = normalizeDate(value);
  return date !== "" && validDate(date) ? date : "";
}

function parseAddress(raw) {
  try {
    return host.parseUrl(raw);
  } catch (error) {
    return null;
  }
}

function httpAddress(raw) {
  const parsed = parseAddress(String(raw).trim());
  return parsed !== null && (parsed.scheme === "http" || parsed.scheme === "https") && parsed.hostname !== "" && !parsed.userInfo;
}

function origin(parsed) {
  const scheme = parsed.scheme.toLowerCase();
  let address = parsed.host.toLowerCase();
  if ((scheme === "https" && parsed.port === "443") || (scheme === "http" && parsed.port === "80")) {
    address = address.slice(0, address.length - parsed.port.length - 1);
  }
  return scheme + "://" + address;
}

function resolveUrl(base, ref) {
  ref = htmlUnescape(String(ref || "")).trim();
  if (ref === "") {
    return "";
  }
  ref = ref.replace(/\\\//g, "/");
  if (ref.startsWith("//")) {
    return "https:" + ref;
  }
  const parsed = parseAddress(ref);
  if (!parsed) {
    return ref;
  }
  let resolved = parsed.href;
  if (parsed.scheme === "") {
    try {
      resolved = host.resolveUrl(base, ref);
    } catch (error) {
      return ref;
    }
  }
  return resolved.replace(/^http:/, "https:");
}

function coverAddress(value, pageUrl) {
  if (Array.isArray(value)) {
    for (const entry of value) {
      const found = coverAddress(entry, pageUrl);
      if (found !== "") {
        return found;
      }
    }
  } else if (isRecord(value)) {
    for (const key of ["url", "contentUrl", "thumbnailUrl"]) {
      const found = coverAddress(value[key], pageUrl);
      if (found !== "") {
        return found;
      }
    }
  } else if (typeof value === "string" && value.trim() !== "") {
    let resolved;
    try {
      resolved = host.resolveUrl(pageUrl, value.trim());
    } catch (error) {
      return "";
    }
    if (httpAddress(resolved)) {
      return resolved;
    }
  }
  return "";
}

function queryEscape(text) {
  return encodeURIComponent(text)
    .replace(/[!'()*]/g, (character) => "%" + character.charCodeAt(0).toString(16).toUpperCase())
    .replace(/%20/g, "+");
}

function encodeQuery(params) {
  return Object.keys(params)
    .sort()
    .map((key) => queryEscape(key) + "=" + queryEscape(String(params[key])))
    .join("&");
}

function quoteMeta(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function allMatches(pattern, text, limit) {
  const found = [];
  pattern.lastIndex = 0;
  let match;
  while (found.length < limit && (match = pattern.exec(text)) !== null) {
    found.push(match);
    if (match[0] === "") {
      pattern.lastIndex++;
    }
  }
  return found;
}

function joinedError(message, cause) {
  return new Error(cause ? message + "\n" + cause.message : message);
}

function htmlNodes(root, match) {
  const found = [];
  const pending = [root];
  while (pending.length > 0) {
    const node = pending.pop();
    if (match(node)) {
      found.push(node);
    }
    const children = node.children || [];
    for (let index = children.length - 1; index >= 0; index--) {
      pending.push(children[index]);
    }
  }
  return found;
}

function htmlAttr(node, name) {
  return node && node.attrs && typeof node.attrs[name] === "string" ? node.attrs[name] : "";
}

function validCategory(category) {
  const separator = category.indexOf(":");
  if (separator < 0 || !numericIdPattern.test(category.slice(separator + 1))) {
    return false;
  }
  return filterFields.includes(category.slice(0, separator));
}

function knownHost(hostname) {
  hostname = hostname.toLowerCase();
  return aliases.includes(hostname) || activeSuffixes.some((suffix) => hostname.endsWith(suffix));
}

function validSite(raw) {
  const address = parseAddress(String(raw).trim());
  if (!address || !httpAddress(raw) || address.userInfo || address.query !== "" || address.fragment !== "" || address.host === "") {
    return "";
  }
  if (!knownHost(address.hostname) || address.path.replace(/\/+$/, "") !== "") {
    return "";
  }
  return address.scheme + "://" + address.host;
}

function activeSite(raw) {
  const address = parseAddress(raw);
  if (!address) {
    return false;
  }
  const hostname = address.hostname.toLowerCase();
  return hostname === "analyze.buxefaex.cc" || activeSuffixes.some((suffix) => hostname.endsWith(suffix));
}

function transitDecodedText(body) {
  const parts = [body];
  for (const match of allMatches(transitBase64Pattern, body, 4)) {
    try {
      parts.push(host.utf8Decode(host.base64Decode(match[1])));
    } catch (error) {
      continue;
    }
  }
  return parts.join("\n");
}

function transitSeedWords(text) {
  const words = [];
  const add = (word) => {
    word = word.trim().toLowerCase();
    if (transitHostLabel.test(word) && !words.includes(word) && words.length < 4) {
      words.push(word);
    }
  };
  const all = [];
  const match = text.match(transitWordsPattern);
  if (match) {
    if (match[1].length > 20000) {
      return ["analyze"];
    }
    for (const word of match[1].split(",")) {
      const cleaned = word.trim().toLowerCase();
      if (transitHostLabel.test(cleaned)) {
        all.push(cleaned);
      }
    }
  }
  for (const preferred of ["analyze", "ability", "abandon"]) {
    if (all.length === 0 || all.includes(preferred)) {
      add(preferred);
    }
  }
  for (const word of all) {
    add(word);
  }
  return words.length === 0 ? ["analyze"] : words;
}

function transitSites(body) {
  const text = transitDecodedText(body);
  const sites = [];
  const add = (site) => {
    site = validSite(site);
    if (site !== "" && site !== transitUrl && !sites.includes(site)) {
      sites.push(site);
    }
  };
  for (const match of allMatches(transitLiteralPattern, text, 32)) {
    const parsed = parseAddress(match[0]);
    if (parsed && activeSuffixes.some((suffix) => parsed.hostname.toLowerCase().endsWith(suffix))) {
      add(match[0]);
    }
  }
  const words = transitSeedWords(text);
  for (const match of allMatches(transitSuffixPattern, text, 8)) {
    const suffix = match[1].toLowerCase().replace(/^\.+|\.+$/g, "");
    if (suffix === "") {
      continue;
    }
    for (const word of words) {
      add("https://" + word + "." + suffix);
    }
  }
  return sites;
}

function discoverTransitSites() {
  try {
    return transitSites(host.fetchText({ url: transitUrl + "/", referer: transitUrl + "/", noCache: true }).body);
  } catch (error) {
    return [];
  }
}

function validApiBase(base) {
  const address = parseAddress(base);
  if (!address || !httpAddress(base) || address.userInfo || address.query !== "" || address.fragment !== "") {
    return { base: "", error: new Error("野果页面未提供有效的接口入口") };
  }
  return { base: base.replace(/\/+$/, ""), error: null };
}

function scriptText(node) {
  const first = (node.children || [])[0];
  return first ? first.text || "" : null;
}

function documentApiBase(document) {
  let base = "";
  for (const node of htmlNodes(document, (node) => node.tag === "script" && htmlAttr(node, "id") === "__NUXT_DATA__")) {
    const text = scriptText(node);
    if (text === null) {
      continue;
    }
    let table;
    try {
      table = JSON.parse(text);
    } catch (error) {
      continue;
    }
    if (!Array.isArray(table) || table.length > 100000) {
      continue;
    }
    for (const entry of table) {
      if (!isRecord(entry) || !Object.prototype.hasOwnProperty.call(entry, "apiBaseURL")) {
        continue;
      }
      const reference = entry.apiBaseURL;
      if (Number.isInteger(reference) && reference >= 0 && reference < table.length && typeof table[reference] === "string") {
        base = table[reference];
      }
      if (base !== "") {
        break;
      }
    }
  }
  return validApiBase(base);
}

function scriptApiBase(script, siteOrigin) {
  for (const call of allMatches(scriptBaseCallPattern, script, 16)) {
    const definition = "(?:^|[^a-zA-Z0-9_$.])" + quoteMeta(call[1]) + "=";
    const literal = script.match(new RegExp(definition + "\\(\\)=>[\"'`](https?://[^\"'`\\s]{1,512})[\"'`]"));
    if (literal) {
      const checked = validApiBase(literal[1]);
      if (checked.error === null) {
        return checked.base;
      }
    }
    if (siteOrigin === "") {
      continue;
    }
    const sameOrigin = script.match(new RegExp(definition + "\\([^()]{0,40}\\)=>\\{[\\s\\S]{0,400}?origin:([a-zA-Z_$][a-zA-Z0-9_$]*)[\\s\\S]{0,400}?`\\$\\{([a-zA-Z_$][a-zA-Z0-9_$]*)\\}/api\\.php`"));
    if (sameOrigin && sameOrigin[1] === sameOrigin[2]) {
      const checked = validApiBase(siteOrigin + "/api.php");
      if (checked.error === null) {
        return checked.base;
      }
    }
  }
  return "";
}

function scriptUrl(base, reference) {
  const page = parseAddress(base);
  if (!page) {
    return "";
  }
  let resolved;
  try {
    resolved = host.resolveUrl(base, reference);
  } catch (error) {
    return "";
  }
  const address = parseAddress(resolved);
  if (!address || address.userInfo || origin(address) !== origin(page) || !address.path.startsWith("/_nuxt/") || !address.path.endsWith(".js")) {
    return "";
  }
  const cut = resolved.indexOf("#");
  return cut < 0 ? resolved : resolved.slice(0, cut);
}

function publicBytes(value) {
  if (!value.includes("_")) {
    return host.utf8Encode(value);
  }
  const decoded = [];
  for (const part of value.split("_")) {
    if (!/^\d+$/.test(part) || parseInt(part, 10) > 255) {
      return null;
    }
    decoded.push(parseInt(part, 10));
  }
  return new Uint8Array(decoded);
}

function publicConfiguration(script) {
  const fields = {};
  for (const match of allMatches(publicFieldPattern, script, 32)) {
    fields[match[1]] = match[2];
  }
  if (fields.version !== "v0" || fields.mode !== "CBC" || fields.padding !== "Pkcs7") {
    return null;
  }
  const key = publicBytes(fields.key || "");
  const iv = publicBytes(fields.iv || "");
  const signKey = publicBytes(fields.sign_key || "");
  if (key === null || iv === null || signKey === null || ![16, 24, 32].includes(key.length) || iv.length !== 16 || signKey.length === 0 || signKey.length > 128) {
    return null;
  }
  return { key: host.hexEncode(key), iv: host.hexEncode(iv), signKey: host.hexEncode(signKey) };
}

function fetchDocument(site) {
  const response = host.fetchText({ url: site + "/", referer: site + "/" });
  if (response.body.length > 4 << 20) {
    throw new Error("站源页面过大");
  }
  return { document: host.parseHtml(response.body), pageUrl: response.url };
}

function discoverConfigurationAt(site) {
  const { document, pageUrl } = fetchDocument(site);
  const documentBase = documentApiBase(document);
  let apiBase = documentBase.base;
  const page = parseAddress(pageUrl);
  const siteOrigin = page ? origin(page) : "";
  let entry = "";
  for (const script of htmlNodes(document, (node) => node.tag === "script" && htmlAttr(node, "type") === "module")) {
    entry = scriptUrl(pageUrl, htmlAttr(script, "src"));
    if (entry !== "") {
      break;
    }
  }
  if (entry === "") {
    throw new Error("野果页面未提供接口配置脚本");
  }
  const entryBody = host.fetchText({ url: entry, referer: pageUrl }).body;
  if (apiBase === "") {
    apiBase = scriptApiBase(entryBody, siteOrigin);
  }
  if (apiBase === "" && siteOrigin !== "") {
    apiBase = validApiBase(siteOrigin + "/api.php").base;
  }
  const imports = allMatches(moduleImportPattern, entryBody, 64)
    .map((match, index) => ({ match, index }))
    .sort((left, right) => (left.match[1].includes(",") ? 1 : 0) - (right.match[1].includes(",") ? 1 : 0) || left.index - right.index)
    .map((entry) => entry.match);
  const seen = new Set();
  let lastError = null;
  let access = null;
  for (const imported of imports) {
    if (access !== null && apiBase !== "") {
      break;
    }
    if (imported[1].length > 2400) {
      continue;
    }
    const address = scriptUrl(entry, imported[2]);
    if (address === "" || seen.has(address)) {
      continue;
    }
    if (seen.size >= 20) {
      break;
    }
    seen.add(address);
    let body;
    try {
      body = host.fetchText({ url: address, referer: pageUrl }).body;
    } catch (error) {
      lastError = error;
      if (error.backoff) {
        throw error;
      }
      continue;
    }
    if (apiBase === "") {
      apiBase = scriptApiBase(body, siteOrigin);
    }
    if (access === null) {
      access = publicConfiguration(body);
    }
  }
  if (access === null) {
    throw joinedError("野果接口配置已变化，暂时无法解码，请稍后重试", lastError);
  }
  if (apiBase === "") {
    throw documentBase.error;
  }
  access.base = apiBase;
  access.site = site;
  access.identifier = host.hexEncode(host.randomBytes(16));
  return access;
}

function discoverConfiguration() {
  const sites = [];
  const add = (site) => {
    site = validSite(site);
    if (site !== "" && activeSite(site) && !sites.includes(site)) {
      sites.push(site);
    }
  };
  add(baseUrl);
  for (const site of backupSites) {
    add(site);
  }
  let lastError = null;
  for (let index = 0; index < sites.length; index++) {
    try {
      return discoverConfigurationAt(sites[index]);
    } catch (error) {
      lastError = error;
    }
    if (index === 0) {
      for (const site of discoverTransitSites()) {
        add(site);
      }
    }
  }
  throw joinedError("野果线路暂不可用，请稍后重试", lastError);
}

function storedAccess() {
  let raw;
  try {
    raw = host.loadState("access");
  } catch (error) {
    return null;
  }
  if (typeof raw !== "string" || raw === "") {
    return null;
  }
  try {
    const value = JSON.parse(raw);
    if (!isRecord(value) || typeof value.savedAt !== "number" || !isRecord(value.access)) {
      return null;
    }
    const age = Date.now() - value.savedAt;
    return age < 0 || age >= accessTtlMs ? null : value.access;
  } catch (error) {
    return null;
  }
}

function rememberAccess(access) {
  host.cacheSet("access", JSON.stringify(access), accessTtlMs);
  try {
    host.saveState("access", JSON.stringify({ savedAt: Date.now(), access }));
  } catch (error) {
    return;
  }
}

function configuration() {
  const cached = host.cacheGet("access");
  if (cached !== null) {
    return JSON.parse(cached);
  }
  const stored = storedAccess();
  if (stored !== null) {
    host.cacheSet("access", JSON.stringify(stored), accessTtlMs);
    return stored;
  }
  return host.exclusive(() => {
    const current = host.cacheGet("access");
    if (current !== null) {
      return JSON.parse(current);
    }
    const access = discoverConfiguration();
    rememberAccess(access);
    return access;
  });
}

function siteUrl() {
  const cached = host.cacheGet("access");
  if (cached !== null) {
    const access = JSON.parse(cached);
    return access !== null && access.site !== "" ? access.site : baseUrl;
  }
  const stored = storedAccess();
  return stored !== null && stored.site !== "" ? stored.site : baseUrl;
}

function decodeObject(text) {
  let value;
  try {
    value = JSON.parse(host.preserveIntegers(text));
  } catch (error) {
    return null;
  }
  return isRecord(value) ? value : null;
}

function responseSignature(envelope, signKey) {
  const pieces = [];
  for (const name of Object.keys(envelope).sort()) {
    const value = envelope[name];
    if (name === "sign" || name === "_ver" || value === null) {
      continue;
    }
    let field;
    if (typeof value === "string") {
      field = value;
    } else if (typeof value === "number" || typeof value === "boolean") {
      field = String(value);
    } else {
      return null;
    }
    if (name === "data") {
      field = field.replace(/ /g, "+");
    }
    pieces.push(name + "=" + field);
  }
  const text = host.utf8Encode(pieces.join("&"));
  const salted = new Uint8Array(text.length + signKey.length);
  salted.set(text, 0);
  salted.set(signKey, text.length);
  return host.hexEncode(host.md5(host.hexEncode(host.sha256(salted))));
}

function unpad(data) {
  const pad = data.length > 0 ? data[data.length - 1] : 0;
  if (data.length === 0 || data.length % 16 !== 0 || pad === 0 || pad > 16) {
    return null;
  }
  for (let index = data.length - pad; index < data.length; index++) {
    if (data[index] !== pad) {
      return null;
    }
  }
  return data.subarray(0, data.length - pad);
}

function decodeResponse(body, access) {
  const envelope = decodeObject(body);
  if (envelope === null) {
    return null;
  }
  const signature = mapString(envelope, "sign");
  if (signature !== "" && responseSignature(envelope, host.hexDecode(access.signKey)) !== signature.toLowerCase()) {
    return null;
  }
  if (typeof envelope.data !== "string") {
    return envelope;
  }
  let sealed;
  try {
    sealed = host.base64Decode(envelope.data.trim().replace(/ /g, "+"));
  } catch (error) {
    return null;
  }
  if (sealed.length === 0 || sealed.length % 16 !== 0) {
    return null;
  }
  const plain = unpad(host.aesCbcDecrypt(host.hexDecode(access.key), host.hexDecode(access.iv), sealed));
  return plain === null ? null : decodeObject(host.utf8Decode(plain));
}

function call(route, parameters) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const access = configuration();
    const values = { bundleId: "com.pwa.mater", version: "1.3.2", oauth_type: "web", language: "zh", via: "pwa", oauth_id: access.identifier, trace_id: access.identifier, token: "" };
    Object.assign(values, parameters);
    const method = route === "/api/home/contentOptions" ? "GET" : "POST";
    let address = access.base + route;
    const site = firstNonEmpty(access.site, baseUrl);
    const headers = { "User-Agent": userAgent, Accept: "application/json, text/plain, */*", Origin: site, Referer: site + "/" };
    const request = { method, url: address, headers, limit: 8 << 20, timeoutMs: 30000, direct: true, followRedirects: true };
    if (method === "GET") {
      request.url = address + "?" + encodeQuery(values);
    } else {
      headers["Content-Type"] = "application/x-www-form-urlencoded";
      request.body = encodeQuery(values);
    }
    const response = host.fetch(request);
    const payload = decodeResponse(response.body, access);
    if (payload === null) {
      if (attempt === 0) {
        if (host.cacheGet("access") === JSON.stringify(access)) {
          host.cacheSet("access", null, 0);
          try {
            host.saveState("access", "");
          } catch (error) {
          }
        }
        continue;
      }
      throw new Error(decodeFailure);
    }
    const status = mapString(payload, "status");
    if (status !== "1") {
      if (status === "-1") {
        throw new Error("野果当前内容需要站源授权");
      }
      throw new Error("野果请求未完成：" + (truncate(cleanText(mapString(payload, "msg")), 180) || "请稍后重试"));
    }
    if (!isRecord(payload.data)) {
      throw new Error("野果返回的数据格式无效");
    }
    return payload.data;
  }
  throw new Error(decodeFailure);
}

function dramaFromRow(row, site) {
  const id = mapString(row, "video_id", "id");
  const title = mapString(row, "title");
  if (!numericIdPattern.test(id) || title === "") {
    throw new Error("野果剧集资料不完整");
  }
  let episodes = 0;
  for (const key of ["episode_count", "episodes", "total_serial"]) {
    const count = webInteger(row[key], 100000);
    if (count.valid) {
      episodes = Math.max(episodes, count.value);
    }
  }
  const serialize = mapString(row, "serialize_status");
  const tags = [];
  if (Array.isArray(row.tags)) {
    for (const value of row.tags) {
      if (typeof value === "string" && tags.length < 32) {
        const tag = value.trim();
        if (tag !== "" && Array.from(tag).length <= 48 && !tags.includes(tag)) {
          tags.push(tag);
        }
      }
    }
  }
  const cover = coverAddress(row.cover, site + "/");
  const description = truncate(mapString(row, "description"), 12000);
  const drama = {
    id: host.dramaId(id),
    source: host.source,
    sourceId: id,
    title: truncate(title, 512),
    name: truncate(title, 512),
    desc: description,
    intro: description,
    cover,
    coverUrl: cover,
    episodeCount: episodes,
    totalEpisode: episodes,
    categoryName: "短剧",
    channelName: channel,
    views: normalizeViews(mapString(row, "play_count", "play_count_text")),
    onlineDate: releaseDate(mapString(row, "published_at", "created_at")),
  };
  if (tags.length > 0) {
    drama.tags = tags;
  }
  if (serialize === "1") {
    drama.releaseStatus = "ongoing";
  } else if (serialize === "2") {
    drama.releaseStatus = "finished";
  }
  const vip = flagOf(row.is_vip);
  if (vip.known) {
    drama.vip = vip.value;
  }
  return drama;
}

function fetchCatalogPage(page, category, query) {
  if (page < 1 || page > 1000000 || byteLength(query) > 1024 || (category !== "" && !validCategory(category))) {
    throw new Error("野果目录查询参数无效");
  }
  let route = "/api/theater/exploreList";
  const values = { page: String(page), limit: "20" };
  if (query !== "") {
    route = "/api/search/result";
    values.keyword = query;
    values.tab = "video";
  } else if (category !== "") {
    const separator = category.indexOf(":");
    values[category.slice(0, separator)] = category.slice(separator + 1);
  }
  const data = call(route, values);
  const rows = data.list;
  if (!Array.isArray(rows) || rows.length > 500) {
    throw new Error("野果目录格式无效");
  }
  const actualPage = webInteger(firstPresent(data, "page", "page_num", "pageNum", "current_page", "currentPage"), 1000000);
  if (actualPage.valid && actualPage.value !== page) {
    throw new Error("野果分页信息无效，请重试");
  }
  const limitValue = webInteger(firstPresent(data, "limit", "page_size", "pageSize", "per_page", "perPage"), 500);
  let limit = limitValue.value;
  if (!limitValue.valid || limit < 1 || limit < rows.length) {
    limit = rows.length;
  }
  const total = webInteger(firstPresent(data, "total", "total_count", "totalCount"), 100000000);
  const totalValid = total.valid && total.value >= rows.length;
  let hasMore = limit > 0 && rows.length >= limit;
  if (totalValid && limit > 0) {
    hasMore = page < Math.ceil(total.value / limit);
  }
  if (data.has_more !== undefined && data.has_more !== null) {
    const more = flagOf(data.has_more);
    if (!more.known) {
      throw new Error("野果分页信息无效，请重试");
    }
    hasMore = more.value;
  }
  if (hasMore && rows.length === 0) {
    throw new Error("野果未返回应有的目录页，请重试");
  }
  const site = siteUrl();
  const items = [];
  const seen = new Set();
  for (const row of rows) {
    const drama = dramaFromRow(isRecord(row) ? row : {}, site);
    if (seen.has(drama.id)) {
      throw new Error("野果目录包含重复剧集");
    }
    seen.add(drama.id);
    items.push(drama);
  }
  return { items, hasMore };
}

function episodePage(site, id, episode) {
  let address = site + "/drama/video/" + id + "/";
  if (episode > 1) {
    address += "ep-" + episode + "/";
  }
  return address;
}

function mediaQuality(resolution) {
  const parts = resolution.toLowerCase().split("x");
  if (parts.length !== 2) {
    return 0;
  }
  const width = webInteger(parts[0], 16384);
  const height = webInteger(parts[1], 16384);
  if (!width.valid || !height.valid || width.value < 1 || height.value < 1) {
    return 0;
  }
  return Math.min(width.value, height.value);
}

module.exports = {
  validCategory,

  categories() {
    const data = call("/api/home/contentOptions", {});
    const filters = data.video_filter;
    if (!isRecord(filters)) {
      throw new Error("野果分类数据格式无效");
    }
    const categories = [];
    const seen = new Set();
    for (const field of filterFields) {
      const filter = filters[field];
      const options = isRecord(filter) && Array.isArray(filter.list) ? filter.list : [];
      if (options.length > 300) {
        throw new Error("野果分类条目过多");
      }
      for (const option of options) {
        const row = isRecord(option) ? option : {};
        const value = mapString(row, "value");
        const name = mapString(row, "name");
        if (value === "0") {
          continue;
        }
        const id = field + ":" + value;
        if (!validCategory(id) || name === "" || Array.from(name).length > 48 || seen.has(id)) {
          throw new Error("野果分类数据包含无效或重复条目");
        }
        seen.add(id);
        categories.push({ id, name });
      }
    }
    if (categories.length === 0) {
      throw new Error("野果暂未返回分类");
    }
    return categories;
  },

  catalogPage(page, category) {
    return fetchCatalogPage(page, category, "");
  },

  search(page, query) {
    return fetchCatalogPage(page, "", query);
  },

  detail(sourceId) {
    if (!numericIdPattern.test(sourceId)) {
      throw new Error("野果剧集 ID 无效");
    }
    const row = call("/api/playlet/detail", { video_id: sourceId, id: sourceId, episode_id: "0", related_limit: "0" });
    const site = siteUrl();
    const drama = dramaFromRow(row, site);
    if (drama.sourceId !== sourceId) {
      throw new Error("野果详情与请求剧集不符");
    }
    const episodes = row.episodes;
    if (!Array.isArray(episodes) || episodes.length > 10000) {
      throw new Error("野果分集目录格式无效");
    }
    const chapters = [];
    const seenIds = new Set();
    const seenNumbers = new Set();
    for (const value of episodes) {
      const episode = isRecord(value) ? value : {};
      if (flagOf(episode.is_adv).value) {
        continue;
      }
      const id = mapString(episode, "id");
      const number = webInteger(episode.sort, 100000);
      if (!numericIdPattern.test(id) || !number.valid || number.value < 1 || seenIds.has(id) || seenNumbers.has(number.value)) {
        throw new Error("野果分集编号无效或重复，请刷新详情");
      }
      seenIds.add(id);
      seenNumbers.add(number.value);
      chapters.push({
        id: host.chapterId(sourceId, id),
        source: host.source,
        title: truncate(firstNonEmpty(mapString(episode, "title"), "第 " + number.value + " 集"), 256),
        currentEpisode: number.value,
        videoUrl: "yeguo-play://" + id,
        pageUrl: episodePage(site, sourceId, number.value),
        referer: site + "/",
      });
    }
    chapters.sort((left, right) => left.currentEpisode - right.currentEpisode);
    return { drama, chapters };
  },

  resolveMedia(task) {
    const failure = "野果播放分集信息无效，请刷新详情";
    const dramaId = task.dramaId.trim();
    const separator = dramaId.indexOf(":");
    const sourceId = separator < 0 ? "" : dramaId.slice(separator + 1).trim();
    const prefix = host.chapterId(sourceId, "");
    if (separator < 0 || dramaId.slice(0, separator).trim().toLowerCase() !== host.source || !numericIdPattern.test(sourceId) || !task.chapter.id.startsWith(prefix)) {
      throw new Error(failure);
    }
    const episodeId = task.chapter.id.slice(prefix.length);
    if (!numericIdPattern.test(episodeId)) {
      throw new Error("野果播放分集 ID 无效");
    }
    const row = call("/api/playlet/play", { playlet_id: sourceId, video_id: sourceId, episode_id: episodeId });
    if (mapString(row, "playlet_id") !== sourceId || mapString(row, "id") !== episodeId) {
      throw new Error("野果返回的播放地址与请求分集不符");
    }
    if (flagOf(row.is_adv).value) {
      throw new Error("野果未返回该集正片，请重试");
    }
    const number = webInteger(row.episode_sort, 100000);
    if (!number.valid || number.value < 1) {
      throw new Error("野果播放分集编号无效");
    }
    const referer = episodePage(siteUrl(), sourceId, number.value);
    const quality = mediaQuality(mapString(row, "resolution"));
    const durationText = mapString(row, "episode_duration");
    const duration = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(durationText) ? Number(durationText) : NaN;
    const options = [];
    for (const field of ["video_url", "video_url_h265"]) {
      const raw = mapString(row, field);
      if (raw === "") {
        continue;
      }
      const address = resolveUrl(referer, raw);
      if (!httpAddress(address) || options.some((option) => option.url === address)) {
        continue;
      }
      const media = { url: address, referer, quality };
      if (duration > 0 && duration <= 604800) {
        media.durationMs = Math.floor(duration * 1000);
      }
      options.push(media);
    }
    if (options.length === 0) {
      throw new Error("野果未提供该集播放地址，请重试或确认站源权限");
    }
    const media = Object.assign({}, options[0], { variants: options });
    return host.prepareWebMedia(media, channel);
  },
};

/* =====================================================================
 * TVBox spider adapter (type 3, QuickJS)
 * ===================================================================== */

var GUO_MODULE = module.exports;
var GUO_DRAMA_PREFIX = GUO_SOURCE + ":";
var GUO_SOURCE_NAME = "野果";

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

