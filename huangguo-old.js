/* =====================================================================
 * guoapp modules -> TVBox spider  (auto-generated adapter)
 * Source module: 黄果旧版 (huangguo-old)
 * Emulates the guoapp `host` runtime API on TVBox QuickJS.
 * NOTE: no "use strict" — TVBox evals this file; entry functions (init/home/
 * category/detail/play/search) must become global declarations.
 * ===================================================================== */

/* ---------------------- source identity ---------------------- */
var GUO_SOURCE = "huangguo-old";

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

const frontend = "https://d2pypzndaqisk.cloudfront.net";
const frontendHost = "d2pypzndaqisk.cloudfront.net";
const defaultAPIBase = "https://dr6skssi3nxbk.cloudfront.net";
const apiHosts = [defaultAPIBase, "https://d18ka9rqpfd3lo.cloudfront.net", "https://d37n0wjehmw08f.cloudfront.net"];
const defaultCDN = "https://sjljsla.lkkwip.cn";
const userAgent = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.6 Mobile/15E148 Safari/604.1";
const baseXUserAgent = "BuildID=com.abc.Butterfly;SysType=ios;DevID=00000000000000000000000000000;Ver=1.0.0;DevType=iPhone;DeviceBrand=APPLE;DeviceModel=iPhone;SystemName=iOS;SystemVersion=18.7;Terminal=1;IsH5=1;Sid=00000000000000000000000000000000";
const sessionFile = "huangguo-session.json";
const pageSize = 30;
const requestAttempts = 2;
const failureWindowMs = 60000;
const protocolMaxAgeMs = 86400000;
const zeroTime = "0001-01-01T00:00:00Z";
const invalidPlaylistMessage = "站源未返回有效的播放列表，链接可能已失效";
const goSpaces = /^[\t\n\v\f\r \u0085\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000]+|[\t\n\v\f\r \u0085\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000]+$/g;
const episodePattern = /(?:第[\t\n\f\r ]*0*(\d+)[\t\n\f\r ]*(?:集|话|期)|(?:更新至|共|全)[\t\n\f\r ]*0*(\d+)[\t\n\f\r ]*(?:集|话|期)|(?:episode|ep)[\t\n\f\r ]*#?[\t\n\f\r ]*0*(\d+))/i;
const finishedRemark = /(?:全[\t\n\f\r ]*\d+[\t\n\f\r ]*集|\d+[\t\n\f\r ]*集全|已完结|大结局)/;

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function goTrim(value) {
  return String(value).replace(goSpaces, "");
}

function stringField(value) {
  return typeof value === "string" ? value : "";
}

function firstNonEmpty() {
  for (let index = 0; index < arguments.length; index++) {
    const text = typeof arguments[index] === "string" ? goTrim(arguments[index]) : "";
    if (text !== "") return text;
  }
  return "";
}

function byteLength(value) {
  return host.utf8Encode(value).length;
}

function truncate(value, limit) {
  const text = goTrim(value);
  const characters = Array.from(text);
  return characters.length <= limit ? text : characters.slice(0, limit).join("") + "...";
}

function mapString(record) {
  for (let index = 1; index < arguments.length; index++) {
    const key = arguments[index];
    if (!Object.prototype.hasOwnProperty.call(record, key)) continue;
    const value = record[key];
    if (typeof value === "string") {
      if (goTrim(value) !== "") return goTrim(value);
    } else if (typeof value === "boolean" || typeof value === "number") {
      return String(value);
    }
  }
  return "";
}

function mapStringSlice(record, key) {
  const result = [];
  const add = (raw) => {
    const text = goTrim(raw);
    if (text !== "" && result.indexOf(text) < 0) result.push(text);
  };
  const value = record[key];
  if (typeof value === "string") {
    for (const part of value.split(/[,/，、]/)) add(part);
  } else if (Array.isArray(value)) {
    for (const item of value) {
      if (isRecord(item)) {
        const name = mapString(item, "name", "title", "label", "tag");
        if (name !== "") add(name);
      } else {
        add(item === null ? "<nil>" : String(item));
      }
    }
  }
  return result.length ? result : null;
}

function escapeComponent(value) {
  return encodeURIComponent(String(value)).replace(/[!'()*]/g, (character) => "%" + character.charCodeAt(0).toString(16).toUpperCase());
}

function pathEscape(value) {
  return escapeComponent(value).replace(/%(24|26|2B|3A|3D|40)/g, (sequence, code) => String.fromCharCode(parseInt(code, 16)));
}

function queryEscape(value) {
  return escapeComponent(value).replace(/%20/g, "+");
}

function tryParseUrl(raw) {
  try { return host.parseUrl(raw); } catch (error) { return null; }
}

function queryValue(rawQuery, name) {
  for (const part of rawQuery.split("&")) {
    if (part === "" || part.indexOf(";") >= 0) continue;
    const separator = part.indexOf("=");
    const rawKey = separator < 0 ? part : part.slice(0, separator);
    const rawValue = separator < 0 ? "" : part.slice(separator + 1);
    try {
      if (decodeURIComponent(rawKey.replace(/\+/g, " ")) !== name) continue;
      return decodeURIComponent(rawValue.replace(/\+/g, " "));
    } catch (error) {
      continue;
    }
  }
  return "";
}

function htmlUnescape(value) {
  const named = { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'" };
  return value.replace(/&(?:#([0-9]+)|#[xX]([0-9a-fA-F]+)|(amp|lt|gt|quot|apos));?/g, (match, decimal, hex, name) => {
    if (name) return named[name];
    const code = decimal ? parseInt(decimal, 10) : parseInt(hex, 16);
    return code > 0 && code <= 0x10ffff && (code < 0xd800 || code > 0xdfff) ? String.fromCodePoint(code) : "\ufffd";
  });
}

function resolveProviderURL(base, ref) {
  let text = goTrim(htmlUnescape(ref));
  if (text === "") return "";
  text = text.split("\\/").join("/");
  if (text.startsWith("//")) return "https:" + text;
  const parsed = tryParseUrl(text);
  if (!parsed) return text;
  if (parsed.scheme) return parsed.scheme === "http" ? "https" + parsed.href.slice(4) : parsed.href;
  let resolved;
  try { resolved = host.resolveUrl(base, text); } catch (error) { return text; }
  return resolved.startsWith("http:") ? "https" + resolved.slice(4) : resolved;
}

function isHTTPMediaURL(raw) {
  const parsed = tryParseUrl(goTrim(raw));
  return !!parsed && (parsed.scheme === "http" || parsed.scheme === "https") && parsed.hostname !== "" && !parsed.userInfo;
}

function timeMs(text) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d+))?(Z|([+-])(\d{2}):(\d{2}))$/.exec(text);
  if (!match) return NaN;
  const date = new Date(0);
  date.setUTCFullYear(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  date.setUTCHours(Number(match[4]), Number(match[5]), Number(match[6]), match[7] ? Math.floor(Number("0." + match[7]) * 1000) : 0);
  const offset = match[8] === "Z" ? 0 : (match[9] === "-" ? -1 : 1) * (Number(match[10]) * 60 + Number(match[11])) * 60000;
  return date.getTime() - offset;
}

function jsonKind(value) {
  if (Array.isArray(value)) return "array";
  if (typeof value === "boolean") return "bool";
  return typeof value;
}

function codeText(value) {
  return value === undefined ? "" : JSON.stringify(value).replace(/^"+|"+$/g, "");
}

function apiError(code, message) {
  const error = new Error("黄果 API 错误 " + code + ": " + message);
  error.apiCode = code;
  return error;
}

function concatBytes() {
  let length = 0;
  for (let index = 0; index < arguments.length; index++) length += arguments[index].length;
  const result = new Uint8Array(length);
  let offset = 0;
  for (let index = 0; index < arguments.length; index++) {
    result.set(arguments[index], offset);
    offset += arguments[index].length;
  }
  return result;
}

function pkcs7Pad(value) {
  const padding = 16 - value.length % 16;
  const result = new Uint8Array(value.length + padding);
  result.set(value);
  result.fill(padding, value.length);
  return result;
}

function pkcs7Unpad(value) {
  if (value.length === 0 || value.length % 16 !== 0) throw new Error("invalid pkcs7 length");
  const padding = value[value.length - 1];
  if (padding === 0 || padding > 16 || padding > value.length) throw new Error("invalid pkcs7 padding");
  for (let index = value.length - padding; index < value.length; index++) {
    if (value[index] !== padding) throw new Error("invalid pkcs7 padding bytes");
  }
  return value.slice(0, value.length - padding);
}

function encryptParam(params, access) {
  const plain = pkcs7Pad(host.utf8Encode(JSON.stringify(params)));
  return host.base64Encode(host.aesCbcEncrypt(host.utf8Encode(access.paramKey), host.utf8Encode(access.paramIV), plain));
}

function decryptResponse(value, interfaceKey) {
  const packed = host.base64Decode(goTrim(value).replace(/[\r\n]/g, ""));
  if (packed.length < 12) throw new Error("encrypted payload too short");
  const combined = concatBytes(host.utf8Encode(interfaceKey), packed.slice(0, 12));
  const half = combined.length >> 1;
  const salt = host.sha256(combined).slice(8, 24);
  const first = host.sha256(concatBytes(salt, combined.slice(0, half)));
  const second = host.sha256(concatBytes(combined.slice(half), salt));
  const key = concatBytes(first.slice(0, 8), second.slice(8, 24), first.slice(24));
  const vector = concatBytes(second.slice(0, 4), first.slice(12, 20), second.slice(28));
  const sealed = packed.slice(12);
  if (sealed.length % 16 !== 0) throw new Error("ciphertext is not block aligned");
  return pkcs7Unpad(sealed.length ? host.aesCbcDecrypt(key, vector, sealed) : sealed);
}

function hashEnabled(value) {
  if (value === undefined || value === null) return false;
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    const normalized = goTrim(value.toLowerCase());
    return normalized !== "" && normalized !== "false" && normalized !== "0" && normalized !== "null";
  }
  return true;
}

function validToken(token) {
  return byteLength(token) <= 4096 && !/[\r\n\t ]/.test(token);
}

function validProtocol(protocol) {
  return byteLength(protocol.interfaceKey) > 0 && byteLength(protocol.interfaceKey) <= 512 && byteLength(protocol.paramKey) === 16 && byteLength(protocol.paramIV) === 16;
}

function parseProtocol(script) {
  const value = (name) => {
    const match = new RegExp("[\"']" + name + "[\"'][\\t\\n\\f\\r ]*[:,][\\t\\n\\f\\r ]*[\"']([^\"'\\\\\\r\\n]+)[\"']").exec(script);
    return match ? match[1] : "";
  };
  const protocol = { interfaceKey: value("interfaceKey"), paramKey: value("parameterKey"), paramIV: value("parameterIv") };
  if (!validProtocol(protocol)) throw new Error("黄果官网协议已变化，无法识别当前接口参数");
  return protocol;
}

function emptySession() {
  return { version: 1, scope: defaultAPIBase, deviceId: "", token: "", protocol: { interfaceKey: "", paramKey: "", paramIV: "" }, updatedAt: zeroTime };
}

function optionalString(value) {
  return value === undefined || value === null || typeof value === "string";
}

function loadSession() {
  let raw = "";
  try { raw = host.loadState(sessionFile); } catch (error) { return emptySession(); }
  if (!raw || byteLength(raw) > 16384) return emptySession();
  let state;
  try { state = JSON.parse(raw); } catch (error) { return emptySession(); }
  if (!isRecord(state)) return emptySession();
  const protocol = state.protocol === undefined || state.protocol === null ? {} : state.protocol;
  if (!isRecord(protocol) || !optionalString(protocol.interfaceKey) || !optionalString(protocol.paramKey) || !optionalString(protocol.paramIV)) return emptySession();
  if (!optionalString(state.scope) || !optionalString(state.deviceId) || !optionalString(state.token) || !optionalString(state.updatedAt)) return emptySession();
  if (typeof state.updatedAt === "string" && isNaN(timeMs(state.updatedAt))) return emptySession();
  const token = state.token || "";
  if (state.version !== 1 || state.scope !== defaultAPIBase || !/^[A-Fa-f0-9]{16}[0-9]{13}$/.test(state.deviceId || "") || !validToken(token)) return emptySession();
  return {
    version: 1, scope: defaultAPIBase, deviceId: state.deviceId, token,
    protocol: { interfaceKey: protocol.interfaceKey || "", paramKey: protocol.paramKey || "", paramIV: protocol.paramIV || "" },
    updatedAt: state.updatedAt || zeroTime,
  };
}

function saveSession(state) {
  try { host.saveState(sessionFile, JSON.stringify(state)); } catch (error) { host.log("黄果访客会话未能保存，本次会话仍可使用"); }
}

function sessionState() {
  const cached = host.cacheGet("state");
  return cached !== null ? JSON.parse(cached) : loadSession();
}

function frontendScript() {
  const page = host.fetchText({ url: frontend + "/", referer: frontend + "/" }).body;
  const pattern = /<script\b[^>]*\bsrc=["']([^"']+)["']/gi;
  let match;
  while ((match = pattern.exec(page)) !== null) {
    const source = match[1];
    if (source.indexOf("/main-") < 0 || !source.endsWith(".js")) continue;
    const assetURL = resolveProviderURL(frontend + "/", source);
    const asset = tryParseUrl(assetURL);
    if (!asset || asset.hostname !== frontendHost) continue;
    return host.fetchText({ url: assetURL, referer: frontend + "/" }).body;
  }
  throw new Error("黄果官网未提供可识别的接口脚本");
}

function bootstrap(state) {
  let protocol = state.protocol;
  if (!validProtocol(protocol) || Date.now() - timeMs(state.updatedAt) > protocolMaxAgeMs) {
    let script;
    try { script = frontendScript(); } catch (error) { throw new Error("获取黄果官网协议失败: " + error.message); }
    protocol = parseProtocol(script);
    state.protocol = protocol;
    state.updatedAt = new Date().toISOString();
  }
  const access = { interfaceKey: protocol.interfaceKey, paramKey: protocol.paramKey, paramIV: protocol.paramIV, token: "", deviceId: "", anonymous: true };
  if (!validProtocol(access)) throw new Error("黄果 API 协议配置无效，请更新应用后重试");
  if (state.deviceId === "") state.deviceId = host.hexEncode(host.randomBytes(8)).toUpperCase() + String(Date.now());
  access.deviceId = state.deviceId;
  access.token = state.token;
  if (access.token === "") {
    let payload;
    try {
      payload = legacyRequest("POST", "/api/app/mine/login/h5", { devID: access.deviceId, isAppStore: false, sysType: "ios" }, access);
    } catch (error) {
      throw new Error("黄果访客登录失败: " + error.message);
    }
    let login = null;
    try { login = JSON.parse(payload); } catch (error) { login = null; }
    const token = isRecord(login) && typeof login.token === "string" ? login.token : "";
    if (token === "" || !validToken(token)) throw new Error("黄果访客登录未返回有效令牌");
    access.token = token;
    state.token = token;
  }
  saveSession(state);
  return access;
}

function credentials() {
  const cached = host.cacheGet("access");
  if (cached !== null) return JSON.parse(cached);
  return host.exclusive(() => {
    const current = host.cacheGet("access");
    if (current !== null) return JSON.parse(current);
    const failure = host.cacheGet("accessError");
    if (failure !== null) throw new Error(failure);
    const state = sessionState();
    try {
      const access = bootstrap(state);
      host.cacheSet("state", JSON.stringify(state), 0);
      host.cacheSet("access", JSON.stringify(access), 0);
      return access;
    } catch (error) {
      host.cacheSet("state", JSON.stringify(state), 0);
      host.cacheSet("accessError", error.message, failureWindowMs);
      throw error;
    }
  });
}

function invalidateToken(access) {
  host.exclusive(() => {
    const current = host.cacheGet("access");
    if (!access.anonymous || current === null || JSON.parse(current).token !== access.token) return;
    const state = sessionState();
    state.token = "";
    host.cacheSet("state", JSON.stringify(state), 0);
    host.cacheSet("access", null, 0);
    host.cacheSet("accessError", null, 0);
  });
}

function xUserAgent(access) {
  if (access.deviceId === "") return baseXUserAgent;
  return baseXUserAgent.replace("DevID=00000000000000000000000000000", "DevID=" + access.deviceId);
}

function probeAPIHost(base) {
  const response = host.fetch({ method: "GET", url: base + "/api/app/ping/check", headers: { "User-Agent": userAgent }, limit: 65536, timeoutMs: 4000, followRedirects: true, anyStatus: true });
  let healthy = false;
  try {
    const payload = JSON.parse(response.body);
    healthy = isRecord(payload) && payload.code === 200;
  } catch (error) {
    healthy = false;
  }
  if (response.status !== 200 || !healthy) throw new Error(host.parseUrl(base).hostname + " API 健康检查失败 (HTTP " + response.status + ")");
}

function discoverAPIHosts() {
  const script = frontendScript();
  const pattern = /https:\/\/[a-z0-9]+\.cloudfront\.net/g;
  const found = [];
  let match;
  while ((match = pattern.exec(script)) !== null) {
    if (match[0] !== frontend && found.indexOf(match[0]) < 0) {
      found.push(match[0]);
      if (found.length === 8) break;
    }
  }
  const listed = found.filter((address) => apiHosts.indexOf(address) >= 0);
  if (listed.length === 0) throw new Error("官网前端未提供可识别的 API 地址，请稍后重试或更新应用");
  return listed;
}

function apiEndpoint() {
  const saved = host.cacheGet("apiBase");
  if (saved !== null) return saved;
  const tried = {};
  let lastError = null;
  let candidates = apiHosts;
  for (let pass = 0; pass < 2; pass++) {
    if (pass === 1) {
      try { candidates = discoverAPIHosts(); } catch (error) { lastError = error; break; }
    }
    for (const candidate of candidates) {
      if (tried[candidate] || host.cacheGet("apiFailure:" + candidate) !== null) continue;
      tried[candidate] = true;
      try { probeAPIHost(candidate); } catch (error) { lastError = error; continue; }
      host.cacheSet("apiBase", candidate, 0);
      return candidate;
    }
  }
  throw new Error("黄果原 API 的候选域名均不可用: " + (lastError ? lastError.message : "%!w(<nil>)"));
}

function resetAPIEndpoint(failed) {
  host.cacheSet("apiFailure:" + failed, "1", failureWindowMs);
  if (host.cacheGet("apiBase") === failed) host.cacheSet("apiBase", null, 0);
}

function readEnvelope(body, access) {
  let envelope;
  try { envelope = JSON.parse(body); } catch (error) { return { retry: error }; }
  if (envelope === null) envelope = {};
  if (!isRecord(envelope)) return { retry: new Error("json: cannot unmarshal " + jsonKind(envelope) + " into Go value of type apiEnvelope") };
  if (!optionalString(envelope.msg)) return { retry: new Error("json: cannot unmarshal " + jsonKind(envelope.msg) + " into Go struct field apiEnvelope.msg of type string") };
  const code = codeText(envelope.code);
  if (code !== "" && code !== "null" && code !== "200" && code !== "0") {
    let message = firstNonEmpty(envelope.msg, "请检查访问配置或刷新登录凭证");
    if (access.token !== "") message = message.split(access.token).join("[已隐藏]");
    throw apiError(truncate(code, 20), truncate(message, 160));
  }
  const present = Object.prototype.hasOwnProperty.call(envelope, "data");
  let payload = present ? JSON.stringify(envelope.data) : "";
  if (hashEnabled(envelope.hash) && present) {
    const data = envelope.data;
    if (data !== null && typeof data !== "string") return { retry: new Error("json: cannot unmarshal " + jsonKind(data) + " into Go value of type string") };
    try { payload = host.utf8Decode(decryptResponse(data === null ? "" : data, access.interfaceKey)); } catch (error) { return { retry: error }; }
  }
  if (payload === "" || payload === "null") throw new Error("黄果 API 未返回数据，请检查登录凭证或接口是否变更");
  return { payload };
}

function legacyRequest(method, apiPath, params, access) {
  let lastError = null;
  for (let attempt = 1; attempt <= requestAttempts; attempt++) {
    if (attempt > 1) host.sleep(attempt * 1000);
    let path = apiPath;
    let body = "";
    if (params !== null) {
      const encrypted = encryptParam(params, access);
      if (method === "GET") path += (path.indexOf("?") >= 0 ? "&" : "?") + "data=" + queryEscape(encrypted);
      else body = JSON.stringify({ data: encrypted });
    }
    const base = apiEndpoint();
    const headers = { Accept: "application/json", temp: "test", "X-User-Agent": xUserAgent(access), Origin: frontend, Referer: frontend + "/", "User-Agent": userAgent };
    if (access.token !== "") headers.Authorization = access.token;
    if (body !== "") headers["Content-Type"] = "application/json";
    let response;
    try {
      response = host.fetch({ method, url: base + path, headers, body, limit: 20 * 1024 * 1024, timeoutMs: 12000, followRedirects: true });
    } catch (error) {
      lastError = error;
      const status = Number(error && error.status) || 0;
      if (error && error.oversized) throw new Error("API 响应过大");
      if (status === 0) {
        if (error && error.backoff) throw error;
        resetAPIEndpoint(base);
      } else if (status >= 500) {
        resetAPIEndpoint(base);
      } else if (status >= 400) {
        throw error;
      }
      continue;
    }
    const outcome = readEnvelope(response.body, access);
    if (outcome.retry) {
      lastError = outcome.retry;
      continue;
    }
    return outcome.payload;
  }
  throw lastError;
}

function fetchAPI(apiPath, params) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const access = credentials();
    let payload;
    try {
      payload = legacyRequest("GET", apiPath, params, access);
    } catch (error) {
      if (attempt === 0 && access.anonymous && error && error.apiCode === "5005") {
        invalidateToken(access);
        continue;
      }
      throw error;
    }
    return JSON.parse(payload);
  }
  throw new Error("黄果访客登录已失效，请稍后重试");
}

