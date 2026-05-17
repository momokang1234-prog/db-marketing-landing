#!/bin/bash
echo "============================================"
echo "  DB 마케팅 랜딩페이지 서버"
echo "============================================"
echo ""
echo "  로컬 접속: http://localhost:3000"
echo "  종료: Ctrl+C"
echo ""
echo "============================================"
cd "$(dirname "$0")"
python3 -m http.server 3000
