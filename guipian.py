# -*- coding: utf-8 -*-
"""鬼片网 TVBox Python 源（由 guoapp 模块移植）"""

import re
import json

try:
    from base.spider import Spider as _Base
except Exception:
    class _Base(object):
        pass

BASE = "https://guipianwu.com"
UA = ("Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36")

CATEGORIES = [
    ("3", "恐怖片"), ("6", "大陆鬼片"), ("7", "日韩鬼片"), ("8", "林正英鬼片"),
    ("9", "港台鬼片"), ("10", "泰国鬼片"), ("11", "欧美鬼片"), ("31", "剧情片"),
    ("12", "国产剧"), ("13", "美剧"), ("14", "韩剧"), ("15", "日剧"), ("16", "泰剧"),
    ("17", "港台剧"), ("18", "其他剧"), ("23", "日韩动漫"), ("24", "国产动漫"),
    ("25", "欧美动漫"), ("26", "港台动漫"),
]

RE_MAIN_LIST = re.compile(r'<ul class="row video-list video-film-list[^"]*">(.*?)</ul>', re.S | re.I)
RE_CARD = re.compile(r'<a class="video-link" href="/nv/(\d+)\.html"[^>]*title="([^"]*)"(.*?)</a>', re.S | re.I)
RE_COVER = re.compile(r'data-(?:original|background)="([^"]+)"', re.S | re.I)
RE_REMARK = re.compile(r'<div class="video-duration">(.*?)</div>', re.S | re.I)
RE_TITLE = re.compile(r'<h1 class="media-title[^"]*">(.*?)</h1>', re.S | re.I)
RE_TITLE_TAG = re.compile(r'<title>(.*?)</title>', re.S | re.I)
RE_PIC = re.compile(r'<div class="detail-img"><img[^>]+src="([^"]+)"', re.S | re.I)
RE_PIC2 = re.compile(r'<div class="detail-cover[^"]*"[^>]*data-original="([^"]+)"', re.S | re.I)
RE_CONTENT = re.compile(r'简介：(.*?)</li>', re.S | re.I)
RE_YEAR = re.compile(r'年份：<span>(.*?)</span>', re.S | re.I)
RE_DIRECTOR = re.compile(r'导演：(.*?)</span>', re.S | re.I)
RE_AREA = re.compile(r'地区：<span><a[^>]*>(.*?)</a>', re.S | re.I)
RE_STATUS = re.compile(r'状态：(.*?)</span>', re.S | re.I)
RE_TAB = re.compile(r'<li class="swiper-slide ewave-tab[^"]*" data-target="#(ewave-playlist-\d+)">([^<]+)</li>', re.S | re.I)
RE_EP = re.compile(r"<li><a title='([^']*)' href='([^']+)'", re.S | re.I)
RE_NOW = re.compile(r'var\s+now\s*=\s*["\']([^"\']+)["\']', re.S | re.I)
RE_MEDIA = re.compile(r'https?://[^"\'<>\s\\]+\.(?:m3u8|mp4)(?:\?[^"\'<>\s\\]*)?', re.I)
RE_RSS_ITEM = re.compile(r'<item>(.*?)</item>', re.S | re.I)
RE_RSS_TITLE = re.compile(r'<title>\s*(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?\s*</title>', re.S | re.I)
RE_RSS_LINK = re.compile(r'/nv/(\d+)\.html', re.I)
RE_TAG = re.compile(r'<[^>]+>')

PAGE_SIZE = 24


def _clean(text):
    if not text:
        return ""
    text = RE_TAG.sub("", text)
    for ent, rep in (("&amp;", "&"), ("&lt;", "<"), ("&gt;", ">"), ("&quot;", '"'),
                     ("&apos;", "'"), ("&#39;", "'"), ("&nbsp;", " ")):
        text = text.replace(ent, rep)
    text = text.replace("\u3000", " ")
    return " ".join(text.split())


