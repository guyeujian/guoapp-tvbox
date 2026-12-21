# -*- coding: utf-8 -*-
"""禁果短剧 TVBox Python 源（由 guoapp 模块移植）"""

import json
import time
import uuid

try:
    from base.spider import Spider as _Base
except Exception:
    class _Base(object):
        pass

SITE = "https://jinguoduanju.app"
BASES = [SITE + "/api/v1", "https://jgdj.app/api/v1", "https://play.jinguoduanju.app/api/v1"]
UA = ("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 "
      "(KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1")

PAGE_SIZE = 24
CACHE_TTL = 300

FIXED_CATS = [("home", "推荐"), ("heat", "热度")]
CACHE = {}
_STATE = {"token": "", "device": ""}


def _cache_get(key):
    hit = CACHE.get(key)
    if hit and time.time() - hit[0] < CACHE_TTL:
        return hit[1]
    return None


def _cache_set(key, value):
    CACHE[key] = (time.time(), value)
    if len(CACHE) > 64:
        for k in list(CACHE.keys())[:32]:
            CACHE.pop(k, None)


class Spider(_Base):
    def getName(self):
        return "禁果短剧"

    def init(self, extend=""):
        pass

    # ---------- 网络 ----------
    def _headers(self, origin, token=""):
        h = {
            "User-Agent": UA,
            "Accept": "application/json, text/plain, */*",
            "Accept-Language": "zh-CN,zh;q=0.9",
            "Referer": origin + "/",
            "Origin": origin,
        }
        if token:
            h["Authorization"] = "Bearer " + token
        return h

    def _http(self, url, method, headers, body=""):
        if method == "POST":
            headers = dict(headers)
            headers["Content-Type"] = "application/json"
        try:
            import requests
            try:
                if method == "POST":
                    r = requests.post(url, headers=headers, data=body.encode("utf-8"), timeout=15, verify=False)
                else:
                    r = requests.get(url, headers=headers, timeout=15, verify=False)
                return r.status_code, r.text or ""
            except Exception:
                pass
        except ImportError:
            pass
        import urllib.request
        import urllib.error
        import ssl
        data = body.encode("utf-8") if method == "POST" else None
        req = urllib.request.Request(url, data=data, headers=headers, method=method)
        try:
            ctx = ssl._create_unverified_context()
        except Exception:
            ctx = None
        try:
            with urllib.request.urlopen(req, timeout=15, context=ctx) as resp:
                return resp.getcode(), resp.read().decode("utf-8", "ignore")
        except urllib.error.HTTPError as e:
            try:
                return e.code, e.read().decode("utf-8", "ignore")
            except Exception:
                return e.code, ""

    def _origin(self, base):
        return base.split("/api/")[0]

    def _raw(self, base, method, route, query="", token=""):
        url = base + route
        if query:
            url += "?" + query
        return self._http(url, method, self._headers(self._origin(base), token))

    def _token(self, force=False):
        if _STATE["token"] and not force:
            return _STATE["token"]
        if not _STATE["device"]:
            _STATE["device"] = "h5:" + str(uuid.uuid4())
        body = json.dumps({"attributionToken": "", "channelCode": "", "deviceId": _STATE["device"]})
        last = ""
        for base in BASES:
            try:
                status, text = self._raw(base, "POST", "/auth/device", "")
                if status == 429:
                    last = "请求过于频繁(429)，稍后重试"
                    continue
                if status >= 400:
                    last = "授权失败 HTTP %d" % status
                    continue
                data = json.loads(text)
                tok = ""
                if isinstance(data, dict):
                    tok = data.get("token") or ""
                    if not tok and isinstance(data.get("data"), dict):
                        tok = data["data"].get("token") or ""
                if tok:
                    _STATE["token"] = tok
                    return tok
                last = "未返回 token"
            except Exception as e:
                last = str(e)
                continue
        raise ValueError(last or "获取授权失败")

    def _api(self, route, query=""):
        last = ""
        for attempt in range(2):
            token = self._token(force=(attempt > 0))
            expired = False
            for base in BASES:
                try:
                    status, text = self._raw(base, "GET", route, query, token)
                    if status == 401:
                        expired = True
                        continue
                    if status >= 400:
                        last = "HTTP %d %s" % (status, text[:120])
                        continue
                    return json.loads(text) if text else {}
                except Exception as e:
                    last = str(e)
            if not expired:
                break
            _STATE["token"] = ""
        raise ValueError(last or "接口不可用")

    # ---------- 列表 ----------
    def _dramas(self, category):
        key = "list:" + category
        hit = _cache_get(key)
        if hit is not None:
            return hit
        params = ["sort=latest"]
        if category == "home":
            params.append("displayArea=HOME_FEED")
        elif category == "heat":
            params = ["sort=heat"]
        elif category.startswith("nav:"):
            params.append("navigationId=" + category[4:])
        data = self._api("/dramas", "&".join(params))
        rows = data
        if isinstance(data, dict):
            for k in ("dramas", "list", "items", "records"):
                if isinstance(data.get(k), list):
                    rows = data[k]
                    break
            else:
                rows = []
        if not isinstance(rows, list):
            rows = []
        if rows:
            _cache_set(key, rows)
        return rows

    def _make_items(self, rows):
        items, seen = [], set()
        for row in rows:
            if not isinstance(row, dict):
                continue
            vid = str(row.get("id") or "")
            title = str(row.get("title") or "").strip()
            if not vid.isdigit() or not title or vid in seen:
                continue
            seen.add(vid)
            cover = str(row.get("coverUrl") or row.get("cover") or "").strip()
            if cover.startswith("/"):
                cover = SITE + cover
            eps = row.get("episodeCount") or 0
            try:
                eps = int(eps)
            except Exception:
                eps = 0
            remark = ""
            if eps > 0:
                remark = ("全%d集" % eps) if str(row.get("filmType") or "").upper() == "FREE" else ("%d集" % eps)
            items.append({
                "vod_id": vid,
                "vod_name": title[:64],
                "vod_pic": cover,
                "vod_remarks": remark,
            })
            if len(items) >= 2000:
                break
        return items

    # ---------- TVBox 契约 ----------
    def homeContent(self, filter):
        cats = list(FIXED_CATS)
        try:
            nav = self._api("/top-navigation")
            if isinstance(nav, list):
                for row in nav:
                    if not isinstance(row, dict):
                        continue
                    if row.get("active") is False or row.get("valid") is False:
                        continue
                    if str(row.get("targetType") or "").upper() == "SYSTEM":
                        continue
                    cid = str(row.get("id") or "")
                    name = str(row.get("frontendName") or "").strip()
                    if cid.isdigit() and name:
                        cats.append(("nav:" + cid, name))
        except Exception:
            pass
        seen, out = set(), []
        for cid, name in cats:
            if name in seen:
                continue
            seen.add(name)
            out.append({"type_id": cid, "type_name": name})
        return {"class": out, "filters": {}}

    def homeVideoContent(self):
        return {"list": []}

    def categoryContent(self, tid, pg, filter, extend):
        try:
            tid = str(tid or "").strip() or "home"
            try:
                page = max(1, int(pg))
            except Exception:
                page = 1
            rows = self._dramas(tid)
            items = self._make_items(rows)
            total = len(items)
            maxp = max(1, (total + PAGE_SIZE - 1) // PAGE_SIZE)
            start = (page - 1) * PAGE_SIZE
            sliced = items[start:start + PAGE_SIZE]
            return {"list": sliced, "page": page, "pagecount": maxp,
                    "limit": PAGE_SIZE, "total": total}
        except Exception as e:
            return {"list": [{"vod_id": "err", "vod_name": "[分类出错] " + str(e)[:120],
                              "vod_pic": "", "vod_remarks": "见名称"}],
                    "page": 1, "pagecount": 1, "limit": 20, "total": 1}

    def searchContent(self, key, quick, pg="1"):
        try:
            key = str(key or "").strip()
            if not key:
                raise ValueError("搜索关键词为空")
            try:
                import urllib.parse
                q = urllib.parse.quote(key)
            except Exception:
                q = key
            data = self._api("/dramas", "sort=latest&q=" + q)
            rows = data
            if isinstance(data, dict):
                for k in ("dramas", "list", "items", "records"):
                    if isinstance(data.get(k), list):
                        rows = data[k]
                        break
                else:
                    rows = []
            items = self._make_items(rows if isinstance(rows, list) else [])
            return {"list": items[:200], "page": 1, "pagecount": 1, "limit": 200, "total": len(items)}
        except Exception as e:
            return {"list": [{"vod_id": "err", "vod_name": "[搜索出错] " + str(e)[:120],
                              "vod_pic": "", "vod_remarks": "见名称"}],
                    "page": 1, "pagecount": 1, "limit": 20, "total": 1}

    def detailContent(self, ids):
        try:
            vid = ids[0] if isinstance(ids, (list, tuple)) and ids else str(ids)
            vid = str(vid).split("$")[0].strip()
            if not vid.isdigit():
                raise ValueError("视频ID无效: %s" % vid)
            data = self._api("/dramas/" + vid)
            if not isinstance(data, dict):
                raise ValueError("详情数据无效")
            row = data.get("drama") if isinstance(data.get("drama"), dict) else data
            name = str(row.get("title") or "").strip()
            if not name:
                raise ValueError("详情缺少片名")
            cover = str(row.get("coverUrl") or row.get("cover") or "").strip()
            if cover.startswith("/"):
                cover = SITE + cover
            desc = str(data.get("description") or row.get("description") or row.get("subtitle") or "").strip()
            tags = row.get("tags") or []
            if isinstance(tags, list):
                desc = desc or ("标签：" + " / ".join(str(t) for t in tags[:12]))
            eps = data.get("episodes") or []
            parts, seen = [], set()
            for ep in eps:
                if not isinstance(ep, dict):
                    continue
                eid = str(ep.get("id") or "")
                if not eid.isdigit() or eid in seen:
                    continue
                seen.add(eid)
                try:
                    num = int(ep.get("number") or 0)
                except Exception:
                    num = 0
                title = str(ep.get("title") or "").strip() or ("第%d集" % (num or len(parts) + 1))
                title = title.replace("#", " ").replace("$", " ").strip()
                label = title + ("(会员)" if ep.get("locked") is True else "")
                parts.append("%s$%s" % (label, eid))
            if not parts:
                raise ValueError("未找到分集")
            return {"list": [{
                "vod_id": vid,
                "vod_name": name[:64],
                "vod_pic": cover,
                "vod_content": desc[:4000],
                "vod_remarks": ("全%d集" % len(parts)),
                "vod_play_from": "禁果短剧",
                "vod_play_url": "#".join(parts),
            }]}
        except Exception as e:
            return {"list": [{"vod_id": "err", "vod_name": "[详情出错] " + str(e)[:120],
                              "vod_content": str(e), "vod_play_from": "error",
                              "vod_play_url": "错误$" + SITE + "/"}]}

    def playerContent(self, flag, id, vipFlags):
        try:
            eid = str(id or "").split("$")[-1].strip()
            if not eid.isdigit():
                raise ValueError("分集ID无效: %s" % eid)
            data = self._api("/episodes/" + eid + "/play")
            if not isinstance(data, dict):
                raise ValueError("播放数据无效")
            allowance = data.get("allowance")
            if isinstance(allowance, dict) and allowance.get("allowed") is False:
                raise ValueError("该集需要会员或解锁后才能播放")
            url = str(data.get("videoUrl") or "").strip()
            if not url:
                raise ValueError("该集暂无播放地址（可能需要会员或解锁）")
            if url.startswith("//"):
                url = "https:" + url
            return {"parse": 0, "url": url,
                    "header": {"Referer": SITE + "/", "User-Agent": UA}}
        except Exception as e:
            return {"parse": 0, "url": "", "header": {"msg": str(e)}}
