# DB 마케팅 랜딩페이지 — 리스/렌트 리드 발생

리플알바 머천트 리스트의 렌트/리스 22개 업체를 통한 DB 리드 전환 랜딩페이지.

## 로컬 실행

```bash
bash start-server.sh
# 또는
python3 -m http.server 3000
```

접속: http://localhost:3000

## GitHub Pages 배포

```bash
# 1. GitHub 인증
gh auth login

# 2. 레포지토리 생성 및 푸시
gh repo create db-marketing-landing --public --source=. --push --remote=origin

# 3. GitHub Pages 활성화
gh repo edit db-marketing-landing --enable-pages --source=main --path=/

# 4. 접속
# https://<username>.github.io/db-marketing-landing/
```

## Netlify 배포

```bash
# Netlify CLI 설치
npm install -g netlify-cli

# 배포
netlify deploy --prod --dir=.
```

또는 Netlify Drop (https://app.netlify.com/drop)에 폴더 드래그 드롭.

## OCI VM 배포

```bash
# VM에 파일 업로드
scp -r . user@<vm-ip>:/var/www/html/

# nginx 설치 및 설정
ssh user@<vm-ip>
sudo apt install nginx
sudo systemctl enable nginx
```

## Seed 문서

- `seeds/seed-landing.yaml` — 랜딩페이지 ouroboros Seed
- `seeds/seed-threads.yaml` — Threads 콘텐츠 ouroboros Seed

## 프로젝트 구조

```
DB_Marketing/
├── index.html              # 메인 랜딩페이지
├── js/                     # JS 모듈 (ouroboros 생성)
├── pdf/                    # 리드매그넷 PDF
├── keywords/               # 키워드 전략 문서
├── seeds/                  # ouroboros Seed 파일
└── threads-content-01.md   # Threads 원고
```
