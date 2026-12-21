var $js = (typeof $js !== "undefined" && $js) ? $js : { toString: function (f) { return f; } };
var rule = {
  title: "JB", host: "https://fastly.jsdelivr.net",
  url: "/jb/fyclass/fypage", searchUrl: "/jb/**",
  class_name: "格式B", class_url: "b",
  searchable: 1, quickSearch: 1, filterable: 0,
  headers: { "User-Agent": "Mozilla/5.0" },
  "一级": $js.toString(function (html, key, pg) {
    return { list: [
      { vod_id: "b1", vod_name: "list包裹OK", vod_pic: "", vod_remarks: "B" },
      { vod_id: "b2", vod_name: "第二项", vod_pic: "", vod_remarks: "B" }
    ] };
  }),
  "二级": $js.toString(function (html, id) {
    return { vod_id: id || "b1", vod_name: "详情B", vod_pic: "", vod_content: "ok", vod_play_from: "x", vod_play_url: "第1集$b1" };
  }),
  "搜索": $js.toString(function (html, key, pg) {
    return { list: [{ vod_id: "b1", vod_name: "搜索B", vod_pic: "", vod_remarks: "B" }] };
  }),
  lazy: $js.toString(function () { return { parse: 0, url: "", header: {} }; })
};