function validCategory(category) {
  return typeof category === "string" && goTrim(category) === category;
}

function validNativeCategory(category) {
  if (category === "") return true;
  if (byteLength(category) > 128 || /[|/\\\u0000\r\n]/.test(category)) return false;
  return validCategory(category);
}

function coverPathFromAny(value) {
  if (typeof value === "string") {
    const text = goTrim(value);
    if (text === "") return "";
    if (text.startsWith("//")) return "https:" + text;
    if (text.startsWith("/api/ui/image")) {
      const parsed = tryParseUrl(text);
      if (parsed) {
        const raw = goTrim(queryValue(parsed.query, "url"));
        if (raw !== "") return raw;
      }
    }
    const parsed = tryParseUrl(text);
    if (parsed && parsed.scheme) return parsed.href;
    return text.replace(/^\/+/, "");
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = coverPathFromAny(item);
      if (found !== "") return found;
    }
    return "";
  }
  if (isRecord(value)) {
    for (const key of ["url", "src", "path", "cover", "coverUrl", "cover_url", "image", "pic", "poster"]) {
      const found = coverPathFromAny(value[key]);
      if (found !== "") return found;
    }
  }
  return "";
}

function legacyCoverURL(value) {
  let address = goTrim(coverPathFromAny(value));
  if (address === "") return "";
  if (address.startsWith("//")) address = "https:" + address;
  const parsed = tryParseUrl(address);
  if (!parsed || parsed.userInfo) return "";
  if (parsed.scheme) return (parsed.scheme === "http" || parsed.scheme === "https") && parsed.hostname !== "" ? address : "";
  if (address.indexOf("..") >= 0 || address.indexOf("://") >= 0) return "";
  address = address.replace(/^\/+/, "");
  if (address.startsWith("upload/") || address.startsWith("upload_01/")) return "https://pic.zdmhyg.cn/" + address;
  return "https://zzzznnn.lkkwip.cn/" + address;
}

