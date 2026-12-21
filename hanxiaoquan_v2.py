# -*- coding: utf-8 -*-
"""韩小圈 TVBox Python 源（由 guoapp 模块移植）"""

import re
import time
import random
import string

try:
    from base.spider import Spider as _Base
except Exception:
    class _Base(object):
        pass

BASE = "https://www.jennyhow.com"
UA = ("Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36")

CATEGORIES = [("1", "最新韩剧"), ("2", "韩国电影"), ("3", "韩国综艺"), ("4", "韩国动漫")]

RE_CARD = re.compile(r'<a href="/hanxiaoquan/(\d+)\.html"[^>]*title="([^"]*)"[^>]*class="module-item-pic"', re.S | re.I)
RE_IMG = re.compile(r'<img[^>]*data-src="([^"]+)"', re.S | re.I)
RE_CARD_TITLE = re.compile(r'<a href="/hanxiaoquan/\d+\.html"[^>]*class="module-item-title"[^>]*>([^<]*)</a>', re.S | re.I)
RE_CARD_NOTE = re.compile(r'class="module-item-text"[^>]*>([^<]*)<', re.S | re.I)
RE_AD = re.compile(r'@[^@]{1,60}@')
RE_TITLE = re.compile(r'<h1 class="page-title"[^>]*>(.*?)</h1>', re.S | re.I)
RE_OG = re.compile(r'property="og:image"\s+content="([^"]+)"', re.S | re.I)
RE_COVER2 = re.compile(r'<div class="video-cover">.*?<img[^>]*data-src="([^"]+)"', re.S | re.I)
RE_INFO = re.compile(r'<span class="video-info-itemtitle">([^<]*)</span>\s*<div class="video-info-item[^"]*">(.*?)</div>', re.S | re.I)
RE_LINE = re.compile(r'href="#playlist(\d+)"[^>]*>\s*<i[^>]*></i>\s*([^<]+)', re.S | re.I)
RE_EP = re.compile(r'<a title="([^"]*)" href="(/play/\d+-\d+-\d+\.html)"', re.S | re.I)
RE_NOW = re.compile(r'var\s+now\s*=\s*["\']([^"\']+)["\']', re.S | re.I)
RE_MEDIA = re.compile(r'https?://[^"\'<>\s\\]+\.(?:m3u8|mp4)(?:\?[^"\'<>\s\\]*)?', re.I)
RE_BROWSER = re.compile(r'document\.cookie="(idc_search_browser=[0-9a-f]+)')
RE_TAG = re.compile(r'<[^>]+>')

PAGE_SIZE = 24

CACHE_TTL = 300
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
    return raw if raw.startswith("http") else ""


