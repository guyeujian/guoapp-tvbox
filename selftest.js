/* TVBox JS 运行时自检源 —— 不依赖任何网站，只报告运行环境与一次网络探测结果 */
var TEST_BASE = "https://fastly.jsdelivr.net/gh/guyeujian/guoapp-tvbox@v1/tvbox.json";

function init(ext) { return ""; }

function home(filter) {
  return JSON.stringify({ "class": [{ "type_id": "diag", "type_name": "自检" }] });
}

function homeVod() { return JSON.stringify({ "list": [] }); }

function mk(id, name, remark) {
  return {
    "vod_id": id,
    "vod_name": String(name),
    "vod_pic": "",
    "vod_remarks": String(remark === undefined ? "" : remark)
  };
}

function tname(v) { try { return typeof v; } catch (e) { return "err"; } }

function category(tid, pg, filter, extend) {
  var list = [];
  var i = 0;

  list.push(mk("s0", "静态测试项(能看到这行=列表可用)", "OK"));

  list.push(mk("t1", "req: " + tname(typeof req === "undefined" ? undefined : req), ""));
  list.push(mk("t2", "http: " + tname(typeof http === "undefined" ? undefined : http), ""));
  list.push(mk("t3", "fetch: " + tname(typeof fetch === "undefined" ? undefined : fetch), ""));
  list.push(mk("t4", "request: " + tname(typeof request === "undefined" ? undefined : request), ""));
  list.push(mk("t5", "atob/btoa: " + tname(typeof atob === "undefined" ? undefined : atob) + "/" + tname(typeof btoa === "undefined" ? undefined : btoa), ""));
  list.push(mk("t6", "Uint8Array/JSON: " + tname(typeof Uint8Array === "undefined" ? undefined : Uint8Array) + "/" + tname(JSON), ""));
  list.push(mk("t7", "module: " + tname(typeof module === "undefined" ? undefined : module), ""));
  list.push(mk("t8", "globalThis: " + tname(typeof globalThis === "undefined" ? undefined : globalThis), ""));

  var netMsg = "";
  try {
    if (typeof req === "function") {
      var r = req(TEST_BASE, { "method": "GET", "headers": {} });
      var code = 0, len = 0, kind = typeof r;
      if (r && typeof r === "object") {
        code = r.code || r.status || 0;
        var body = r.content;
        if (body === undefined || body === null) body = r.body;
        len = body === undefined || body === null ? 0 : String(body).length;
      } else if (typeof r === "string") {
        len = r.length;
      }
      netMsg = "req可用 code=" + code + " len=" + len + " type=" + kind;
    } else {
      netMsg = "req不是函数，无法联网";
    }
  } catch (e) {
    netMsg = "req异常: " + (e && e.message ? e.message : String(e));
  }
  list.push(mk("t9", netMsg, "网络"));

  return JSON.stringify({ "list": list, "page": 1, "pagecount": 1, "limit": list.length, "total": list.length });
}

function detail(tid) {
  var s = "id=" + tid;
  try { s = s + " | typeof req=" + (typeof req); } catch (e) {}
  return JSON.stringify({
    "list": [{
      "vod_id": tid,
      "vod_name": "自检详情",
      "vod_pic": "",
      "vod_content": s,
      "vod_play_from": "自检",
      "vod_play_url": "测试$" + tid
    }]
  });
}

function search(wd, quick) { return category("diag", 1); }

function play(flag, id, flags) {
  return JSON.stringify({ "parse": 0, "url": "", "header": {} });
}