function firstCover(record, keys) {
  for (const key of keys) {
    const address = legacyCoverURL(record[key]);
    if (address !== "") return address;
  }
  return "";
}

function releaseStatusFromRemark(remark) {
  if (remark.indexOf("未完结") >= 0 || remark.indexOf("更新至") >= 0 || remark.indexOf("连载") >= 0) return "ongoing";
  if (finishedRemark.test(remark) || remark.indexOf("完结") >= 0) return "finished";
  return "unknown";
}

function episodeIndex(text, fallback) {
  const match = episodePattern.exec(text);
  if (match) {
    for (let index = 1; index < match.length; index++) {
      if (match[index] && Number(match[index]) > 0) return Number(match[index]);
    }
  }
  return fallback;
}

function episodeNumber(chapter, fallback) {
  const value = chapter.currentEpisode;
  if (typeof value === "number" && Number.isInteger(value) && value > 0) return value;
  if (typeof value === "string") return episodeIndex(value, fallback);
  return episodeIndex(stringField(chapter.title), fallback);
}

function episodeString(chapter, fallback) {
  const value = chapter.currentEpisode;
  if (typeof value === "string" && goTrim(value) !== "") return goTrim(value);
  if (typeof value === "number" && value > 0) return String(Math.trunc(value));
  return String(fallback);
}

