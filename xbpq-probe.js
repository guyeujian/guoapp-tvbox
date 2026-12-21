/* 双接口探针：同时实现 XBPQ(drpy) 的 rule 与 CatVod 的 init/home/category，用于判定内核走哪套 */

function __diag() {
  var d = [];
  try { d.push("pdfh=" + (typeof pdfh)); } catch (e) {}
  try { d.push("pdfa=" + (typeof pdfa)); } catch (e) {}
  try { d.push("jsp=" + (typeof jsp)); } catch (e) {}
  try { d.push("req=" + (typeof req)); } catch (e) {}
  try { d.push("request=" + (typeof request)); } catch (e) {}
  try { d.push("atob=" + (typeof atob)); } catch (e) {}
  return d.join(",");
}

function __items() {
  var dg = __diag();
  return [
    { vod_id: "p1", vod_name: "静态项(出现=接口通)", vod_pic: "", vod_remarks: "OK" },
    { vod_id: "p2", vod_name: "诊断", vod_pic: "", vod_remarks: dg },
    { vod_id: "p3", vod_name: "XBPQ-rule", vod_pic: "", vod_remarks: (typeof rule) }
  ];
}

/* ===== XBPQ / drpy 接口 ===== */
var rule = {
  title: "探针",
  host: "https://fastly.jsdelivr.net",
  homeUrl: "/",
  url: "/fyclass/fypage",
  searchUrl: "/search/**/fypage",
  searchable: 1,
  quickSearch: 1,
  filterable: 0,
  headers: { "User-Agent": "Mozilla/5.0" },
  class_name: "测试&诊断",
  class_url: "test&diag",
  play_parse: false,
  limit: 6,
  "推荐": function () { return __items(); },
  "一级": function (html, key, pg) { return __items(); },
  "二级": function (html, orId) {
    return {
      vod_id: orId || "p1",
      vod_name: "探针详情",
      vod_pic: "",
      vod_content: "detail-ok " + __diag(),
      vod_play_from: "探针",
      vod_play_url: "测试$p1"
    };
  },
  "搜索": function (html, key, pg) { return __items(); },
  lazy: function (flag, id, flags) { return { parse: 0, url: "", header: {} }; }
};

/* ===== CatVod 接口 ===== */
function init(ext) { return ""; }
function home(filter) { return JSON.stringify({ class: [{ type_id: "test", type_name: "测试" }] }); }
function homeVod() { return JSON.stringify({ list: __items() }); }
function category(tid, pg, filter, extend) { return JSON.stringify({ list: __items(), page: 1, pagecount: 1, limit: 3, total: 3 }); }
function detail(tid) { return JSON.stringify({ list: [rule["二级"]("", tid)] }); }
function search(wd, quick) { return JSON.stringify({ list: __items() }); }
function play(flag, id, flags) { return JSON.stringify({ parse: 0, url: "", header: {} }); }