class Spider(_Base):
    def getName(self):
        return "韩小圈"

    def init(self, extend=""):
        pass

    def _get(self, url, cookie=""):
        if not url.startswith("http"):
            url = BASE + url
        key = "get|" + url + "|" + cookie
        hit = _memo_get(key)
        if hit is not None:
            return hit
        headers = {
            "User-Agent": UA,
            "Referer": BASE + "/",
            "Accept": "text/html,application/xhtml+xml,*/*",
            "Accept-Encoding": "identity",
        }
        if cookie:
            headers["Cookie"] = cookie
        body = ""
        try:
            import requests
            resp = requests.get(url, headers=headers, timeout=12, verify=False)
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
            with urllib.request.urlopen(req, timeout=12, context=ctx) as resp:
                body = resp.read().decode("utf-8", "ignore")
        if body:
            _memo_set(key, body)
        return body

    def _cards(self, body):
        out, seen = [], set()
        for m in RE_CARD.finditer(body):
            vid, title = m.group(1), _clean(m.group(2))
            if not vid.isdigit() or vid in seen:
                continue
            chunk = body[m.end():m.end() + 600]
            cov = RE_IMG.search(chunk)
            note = RE_CARD_NOTE.search(chunk)
            if not title:
                t2 = RE_CARD_TITLE.search(chunk)
                title = _clean(t2.group(1)) if t2 else ""
            if not title:
                continue
            seen.add(vid)
            out.append({
                "vod_id": vid,
                "vod_name": title,
                "vod_pic": _fix_url(cov.group(1)) if cov else "",
                "vod_remarks": _clean(note.group(1))[:64] if note else "",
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
            path = "/hxq/%s-%d.html" % (tid, page) if page > 1 else "/hxq/%s.html" % tid
            body = self._get(path)
            items = self._cards(body)
            maxp = page
            for m in re.finditer(r'/hxq/%s-(\d+)\.html' % tid, body, re.I):
                v = int(m.group(1))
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
            key = str(key or "").strip()
            if not key:
                raise ValueError("搜索关键词为空")
            url = "%s/search.php?searchword=%s" % (BASE, key.replace(" ", "+"))
            body = self._get(url)
            m = RE_BROWSER.search(body)
            if m:
                pass_mark = "".join(random.choice(string.ascii_lowercase + string.digits) for _ in range(6))
                body = self._get(url + "&_idc_pass=" + pass_mark, cookie=m.group(1))
            items = self._cards(body)
            return {"list": items, "page": 1, "pagecount": 1, "limit": PAGE_SIZE, "total": len(items)}
        except Exception as e:
            return {"list": [{"vod_id": "err", "vod_name": "[搜索出错] " + str(e)[:120],
                              "vod_pic": "", "vod_remarks": "见名称"}],
                    "page": 1, "pagecount": 1, "limit": 20, "total": 1}

    def _info_fields(self, body):
        fields = {}
        for m in RE_INFO.finditer(body):
            label = _clean(m.group(1)).rstrip("：:").strip()
            value = _clean(m.group(2))
            if label and value and label not in fields:
                fields[label] = value
        return fields

    def _playlist(self, body):
        line_ids = sorted(set(m.group(1) for m in RE_LINE.finditer(body)))
        if not line_ids:
            line_ids = [""]
        parts = []
        for lid in line_ids:
            seg = body
            if lid != "":
                marker = 'id="playlist%s"' % lid
                start = body.find(marker)
                if start < 0:
                    continue
                seg = body[start + len(marker):]
                end = seg.find('id="playlist')
                if end < 0:
                    end = seg.find('class="module-footer"')
                if end >= 0:
                    seg = seg[:end]
            eps, seen, idx = [], set(), 0
            for e in RE_EP.finditer(seg):
                idx += 1
                url = _fix_url(e.group(2))
                if not url or url in seen:
                    continue
                seen.add(url)
                title = _clean(e.group(1)) or ("第%d集" % idx)
                title = re.sub(r"[#$\r\n]", " ", title).strip() or ("第%d集" % idx)
                eps.append("%s$%s" % (title, url))
            if eps:
                label = ""
                for m in RE_LINE.finditer(body):
                    if m.group(1) == lid:
                        label = _clean(m.group(2))
                        break
                parts.append((label or ("线路%s" % (lid or "1")), eps))
        return parts

    def detailContent(self, ids):
        try:
            vid = ids[0] if isinstance(ids, (list, tuple)) and ids else str(ids)
            vid = str(vid).split("$")[0].strip()
            if not vid.isdigit():
                raise ValueError("视频ID无效: %s" % vid)
            body = self._get("/hanxiaoquan/%s.html" % vid)
            m = RE_TITLE.search(body)
            name = _clean(m.group(1)) if m else ""
            if not name:
                raise ValueError("详情缺少片名（页面结构可能变化）")
            cov = ""
            mo = RE_OG.search(body)
            if mo:
                cov = _fix_url(mo.group(1))
            if not cov:
                mc = RE_COVER2.search(body)
                cov = _fix_url(mc.group(1)) if mc else ""
            fields = self._info_fields(body)
            desc = (fields.get("剧情") or fields.get("简介") or "")
            desc = RE_AD.sub("", desc)[:12000]
            parts = self._playlist(body)
            if not parts:
                raise ValueError("未找到播放线路")
            return {"list": [{
                "vod_id": vid,
                "vod_name": name,
                "vod_pic": cov,
                "vod_year": fields.get("上映", ""),
                "vod_area": fields.get("地区", ""),
                "vod_director": fields.get("导演", ""),
                "vod_actor": fields.get("主演", ""),
                "vod_remarks": (fields.get("更新") or fields.get("状态") or "")[:64],
                "vod_content": desc,
                "vod_play_from": "$$$".join(p[0] for p in parts),
                "vod_play_url": "$$$".join("#".join(p[1]) for p in parts),
            }]}
        except Exception as e:
            return {"list": [{"vod_id": "err", "vod_name": "[详情出错] " + str(e)[:120],
                              "vod_content": str(e), "vod_play_from": "error",
                              "vod_play_url": "错误$" + BASE + "/"}]}

    def playerContent(self, flag, id, vipFlags):
        try:
            page = str(id).strip()
            if not page.startswith("http"):
                page = BASE + "/" + page.lstrip("/")
            body = self._get(page)
            url = ""
            m = RE_NOW.search(body)
            if m:
                url = m.group(1).strip()
            if not url:
                mm = RE_MEDIA.search(body)
                url = mm.group(0) if mm else ""
            if not url:
                raise ValueError("该集暂无播放地址")
            if url.startswith("//"):
                url = "https:" + url
            return {"parse": 0, "url": url, "header": {"Referer": BASE + "/", "User-Agent": UA}}
        except Exception as e:
            return {"parse": 0, "url": "", "header": {"msg": str(e)}}
