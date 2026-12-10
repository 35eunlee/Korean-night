# 코리안 나잇 도장판

한국어와 베트남어 화면을 제공합니다. 행사 안내에는 공개 사이트 주소 뒤에 `/?lang=vi`를 붙인 링크를 공유할 수 있습니다.

## GitHub와 Cloudflare Workers 연결

1. 이 폴더를 코리안 나잇용 GitHub 저장소에 올립니다.
2. Cloudflare에 이름이 `korean-night-stamps`인 D1 데이터베이스를 만듭니다. 생성된 ID를 `wrangler.jsonc`의 `REPLACE_WITH_D1_DATABASE_ID`에 넣습니다.
3. 연결할 Cloudflare 계정에서 Wrangler에 로그인한 뒤, 최초 배포 전에 `npx wrangler d1 migrations apply korean-night-stamps --remote`로 데이터베이스를 초기화합니다.
4. Workers & Pages에서 GitHub 저장소를 연결합니다. Worker 이름은 `korean-night-stamps`, 빌드 명령은 `npm run build`, 배포 명령은 `npx wrangler deploy`입니다. 이후 연결된 브랜치의 변경은 Workers Builds로 배포할 수 있습니다.
5. Worker 런타임 시크릿에 `STAFF_CODES`를 설정합니다. 공통 코드를 쓸 경우 JSON의 `all`에 새 숫자 코드(6~12자리)를 문자열로 넣습니다. 실제 코드는 저장소에 올리지 않습니다. 부스별 코드는 `clothes`, `hangul`, `games`, `slime`, `cookies`로 지정할 수 있습니다.
6. Cloudflare가 부여한 공개 주소에서 도장판을 만들고, 스태프 번호로 도장을 한 번 찍어 확인합니다.

새 배포에는 별도 데이터베이스를 사용합니다. 참가자 도장판을 가리키는 키는 발급 당시의 사이트와 브라우저에 저장되므로, 참가자에게 배포할 최종 주소에서 도장판을 발급해야 합니다.
