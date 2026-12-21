var $js = (typeof $js !== "undefined" && $js) ? $js : { toString: function (f) { return f; } };
var rule = {
  title: "JA", host: "https://fastly.jsdelivr.net",
  url: "/ja/fyclass/fypage", searchUrl: "/ja/**",
  class_name: "格式A", class_url: "a",
  searchable: 1, quickSearch: 1, filterable: 0,
  headers: { "User-Agent": "Mozilla/5.0" },
  "一级": $js.toString(function (html, key, pg) {
    return [
      { vod_id: "a1", vod_name: "数组格式OK", vod_pic: "", vod_remarks: "A" },
      { vod_id: "a2", vod_name: "第二项", vod_pic: "", vod_remarks: "A" }
    ];
  }),
  "二级": $js.toString(function (html, id) {
    return { vod_id: id || "a1", vod_name: "详情A", vod_pic: "", vod_content: "ok", vod_play_from: "x", vod_play_url: "第1集$a1" };
  }),
  "搜索": $js.toString(function (html, key, pg) {
    return [{ vod_id: "a1", vod_name: "搜索A", vod_pic: "", vod_remarks: "A" }];
  }),
  lazy: $js.toString(function () { return { parse: 0, url: "", header: {} }; })
};
