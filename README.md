# Vibe Image Diary Clone

## 프로젝트 소개

`CodingCoggies-master`를 읽기 전용으로 분석해 새로 구현한 풀스택 그림일기 서비스입니다. 사용자는 로그인 후 월간 캘린더에서 날짜별 이미지 일기를 작성하고, D-day 또는 지정 기념일을 관리할 수 있습니다.

## 원본 프로젝트 핵심 기능 분석

- Spring Boot 3, Thymeleaf, MyBatis, Oracle JDBC 기반 서버 렌더링 앱
- 회원가입, 로그인, 로그아웃, 아이디 중복 확인
- 로그인 세션 기반 개인 일기장 접근 제한
- 월간 캘린더에서 날짜 클릭 후 일기 작성 또는 상세 조회
- 일기 필드: 제목, 내용, 날짜(`yyyyMMdd`), 감정 코드, 날씨 코드, 이미지 파일 경로, 회원 번호
- 이미지 업로드 저장 경로: 사용자와 날짜별 `static/userImage/{member_no}/{yyyyMMdd}`
- 기념일 CRUD: D-day(type 1), 지정 기념일(type 2), 색상, 이름, 날짜
- 이메일 인증번호 발송 엔드포인트 존재
- 관리자 화면, Docker, seed, 테스트, 명시적 DB DDL은 원본에 확인되지 않음

## 기술 스택과 선택 이유

- Frontend: React + TypeScript + Vite. 서버 렌더링 템플릿을 SPA로 재구성해 화면 상태와 API 연동을 명확히 분리했습니다.
- Backend: Node.js + TypeScript + Express. 원본의 Controller/Service/Mapper 계층을 Router/Controller/Service/Repository로 대응했습니다.
- Database: PostgreSQL + Prisma. Oracle/MyBatis 대신 Docker 실행과 스키마 관리가 쉬운 조합을 선택했습니다.
- Auth: JWT. 원본 세션 인증을 API 기반 인증으로 대체했습니다.
- Styling: CSS. Tailwind 설치 없이도 유지보수 가능한 토큰 기반 스타일을 구성했습니다.
- Docker Compose: frontend, backend, database를 한 번에 실행합니다.

## 폴더 구조

```text
vibe-coded-clone
├─ frontend
├─ backend
├─ database
├─ docker-compose.yml
├─ .env.example
└─ README.md
```

## 화면 및 기능 목록

- 로그인, 회원가입, 로그아웃
- 월간 캘린더, 이전/다음/오늘 이동
- 날짜별 일기 작성, 조회, 수정, 삭제
- 이미지 업로드 및 Docker volume 보존
- 일기 검색, 월별 목록, 감정/날씨 표시
- 기념일 등록, 수정, 삭제, 색상 선택, D-day 표시
- 내 정보 조회 및 수정
- 관리자 대시보드: 사용자 수, 일기 수, 기념일 수, 사용자 목록
- loading, empty, error, 404 fallback 상태

## API 요약

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/email-code`
- `GET /api/auth/me`
- `PATCH /api/users/me`
- `GET /api/calendar?month=YYYYMM`
- `GET /api/diaries?month=&q=&feelingCode=&weatherCode=&page=&limit=&sort=`
- `POST /api/diaries`
- `GET /api/diaries/:id`
- `PUT /api/diaries/:id`
- `DELETE /api/diaries/:id`
- `GET /api/special-dates`
- `POST /api/special-dates`
- `PUT /api/special-dates/:id`
- `DELETE /api/special-dates/:id`
- `GET /api/admin/overview`
- `GET /api/admin/users`

## DB 구조

- `User`: id, username, email, passwordHash, diaryName, role, createdAt, updatedAt
- `Diary`: id, title, content, date, feelingCode, weatherCode, imagePath, imageName, userId, createdAt, updatedAt
- `SpecialDate`: id, date, type, color, name, userId, createdAt, updatedAt
- `Diary`는 사용자별 날짜 unique 제약을 가집니다.

## 환경변수

`.env.example`을 참고하세요. Docker Compose는 기본 환경변수를 자체 포함합니다.

## 로컬 실행 방법

```bash
cd C:\sw_vibecoding_imgdiary\vibe-coded-clone
docker compose up --build
```

수동 개발 실행:

```bash
cd backend
npm install
npm run db:push
npm run seed
npm run dev

cd ../frontend
npm install
npm run dev
```

## Docker 실행 방법

```bash
cd C:\sw_vibecoding_imgdiary\vibe-coded-clone
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend health: http://localhost:4000/api/health
- PostgreSQL: localhost:5434

## Seed 계정

- 일반 사용자: `demo` / `demo1234`
- 관리자: `admin` / `admin1234`

## 테스트 방법

```bash
cd backend
npm test
npm run build

cd ../frontend
npm test
npm run build
```

## 발표용 시연 순서

1. `docker compose up --build` 실행
2. `demo / demo1234` 로그인
3. 월간 캘린더에서 샘플 일기 확인
4. 빈 날짜를 클릭해 이미지 일기 작성
5. 작성한 일기 조회, 수정, 삭제
6. 기념일 화면에서 D-day와 지정 기념일 등록
7. 내 정보 수정
8. `admin / admin1234`로 로그인해 관리자 대시보드 확인

## 구현 완료 체크리스트

- [x] 원본 프로젝트 읽기 전용 분석
- [x] React + TypeScript + Vite 프론트엔드
- [x] Express + TypeScript 백엔드
- [x] Prisma + PostgreSQL 스키마
- [x] JWT 인증 및 서버 권한 검증
- [x] 일기 CRUD와 이미지 업로드
- [x] 기념일 CRUD
- [x] 월간 캘린더 API
- [x] 관리자 seed 계정과 관리자 화면
- [x] Docker Compose 구성
- [x] seed 데이터
- [x] README 문서화
