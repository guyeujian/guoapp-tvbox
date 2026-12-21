# -*- coding: utf-8 -*-
"""爱看机器人（ikanbot）TVBox Python 源（由 guoapp 模块移植）"""

import re
import time
import json

try:
    from urllib.parse import quote as _quote
except Exception:
    from urllib import quote as _quote

try:
    from base.spider import Spider as _Base
except Exception:
    class _Base(object):
        pass

BASE = "https://www.ikanbot.com"
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36")
BOT_UA = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"
SAFE_REFERER = "https://www.google.com/"

PAGE_SIZE = 24
MAX_LINES = 40
CACHE_TTL = 300

CATEGORIES = [
    ("movie-热门", "热门电影"),
    ("tv-热门", "热门剧集"),
    ("tv-国产剧", "国产剧"),
    ("tv-日剧", "日剧"),
    ("tv-韩剧", "韩剧"),
    ("tv-美剧", "美剧"),
    ("tv-英剧", "英剧"),
    ("tv-港剧", "港剧"),
    ("tv-日本动画", "日本动画"),
    ("tv-综艺", "综艺"),
    ("tv-纪录片", "纪录片"),
]

RE_CARD = re.compile(r'<a class="item" href="/play/(\d+)"', re.S | re.I)
RE_IMG_ALT = re.compile(r'<img[^>]*alt="([^"]*)"', re.S | re.I)
RE_IMG_SRC = re.compile(r'data-src="([^"]+)"', re.S | re.I)
RE_P_TEXT = re.compile(r'<p>([^<]*)</p>', re.S | re.I)
RE_ITEM_HREF_PLAY = re.compile(r'href="/play/(\d+)"', re.S | re.I)

RE_SEARCH_BLOCK = re.compile(r'<div class="media"(.*?)</h5>', re.S | re.I)
RE_SEARCH_TITLE = re.compile(
    r'<a href="/play/(\d+)" class="title-text"[^>]*>(.*?)</a>', re.S | re.I)
RE_SEARCH_LABEL = re.compile(r'<span class="label"[^>]*>(.*?)</span>', re.S | re.I)

RE_TITLE = re.compile(r'<h1 id="video_title"[^>]*>(.*?)</h1>', re.S | re.I)
RE_COVER = re.compile(r'<img[^>]*class="cover[^"]*"[^>]*data-src="([^"]+)"', re.S | re.I)
RE_COVER_ANY = re.compile(r'<img[^>]*data-src="([^"]+)"', re.S | re.I)
RE_META = re.compile(r'<h3 class="meta"[^>]*>(.*?)</h3>', re.S | re.I)
RE_INPUT = re.compile(
    r'<input[^>]*id="(current_id|e_token|mtype)"[^>]*value="([^"]*)"', re.S | re.I)
RE_TAG = re.compile(r'<[^>]+>')

_MEMO = {}


def _memo_get(key):
    item = _MEMO.get(key)
    if not item:
        return None
    stamp, value = item
    if time.time() - stamp > CACHE_TTL:
        _MEMO.pop(key, None)
        return None
    return value


def _memo_set(key, value):
    _MEMO[key] = (time.time(), value)


def _clean(text):
    if not text:
        return ""
    text = RE_TAG.sub("", text)
    for ent, rep in (("&amp;", "&"), ("&lt;", "<"), ("&gt;", ">"), ("&quot;", '"'),
                     ("&apos;", "'"), ("&#39;", "'"), ("&nbsp;", " ")):
        text = text.replace(ent, rep)
    text = text.replace("\u3000", " ")
    return " ".join(text.split())


def _fix_url(raw):
    raw = (raw or "").strip()
    if not raw:
        return ""
    if raw.startswith("//"):
        raw = "https:" + raw
    elif raw.startswith("/"):
        raw = BASE + raw
    if not raw.startswith("http"):
        return ""
    return raw.replace("img9.doubanio.com", "img3.doubanio.com")


def _media_url(raw):
    raw = (raw or "").strip()
    if raw.startswith("//"):
        raw = "https:" + raw
    if not re.match(r"^https?://", raw, re.I):
        return ""
    low = raw.lower()
    if (".m3u8" not in low) and (".mp4" not in low) and (".ts?" not in low):
        return ""
    return raw.replace("\\/", "/")


def _sign_token(current_id, token):
    cid = str(current_id or "")
    etoken = str(token or "")
    if len(cid) < 4 or len(etoken) < 16:
        return ""
    tail = cid[-4:]
    rest = etoken
    out = []
    for ch in tail:
        if not ch.isdigit():
            return ""
        start = int(ch) % 3 + 1
        if start + 8 > len(rest):
            return ""
        out.append(rest[start:start + 8])
        rest = rest[start + 8:]
    return "".join(out)


def _split_episodes(raw):
    pairs = []
    for piece in str(raw or "").split("#"):
        piece = piece.strip()
        if not piece or "$" not in piece:
            continue
        name, address = piece.split("$", 1)
        name = name.strip()
        address = address.strip()
        if "$" in address:
            address = address.split("$")[0].strip()
        if address:
            pairs.append((name, address))
    return pairs


