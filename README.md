# 코리안 나잇 도장판

한국어와 베트남어로 다섯 부스를 안내합니다. 참가자는 휴대폰에서 도장판을 받고, 스태프는 체험을 마친 부스에 번호를 입력해 도장을 찍습니다.

## 공개 사이트 만들기

1. Cloudflare에 로그인한 뒤 [Workers & Pages](https://dash.cloudflare.com/?to=%2F%3Aaccount%2Fworkers-and-pages)에서 **Create application** → **GitHub**를 선택합니다. GitHub 연결 승인이 뜨면 **Only select repositories**에서 **Korean-night**를 골라 설치를 승인합니다.
2. **35eunlee/Korean-night**를 선택합니다. Worker 이름을 **korean-night-stamps**, 배포 브랜치를 **main**, **Deploy command**를 **npm run deploy**로 설정한 뒤 **Deploy**를 누릅니다. 이 명령에서 빌드도 실행하므로 **Build command**는 비워도 됩니다. 도장 기록 저장 공간은 배포할 때 생성됩니다.
3. 배포한 Worker의 **Settings** → **Variables and Secrets** → **Add**에서 유형을 **Secret**으로 선택합니다. 이름에 **STAFF_CODES**, 값에 스태프가 공통으로 쓸 **4~12자리 숫자**를 입력하고 **Deploy**를 누릅니다. 실제 번호는 Cloudflare에 입력하고 스태프에게만 전달합니다. 번호를 바꿀 때도 같은 메뉴에서 **STAFF_CODES**를 수정하고 **Deploy**를 누릅니다.
4. Worker의 **Overview**에서 **Visit**을 눌러 참가자 주소를 엽니다. 도장판 발급과 부스 도장 하나를 확인한 뒤 행사에 공유합니다. 주소 끝에 **/?lang=vi**를 붙이면 베트남어로, **/?lang=ko**를 붙이면 한국어로 열립니다.

부스마다 다른 번호를 쓸 때는 Secret 값에 JSON을 입력합니다. 키는 서울 옷방 `clothes`, 한글 키링 `hangul`, 얼쑤 놀이터 `games`, 말랑 공방 `slime`, 달콤한 붓 `cookies`입니다. 각 번호는 문자열로 입력합니다.

공개 사이트에서 참가자용 도장판을 새로 발급합니다. 도장판은 발급받은 주소와 브라우저에서 다시 열 수 있습니다.