function uniqueChapters(chapters) {
  const seen = {};
  const result = [];
  chapters.forEach((chapter, index) => {
    const key = stringField(chapter.id) || stringField(chapter.videoUrl) || "idx_" + index;
    if (seen[key]) return;
    seen[key] = true;
    result.push(chapter);
  });
  return result;
}

function sortChapters(chapters) {
  return chapters.map((chapter, position) => ({ chapter, position, number: episodeNumber(chapter, position + 1) })).sort((left, right) => {
    if (left.number !== right.number) return left.number - right.number;
    if (left.chapter.id !== right.chapter.id) return left.chapter.id < right.chapter.id ? -1 : 1;
    return left.position - right.position;
  }).map((entry) => entry.chapter);
}

function parseTabs(raw) {
  const list = Array.isArray(raw) ? raw : isRecord(raw) && Array.isArray(raw.list) ? raw.list : [];
  return list.filter(isRecord).map((tab) => ({ id: stringField(tab.id), name: stringField(tab.name) }));
}

function tagList(record) {
  const names = mapStringSlice(record, "tagNames");
  if (names) return names;
  const tags = (mapStringSlice(record, "tags") || []).filter((tag) => !/^[0-9a-f]{24}$/i.test(tag));
  return tags.length ? tags : null;
}

