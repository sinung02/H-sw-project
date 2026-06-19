# Render 배포 가이드

이 프로젝트는 Render에서 하나의 Docker Web Service로 실행됩니다. Docker 빌드 중 React 프론트엔드를 빌드하고, Express가 빌드 결과와 기존 `/api`, `/uploads` 경로를 함께 제공합니다. 따라서 발표용 접속 URL은 하나이며 별도 프론트엔드 서비스는 필요하지 않습니다.

## 1. 사전 준비와 GitHub 연결

1. 이 저장소를 GitHub에 push합니다.
2. Render Dashboard에서 **New > Blueprint**를 선택합니다.
3. GitHub 계정을 연결하고 이 저장소를 선택합니다.
4. 저장소 루트의 `render.yaml`을 확인한 뒤 Blueprint를 적용합니다.
5. `image-diary` Web Service와 `image-diary-db` PostgreSQL이 생성되는지 확인합니다.

Blueprint 대신 수동으로 생성할 경우 아래 설정을 사용합니다.

- Service type: Web Service
- Environment/Runtime: Docker
- Dockerfile Path: `./Dockerfile`
- Docker Build Context: `.`
- Health Check Path: `/api/health`
- Root Directory: 비워 둠(저장소 루트)
- Start Command: 입력하지 않음. Dockerfile의 `CMD ["npm", "start"]`를 사용함

## 2. PostgreSQL 생성

수동 생성 시 Render Dashboard에서 **New > PostgreSQL**을 선택해 DB를 만듭니다. Web Service와 같은 region을 선택하는 편이 좋습니다.

DB 생성 후 PostgreSQL 상세 화면의 **Internal Database URL**을 Web Service의 `DATABASE_URL`에 등록합니다. 같은 Render 계정·region의 서비스 간 연결에는 External URL보다 Internal URL을 우선 사용합니다. URL을 코드나 Git 저장소에 넣지 마십시오.

`render.yaml`로 생성하면 `DATABASE_URL`은 `image-diary-db`의 connection string에서 자동 연결됩니다.

## 3. Environment Variables

Render Web Service의 **Environment** 화면에서 다음 값을 확인합니다.

| Key | 필수 | 값/설명 |
| --- | --- | --- |
| `NODE_ENV` | 필수 | `production` |
| `DATABASE_URL` | 필수 | Render PostgreSQL의 Internal Database URL. Blueprint 사용 시 자동 연결 |
| `JWT_SECRET` | 필수 | 길고 임의적인 비밀값. Blueprint 사용 시 자동 생성 |
| `JWT_EXPIRES_IN` | 선택 | 기본값 `7d` |
| `UPLOAD_DIR` | 선택 | 기본값 `uploads` |
| `PORT` | 설정 불필요 | Render가 자동 주입하며, 로컬 기본값은 `4000` |
| `CORS_ORIGIN` | 설정 불필요 | 현재는 프론트와 API가 같은 origin. 프론트를 별도 서비스로 분리할 때만 정확한 프론트 URL 지정 |
| `VITE_API_URL` | 설정 불필요 | 단일 서비스에서는 상대 `/api` 경로 사용 |

실제 비밀번호, JWT secret, DB URL은 `.env.example`에 기록하지 않습니다.

## 4. DB 스키마와 seed 초기화

Prisma migration 디렉터리는 없고 `backend/prisma/schema.prisma`가 현재 스키마 원본입니다. 컨테이너 시작 시 `npm start`가 아래 순서로 실행합니다.

```bash
prisma db push
node dist/prisma/seed.js
node dist/src/server.js
```

따라서 첫 배포에서 테이블 생성과 기존 seed 입력이 자동 수행됩니다. seed는 upsert 기반이므로 재시작해도 동일 레코드를 중복 생성하지 않습니다.

자동 초기화가 실패했다면 Render의 Web Service **Logs**에서 Prisma 오류를 먼저 확인합니다. `DATABASE_URL`이 올바른데도 초기화만 다시 실행해야 하고 해당 플랜에서 Shell을 제공한다면, Render Shell의 기본 작업 디렉터리 `/app/backend`에서 다음을 실행합니다.

