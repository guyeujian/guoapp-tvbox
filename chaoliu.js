/* =====================================================================
 * guoapp modules -> TVBox spider  (auto-generated adapter)
 * Source module: 潮流AV (chaoliu)
 * Emulates the guoapp `host` runtime API on TVBox QuickJS.
 * NOTE: no "use strict" — TVBox evals this file; entry functions (init/home/
 * category/detail/play/search) must become global declarations.
 * ===================================================================== */

/* ---------------------- source identity ---------------------- */
var GUO_SOURCE = "chaoliu";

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

// 潮流AV 模块 · 原作者 TNJKL · 1.0.9
const SITES = [
  "https://mjv011.com",
  "https://mjv001.com",
  "https://mjv012.com",
  "https://mjv009.com",
  "https://mjv002.com",
  "https://mjv013.com",
  "https://mjv010.com",
  "https://mjv003.com",
  "https://mjv004.com",
  "https://mjv005.com",
  "https://mjv006.com",
  "https://mjv007.com",
  "https://mjv008.com",
  "https://mjv014.com",
  "https://mjv015.com",
];

const CATS = [
  { id: "chinese" },
  { id: "censored" },
  { id: "uncensored" },
  { id: "reducing-mosaic" },
  { id: "amateurjav" },
  { id: "dt" },
  { id: "animation" },
  { id: "CensoredAnimation" },
  { id: "UncensoredAnimation" },
  { id: "tdAnimation" },
];

const GATE_PATHS = [
  "/zh/chinese_IamOverEighteenYearsOld/19/index.html",
  "/zh/chinese_IamOverEighteenYearsOld/19/",
  "/zh/censored_IamOverEighteenYearsOld/19/index.html",
];

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36";

function loadState() {
  let st = {};
  try {
    st = JSON.parse(host.loadState("session") || "{}") || {};
  } catch (e) {
    st = {};
  }
  return {
    site: st.site || SITES[0],
    cookie: st.cookie || "YES_Eighteen=IamOverEighteenYearsOld",
    siteIdx: Number(st.siteIdx) || 0,
    gateIdx: Number(st.gateIdx) || 0,
  };
}

function saveState(st) {
  try {
    host.saveState(
      "session",
      JSON.stringify({
        site: st.site,
        cookie: st.cookie,
        siteIdx: st.siteIdx,
        gateIdx: st.gateIdx,
      })
    );
  } catch (e) {}
}

function switchSite(st) {
  st.siteIdx = (st.siteIdx + 1) % SITES.length;
  st.site = SITES[st.siteIdx];
  st.gateIdx = 0;
  saveState(st);
}

function jarMerge(st, raw) {
  if (!raw) return;
  const lines = Array.isArray(raw) ? raw : String(raw).split(/,(?=\s*[A-Za-z0-9_\-]+=)/);
  const jar = {};
  String(st.cookie || "")
    .split(";")
    .forEach((kv) => {
      const i = kv.indexOf("=");
      if (i > 0) jar[kv.slice(0, i).trim()] = kv.slice(i + 1).trim();
    });
  for (let i = 0; i < lines.length; i++) {
    const m = String(lines[i]).match(/^\s*([A-Za-z0-9_\-]+)=([^;]*)/);
    if (m) jar[m[1]] = m[2];
  }
  if (!jar.YES_Eighteen) jar.YES_Eighteen = "IamOverEighteenYearsOld";
  st.cookie = Object.keys(jar)
    .map((k) => k + "=" + jar[k])
    .join("; ");
}

function isAgeGate(body) {
  const s = String(body || "");
  if (!s) return false;
  if (s.indexOf("scale_content") >= 0) return true;
  if (s.length < 8000 && (s.indexOf("IamOverEighteenYearsOld") >= 0 || s.indexOf("Eighteen_declaration") >= 0)) {
    return true;
  }
  return false;
}