function categories() {
  const tabs = parseTabs(fetchAPI("/api/app/playlet-tab/all", null));
  const result = tabs.filter((tab) => validNativeCategory(tab.id) && tab.id !== "" && tab.name !== "");
  return result.length ? result : null;
}

function catalogDrama(item, tab) {
  const drama = Object.assign({}, item);
  drama.sourceId = item.id;
  drama.source = host.source;
  drama.id = host.dramaId(item.id);
  drama.channelName = tab.name;
  drama.tags = tagList(item);
  drama.categoryName = firstNonEmpty(item.categoryName, item.category_name, item.category, tab.name);
  const cover = firstCover(item, ["coverUrl", "cover_url", "cover", "imageUrl", "image_url", "image", "img", "pic", "picture", "poster", "thumb", "thumbnail"]);
  if (cover !== "") {
    drama.cover = cover;
    drama.coverUrl = cover;
  }
  return drama;
}

function catalogPage(page, category) {
  const tabs = parseTabs(fetchAPI("/api/app/playlet-tab/all", null));
  if (tabs.length === 0) throw new Error("黄果旧 API 未返回可用分类");
  const seen = {};
  const items = [];
  const failures = [];
  let hasMore = false;
  for (const tab of tabs) {
    if (tab.id === "" || category !== "" && category !== tab.id) continue;
    let result;
    try {
      result = fetchAPI("/api/app/playlet/home/tab/" + pathEscape(tab.id), { pageNumber: String(page), pageSize: String(pageSize), tabSortType: "1" });
    } catch (error) {
      failures.push(tab.name + ": " + error.message);
      hasMore = true;
      continue;
    }
    const list = isRecord(result) && Array.isArray(result.list) ? result.list : [];
    hasMore = hasMore || list.length >= pageSize;
    for (const item of list) {
      if (!isRecord(item) || typeof item.id !== "string" || item.id === "" || seen[item.id]) continue;
      seen[item.id] = true;
      items.push(catalogDrama(item, tab));
    }
  }
  if (category !== "" && !tabs.some((tab) => tab.id === category)) throw new Error("此分类已调整，请刷新分类列表");
  return { items: items.length ? items : null, hasMore, warning: failures.join("\n") };
}

