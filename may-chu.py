#!/usr/bin/env python3
"""May chu thu cho Tay Khong Edit.

Vi sao khong dung `python3 -m http.server`: no KHONG tra tung khuc file (Range),
trinh duyet xin giay thu 10 thi nhan lai ca file tu dau -> video khong tua duoc
(do 03/12/2026: seekable.end = 0, moi lan tua deu ve 0).
Chi nghe 127.0.0.1, chi phuc vu file trong thu muc chua file nay.
"""
import os
import re
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

GOC = os.path.dirname(os.path.abspath(__file__))
CONG = int(sys.argv[1]) if len(sys.argv) > 1 else 5188


class CoKhuc(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=GOC, **k)

    def end_headers(self):
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def send_head(self):
        khuc = self.headers.get("Range")
        duong = self.translate_path(self.path)
        if not khuc or not os.path.isfile(duong):
            return super().send_head()
        m = re.match(r"bytes=(\d*)-(\d*)$", khuc.strip())
        co = os.path.getsize(duong)
        if not m or (m.group(1) == "" and m.group(2) == ""):
            return super().send_head()
        if m.group(1) == "":
            dau, cuoi = max(0, co - int(m.group(2))), co - 1
        else:
            dau = int(m.group(1))
            cuoi = min(int(m.group(2)), co - 1) if m.group(2) else co - 1
        if dau >= co or dau > cuoi:
            self.send_response(416)
            self.send_header("Content-Range", "bytes */%d" % co)
            self.end_headers()
            return None
        f = open(duong, "rb")
        f.seek(dau)
        self._con_lai = cuoi - dau + 1
        self.send_response(206)
        self.send_header("Content-Type", self.guess_type(duong))
        self.send_header("Content-Range", "bytes %d-%d/%d" % (dau, cuoi, co))
        self.send_header("Content-Length", str(self._con_lai))
        self.end_headers()
        return f

    def copyfile(self, nguon, dich):
        con = getattr(self, "_con_lai", None)
        if con is None:
            return super().copyfile(nguon, dich)
        self._con_lai = None
        try:
            while con > 0:
                manh = nguon.read(min(65536, con))
                if not manh:
                    break
                dich.write(manh)
                con -= len(manh)
        except (BrokenPipeError, ConnectionResetError):
            pass  # trinh duyet bo ngang khi tua sang cho khac: binh thuong


if __name__ == "__main__":
    print("Tay Khong Edit: http://localhost:%d/  (Ctrl+C de tat)" % CONG)
    ThreadingHTTPServer(("127.0.0.1", CONG), CoKhuc).serve_forever()
