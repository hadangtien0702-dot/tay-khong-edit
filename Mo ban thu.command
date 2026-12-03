#!/bin/bash
# Bam dup de mo ban thu Tay Khong Edit trong trinh duyet mac dinh.
# Dong cua so Terminal nay la tat may chu (trang se khong tai lai duoc nua).
cd "$(dirname "$0")"
( sleep 1; open "http://localhost:5188/" ) &
python3 may-chu.py 5188