function detailDrama(fields, sourceID) {
  const drama = {
    id: host.dramaId(sourceID), source: host.source, sourceId: sourceID,
    title: stringField(fields.title), name: stringField(fields.name),
    desc: mapString(fields, "desc", "description", "summary"), intro: mapString(fields, "intro"),
    categoryName: mapString(fields, "categoryName", "category_name", "typeName", "type_name", "sortName", "sort_name", "category"),
    heat: mapString(fields, "heat"), views: mapString(fields, "views", "play_count"),
    onlineDate: mapString(fields, "onlineDate", "online_date", "issue_date"),
    tags: tagList(fields),
    releaseStatus: mapString(fields, "releaseStatus", "release_status") || releaseStatusFromRemark(mapString(fields, "remark")),
  };
  for (const key of ["cover", "coverUrl", "cover_url", "image", "imageUrl", "image_url", "img", "pic", "picture", "poster", "thumb", "thumbnail",
    "totalEpisode", "total_episode", "episodeCount", "episode_count", "chapterCount", "chapter_count", "total", "episodes"]) {
    if (fields[key] !== undefined) drama[key] = fields[key];
  }
  if (typeof fields.vip === "boolean") drama.vip = fields.vip;
  const cover = firstCover(drama, ["coverUrl", "cover_url", "cover", "imageUrl", "image_url", "image", "img", "pic", "poster"]);
  if (cover !== "") {
    drama.cover = cover;
    drama.coverUrl = cover;
  }
  return drama;
}

