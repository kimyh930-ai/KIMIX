# KIMIX 2027 · v1.5 (Vercel 배포용)

2026-12-17 기준

한국 국제통합의학 학술대회 및 통합의(약)학 산업박람회 홈페이지 v1.4의 업데이트입니다. 기존 디자인과 기능을 유지하고, OG 및 Twitter 공유 태그와 공유 대표 이미지를 추가했습니다.

## 파일 구성

| 파일 | 역할 |
|---|---|
| index.html | 전체 홈페이지. 이미지, 글꼴, CSS, JS, 일정 파일 내장 |
| vercel.json | 정적 홈페이지 배포 설정 |
| og-kimix-2027-v1.5.jpg | 카카오톡·메신저 공유 대표 이미지 (1200×630) |
| README.md | 배포 및 유지보수 안내 |

별도의 데이터베이스, API 키, 환경변수, 프로젝트 빌드 또는 의존성 설치가 필요하지 않습니다. 압축을 푼 후 index.html을 브라우저에서 직접 열어 확인할 수도 있습니다.

## 방법 A — GitHub 연동 (향후 버전 관리에 권장)

1. ZIP의 압축을 풉니다.
2. https://github.com/new 에서 저장소를 생성합니다. 예시 이름은 `kimix-2027`입니다. 원하는 공개 범위를 선택합니다.
3. GitHub 저장소에서 Add file → Upload files를 선택합니다. `index.html`, `vercel.json`, `README.md`, `og-kimix-2027-v1.5.jpg`를 저장소 최상위에 업로드하고 Commit changes를 선택합니다. ZIP 자체를 업로드하거나 네 파일을 별도 하위 폴더에 넣지 마세요.
4. https://vercel.com/welcome?teamSlug=kimix 에 접속하고 팀 선택 메뉴에서 **kimix** 팀을 확인합니다. 해당 팀에서 프로젝트 생성 권한이 있어야 합니다.
5. Vercel Dashboard에서 Add New → Project를 선택합니다. GitHub 계정이 연동되지 않았다면 연결을 진행합니다.
6. 앞에서 만든 GitHub 저장소를 선택하고 Import를 누릅니다. 목록에 없다면 GitHub 연동 권한에 저장소가 포함되어 있는지 확인합니다.
7. 프로젝트 설정은 아래 표를 따릅니다. vercel.json이 설정을 지정하므로 특별한 수정이 필요하지 않습니다.

| Vercel 설정 | 입력값 |
|---|---|
| Team / Scope | kimix |
| Project Name | kimix-2027 (사용 가능한 이름) |
| Framework Preset | Other |
| Root Directory | 저장소 최상위 (./) |
| Build Command | Override 활성화 후 빈 값 |
| Install Command | Override 활성화 후 빈 값 |
| Output Directory | . |
| Environment Variables | 없음 |

8. Deploy를 클릭하고 성공할 때까지 기다립니다.
9. 프로젝트 화면 Domains에 표시된 실제 Production URL을 확인합니다. URL은 Vercel이 발급하며 프로젝트 이름과 사용 가능한 도메인에 따라 달라집니다.
10. 외부 참가자가 접속할 수 있는지 로그인하지 않은 브라우저의 시크릿 창에서 확인합니다. 인증 화면이 뜨면 프로젝트 Settings의 Deployment Protection 설정과 팀 정책을 확인합니다. 초안 공개 여부를 결정한 후 운영 주소에 맞게 권한을 설정합니다.

## 방법 B — Mac 터미널로 직접 배포 (GitHub 없이 가능)

Node.js와 npm이 설치되어 있어야 합니다. Finder에서 압축 푼 폴더를 찾은 다음 터미널에 `cd `를 입력하고 그 폴더를 끌어다 놓은 후 Enter를 누릅니다.

```bash
npx vercel@latest login
npx vercel@latest link --scope kimix
npx vercel@latest deploy --scope kimix
```

로그인 및 프로젝트 연결 질문이 나오면 팀 kimix를 선택하고 기존 프로젝트가 있다면 연결합니다. 첫 배포라면 새 프로젝트 kimix-2027을 생성하고 현재 디렉터리를 사용합니다. 프리뷰 주소에서 정상 표시되는 것을 확인한 뒤 운영 배포를 진행합니다.

```bash
npx vercel@latest deploy --prod --scope kimix
```

팀 권한이나 요금제 관련 확인 화면이 나오면 해당 조건을 검토한 후 진행하세요. 팀 이름과 다른 팀의 프로젝트로 잘못 배포하지 않도록 배포 대상도 확인하세요.

## 운영 배포 후 점검

- 메인 화면에서 태극 이미지가 보이고 회전하는지 확인
- KR/EN 언어 전환
- 10월 9일 및 10일 프로그램 탭
- 사전등록, 초록접수, 전시 참가 안내 대화창
- 캘린더 저장 (Google Calendar 링크와 ICS 다운로드)
- 코엑스 마곡 교통 안내 및 주소 복사
- 데스크톱과 스마트폰에서 확인
- 하단 v1.5 표기 확인

현재 참가등록, 초록접수, 전시 신청은 준비 상태 안내입니다. 실제 등록 접수, 결제, 개인정보 수집, 관리자 기능을 수행하는 서버 연동은 포함하지 않습니다. 일정 및 주최 측의 미확정 정보는 공개 전 확인하세요.

## 다음 버전 관리

v1.6 등의 새 버전에서는 기존 프로젝트의 index.html을 교체하고 버전 표기를 변경합니다. GitHub 연결 방식이라면 Production Branch(보통 main)에 커밋 시 Vercel에서 자동 배포하도록 구성할 수 있습니다. CLI 방식이라면 연결된 같은 프로젝트에서 운영 배포 명령을 다시 실행합니다. 이전 버전 ZIP 및 Git 커밋을 보관하세요.

## 공식 사용 설명서

- https://vercel.com/docs/git
- https://vercel.com/docs/builds/configure-a-build
- https://vercel.com/docs/project-configuration/vercel-json
- https://vercel.com/docs/cli/deploy
- https://vercel.com/docs/cli/global-options


## v1.5 업데이트 — 링크 미리보기 (Open Graph)

기존 Vercel 프로젝트를 계속 사용합니다. 기존 저장소의 프로젝트 루트에 이 ZIP의 파일을 덮어쓰고 커밋하면 됩니다. 새 프로젝트를 생성하거나 DNS를 변경할 필요는 없습니다.

- 공유 주소 및 canonical: https://kimix.kr/
- 공유 이미지: https://kimix.kr/og-kimix-2027-v1.5.jpg
- 공유 이미지 크기: 1200×630 픽셀 (JPEG)
- 배포 후 위 이미지 URL을 브라우저에서 열어 정상 응답을 확인하세요.
- 카카오톡에 이전 미리보기가 계속 나오면 https://developers.kakao.com/tool 에서 '카카오톡 URL 메타정보 관리'를 선택하고 kimix.kr URL의 캐시를 초기화한 뒤 새 메시지로 공유하세요.
- 링크 미리보기의 표시 방식과 갱신 시간은 서비스별로 다릅니다.
- 실제 Vercel 운영 배포가 완료되어야 공유 미리보기에서 이미지가 표시됩니다.
