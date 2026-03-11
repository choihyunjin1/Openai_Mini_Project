# Openai_Mini_Project

## Mail Shield Lab

Google 로그인으로 대시보드에 접속하고, Gmail/Yahoo/Naver 같은 외부 메일 계정을 IMAP으로 연결해 본문과 첨부파일까지 분석하는 해커톤용 웹서비스다. 고위험 메시지는 앱 내부에서 자동 격리 상태로 표시한다.

## 핵심 범위

- Google OAuth 로그인
- Gmail/Yahoo/Naver IMAP 수동 연결
- 메일 수동 동기화 작업 큐
- PDF/DOCX/XLSX 첨부파일 텍스트 추출
- 규칙 기반 피싱 판단과 내부 격리
- Vercel preview 배포 가능 구조

## 로컬 실행

1. Node.js 20+ 설치
2. `.env.example`를 `.env`로 복사
3. Google OAuth 값을 채우기
4. `npm install`
5. DB를 쓰는 경우:
   - `npm run prisma:generate`
   - `npm run prisma:migrate`
   - `npm run prisma:seed`
6. 웹앱 실행: `npm run dev`
7. 워커 실행: `npm run worker:sync`

## 데모 모드

- `DATABASE_URL`이 비어 있으면 데모 모드로 동작한다.
- 데모 모드에서는 미리 준비된 계정/메시지/첨부 분석 결과를 보여준다.
- 동기화 요청을 큐에 넣고 `npm run worker:sync`를 실행하면 데모 메시지가 추가된다.

## 실제 Gmail 연결

- Google 로그인과 Gmail 메일 수집은 별개다.
- Gmail 메일함 연결에는 `2단계 인증 + 앱 비밀번호`가 필요하다.
- Yahoo/Naver도 계정 상태에 따라 앱 비밀번호 또는 추가 보안 설정이 필요할 수 있다.

## 배포

- Vercel에는 웹앱과 API만 배포한다.
- 메일 수집과 첨부 분석은 별도 Node 워커에서 실행한다.
- Preview 배포 예시:
  - `vercel deploy -y`

## API

- `GET /api/mail-accounts`
- `POST /api/mail-accounts`
- `POST /api/mail-accounts/:id/validate`
- `POST /api/mail-accounts/:id/sync`
- `GET /api/messages`
- `GET /api/messages/:id`
- `POST /api/messages/:id/quarantine`