function detail(sourceID) {
  const raw = fetchAPI("/api/app/playlet/detail/" + pathEscape(sourceID), null);
  const fields = isRecord(raw) ? raw : {};
  let chapters = Array.isArray(fields.chapters) ? fields.chapters.filter(isRecord) : [];
  if (chapters.length === 0) {
    const listed = fetchAPI("/api/app/playlet-chapter/list/" + pathEscape(sourceID), null);
    if (!Array.isArray(listed)) throw new Error("json: cannot unmarshal " + jsonKind(listed) + " into Go value of type []core.Chapter");
    chapters = listed.filter(isRecord);
  }
  chapters = uniqueChapters(chapters).map((chapter, index) => {
    const value = Object.assign({}, chapter);
    value.source = host.source;
    value.id = host.chapterId(sourceID, firstNonEmpty(chapter.id, String(index + 1)));
    value.referer = frontend + "/";
    if (episodeNumber(value, 0) <= 0) value.currentEpisode = index + 1;
    value.title = firstNonEmpty(chapter.title, "第" + episodeString(value, index + 1) + "集");
    return value;
  });
  chapters = sortChapters(chapters);
  const id = mapString(fields, "id");
  if (id !== "" && id !== sourceID && id !== host.dramaId(sourceID)) throw new Error("黄果旧版详情与请求剧集不符");
  return { drama: detailDrama(fields, sourceID), chapters: chapters.length ? chapters : null };
}