```bash
npx prisma db push
node dist/prisma/seed.js
```

스키마를 임의로 수정하거나 `database/init.sql`을 Render DB에 별도로 실행할 필요는 없습니다. 해당 SQL은 로컬 Docker PostgreSQL 초기화용 확장 설정이며 현재 Prisma 모델은 그 확장에 의존하지 않습니다.

## 5. 배포 성공 확인

1. PostgreSQL 상태가 Available인지 확인합니다.
2. Web Service의 최신 Deploy가 Live/Running인지 확인합니다.
3. Render가 발급한 `https://...onrender.com` URL을 엽니다.
4. `https://...onrender.com/api/health`가 `{"ok":true,...}`를 반환하는지 확인합니다.
5. `demo / demo1234` 로그인 후 일기 조회·저장과 기념일 조회를 확인합니다.
6. 회원가입 또는 새 데이터 저장 후 새로고침하여 DB 영속성을 확인합니다.

## 6. 업로드 파일 주의사항

PostgreSQL 데이터는 Render PostgreSQL에 저장되지만 업로드 이미지 파일은 Web Service의 `uploads` 디렉터리에 저장됩니다. 영구 디스크가 없는 인스턴스에서는 재배포나 인스턴스 교체 시 업로드 파일이 사라질 수 있습니다.

이미지 영속성이 발표에 필수라면 Render에서 Persistent Disk를 지원하는 플랜을 선택하고 mount path를 `/app/backend/uploads`로 설정하십시오. DB 스키마 변경 없이 기존 `UPLOAD_DIR=uploads`를 그대로 사용할 수 있습니다. 무료 플랜에서 디스크 지원 여부는 배포 시점의 Render 플랜 정책을 Dashboard에서 확인하십시오.

## 7. 로그 확인 위치

- 빌드 실패: Web Service > Deploys > 실패한 deploy > Build Logs
- 실행/DB 연결 실패: Web Service > Logs
- PostgreSQL 상태: PostgreSQL 서비스 > Info / Metrics / Logs
- health check 실패: Web Service 로그에서 `/api/health`, `PORT`, 시작 명령 오류 확인
- CORS 오류: 브라우저 개발자 도구 Console과 Network 확인. 현재 단일 서비스 구성에서는 별도 CORS origin이 필요하지 않음

## 8. 로컬 Docker 실행

기존 3-container 구성은 유지됩니다.

```bash
docker compose up --build
```

- Frontend: `http://localhost:5173`
- Backend health: `http://localhost:4000/api/health`
- PostgreSQL: `localhost:5434`

로컬 Compose의 백엔드도 `npm start`를 사용하며 DB 스키마와 seed를 자동 준비합니다. 종료는 다음 명령을 사용합니다.

```bash
docker compose down
```

데이터 volume까지 삭제하는 `docker compose down -v`는 기존 로컬 DB와 업로드 데이터를 지우므로 발표 준비 중에는 사용하지 마십시오.

## 9. 발표 전 체크리스트

- [ ] Render PostgreSQL이 Available인지 확인
- [ ] Render Web Service가 Live/Running인지 확인
- [ ] 발표용 배포 URL을 다른 브라우저 또는 다른 컴퓨터에서 접속
- [ ] `/api/health` 응답 확인
- [ ] 회원가입과 로그인 테스트
- [ ] 일기 저장·조회·수정 등 DB 기능 테스트
- [ ] 이미지 업로드 후 조회 테스트 및 영구 디스크 사용 여부 확인
- [ ] seed 계정 `demo / demo1234`, `admin / admin1234` 로그인 확인
- [ ] 발표 직전에 무료 Web Service가 잠들어 있지 않도록 배포 URL을 한 번 열기
- [ ] 로컬 백업 실행 명령 `docker compose up --build` 확인
- [ ] 네트워크 장애에 대비한 시연 영상 백업 준비
- [ ] Web Service와 PostgreSQL의 무료 플랜 만료·sleep·사용량 정책을 Dashboard에서 재확인