class Spider(_Base):
    def getName(self):
        return "爱看机器人"

    def init(self, extend=""):
        pass

    def _get(self, url, referer=None, ua=None, cookie=""):
        if not url.startswith("http"):
            url = BASE + url
        key = "get|" + url
        hit = _memo_get(key)
        if hit is not None:
            return hit
        headers = {
            "User-Agent": ua or UA,
            "Referer": referer if referer is not None else BASE + "/",
            "Accept": "text/html,application/xhtml+xml,*/*",
            "Accept-Encoding": "identity",
        }
        if cookie:
            headers["Cookie"] = cookie
        body = ""
        try:
            import requests
            resp = requests.get(url, headers=headers, timeout=15, verify=False)
            resp.encoding = "utf-8"
            body = resp.text or ""
        except Exception:
            body = ""
        if not body:
            import urllib.request
            import ssl
            req = urllib.request.Request(url, headers=headers)
            try:
                ctx = ssl._create_unverified_context()
            except Exception:
                ctx = None
            with urllib.request.urlopen(req, timeout=15, context=ctx) as resp:
                body = resp.read().decode("utf-8", "ignore")
        if body:
            _memo_set(key, body)
        return body

    def _cards(self, body):
        out, seen = [], set()
        for m in RE_CARD.finditer(body):
            vid = m.group(1)
            if vid in seen:
                continue
            chunk = body[m.end():m.end() + 700]
            img_alt = RE_IMG_ALT.search(chunk)
            img_src = RE_IMG_SRC.search(chunk)
            p_text = RE_P_TEXT.search(chunk)
            title = _clean(img_alt.group(1)) if img_alt else ""
            if not title and p_text:
                title = _clean(p_text.group(1))
            if not title:
                continue
            seen.add(vid)
            out.append({
                "vod_id": vid,
                "vod_name": title,
                "vod_pic": _fix_url(img_src.group(1)) if img_src else "",
                "vod_remarks": "",
            })
            if len(out) >= 500:
                break
        return out

    def homeContent(self, filter):
        return {
            "class": [{"type_id": cid, "type_name": name} for cid, name in CATEGORIES],
            "filters": {},
        }

    def homeVideoContent(self):
        return {"list": []}

    def categoryContent(self, tid, pg, filter, extend):
        try:
            tid = str(tid or "").strip() or CATEGORIES[0][0]
            if not any(tid == cid for cid, _ in CATEGORIES):
                tid = CATEGORIES[0][0]
            try:
                page = max(1, int(pg))
            except Exception:
                page = 1
            cat = _quote(tid)
            if page > 1:
                path = "/hot/index-%s-p-%d.html" % (cat, page)
            else:
                path = "/hot/index-%s.html" % cat
            body = self._get(path)
            items = self._cards(body)
            maxp = page
            for m in re.finditer(r'-p-(\d+)\.html', body, re.I):
                try:
                    v = int(m.group(1))
                except Exception:
                    continue
                if page < v < 100000:
                    maxp = v
            if maxp <= page:
                maxp = page + 1 if len(items) >= PAGE_SIZE else page
            return {"list": items, "page": page, "pagecount": maxp,
                    "limit": PAGE_SIZE, "total": maxp * PAGE_SIZE}
        except Exception as e:
            return {"list": [{"vod_id": "err", "vod_name": "[分类出错] " + str(e)[:120],
                              "vod_pic": "", "vod_remarks": "见名称"}],
                    "page": 1, "pagecount": 1, "limit": 20, "total": 1}

    def searchContent(self, key, quick, pg="1"):
        try:
            kw = str(key or "").strip()
            if not kw:
                raise ValueError("搜索关键词为空")
            body = self._get("/search?q=" + _quote(kw), referer=BASE + "/", ua=BOT_UA)
            out, seen = [], set()
            for blk in RE_SEARCH_BLOCK.finditer(body):
                seg = blk.group(1)
                m = RE_SEARCH_TITLE.search(seg)
                if not m:
                    continue
                vid = m.group(1)
                title = _clean(m.group(2))
                if not vid or not title or vid in seen:
                    continue
                seen.add(vid)
                img = RE_IMG_SRC.search(seg)
                label = RE_SEARCH_LABEL.search(seg)
                out.append({
                    "vod_id": vid,
                    "vod_name": title,
                    "vod_pic": _fix_url(img.group(1)) if img else "",
                    "vod_remarks": _clean(label.group(1))[:64] if label else "",
                })
                if len(out) >= 200:
                    break
            if not out:
                for m in RE_ITEM_HREF_PLAY.finditer(body):
                    vid = m.group(1)
                    if vid in seen:
                        continue
                    seen.add(vid)
                    out.append({"vod_id": vid, "vod_name": "爱看机器人 " + vid,
                                "vod_pic": "", "vod_remarks": ""})
                    if len(out) >= 200:
                        break
            return {"list": out, "page": 1, "pagecount": 1,
                    "limit": PAGE_SIZE, "total": len(out)}
        except Exception as e:
            return {"list": [{"vod_id": "err", "vod_name": "[搜索出错] " + str(e)[:120],
                              "vod_pic": "", "vod_remarks": "见名称"}],
                    "page": 1, "pagecount": 1, "limit": 20, "total": 1}

    def _play_page(self, vid):
        body = self._get("/play/%s" % vid, referer=SAFE_REFERER)
        title = ""
        m = RE_TITLE.search(body)
        if m:
            title = _clean(m.group(1))
        cover = ""
        mc = RE_COVER.search(body)
        if mc:
            cover = _fix_url(mc.group(1))
        if not cover:
            mc = RE_COVER_ANY.search(body)
            cover = _fix_url(mc.group(1)) if mc else ""
        fields = {}
        for mi in RE_INPUT.finditer(body):
            fields[mi.group(1)] = mi.group(2).strip()
        metas = []
        for mm in RE_META.finditer(body):
            value = _clean(mm.group(1))
            if value:
                metas.append(value)
        return {"title": title, "cover": cover, "fields": fields, "metas": metas}

    def _lines(self, vid, fields):
        cache_key = "lines|" + vid
        hit = _memo_get(cache_key)
        if hit:
            return hit
        current_id = fields.get("current_id") or vid
        token = fields.get("e_token") or ""
        mtype = fields.get("mtype") or "1"
        signed = _sign_token(current_id, token)
        if not signed:
            raise ValueError("播放令牌无效")
        url = "%s/api/getResN?videoId=%s&mtype=%s&token=%s" % (
            BASE, _quote(current_id), _quote(mtype), _quote(signed))
        body = self._get(url, referer="%s/play/%s" % (BASE, vid))
        try:
            payload = json.loads(body)
        except Exception:
            raise ValueError("线路返回无法解析")
        if payload.get("state") != 1:
            raise ValueError("线路获取失败：" + str(payload.get("message") or "unauthorized"))
        rows = []
        data = payload.get("data") or {}
        for item in (data.get("list") or []):
            raw = item.get("resData") or "[]"
            try:
                entries = json.loads(raw)
            except Exception:
                continue
            if not isinstance(entries, list):
                continue
            for entry in entries:
                if not isinstance(entry, dict):
                    continue
                pairs, seen, seen_order = [], set(), set()
                for idx, pair in enumerate(_split_episodes(entry.get("url"))):
                    address = _media_url(pair[1])
                    if not address or address in seen:
                        continue
                    name = _clean(pair[0])
                    order = idx + 1
                    num = re.search(r'(\d+)', name)
                    if num:
                        try:
                            value = int(num.group(1))
                            if 0 < value <= 100000:
                                order = value
                        except Exception:
                            pass
                    if order in seen_order:
                        continue
                    seen.add(address)
                    seen_order.add(order)
                    pairs.append((order, name or ("第%d集" % order), address))
                if not pairs:
                    continue
                pairs.sort(key=lambda p: p[0])
                rows.append({
                    "flag": _clean(entry.get("flag") or "") or "线路%d" % (len(rows) + 1),
                    "eps": pairs,
                })
        rows.sort(key=lambda r: -len(r["eps"]))
        rows = rows[:MAX_LINES]
        if not rows:
            raise ValueError("暂无可播放线路")
        _memo_set(cache_key, rows)
        return rows

    def detailContent(self, ids):
        try:
            vid = ids[0] if isinstance(ids, (list, tuple)) and ids else str(ids)
            vid = str(vid).split("$")[0].strip()
            if not vid.isdigit():
                raise ValueError("视频ID无效: %s" % vid)
            page = self._play_page(vid)
            if not page["title"]:
                raise ValueError("详情缺少片名（页面结构可能变化）")
            rows = self._lines(vid, page["fields"])
            play_from = "$$$".join(r["flag"] for r in rows)
            blocks = []
            for r in rows:
                eps = []
                for order, name, address in r["eps"]:
                    label = re.sub(r"[#$\r\n]", " ", name).strip() or ("第%d集" % order)
                    eps.append("%s$%s" % (label, address))
                blocks.append("#".join(eps))
            year, area = "", ""
            for value in page["metas"]:
                if not year and re.match(r'^(19|20)\d{2}$', value):
                    year = value
                elif not area and re.match(r'^[\u4e00-\u9fa5]{2,10}$', value):
                    area = value
            desc = " · ".join(page["metas"])[:12000]
            return {"list": [{
                "vod_id": vid,
                "vod_name": page["title"],
                "vod_pic": page["cover"],
                "vod_year": year,
                "vod_area": area,
                "vod_remarks": "",
                "vod_content": desc,
                "vod_play_from": play_from,
                "vod_play_url": "$$$".join(blocks),
            }]}
        except Exception as e:
            return {"list": [{"vod_id": "err", "vod_name": "[详情出错] " + str(e)[:120],
                              "vod_content": str(e), "vod_play_from": "error",
                              "vod_play_url": "错误$" + BASE + "/"}]}

    def playerContent(self, flag, id, vipFlags):
        url = (id or "").strip()
        if url.startswith("//"):
            url = "https:" + url
        return {
            "parse": 0,
            "url": url,
            "header": {
                "User-Agent": UA,
                "Referer": BASE + "/",
            },
        }
