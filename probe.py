# -*- coding: utf-8 -*-
# TVBox python 源探针（CatVodSpider / base.spider 契约）
import json


class Spider:
    def getName(self):
        return "探针Py"

    def init(self, extend=""):
        pass

    def homeContent(self, filter):
        return {"class": [{"type_id": "py1", "type_name": "PY测试"}], "filters": {}}

    def homeVideoContent(self):
        return {"list": []}

    def categoryContent(self, tid, pg, filter, extend):
        return {
            "list": [
                {"vod_id": "py1", "vod_name": "PY接口OK", "vod_pic": "", "vod_remarks": "python"},
                {"vod_id": "py2", "vod_name": "PY第二项", "vod_pic": "", "vod_remarks": "python"}
            ],
            "page": int(pg) if str(pg).isdigit() else 1,
            "pagecount": 1,
            "limit": 20,
            "total": 2
        }

    def detailContent(self, ids):
        vid = ids[0] if isinstance(ids, list) and ids else str(ids)
        return {"list": [{
            "vod_id": vid,
            "vod_name": "PY详情OK",
            "vod_pic": "",
            "vod_content": "detail-ok",
            "vod_play_from": "py",
            "vod_play_url": "第1集$py1"
        }]}

    def searchContent(self, key, quick, pg="1"):
        return {"list": [{"vod_id": "py1", "vod_name": "PY搜索:" + str(key), "vod_pic": "", "vod_remarks": "py"}], "page": 1, "pagecount": 1, "limit": 20, "total": 1}

    def playerContent(self, flag, id, vipFlags):
        return {"parse": 0, "url": "", "header": ""}