function playlistExpired(error, address) {
  if (!error || error.message !== invalidPlaylistMessage) return false;
  let envelope;
  try {
    const response = host.fetch({ method: "GET", url: address, headers: { Referer: frontend + "/", "User-Agent": userAgent }, limit: 65536, timeoutMs: 12000, followRedirects: true, anyStatus: true });
    envelope = JSON.parse(response.body);
  } catch (failure) {
    return false;
  }
  if (envelope === null) envelope = {};
  return isRecord(envelope) && optionalString(envelope.msg) && codeText(envelope.code) === "5005";
}

function resolveMedia(task) {
  const chapter = isRecord(task) && isRecord(task.chapter) ? task.chapter : {};
  const videoURL = stringField(chapter.videoUrl);
  if (videoURL === "") throw new Error("此分集没有可用的播放地址");
  for (let attempt = 0; attempt < 2; attempt++) {
    const access = credentials();
    const base = apiEndpoint();
    let address = videoURL;
    if (!isHTTPMediaURL(address)) {
      address = base + "/api/app/vid/h5/m3u8/" + pathEscape(address.replace(/^\/+|\/+$/g, "")) + "?c=" + queryEscape(defaultCDN) + "&token=" + queryEscape(access.token);
    }
    let result;
    try {
      result = host.fetchPlaylist({ url: address, referer: frontend + "/" });
    } catch (error) {
      if (attempt === 0 && access.anonymous && playlistExpired(error, address)) {
        invalidateToken(access);
        continue;
      }
      throw error;
    }
    return { url: result.url, playlist: result.playlist, referer: frontend + "/", durationMs: result.durationMs };
  }
  throw new Error("黄果旧 API 的播放会话已失效，请稍后重试");
}

function coverAddress(drama, sourceID) {
  if (!/^[a-zA-Z0-9_-]{1,100}$/.test(sourceID)) throw new Error("无效的黄果剧集 ID");
  const raw = fetchAPI("/api/app/playlet/detail/" + pathEscape(sourceID), null);
  const fields = isRecord(raw) ? raw : {};
  const id = stringField(fields.id);
  if (id !== "" && id !== sourceID && id !== stringField(drama && drama.id)) throw new Error("黄果详情与请求剧集不符");
  const address = firstCover(fields, ["cover", "coverUrl", "cover_url", "image", "imageUrl", "image_url", "img", "pic", "picture", "poster", "thumb", "thumbnail"]);
  if (address !== "") return address;
  throw new Error("详情暂未返回海报地址");
}

module.exports = { validCategory, categories, catalogPage, detail, resolveMedia, coverAddress };

/* =====================================================================
 * TVBox spider adapter (type 3, QuickJS)
 * ===================================================================== */

var GUO_MODULE = module.exports;
var GUO_DRAMA_PREFIX = GUO_SOURCE + ":";
var GUO_SOURCE_NAME = "黄果旧版";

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

