/* 探针3：按 XBPQ/drpy 规范用 $js.toString 包裹函数；兼容无 $js 的环境 */

var $js = (typeof $js !== "undefined" && $js) ? $js : { toString: function (f) { return f; } };

var rule = {
  title: "探针3",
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

  "推荐": $js.toString(function () {
    return [
      { vod_id: "p1", vod_name: "静态项(出现即成功)", vod_pic: "", vod_remarks: "OK" },
      { vod_id: "p2", vod_name: "环境", vod_pic: "", vod_remarks: _diag() }
    ];
  }),

  "一级": $js.toString(function (html, key, pg) {
    return [
      { vod_id: "p1", vod_name: "一级OK", vod_pic: "", vod_remarks: "pg=" + (pg || 1) },
      { vod_id: "p2", vod_name: "环境", vod_pic: "", vod_remarks: _diag() },
      { vod_id: "p3", vod_name: "key=" + (key || ""), vod_pic: "", vod_remarks: "x" }
    ];
  }),

  "二级": $js.toString(function (html, orId) {
    return {
      vod_id: orId || "p1",
      vod_name: "详情OK",
      vod_pic: "",
      vod_content: "detail-ok " + _diag(),
      vod_play_from: "探针",
      vod_play_url: "测试$p1"
    };
  }),

  "搜索": $js.toString(function (html, key, pg) {
    return [{ vod_id: "s1", vod_name: "搜索OK:" + (key || ""), vod_pic: "", vod_remarks: _diag() }];
  }),

  lazy: $js.toString(function (flag, id, flags) {
    return { parse: 0, url: "", header: {} };
  })
};

function _diag() {
  var d = [];
  try { d.push("pdfh=" + (typeof pdfh)); } catch (e) { d.push("pdfh=e"); }
  try { d.push("pdfa=" + (typeof pdfa)); } catch (e) { d.push("pdfa=e"); }
  try { d.push("jsp=" + (typeof jsp)); } catch (e) { d.push("jsp=e"); }
  try { d.push("req=" + (typeof req)); } catch (e) { d.push("req=e"); }
  try { d.push("request=" + (typeof request)); } catch (e) { d.push("request=e"); }
  try { d.push("atob=" + (typeof atob)); } catch (e) { d.push("atob=e"); }
  return d.join(",");
}
