/* =====================================================================
 * guoapp modules -> TVBox spider  (auto-generated adapter)
 * Source module: 帝果 (dsd)
 * Emulates the guoapp `host` runtime API on TVBox QuickJS.
 * NOTE: no "use strict" — TVBox evals this file; entry functions (init/home/
 * category/detail/play/search) must become global declarations.
 * ===================================================================== */

/* ---------------------- source identity ---------------------- */
var GUO_SOURCE = "dsd";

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

const siteBaseUrl = "https://www.dsd.com.se";
const userAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const channel = "帝果";
const categoriesKey = "categories";
const limitsKey = "page-limits";
const hourMs = 3600 * 1000;
const limitTtlMs = 15 * 60 * 1000;

const numericIdPattern = /^[1-9][0-9]{0,17}$/;
const backgroundUrlPattern = /url\([\t\n\f\r ]*["']?([^"')]+)/i;
const playerAssignmentPattern = /\bplayer_[a-zA-Z0-9_]+[\t\n\f\r ]*=[\t\n\f\r ]*/g;
const videoDirectoryPattern = /^\/video[0-9]*\//;
const posterFilenamePattern = /\/1\.(?:jpg|jpeg|png|webp)$/i;
const scriptBlockPattern = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
const vPathPattern = /\bvar[\t\n\f\r ]+vPath[\t\n\f\r ]*=[\t\n\f\r ]*["']([^"']+)["']/;

const aaMarker = "(ﾟДﾟ) ['_'] ( (ﾟДﾟ) ['_']";
const aaTailMarker = "+ (ﾟДﾟ)[ﾟoﾟ]";
const aaSeparator = "(ﾟДﾟ)[ﾟεﾟ]+";
const aaUnicode = "(oﾟｰﾟo)";
const aaB = "(ﾟДﾟ).ﾟΘﾟﾉ";
const aaReplacements = [
  ["(c^_^o)", "0"],
  ["(ﾟΘﾟ)", "1"],
  ["(o^_^o)", "3"],
  ["(ﾟｰﾟ)", "4"],
];
const aaFace = "(ﾟДﾟ)";

function truncate(text, limit) {
  const trimmed = text.trim();
  const characters = Array.from(trimmed);
  return characters.length <= limit ? trimmed : characters.slice(0, limit).join("") + "...";
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function present(value) {
  return value !== undefined && value !== null;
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

function escapedPath(parsed) {
  const rest = parsed.href.slice((parsed.scheme + "://" + parsed.host).length);
  const end = rest.search(/[?#]/);
  return end < 0 ? rest : rest.slice(0, end);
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

function percentDecode(text, plusIsSpace) {
  if (/%(?![0-9a-fA-F]{2})/.test(text)) {
    return null;
  }
  const bytes = [];
  for (let index = 0; index < text.length; index++) {
    const character = text[index];
    if (character === "%") {
      bytes.push(parseInt(text.slice(index + 1, index + 3), 16));
      index += 2;
    } else if (plusIsSpace && character === "+") {
      bytes.push(32);
    } else {
      for (const byte of host.utf8Encode(character)) {
        bytes.push(byte);
      }
    }
  }
  return host.utf8Decode(bytes);
}

function queryParameters(query) {
  const values = {};
  for (const part of query.split("&")) {
    if (part === "" || part.includes(";")) {
      continue;
    }
    const separator = part.indexOf("=");
    const key = percentDecode(separator < 0 ? part : part.slice(0, separator), true);
    const value = percentDecode(separator < 0 ? "" : part.slice(separator + 1), true);
    if (key === null || value === null) {
      continue;
    }
    (values[key] = values[key] || []).push(value);
  }
  return values;
}

function routeParameters(pageUrl, reference) {
  const page = parseAddress(pageUrl);
  if (!page || reference === "") {
    return null;
  }
  let resolved;
  try {
    resolved = host.resolveUrl(pageUrl, reference);
  } catch (error) {
    return null;
  }
  const address = parseAddress(resolved);
  if (!address || address.userInfo || origin(address) !== origin(page)) {
    return null;
  }
  let path = address.path.startsWith("/index.php") ? address.path.slice("/index.php".length) : address.path;
  if (path.endsWith(".html")) {
    path = path.slice(0, -5);
  }
  const parts = path.replace(/^\/+|\/+$/g, "").split("/");
  if (parts.length < 2 || parts[0] !== "vod" || parts.length % 2 !== 0) {
    return null;
  }
  if (!["type", "show", "search", "play", "detail"].includes(parts[1])) {
    return null;
  }
  const values = {};
  for (let index = 2; index + 1 < parts.length; index += 2) {
    values[parts[index]] = parts[index + 1];
  }
  const query = queryParameters(address.query);
  for (const key of Object.keys(query)) {
    if (query[key].length === 1 && !values[key]) {
      values[key] = query[key][0];
    }
  }
  return { action: parts[1], values };
}

function htmlTree(body) {
  if (body.length > 4 << 20) {
    throw new Error("站源页面过大");
  }
  const root = host.parseHtml(body);
  const pending = [root];
  while (pending.length > 0) {
    const node = pending.pop();
    for (const child of node.children || []) {
      child.parent = node;
      pending.push(child);
    }
  }
  return root;
}

function htmlNodes(root, match) {
  const found = [];
  if (!root) {
    return found;
  }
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

function htmlClass(node, name) {
  return htmlAttr(node, "class").split(/\s+/).includes(name);
}

function htmlFirstClass(root, ...names) {
  for (const name of names) {
    const found = htmlNodes(root, (node) => htmlClass(node, name));
    if (found.length > 0) {
      return found[0];
    }
  }
  return null;
}

function htmlText(root) {
  const parts = [];
  for (const node of htmlNodes(root, (node) => node.tag === undefined && typeof node.text === "string")) {
    if (node.parent && (node.parent.tag === "script" || node.parent.tag === "style")) {
      continue;
    }
    parts.push(node.text);
  }
  return parts.join(" ").split(/\s+/).filter((part) => part !== "").join(" ");
}

function tagged(...names) {
  return (node) => names.includes(node.tag);
}

function fetchPage(address) {
  const response = host.fetchText({ url: address, referer: siteBaseUrl + "/", userAgent });
  return { document: htmlTree(response.body), pageUrl: response.url };
}

function cacheRead(key) {
  const raw = host.cacheGet(key);
  return raw === null ? null : JSON.parse(raw);
}

function validCategory(category) {
  return numericIdPattern.test(category);
}

function parseCategories(document, pageUrl) {
  const categories = [];
  const seen = new Set();
  for (const anchor of htmlNodes(document, tagged("a"))) {
    const route = routeParameters(pageUrl, htmlAttr(anchor, "href"));
    const id = route ? route.values.id || "" : "";
    const name = htmlText(anchor);
    if (!route || route.action !== "type" || !numericIdPattern.test(id) || seen.has(id) || name === "" || Array.from(name).length > 48) {
      continue;
    }
    seen.add(id);
    categories.push({ id, name });
  }
  if (categories.length === 0 || categories.length > 32) {
    throw new Error("帝果未返回有效的内容分类");
  }
  return categories;
}

function fetchCategories(force) {
  const cached = cacheRead(categoriesKey);
  if (cached !== null && !force) {
    return cached;
  }
  const { document, pageUrl } = fetchPage(siteBaseUrl + "/");
  const categories = parseCategories(document, pageUrl);
  host.cacheSet(categoriesKey, JSON.stringify(categories), hourMs);
  if (force) {
    host.cacheSet(limitsKey, null, 0);
  }
  return categories;
}

function cardCover(card, pageUrl) {
  const images = htmlNodes(card, tagged("img"));
  for (const image of images) {
    for (const attribute of ["data-src", "data-original"]) {
      const address = coverAddress(htmlAttr(image, attribute), pageUrl);
      if (address !== "") {
        return address;
      }
    }
  }
  const styled = htmlNodes(
    card,
    (node) => node === card || htmlClass(node, "img-bg") || htmlClass(node, "surface-img") || htmlClass(node, "openVip") || htmlClass(node, "video-before-ad")
  );
  for (const node of styled) {
    const match = htmlAttr(node, "style").match(backgroundUrlPattern);
    if (match) {
      const address = coverAddress(match[1].trim(), pageUrl);
      if (address !== "") {
        return address;
      }
    }
  }
  for (const image of images) {
    const raw = htmlAttr(image, "src");
    if (raw.startsWith("/video") || raw.includes("/upload")) {
      const address = coverAddress(raw, pageUrl);
      if (address !== "") {
        return address;
      }
    }
  }
  return "";
}

function parseCards(document, pageUrl, categoryName) {
  const items = [];
  const seen = new Set();
  for (const card of htmlNodes(document, (node) => node.tag === "a" && (htmlClass(node, "video-item") || htmlClass(node, "video-surface")))) {
    const route = routeParameters(pageUrl, htmlAttr(card, "href"));
    const id = route ? route.values.id || "" : "";
    if (!route || (route.action !== "play" && route.action !== "detail") || !numericIdPattern.test(id) || seen.has(id)) {
      continue;
    }
    let title = firstNonEmpty(htmlText(htmlFirstClass(card, "video-desc", "surface-title", "video-title", "title")), htmlAttr(card, "title"));
    if (title === "") {
      for (const image of htmlNodes(card, tagged("img"))) {
        title = htmlAttr(image, "alt").trim();
        if (title !== "") {
          break;
        }
      }
    }
    if (title === "") {
      throw new Error("帝果目录缺少视频名称");
    }
    seen.add(id);
    const cover = cardCover(card, pageUrl);
    let views = htmlText(htmlFirstClass(card, "video-item-tag-hits", "counts"));
    if (views.endsWith("次")) {
      views = views.slice(0, -1);
    }
    const drama = {
      id: host.dramaId(id),
      source: host.source,
      sourceId: id,
      title: truncate(title, 1024),
      name: truncate(title, 1024),
      cover,
      coverUrl: cover,
      categoryName: firstNonEmpty(categoryName, "视频"),
      channelName: channel,
      views,
    };
    if (htmlFirstClass(card, "video-item-tag-is-vip", "vip-tag") !== null) {
      drama.vip = true;
    }
    items.push(drama);
    if (items.length > 500) {
      throw new Error("帝果目录条目过多");
    }
  }
  return items;
}

function pagination(document, pageUrl, category, query, page) {
  const block = htmlFirstClass(document, "el-pagination", "pagination", "mac_pages");
  if (block === null) {
    if (page !== 1) {
      throw new Error("帝果未返回请求页码，请重试");
    }
    return 1;
  }
  let activePage = 0;
  for (const node of htmlNodes(block, (node) => (htmlClass(node, "active") && htmlClass(node, "number")) || htmlClass(node, "page-current"))) {
    const current = webInteger(htmlText(node), 1000000);
    if (current.valid) {
      activePage = current.value;
      break;
    }
  }
  if (activePage !== page) {
    throw new Error("帝果返回的页码与请求不符");
  }
  let pages = page;
  for (const anchor of htmlNodes(block, tagged("a"))) {
    const route = routeParameters(pageUrl, htmlAttr(anchor, "href"));
    if (!route) {
      continue;
    }
    if (query !== "") {
      if (route.action !== "search" || (route.values.wd || "") !== query) {
        continue;
      }
    } else if ((route.action !== "type" && route.action !== "show") || (route.values.id || "") !== category) {
      continue;
    }
    const value = webInteger(route.values.page, 1000000);
    if (value.valid) {
      pages = Math.max(pages, value.value);
    }
  }
  return pages;
}

function pageLimit(category) {
  const limits = cacheRead(limitsKey) || {};
  const limit = limits[category];
  return limit && Date.now() - limit.at < limitTtlMs ? limit.pages : null;
}

function rememberLimit(category, pages) {
  host.exclusive(() => {
    const limits = cacheRead(limitsKey) || {};
    limits[category] = { pages, at: Date.now() };
    host.cacheSet(limitsKey, JSON.stringify(limits), 0);
  });
}

function fetchListPage(page, category, query) {
  if (query === "" && page > 1) {
    let limit = pageLimit(category.id);
    if (limit === null) {
      fetchListPage(1, category, "");
      limit = pageLimit(category.id);
    }
    if (limit !== null && page > limit) {
      return { items: [], hasMore: false };
    }
  }
  let address = siteBaseUrl + "/index.php/vod/type/id/" + category.id + "/page/" + page + ".html";
  if (query !== "") {
    address = siteBaseUrl + "/index.php/vod/search.html?page=" + page + "&wd=" + queryEscape(query);
  }
  const { document, pageUrl } = fetchPage(address);
  const items = parseCards(document, pageUrl, category.name);
  if (items.length === 0 && htmlFirstClass(document, "video-contaner", "nvyou-wrap", "van-list", "search-page", "lists") === null) {
    throw new Error("帝果未返回内容列表，页面可能已变化");
  }
  const pages = pagination(document, pageUrl, category.id, query, page);
  if (items.length === 0 && pages > page) {
    throw new Error("帝果未返回应有的视频条目，请重试");
  }
  if (query === "") {
    rememberLimit(category.id, pages);
  }
  return { items, hasMore: pages > page };
}

function fetchCatalogPage(page, category, query) {
  if (page < 1 || page > 1000000 || byteLength(query) > 1024 || (category !== "" && !numericIdPattern.test(category))) {
    throw new Error("帝果目录查询参数无效");
  }
  if (query !== "") {
    return fetchListPage(page, { id: "", name: "" }, query);
  }
  const categories = fetchCategories(false);
  if (category !== "") {
    const found = categories.find((item) => item.id === category);
    if (!found) {
      throw new Error("帝果分类已变化，请刷新分类");
    }
    return fetchListPage(page, found, "");
  }
  const results = categories.map((item) => {
    try {
      return Object.assign({ error: null }, fetchListPage(page, item, ""));
    } catch (error) {
      return { items: [], hasMore: false, error };
    }
  });
  let hasMore = false;
  let count = 0;
  const failures = [];
  results.forEach((result, index) => {
    hasMore = hasMore || result.hasMore || result.error !== null;
    count = Math.max(count, result.items.length);
    if (result.error !== null) {
      failures.push(categories[index].name + "：" + result.error.message);
    }
  });
  const items = [];
  const seen = new Set();
  for (let index = 0; index < count; index++) {
    for (const result of results) {
      const item = result.items[index];
      if (item && !seen.has(item.id)) {
        seen.add(item.id);
        items.push(item);
      }
    }
  }
  return failures.length > 0 ? { items, hasMore, warning: failures.join("\n") } : { items, hasMore };
}

function leadingObject(text) {
  const start = text.search(/[^\t\n\r ]/);
  if (start < 0 || text[start] !== "{") {
    return null;
  }
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let index = start; index < text.length; index++) {
    const character = text[index];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (character === "\\") {
        escaped = true;
      } else if (character === '"') {
        inString = false;
      }
      continue;
    }
    if (character === '"') {
      inString = true;
    } else if (character === "{" || character === "[") {
      depth++;
    } else if (character === "}" || character === "]") {
      depth--;
      if (depth === 0) {
        try {
          const value = JSON.parse(host.preserveIntegers(text.slice(start, index + 1)));
          return isRecord(value) ? value : null;
        } catch (error) {
          return null;
        }
      }
    }
  }
  return null;
}

function parsePlayer(document) {
  for (const script of htmlNodes(document, tagged("script"))) {
    const first = (script.children || [])[0];
    if (!first) {
      continue;
    }
    const body = first.tag === undefined ? first.text : "";
    let count = 0;
    for (const match of body.matchAll(playerAssignmentPattern)) {
      if (++count > 8) {
        break;
      }
      const player = leadingObject(body.slice(match.index + match[0].length));
      if (player === null) {
        throw new Error("帝果播放器参数格式无效");
      }
      if (present(player.id) && present(player.url)) {
        return { player, found: true };
      }
    }
  }
  return { player: null, found: false };
}

function playerIdentity(player, sourceId) {
  const line = webInteger(player.sid, 1000000);
  const episode = webInteger(player.nid, 1000000);
  if (mapString(player, "id") !== sourceId || !line.valid || line.value < 1 || !episode.valid || episode.value < 1) {
    throw new Error("帝果播放器与请求视频不符");
  }
  return { line: line.value, episode: episode.value };
}

function episodePage(sourceId, line, episode) {
  return siteBaseUrl + "/index.php/vod/play/id/" + sourceId + "/sid/" + line + "/nid/" + episode + ".html";
}

function chapterOf(sourceId, line, episode, title, vip) {
  const chapter = {
    id: host.chapterId(sourceId, line + "-" + episode),
    source: host.source,
    title: truncate(firstNonEmpty(title, "第 " + episode + " 集"), 256),
    currentEpisode: episode,
    pageUrl: episodePage(sourceId, line, episode),
    referer: siteBaseUrl + "/",
  };
  if (vip) {
    chapter.vip = true;
  }
  return chapter;
}

function detailIdentity(document, sourceId, player, found) {
  if (found) {
    playerIdentity(player, sourceId);
    return;
  }
  const info = htmlFirstClass(document, "video-info");
  for (const node of htmlNodes(info, (node) => htmlAttr(node, "data-id") === sourceId)) {
    if (htmlClass(node, "btn-favs")) {
      return;
    }
  }
  throw new Error("帝果未返回所请求视频的详情");
}

function parseDetail(document, pageUrl, sourceId) {
  const { player, found } = parsePlayer(document);
  detailIdentity(document, sourceId, player, found);
  let line = 1;
  let current = 1;
  if (found) {
    ({ line, episode: current } = playerIdentity(player, sourceId));
  }
  const info = htmlFirstClass(document, "video-info");
  const box = htmlFirstClass(document, "video-box");
  const data = player !== null && isRecord(player.vod_data) ? player.vod_data : null;
  let title = mapString(data, "vod_name");
  if (title === "") {
    for (const heading of htmlNodes(info, tagged("h1", "h2", "h3"))) {
      title = htmlText(heading);
      if (title !== "") {
        break;
      }
    }
  }
  if (title === "") {
    throw new Error("帝果详情缺少视频名称");
  }
  const cover = firstNonEmpty(coverAddress(player !== null ? player.poster : undefined, pageUrl), cardCover(box, pageUrl));
  const description = truncate(htmlText(htmlFirstClass(info, "desc")), 12000);
  const drama = {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId,
    title: truncate(title, 1024),
    name: truncate(title, 1024),
    desc: description,
    intro: description,
    cover,
    coverUrl: cover,
    channelName: channel,
    tags: [],
  };
  const vip = htmlFirstClass(box, "noVip", "openVip") !== null;
  if (vip) {
    drama.vip = true;
  }
  const addTag = (tag) => {
    tag = tag.trim();
    if (tag !== "" && Array.from(tag).length <= 48 && drama.tags.length < 32 && !drama.tags.includes(tag)) {
      drama.tags.push(tag);
    }
  };
  mapString(data, "vod_class").split(",").forEach(addTag);
  for (const anchor of htmlNodes(htmlFirstClass(info, "labels"), tagged("a"))) {
    addTag(htmlText(anchor));
  }
  const chapters = [chapterOf(sourceId, line, current, "", vip)];
  const seen = new Set([current]);
  const addEpisode = (reference, title) => {
    const route = routeParameters(pageUrl, reference);
    const values = route ? route.values : {};
    const candidateLine = webInteger(values.sid, 1000000);
    const episode = webInteger(values.nid, 1000000);
    if (!route || route.action !== "play" || values.id !== sourceId || !candidateLine.valid || candidateLine.value !== line || !episode.valid || episode.value < 1 || seen.has(episode.value)) {
      return;
    }
    seen.add(episode.value);
    chapters.push(chapterOf(sourceId, line, episode.value, title, vip));
  };
  for (const anchor of htmlNodes(document, tagged("a"))) {
    addEpisode(htmlAttr(anchor, "href"), htmlText(anchor));
  }
  addEpisode(mapString(player, "link_pre"), "");
  addEpisode(mapString(player, "link_next"), "");
  if (chapters.length > 10000) {
    throw new Error("帝果分集目录过大");
  }
  chapters.sort((left, right) => left.currentEpisode - right.currentEpisode);
  if (chapters.length === 1) {
    chapters[0].title = "正片";
  }
  drama.totalEpisode = chapters.length;
  drama.episodeCount = chapters.length;
  return { drama, chapters };
}

function issuedMedia(player, pageUrl) {
  let address = mapString(player, "url");
  if (address === "") {
    return "";
  }
  const encrypt = mapString(player, "encrypt");
  if (encrypt === "1" || encrypt === "2") {
    let text = address;
    if (encrypt === "2") {
      try {
        text = host.utf8Decode(host.base64Decode(address));
      } catch (error) {
        throw new Error("帝果播放地址编码无效");
      }
    }
    const decoded = percentDecode(text, false);
    if (decoded === null) {
      throw new Error("帝果播放地址编码无效");
    }
    address = decoded;
  } else if (encrypt !== "" && encrypt !== "0") {
    throw new Error("帝果播放地址编码已变化");
  }
  address = resolveUrl(pageUrl, address);
  const parsed = parseAddress(address);
  if (!parsed || !httpAddress(address)) {
    throw new Error("帝果播放地址无效");
  }
  const path = parsed.path.toLowerCase();
  if (!path.endsWith(".m3u8") && !path.endsWith(".mp4")) {
    throw new Error("帝果暂未提供可直接播放的媒体");
  }
  return address;
}

function splitTopLevel(value) {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < value.length; index++) {
    const character = value[index];
    if (character === "(") {
      depth++;
    } else if (character === ")") {
      if (depth > 0) {
        depth--;
      }
    } else if (character === "+" && depth === 0) {
      const part = value.slice(start, index).trim();
      if (part !== "") {
        parts.push(part);
      }
      start = index + 1;
    }
  }
  const last = value.slice(start).trim();
  if (last !== "") {
    parts.push(last);
  }
  return parts;
}

function evaluateDigits(text) {
  if (byteLength(text) > 4096 || /[^0-9()+\-*/% \t\r\n]/.test(text)) {
    return null;
  }
  let index = 0;
  let depth = 0;
  const skipSpaces = () => {
    while (index < text.length && " \t\r\n".includes(text[index])) {
      index++;
    }
  };
  let parseExpression;
  const parseFactor = () => {
    skipSpaces();
    let sign = 1;
    while (index < text.length && (text[index] === "+" || text[index] === "-")) {
      if (text[index] === "-") {
        sign = -sign;
      }
      index++;
      skipSpaces();
    }
    if (index >= text.length) {
      return null;
    }
    if (text[index] === "(") {
      if (depth >= 32) {
        return null;
      }
      depth++;
      index++;
      const value = parseExpression();
      depth--;
      skipSpaces();
      if (value === null || index >= text.length || text[index] !== ")") {
        return null;
      }
      index++;
      return sign * value;
    }
    const start = index;
    while (index < text.length && text[index] >= "0" && text[index] <= "9") {
      index++;
    }
    if (start === index || index - start > 18) {
      return null;
    }
    return sign * parseInt(text.slice(start, index), 10);
  };
  const parseTerm = () => {
    let value = parseFactor();
    if (value === null) {
      return null;
    }
    for (;;) {
      skipSpaces();
      if (index >= text.length || !"*/%".includes(text[index])) {
        return value;
      }
      const operator = text[index++];
      const right = parseFactor();
      if (right === null || (right === 0 && operator !== "*")) {
        return null;
      }
      if (operator === "*") {
        value *= right;
      } else if (operator === "/") {
        if (value % right !== 0) {
          return null;
        }
        value = value / right;
      } else {
        value %= right;
      }
    }
  };
  parseExpression = () => {
    let value = parseTerm();
    if (value === null) {
      return null;
    }
    for (;;) {
      skipSpaces();
      if (index >= text.length || (text[index] !== "+" && text[index] !== "-")) {
        return value;
      }
      const operator = text[index++];
      const right = parseTerm();
      if (right === null) {
        return null;
      }
      value = operator === "+" ? value + right : value - right;
    }
  };
  const result = parseExpression();
  skipSpaces();
  return result !== null && index === text.length ? result : null;
}

function aaDigit(part) {
  part = part.trim();
  if (part === "") {
    return null;
  }
  if (part.includes(aaUnicode)) {
    return "u";
  }
  if (part.includes(aaB)) {
    return "b";
  }
  for (const [from, to] of aaReplacements) {
    part = part.split(from).join(to);
  }
  const value = evaluateDigits(part);
  return value === null ? null : String(value === 0 ? 0 : value);
}

function runeText(code) {
  return code >= 0 && code <= 0x10ffff && (code < 0xd800 || code > 0xdfff) ? String.fromCodePoint(code) : "\ufffd";
}

function decodeAaencode(raw) {
  if (raw.length > (1 << 20) / 3 && byteLength(raw) > 1 << 20) {
    return null;
  }
  const start = raw.indexOf(aaMarker);
  if (start < 0) {
    return null;
  }
  const body = raw.slice(start);
  const end = body.lastIndexOf(aaTailMarker);
  if (end < 0) {
    return null;
  }
  const tokens = body.slice(0, end).split(aaSeparator);
  let decoded = "";
  let decodedBytes = 0;
  for (const token of tokens.slice(1)) {
    if (decodedBytes > 64 << 10) {
      return null;
    }
    let digits = "";
    for (const part of splitTopLevel(token)) {
      const digit = aaDigit(part);
      if (digit === null) {
        return null;
      }
      digits += digit;
    }
    let code = null;
    if (digits.startsWith("u") && digits.length === 5) {
      if (!/^[+-]?[0-9a-fA-F]+$/.test(digits.slice(1))) {
        return null;
      }
      code = parseInt(digits.slice(1), 16);
    } else if (digits !== "" && /^[0-7]+$/.test(digits)) {
      code = parseInt(digits, 8);
      if (code > 0x7fffffff) {
        return null;
      }
    }
    if (code !== null) {
      const text = runeText(code);
      decoded += text;
      decodedBytes += byteLength(text);
    }
  }
  return decoded;
}

function signedPathFromVplayer(body) {
  for (const match of body.matchAll(scriptBlockPattern)) {
    if (!match[1].includes(aaFace)) {
      continue;
    }
    const decoded = decodeAaencode(match[1]);
    if (decoded === null) {
      continue;
    }
    const found = decoded.match(vPathPattern);
    if (found) {
      return found[1].trim();
    }
  }
  return "";
}

function vplayerMediaPath(address) {
  const parsed = parseAddress(address);
  if (parsed && parsed.scheme !== "") {
    let path = escapedPath(parsed) || "/";
    if (parsed.query !== "") {
      path += "?" + parsed.query;
    }
    return path;
  }
  return address;
}

function vplayerReferer() {
  return siteBaseUrl.replace(/\/+$/, "") + "/addons/vplayer/";
}

function signMedia(address, pageUrl) {
  if (address.includes("sign=")) {
    return { address, signed: false };
  }
  const vplayerUrl = siteBaseUrl.replace(/\/+$/, "") + "/addons/vplayer/?url=" + queryEscape(vplayerMediaPath(address)) + "&jump=";
  const body = host.fetchText({ url: vplayerUrl, referer: siteBaseUrl + "/", userAgent }).body;
  const signed = signedPathFromVplayer(body);
  if (signed === "") {
    return { address, signed: false };
  }
  const resolved = resolveUrl(vplayerReferer(), signed);
  const parsed = parseAddress(resolved);
  if (!parsed || !httpAddress(resolved)) {
    throw new Error("帝果播放签名地址无效");
  }
  const path = parsed.path.toLowerCase();
  if (!path.endsWith(".m3u8") && !path.endsWith(".mp4")) {
    throw new Error("帝果签名后未返回可播放媒体");
  }
  if (origin(parsed) === "" || pageUrl === "") {
    throw new Error("帝果播放签名缺少来源信息");
  }
  return { address: resolved, signed: true };
}

function mediaFromPagePath(cover, pageUrl) {
  const address = parseAddress(cover);
  const page = parseAddress(pageUrl);
  if (!address || !page || !httpAddress(cover) || origin(address) !== origin(page) || !videoDirectoryPattern.test(address.path) || !posterFilenamePattern.test(address.path)) {
    return "";
  }
  return address.scheme + "://" + address.host + escapedPath(address).replace(posterFilenamePattern, "/1000k/index.m3u8");
}

module.exports = {
  validCategory,

  categories(force) {
    return fetchCategories(force);
  },

  catalogPage(page, category) {
    return fetchCatalogPage(page, category, "");
  },

  search(page, query) {
    return fetchCatalogPage(page, "", query);
  },

  detail(sourceId) {
    if (!numericIdPattern.test(sourceId)) {
      throw new Error("帝果视频 ID 无效");
    }
    const { document, pageUrl } = fetchPage(episodePage(sourceId, 1, 1));
    return parseDetail(document, pageUrl, sourceId);
  },

  resolveMedia(task) {
    const dramaPrefix = host.source + ":";
    const sourceId = task.dramaId.startsWith(dramaPrefix) ? task.dramaId.slice(dramaPrefix.length).trim() : "";
    const prefix = host.chapterId(sourceId, "");
    if (!numericIdPattern.test(sourceId) || !task.chapter.id.startsWith(prefix)) {
      throw new Error("帝果播放信息无效，请刷新详情");
    }
    const parts = task.chapter.id.slice(prefix.length).split("-");
    if (parts.length !== 2) {
      throw new Error("帝果播放分集无效");
    }
    const line = webInteger(parts[0], 1000000);
    const episode = webInteger(parts[1], 1000000);
    if (!line.valid || line.value < 1 || !episode.valid || episode.value < 1) {
      throw new Error("帝果播放分集无效");
    }
    const { document, pageUrl } = fetchPage(episodePage(sourceId, line.value, episode.value));
    const { player, found } = parsePlayer(document);
    detailIdentity(document, sourceId, player, found);
    let address = "";
    if (found) {
      const actual = playerIdentity(player, sourceId);
      if (line.value !== actual.line || episode.value !== actual.episode) {
        throw new Error("帝果返回的播放地址与请求分集不符");
      }
      const preview = webInteger(player.trysee, 86400);
      if (preview.valid && preview.value > 0) {
        throw new Error("帝果仅提供试看，暂未取得正片播放地址");
      }
      address = issuedMedia(player, pageUrl);
    }
    if (address === "") {
      if (line.value !== 1 || episode.value !== 1) {
        throw new Error("帝果未提供该分集的播放地址");
      }
      const box = htmlFirstClass(document, "video-box");
      const cover = firstNonEmpty(coverAddress(player !== null ? player.poster : undefined, pageUrl), cardCover(box, pageUrl));
      address = mediaFromPagePath(cover, pageUrl);
    }
    if (address === "") {
      throw new Error("帝果未提供播放地址，请重试或确认站源权限");
    }
    const signed = signMedia(address, pageUrl);
    address = signed.address;
    const referer = signed.signed || address.includes("sign=") ? vplayerReferer() : pageUrl;
    const parsed = parseAddress(address);
    const media = { url: address, referer, credentials: { origin: parsed ? origin(parsed) : "", referer, userAgent } };
    return host.prepareWebMedia(media, channel);
  },
};

/* =====================================================================
 * TVBox spider adapter (type 3, QuickJS)
 * ===================================================================== */

var GUO_MODULE = module.exports;
var GUO_DRAMA_PREFIX = GUO_SOURCE + ":";
var GUO_SOURCE_NAME = "帝果";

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