def _field(body, pattern):
    m = pattern.search(body)
    return _clean(m.group(1)) if m else ""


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
        return "鬼片网"

    def init(self, extend=""):
        pass

    def _get(self, url):
        if not url.startswith("http"):
            url = BASE + url
        headers = {
            "User-Agent": UA,
            "Referer": BASE + "/",
            "Accept": "text/html,application/xhtml+xml,*/*",
            "Accept-Encoding": "identity",
        }
        try:
            import requests
            resp = requests.get(url, headers=headers, timeout=15, verify=False)
            resp.encoding = "utf-8"
            return resp.text or ""
        except Exception:
            pass
        import urllib.request
        import ssl
        req = urllib.request.Request(url, headers=headers)
        try:
            ctx = ssl._create_unverified_context()
        except Exception:
            ctx = None
        with urllib.request.urlopen(req, timeout=15, context=ctx) as resp:
            return resp.read().decode("utf-8", "ignore")

    def _cards(self, body):
        m = RE_MAIN_LIST.search(body)
        seg = m.group(1) if m else body
        out, seen = [], set()
        for c in RE_CARD.finditer(seg):
            vid, title, rest = c.group(1), _clean(c.group(2)), c.group(3)
            if not vid.isdigit() or vid in seen or not title:
                continue
            seen.add(vid)
            cov = RE_COVER.search(rest)
            out.append({
                "vod_id": vid,
                "vod_name": title,
                "vod_pic": _fix_url(cov.group(1)) if cov else "",
                "vod_remarks": _field(rest, RE_REMARK)[:64],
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
                page = int(pg)
            except Exception:
                page = 1
            page = max(1, page)
            path = "/list/%s_%d.html" % (tid, page) if page > 1 else "/list/%s.html" % tid
            body = self._get(path)
            items = self._cards(body)
            maxp = page
            for m in re.finditer(r'/list/%s_(\d+)\.html' % tid, body, re.I):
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
            needle = key.lower()
            body = self._get("/xml/rss.xml")
            out, seen = [], set()
            for it in RE_RSS_ITEM.finditer(body):
                t = RE_RSS_TITLE.search(it.group(1))
                l = RE_RSS_LINK.search(it.group(1))
                if not t or not l:
                    continue
                title, vid = _clean(t.group(1)), l.group(1)
                if not title or not vid.isdigit() or vid in seen:
                    continue
                if needle and needle not in title.lower():
                    continue
                seen.add(vid)
                out.append({"vod_id": vid, "vod_name": title, "vod_pic": "", "vod_remarks": ""})
            return {"list": out[:200], "page": 1, "pagecount": 1, "limit": 200, "total": len(out)}
        except Exception as e:
            return {"list": [{"vod_id": "err", "vod_name": "[搜索出错] " + str(e)[:120],
                              "vod_pic": "", "vod_remarks": "见名称"}],
                    "page": 1, "pagecount": 1, "limit": 20, "total": 1}

    def detailContent(self, ids):
        try:
            vid = ""
            if isinstance(ids, (list, tuple)) and ids:
                vid = str(ids[0])
            else:
                vid = str(ids)
            vid = vid.split("$")[0].strip()
            if not vid.isdigit():
                raise ValueError("视频ID无效: %s" % vid)
            body = self._get("/nv/%s.html" % vid)
            name = _field(body, RE_TITLE) or _field(body, RE_TITLE_TAG)
            if not name:
                raise ValueError("未取到片名，可能页面结构变化")
            cov = _field(body, RE_PIC) or _field(body, RE_PIC2)
            parts = []
            for tab in RE_TAB.finditer(body):
                anchor = tab.group(1)
                start = body.find('id="%s"' % anchor)
                if start < 0:
                    continue
                seg = body[start + len(anchor) + 4:]
                end = seg.find('<div class="playlist-slide')
                if end < 0:
                    end = seg.find("</section>")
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
                    parts.append((tab.group(2).strip() or "线路%d" % len(parts), eps))
            if not parts:
                raise ValueError("未找到播放线路")
            play_from = "$$$".join(p[0] for p in parts)
            play_url = "$$$".join("#".join(p[1]) for p in parts)
            return {"list": [{
                "vod_id": vid,
                "vod_name": name,
                "vod_pic": cov,
                "vod_year": _field(body, RE_YEAR),
                "vod_area": _field(body, RE_AREA),
                "vod_director": _field(body, RE_DIRECTOR),
                "vod_remarks": _field(body, RE_STATUS)[:64],
                "vod_content": _field(body, RE_CONTENT)[:12000],
                "vod_play_from": play_from,
                "vod_play_url": play_url,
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
                m = RE_MEDIA.search(body)
                url = m.group(0) if m else ""
            if not url:
                raise ValueError("该集暂无播放地址")
            if url.startswith("//"):
                url = "https:" + url
            return {"parse": 0, "url": url, "header": {"Referer": BASE + "/", "User-Agent": UA}}
        except Exception as e:
            return {"parse": 0, "url": "", "header": {"msg": str(e)}}
