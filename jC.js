var $js = (typeof $js !== "undefined" && $js) ? $js : { toString: function (f) { return f; } };
var rule = {
  title: "JC", host: "https://fastly.jsdelivr.net",
  url: "/jc/fyclass/fypage", searchUrl: "/jc/**",
  class_name: "格式C", class_url: "c",
  searchable: 1, quickSearch: 1, filterable: 0,
  headers: { "User-Agent": "Mozilla/5.0" },
  "一级": $js.toString(function (html, key, pg) {
    return "字符串格式OK$c1#第二项$c2";
  }),
  "二级": $js.toString(function (html, id) {
    return { vod_id: id || "c1", vod_name: "详情C", vod_pic: "", vod_content: "ok", vod_play_from: "x", vod_play_url: "第1集$c1" };
  }),
  "搜索": $js.toString(function (html, key, pg) {
    return "搜索C$c1";
  }),
  lazy: $js.toString(function () { return { parse: 0, url: "", header: {} }; })
};