function looksOffsite(body) {
  const s = String(body || "");
  if (!s || s.length < 400) return false;
  if (isAgeGate(s)) return false;
  const hasSite =
    s.indexOf("_content/") >= 0 ||
    s.indexOf("_list/") >= 0 ||
    s.indexOf("mvarr") >= 0 ||
    s.indexOf("application/ld+json") >= 0 ||
    /class=['"]post/i.test(s) ||
    s.indexOf("chinese_list") >= 0 ||
    s.indexOf("fc_search") >= 0 ||
    s.indexOf("play.php") >= 0 ||
    s.indexOf("numresolution") >= 0 ||
    s.indexOf("jfun_show") >= 0;
  if (hasSite) return false;
  const adHeavy =
    /mavrtracktor|popads|popcash|exoclick|juicyads|propellerads|adsterra|clickadu/i.test(s) ||
    (/window\.location\s*=\s*['"]https?:\/\//i.test(s) && s.length < 3000) ||
    (/<meta[^>]+http-equiv=['"]refresh['"]/i.test(s) && s.length < 3000);
  return adHeavy;
}

function passGate(st, gateBody) {
  const s = String(gateBody || "");
  const links = [];
  const re = /window\.location\s*=\s*['"]([^'"]+)['"]/g;
  let m;
  while ((m = re.exec(s))) {
    let path = m[1];
    if (!/IamOverEighteenYearsOld/i.test(path)) continue;
    const hm = path.match(/^https?:\/\/[^/]+(\/.*)$/i);
    if (hm) path = hm[1];
    if (path.charAt(0) === "/") links.push(path);
  }
  const list = links.concat(GATE_PATHS);
  const max = Math.min(list.length, 2);
  for (let i = 0; i < max; i++) {
    const path = list[(st.gateIdx + i) % list.length];
    st.gateIdx++;
    try {
      const res = host.fetch({
        url: st.site + path,
        method: "GET",
        headers: baseHeaders(st, st.site + "/"),
        timeoutMs: 10000,
        anyStatus: true,
        followRedirects: true,
      });
      if (res && res.headers) jarMerge(st, res.headers["set-cookie"] || res.headers["Set-Cookie"] || "");
      const body = String((res && res.body) || "");
      if (body && !isAgeGate(body) && !looksOffsite(body)) {
        saveState(st);
        return true;
      }
    } catch (e) {}
  }
  saveState(st);
  return false;
}

function baseHeaders(st, referer) {
  return {
    "User-Agent": UA,
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language": "zh-CN,zh;q=0.9,en-US;q=0.8,en;q=0.7",
    "Cache-Control": "no-cache",
    Pragma: "no-cache",
    "Upgrade-Insecure-Requests": "1",
    Referer: referer || st.site + "/",
    Cookie: st.cookie || "YES_Eighteen=IamOverEighteenYearsOld",
  };
}

function stripTags(s) {
  return String(s == null ? "" : s)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function unesc(s) {
  return stripTags(
    String(s == null ? "" : s)
      .replace(/&amp;?/g, "&")
      .replace(/&lt;?/g, "<")
      .replace(/&gt;?/g, ">")
      .replace(/&quot;?/g, '"')
      .replace(/&#0?39;?/g, "'")
      .replace(/&nbsp;?/g, " ")
  );
}

function abs(st, u) {
  const s = String(u == null ? "" : u).trim();
  if (!s) return "";
  if (s.startsWith("//")) return "https:" + s;
  if (/^https?:/i.test(s)) return s;
  if (s.startsWith("/")) return st.site + s;
  return st.site + "/" + s;
}

function relPath(path) {
  if (!path) return "/";
  if (/^https?:/i.test(path)) {
    try {
      const u = host.parseUrl(path);
      return (u && u.path) || "/";
    } catch (e) {
      return "/";
    }
  }
  return path.charAt(0) === "/" ? path : "/" + path;
}

function getHtml(st, path, referer, maxRetries) {
  const MAX = Math.max(0, Number(maxRetries));
  let lastMsg = "";
  for (let n = 0; n <= MAX; n++) {
    if (n > 0) switchSite(st);
    const tryPath = relPath(path);
    const url = st.site + tryPath;
    let res;
    try {
      res = host.fetch({
        url: url,
        method: "GET",
        headers: baseHeaders(st, referer || st.site + "/"),
        timeoutMs: 12000,
        anyStatus: true,
        followRedirects: true,
        limit: 6 * 1024 * 1024,
      });
      if (res && res.headers) jarMerge(st, res.headers["set-cookie"] || res.headers["Set-Cookie"] || "");
    } catch (e) {
      lastMsg = String((e && e.message) || e);
      continue;
    }
    const body = String((res && res.body) || "");
    if (!res) {
      lastMsg = "无响应";
      continue;
    }
    if (res.blocked) {
      lastMsg = "拦截页";
      continue;
    }
    if (res.status === 404) throw new Error("页面不存在（可能已下架）");
    if (res.status === 403 || res.status === 503 || res.status === 429) {
      lastMsg = "HTTP " + res.status;
      continue;
    }
    if (res.status >= 400) {
      lastMsg = "HTTP " + res.status;
      continue;
    }
    if (!body) {
      lastMsg = "内容为空";
      continue;
    }
    if (isAgeGate(body)) {
      passGate(st, body);
      lastMsg = "年龄门";
      try {
        res = host.fetch({
          url: st.site + tryPath,
          method: "GET",
          headers: baseHeaders(st, referer || st.site + "/"),
          timeoutMs: 12000,
          anyStatus: true,
          followRedirects: true,
          limit: 6 * 1024 * 1024,
        });
        if (res && res.headers) jarMerge(st, res.headers["set-cookie"] || res.headers["Set-Cookie"] || "");
        const body2 = String((res && res.body) || "");
        if (body2 && !res.blocked && !isAgeGate(body2) && !looksOffsite(body2) && res.status === 200) {
          saveState(st);
          return body2;
        }
      } catch (e) {}
      continue;
    }
    if (looksOffsite(body)) {
      lastMsg = "广告跳板";
      continue;
    }
    saveState(st);
    return body;
  }
  throw new Error("连不上潮流AV" + (lastMsg ? "（" + lastMsg + "）" : ""));
}

function listUrl(type, page) {
  return "/zh/" + type + "_list/all/" + (page > 1 ? page : 1) + ".html";
}

function parseList(st, html) {
  const s = String(html || "");
  const out = [];
  const seen = {};
  const parts = s.split(/<div\s+class=['"]post/i);
  for (let i = 1; i < parts.length; i++) {
    const seg = parts[i].slice(0, 2600);
    let hm = seg.match(
      /href=["'](?:https?:)?\/\/[^"']*?\/zh\/([A-Za-z0-9\-]+)_content\/(\d+)\/([^"'\/?#]+?)\.html/i
    );
    if (!hm) hm = seg.match(/href=["']\/?zh\/([A-Za-z0-9\-]+)_content\/(\d+)\/([^"'\/?#]+?)\.html/i);
    if (!hm) continue;
    const id = hm[1] + "_content/" + hm[2] + "/" + hm[3];
    if (seen[id]) continue;
    seen[id] = 1;
    let title = "";
    let tm = seg.match(/<h3[^>]*>[\s\S]{0,200}?<a[^>]*>([\s\S]{1,400}?)<\/a>/i);
    if (!tm) tm = seg.match(/<h3[^>]*>([\s\S]{1,400}?)<\/h3>/i);
    if (tm) title = unesc(tm[1]);
    if (!title) title = hm[3].replace(/-/g, " ");
    let cover = "";
    const imgTag = seg.match(/<img[^>]*>/i);
    if (imgTag) {
      const cm = imgTag[0].match(/(?:data-original|data-src|src)=['"]([^'"]+)['"]/i);
      if (cm) cover = abs(st, cm[1]);
    }
    out.push({
      id: host.dramaId(id),
      source: host.source,
      sourceId: id,
      title: title,
      name: title,
      cover: cover,
      coverUrl: cover,
      channelName: "潮流AV",
      totalEpisode: 1,
      episodeCount: 1,
    });
  }
  return out;
}

function lastPage(html, prefix) {
  let max = 1;
  const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(escaped + "/(\\d+)\\.html", "gi");
  let m;
  while ((m = re.exec(String(html || "")))) {
    const n = Number(m[1]);
    if (n > max) max = n;
  }
  return max;
}

function ldInfo(html) {
  const m = String(html || "").match(
    /<script[^>]*type=['"]application\/ld\+json['"][^>]*>([\s\S]*?)<\/script>/i
  );
  if (!m) return {};
  try {
    const data = JSON.parse(m[1]);
    if (Array.isArray(data)) {
      for (let i = 0; i < data.length; i++) {
        if (data[i] && data[i].name) return data[i];
      }
      return data[0] || {};
    }
    return data || {};
  } catch (e) {
    return {};
  }
}

function metaField(html, label) {
  const re = new RegExp(
    label + "[\\s\\S]{0,80}?<[^>]+>([^<]{1,80})<\\/a>|" + label + "[\\s\\S]{0,40}?[:：]\\s*([^<\\n]{1,80})",
    "i"
  );
  const m = String(html || "").match(re);
  return m ? unesc(m[1] || m[2] || "") : "";
}

function parseConsts(html) {
  const s = String(html || "");
  const out = { key: "0123456789abcdef", iv: "0123456789abcdef", base: 11, xor: 18 };
  const keyM =
    s.match(/argdeqweqweqwe\s*=\s*['"]([0-9a-f]{16})['"]/i) ||
    s.match(/hdddedd252\s*=\s*['"]([0-9a-f]{16})['"]/i);
  const ivM =
    s.match(/hdddedg252\s*=\s*['"]([0-9a-f]{16})['"]/i) ||
    s.match(/argdeqweqweqww\s*=\s*['"]([0-9a-f]{16})['"]/i);
  const baseM = s.match(/hcdeedg252\s*=\s*(\d+)/i);
  const xorM = s.match(/hadeedg252\s*=\s*(\d+)/i);
  if (keyM) out.key = keyM[1];
  if (ivM) out.iv = ivM[1];
  if (baseM) out.base = Number(baseM[1]);
  if (xorM) out.xor = Number(xorM[1]);
  if (out.base > 25) out.base = out.base % 25;
  if (out.base < 2) out.base = 11;
  return out;
}

// 增强版：兼容数组/对象写法，过滤空数组，提取最长密文
function parseMvarr(html) {
  const s = String(html || "");
  const out = [];
  const seen = {};

  // 数组形式 mvarr['10_1'] = [ ... '密文' ... ]
  const reArr = /mvarr\[(['"]?)([\w.]+)\1\]\s*=\s*\[([\s\S]*?)\];/g;
  let m;
  while ((m = reArr.exec(s))) {
    const key = m[2];
    if (seen[key]) continue;
    const body = (m[3] || "").trim();
    if (!body) continue;
    let enc = "";
    const sr = /['"]([0-9A-Za-z+/=]{16,})['"]/g;
    let sm;
    while ((sm = sr.exec(body))) {
      if (/^[0-9A-Za-z]+$/.test(sm[1]) && sm[1].length >= 20) {
        if (!enc || sm[1].length > enc.length) enc = sm[1];
      }
    }
    if (!enc) continue;
    seen[key] = 1;
    let res = 720;
    if (/1080/.test(key) || /1080/.test(body)) res = 1080;
    else if (/480/.test(key)) res = 480;
    out.push({ key: key, enc: enc, res: res });
  }

  // 对象形式
  const reObj = /mvarr\[(['"]?)([\w.]+)\1\]\s*=\s*\{([\s\S]*?)\};/g;
  while ((m = reObj.exec(s))) {
    const key = m[2];
    if (seen[key]) continue;
    const body = m[3] || "";
    let enc = "";
    const sr = /['"]([0-9A-Za-z+/=]{16,})['"]/g;
    let sm;
    while ((sm = sr.exec(body))) {
      if (/^[0-9A-Za-z]+$/.test(sm[1]) && sm[1].length >= 20) {
        enc = sm[1];
        break;
      }
    }
    if (!enc) continue;
    seen[key] = 1;
    const resM = body.match(/numresolution=(\d+)/);
    out.push({ key: key, enc: enc, res: resM ? Number(resM[1]) : 1080 });
  }
  return out;
}

// 从页面画质按钮推断有几条线路（仅用于展示，无密文仍不可播）
function parseQualityHints(html) {
  const s = String(html || "");
  const out = [];
  const seen = {};
  // jfun_show_vfcz_1080p / jfun_show_mvinnerHTML('10_1')
  const re = /jfun_show_vfcz_(\d+)p\s*\(\)\s*\{[^}]*jfun_show_mvinnerHTML\(\s*['"]([\w.]+)['"]\s*\)/gi;
  let m;
  while ((m = re.exec(s))) {
    const res = Number(m[1]);
    const key = m[2];
    if (seen[key]) continue;
    seen[key] = 1;
    out.push({ key: key, res: res, enc: "" });
  }
  out.sort((a, b) => b.res - a.res);
  return out;
}

function decrypto(enc, base, xor) {
  base = 25 >= base ? base : base % 25;
  if (base < 2) base = 11;
  const sep = String.fromCharCode(base + 97);
  const parts = String(enc).split(sep);
  let out = "";
  for (let i = 0; i < parts.length; i++) {
    const v = parseInt(parts[i], base);
    if (!isFinite(v)) return "";
    const ch = (v ^ xor) & 0xff;
    if (ch < 32 || ch > 126) return "";
    out += String.fromCharCode(ch);
  }
  return out;
}

function decodePlayId(enc, consts) {
  const candidates = [];
  const primary = decrypto(enc, consts.base, consts.xor);
  if (primary && /^[A-Za-z0-9+/]+={0,2}$/.test(primary)) candidates.push(primary);
  for (let base = 2; base <= 25; base++) {
    for (let xor = 0; xor <= 32; xor++) {
      const t = decrypto(enc, base, xor);
      if (t && t.length >= 16 && /^[A-Za-z0-9+/]+={0,2}$/.test(t) && candidates.indexOf(t) < 0) {
        candidates.push(t);
        if (candidates.length >= 12) break;
      }
    }
    if (candidates.length >= 12) break;
  }
  const keyBytes = host.utf8Encode(consts.key);
  const ivBytes = host.utf8Encode(consts.iv);
  for (let i = 0; i < candidates.length; i++) {
    try {
      const raw = host.base64Decode(candidates[i]);
      let dec = host.aesCbcDecrypt(keyBytes, ivBytes, raw);
      const arr = Array.from(dec);
      if (arr.length) {
        const pad = arr[arr.length - 1];
        if (pad > 0 && pad <= 16 && pad <= arr.length) arr.length -= pad;
      }
      const plain = host.utf8Decode(new Uint8Array(arr));
      const id = String(plain || "").replace(/[^A-Za-z0-9\-_.]/g, "");
      if (id.length >= 12) return id;
    } catch (e) {}
  }
  throw new Error("播放地址解密失败");
}

function parseSources(st, html) {
  const s = String(html || "");
  const out = [];
  const seen = {};
  const re =
    /src:\s*['"]([^'"]+?\.(?:m3u8|mp4)[^'"]*)['"]\s*(?:,\s*type:\s*['"][^'"]*['"]\s*)?(?:,\s*size:\s*(\d+))?/gi;
  let m;
  while ((m = re.exec(s))) {
    if (seen[m[1]]) continue;
    seen[m[1]] = 1;
    out.push({ url: abs(st, m[1]), size: m[2] ? Number(m[2]) : 0 });
  }
  if (!out.length) {
    const re2 = /(https?:\/\/[^'"\s<>]+?\.(?:m3u8|mp4)[^'"\s<>]*)/gi;
    while ((m = re2.exec(s))) {
      if (seen[m[1]]) continue;
      seen[m[1]] = 1;
      out.push({ url: m[1], size: 0 });
    }
  }
  return out;
}

function sourceIdFromTask(task) {
  const prefix = host.source + ":";
  let id = "";
  if (task && task.dramaId && String(task.dramaId).indexOf(prefix) === 0) {
    id = String(task.dramaId).slice(prefix.length).trim();
  }
  if (!id && task && task.chapter && task.chapter.videoUrl) {
    const vu = String(task.chapter.videoUrl);
    const bar = vu.indexOf("|");
    id = bar > 0 ? vu.slice(0, bar) : vu;
  }
  return String(id || "")
    .replace(/^\/+|\/+$/g, "")
    .replace(/\.html$/, "");
}

function lineKeyFromTask(task) {
  if (task && task.chapter && task.chapter.videoUrl) {
    const vu = String(task.chapter.videoUrl);
    const bar = vu.indexOf("|");
    if (bar > 0) return vu.slice(bar + 1);
  }
  return "";
}

function validCategory(category) {
  if (!category || category === "" || category === "home" || category === "all") return true;
  return CATS.some((c) => c.id === category);
}

function categoryNames(html) {
  const names = {};
  const re =
    /<a[^>]+href=["'][^"']*?\/zh\/([A-Za-z0-9\-]+)_random\/all\/index\.html["'][^>]*>([\s\S]{0,120}?)<\/a>/gi;
  let m;
  while ((m = re.exec(String(html || "")))) {
    const id = m[1];
    if (names[id]) continue;
    const text = unesc(m[2]).split(/[,，、]/)[0].trim();
    if (text) names[id] = text;
  }
  return names;
}

function categories(force) {
  if (!force) {
    try {
      const cached = JSON.parse(host.cacheGet("categories") || "null");
      if (Array.isArray(cached) && cached.length) return cached;
    } catch (e) {}
  }
  let names = {};
  try {
    const st = loadState();
    names = categoryNames(getHtml(st, listUrl("chinese", 1), st.site + "/", 1));
  } catch (e) {
    names = {};
  }
  const items = CATS.map((c) => ({ id: c.id, name: names[c.id] || c.id }));
  try {
    host.cacheSet("categories", JSON.stringify(items), 12 * 60 * 60 * 1000);
  } catch (e) {}
  return items;
}

function catalogPage(page, category) {
  const st = loadState();
  page = Math.max(1, Number(page) || 1);
  let type = String(category || "chinese").trim();
  if (!validCategory(type) || type === "home" || type === "all") type = "chinese";
  const html = getHtml(st, listUrl(type, page), st.site + "/", 1);
  const items = parseList(st, html);
  const max = lastPage(html, "_list/all");
  return {
    items: items,
    page: page,
    hasMore: page < max,
    totalPage: max,
  };
}

function search(page, query) {
  const st = loadState();
  page = Math.max(1, Number(page) || 1);
  const q = String(query || "").trim();
  if (!q) return { items: [], page: 1, hasMore: false };
  const encoded = encodeURIComponent(q).replace(/%20/g, "+");
  const path = "/zh/fc_search/all/" + encoded + "/" + page + ".html";
  const html = getHtml(st, path, st.site + "/", 1);
  const items = parseList(st, html);
  const max = lastPage(html, "fc_search/all/" + encoded);
  return {
    items: items,
    page: page,
    hasMore: page < max,
    totalPage: max,
  };
}

function detail(sourceId) {
  const st = loadState();
  const path = String(sourceId || "")
    .replace(/^\/+|\/+$/g, "")
    .replace(/\.html$/, "");
  if (!path) throw new Error("缺少影片 id");
  const pageUrl = st.site + "/zh/" + path + ".html";
  const html = getHtml(st, "/zh/" + path + ".html", st.site + "/", 1);
  const ld = ldInfo(html);
  let title = unesc(ld.name || "");
  if (!title) {
    const h1 = html.match(/<h1[^>]*>([\s\S]{1,300}?)<\/h1>/i);
    title = unesc(h1 ? h1[1] : path.split("/").pop());
  }
  const cover = abs(st, ld.thumbnailUrl || "");
  const code = metaField(html, "番號") || "";
  const descLines = [];
  if (ld.description) descLines.push(unesc(ld.description));
  const maker = metaField(html, "發行商");
  const studio = metaField(html, "製作商");
  if (maker && maker !== "未知") descLines.push("發行商：" + maker);
  if (studio && studio !== "未知") descLines.push("製作商：" + studio);

  // 单部作品只显示 1 集。1080P/720P 是同一内容的不同画质，不能拆成两集。
  const lines = parseMvarr(html);
  const hasSource = lines.some(function (l) {
    return l && l.enc;
  });
  const hints = parseQualityHints(html);

  if (!hasSource) {
    if (hints.length > 0) {
      descLines.unshift(
        "站方页面有画质按钮（" +
          hints.map((h) => h.res + "P").join("/") +
          "），但未下发播放密文（mvarr 为空），当前无法在线播放。"
      );
    } else {
      descLines.unshift("站方未下发播放密文，当前无法在线播放。");
    }
  }

  const chapters = [
    {
      id: host.chapterId(path, "1"),
      source: host.source,
      title: "正片",
      name: "正片",
      currentEpisode: 1,
      episode: 1,
      // 不按画质拆集；取流时在 resolveMedia 里自动选最高画质
      videoUrl: path + "|" + (hasSource ? "auto" : "nosource"),
      referer: pageUrl,
      pageUrl: pageUrl,
    },
  ];

  return {
    drama: {
      id: host.dramaId(path),
      source: host.source,
      sourceId: path,
      title: title,
      name: title,
      cover: cover,
      coverUrl: cover,
      intro: descLines.join("\n"),
      desc: descLines.join("\n"),
      remark: code,
      channelName: "潮流AV",
      totalEpisode: 1,
      episodeCount: 1,
    },
    chapters: chapters,
  };
}

function resolveMedia(task) {
  const st = loadState();
  const path = sourceIdFromTask(task);
  const key = lineKeyFromTask(task);

  if (!path) throw new Error("播放信息无效，请返回详情页重试");
  if (key === "nosource") {
    throw new Error("该条目没有可用片源（站方未下发播放密文）");
  }

  const pageUrl = st.site + "/zh/" + path + ".html";
  const html = getHtml(st, "/zh/" + path + ".html", pageUrl, 1);
  const lines = parseMvarr(html).filter(function (l) {
    return l && l.enc;
  });

  if (!lines.length) {
    const hints = parseQualityHints(html);
    if (hints.length > 0) {
      throw new Error(
        "详情页有画质选项（" +
          hints.map((h) => h.res + "P").join("/") +
          "）但无播放密文，站方已屏蔽取流数据"
      );
    }
    throw new Error("该条目没有可用片源（详情页无播放密文）");
  }

  // auto / 未知 key：选最高画质；指定 key 则优先匹配
  let line = null;
  if (key && key !== "auto" && key !== "nosource") {
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].key === key) {
        line = lines[i];
        break;
      }
    }
  }
  if (!line) line = lines.slice().sort(function (a, b) {
    return b.res - a.res;
  })[0];
  if (!line || !line.enc) {
    throw new Error("该线路缺少播放密文，无法取流");
  }

  const consts = parseConsts(html);
  const playId = decodePlayId(line.enc, consts);
  const playerPath =
    "/js/player/play.php?numresolution=" +
    (line.res || 720) +
    "&id=" +
    encodeURIComponent(playId);

  let lastErr = "";
  for (let n = 0; n < 2; n++) {
    if (n > 0) switchSite(st);
    const playPage = st.site + "/zh/" + path + ".html";
    try {
      const res = host.fetch({
        url: st.site + playerPath,
        method: "GET",
        headers: baseHeaders(st, playPage),
        timeoutMs: 12000,
        anyStatus: true,
        followRedirects: true,
        limit: 2 * 1024 * 1024,
      });
      if (res && res.headers) jarMerge(st, res.headers["set-cookie"] || res.headers["Set-Cookie"] || "");
      if (res && res.blocked) {
        lastErr = "拦截页";
        continue;
      }
      const playHtml = String((res && res.body) || "");
      if (playHtml && res && res.status < 400) {
        const sources = parseSources(st, playHtml);
        if (sources.length) {
          sources.sort((a, b) => (b.size || 0) - (a.size || 0));
          const best = sources[0];
          if (best.url && /^https?:\/\//i.test(best.url)) {
            saveState(st);
            return host.prepareWebMedia({ url: best.url, referer: playPage }, "潮流AV");
          }
        }
        lastErr = "播放页无地址";
      } else {
        lastErr = "HTTP " + ((res && res.status) || "?");
      }
    } catch (e) {
      lastErr = String((e && e.message) || e);
    }
  }
  throw new Error("播放页没有拿到地址" + (lastErr ? "（" + lastErr + "）" : ""));
}

module.exports = {
  validCategory: validCategory,
  categories: categories,
  catalogPage: catalogPage,
  search: search,
  detail: detail,
  resolveMedia: resolveMedia,
};

/* =====================================================================
 * TVBox spider adapter (type 3, QuickJS)
 * ===================================================================== */

var GUO_MODULE = module.exports;
var GUO_DRAMA_PREFIX = GUO_SOURCE + ":";
var GUO_SOURCE_NAME = "潮流AV";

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

