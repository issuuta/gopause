<div align="center">

<img src="docs/images/icon.png" width="96" alt="고퍼즈 아이콘">

# GoPause 고퍼즈

**공연할 때 GO 버튼 하나로 음악을 순서대로 트는 무료 프로그램 (윈도우 · 맥 베타)**

<a href="https://github.com/issuuta/gopause/releases/latest/download/GoPause-WIN-v1.27.0.zip"><img src="docs/images/download-button.png" width="480" alt="윈도우용 받기 v1.27.0"></a>

<a href="https://github.com/issuuta/gopause/releases/latest/download/GoPause-MAC-v1.27.0-beta.zip"><img src="docs/mac-images/download-button.png" width="480" alt="맥용 베타 받기 v1.27.0"></a>

1.27.0에는 다음 곡 소개를 듣고 시작하는 **오토큐**, 멘트로 시작하는 **트리거**, A4 **큐시트** 만들기, 곡마다 다른 소리 크기를 자동으로 맞추는 **음량 맞춤**이 더해졌습니다.

**아직 시험하지 못한 것:** 실제 윈도우 PC에서 1.27.0을 켜는 일, 실제 맥, 공연장과 실제 스피커는 시험하지 못했습니다. 맥용은 **베타**입니다. 맥용의 오토큐와 트리거가 말을 알아듣는지는 확인하지 못했고, 인텔 맥은 켜지는 것까지만 보았습니다. 공연에 쓰기 전에 꼭 쓰실 컴퓨터로 먼저 시험해 주십시오.

### 그림 설명서 PDF: [윈도우용](docs/GoPause-MANUAL-v1.27.0.pdf) · [맥용 베타 (1.23.0 기준)](docs/GoPause-MANUAL-MAC-v1.23.0.pdf)

맥용 1.27.0에 더해진 기능은 윈도우용 설명서의 그림과 같습니다.

**컴퓨터에서 쓰는 프로그램입니다.** 휴대폰으로 보고 계시면 이 주소를 컴퓨터로 보내서 열어 주십시오.

<img src="docs/images/main.png" width="900" alt="공연 모드 화면. 왼쪽은 순서대로 놓인 곡, 오른쪽은 메모, 아래는 GO, PAUSE, STOP 버튼">

</div>

## 이런 분께 맞습니다

공연, 행사, 예배, 버스킹에서 음악을 틀어야 하는 분을 위해 만들었습니다. 맥에는 QLab이 있는데 윈도우에서는 마음에 드는 것을 찾지 못해서 직접 만들었습니다.

- **곡을 순서대로 놓고** 공연 때는 GO만 누릅니다.
- **음악을 부드럽게 줄이는 순서**를 미리 넣어 둘 수 있습니다.
- **정해 둔 멘트가 들리면 다음 곡이 시작**되게 할 수 있습니다.
- **곡마다 다른 소리 크기**를 자동으로 비슷하게 맞춥니다.
- **"가수가 손을 들면 GO" 같은 메모**가 공연 화면에 크게 보입니다.
- 회원가입, 광고, 결제가 없습니다.

## 준비물

1. **윈도우 10·11 (64비트)** 또는 **macOS 12 이상** (맥용 베타, 애플 실리콘과 인텔 모두) 컴퓨터
2. **공연에 쓸 음악 파일**: MP3, WAV, M4A, AAC, OGG, FLAC, OPUS. WMA는 넣으면 WAV로 바꿔 줍니다.

처음 열면 예시 소리가 들어 있어서, 음악 파일이 없어도 바로 눌러 볼 수 있습니다.

## 따라 하기

**맥은** 1~3번 대신 [맥에서 처음 열기](#맥에서-처음-열기)를 보고, 4번부터 똑같이 합니다.

### 1. 내려받기

맨 위의 초록색 **윈도우용 받기**를 누릅니다. 브라우저가 드문 파일이라고 물으면 **유지**를 고릅니다.

<img src="docs/images/step1-download.png" width="820" alt="1. 받기 버튼 누르기, 2. 다운로드 폴더 열기">

### 2. 압축 풀고 열기

받은 ZIP 파일을 마우스 오른쪽 버튼으로 눌러 **압축 풀기**를 하고, 풀린 폴더에서 **GoPause_v1.27.0.exe**를 더블클릭합니다. 설치 과정은 따로 없습니다.

<img src="docs/images/step2-unzip.png" width="820" alt="1. 오른쪽 버튼으로 압축 풀기, 2. 풀린 폴더에서 앱 더블클릭">

### 3. 처음 한 번, 윈도우 경고 지나가기

"Windows의 PC 보호" 파란 창이 뜨면 **추가 정보**, **실행**을 차례로 누릅니다.

<img src="docs/images/step3-warning.png" width="820" alt="1. 추가 정보 누르기, 2. 실행 누르기">

> **경고가 뜨는 이유:** 개인이 만든 무료 앱이라 유료 개발자 인증서로 서명하지 않았습니다. 그래서 윈도우가 누가 만들었는지 확인할 수 없다고 알려 주는 것입니다. 소스 코드는 이 페이지에 모두 공개되어 있습니다. 꼭 이 페이지에서 받은 파일만 여시고, 걱정되면 열지 않으셔도 됩니다.

### 맥에서 처음 열기

1. **맥용 베타 받기**로 받은 `GoPause-MAC-v1.27.0-beta.zip`을 더블클릭해 압축을 풀고(사파리는 받으면서 풀어 놓기도 합니다), **GoPause**를 **응용 프로그램**(Applications) 폴더로 끌어다 놓습니다. 예전 버전이 있으면 **대치**를 누릅니다.

<img src="docs/mac-images/step2-install.png" width="820" alt="1. GoPause를 Applications로 끌어다 놓기, 2. 응용 프로그램에서 열기">

2. 응용 프로그램 폴더에서 GoPause를 한 번 열고, 안내 창에서 **완료**를 누릅니다. **휴지통으로 이동**이 파란색으로 먼저 보여도 누르지 마십시오.
3. **시스템 설정 > 개인정보 보호 및 보안**을 열고, 아래로 내려 **그래도 열기**를 누릅니다. 이 버튼은 앱을 열어 본 뒤 약 1시간 동안만 보입니다.
4. 다시 묻는 창에서 **그래도 열기**(또는 **열기**)를 누르고 맥 로그인 암호를 입력합니다.

<img src="docs/mac-images/step3-first.png" width="820" alt="1. 완료 누르기, 2. 설정에서 그래도 열기">

다음부터는 더블클릭으로 바로 열립니다. 이 순서는 [애플 공식 안내](https://support.apple.com/ko-kr/guide/mac-help/mh40616/mac)와 같습니다. 맥의 보안 기능을 끌 필요는 없습니다.

### 4. 곡 넣기

1. **전체 비우기**를 두 번 눌러 예시를 지웁니다.
2. **오디오 파일 추가**를 눌러 곡을 고르거나, 파일을 창 안으로 끌어다 놓습니다. 여러 곡을 한꺼번에 넣어도 됩니다.

<img src="docs/images/step4-add.png" width="820" alt="1. 전체 비우기, 2. 오디오 파일 추가">

순서를 바꾸려면 **드래그로 순서 변경**을 누르고 줄을 끌어 옮깁니다. 다 옮긴 뒤에는 한 번 더 눌러 끕니다.

### 5. 줄이는 순서와 메모 넣기

곡 하나하나, 그리고 "음악 줄이기" 같은 동작 하나하나를 **큐**라고 부릅니다. GO를 누를 때마다 큐가 하나씩 실행됩니다.

<img src="docs/images/step5-edit.png" width="820" alt="1. 큐 추가, 2. 고른 큐의 설정, 3. 메모">

1. 목록 맨 아래 **+ 큐 추가**에서 **페이드**를 고르면 음악을 서서히 줄이는 큐가 생깁니다.
2. 큐를 누르면 오른쪽에서 볼륨, 반복, 페이드 인을 바꿀 수 있습니다. 페이드 큐에서는 어떤 곡을 몇 초 동안 줄일지 고릅니다.
3. **메모** 칸에 적은 글은 공연 모드에서 크게 보입니다.

### 6. 공연 모드에서 GO 누르기

공연 때는 **GO** 버튼이나 키보드 **스페이스바**만 누르면 됩니다.

<img src="docs/images/step6-show.png" width="820" alt="1. 공연 모드, 2. GO 버튼, 3. 지금 곡과 다음 큐, 4. 메모">

1. **공연**을 누르면 공연 화면이 됩니다. 고칠 때는 옆의 **편집**을 누릅니다.
2. **GO**를 누를 때마다 다음 큐가 시작됩니다.
3. 지금 나오는 곡(재생 중)과 GO를 누르면 나올 곡(스탠바이)이 보입니다.
4. 두 큐의 메모가 크게 보입니다.

> 공연에 쓰기 전에 꼭 그 PC와 스피커로 리허설을 해 주십시오. 소리가 나갈 장치는 **출력**에서 고를 수 있습니다.

### 7. 공연 이름으로 저장하기

**라이브러리**를 열고 이름을 적은 뒤 **현재 큐 목록 저장**을 누릅니다. 다음에 같은 공연을 하면 여기서 바로 불러옵니다.

<img src="docs/images/step7-library.png" width="820" alt="라이브러리에서 공연 이름을 적고 저장하는 화면">

### 8. 정해 둔 멘트로 다음 곡 시작하기: 트리거

사회자가 "다음 곡은 봄날입니다"라고 말하면 곡이 자동으로 시작되게 하는 큐가 **트리거**입니다. 맥용 베타에도 들어 있지만, 맥에서 말을 알아듣는지는 아직 확인하지 못했습니다.

<img src="docs/images/step8-trigger.png" width="820" alt="1. 트리거 추가, 2. 들을 멘트 적기, 3. 멘트 시험">

1. 시작할 곡 **바로 앞**에 **트리거**를 넣습니다. 앞 큐를 누른 뒤 아래쪽 **트리거**를 누르면 그 뒤에 들어갑니다.
2. **들을 멘트**에 실제로 할 말을 한글로 적습니다. 한 줄에 하나씩 여러 개를 적으면 그중 하나만 들려도 시작합니다.
3. **멘트 시험**을 누르고 말해 봅니다. 시험 중에는 곡이 시작되지 않습니다.

<img src="docs/images/step8-listen.png" width="820" alt="공연 모드에서 멘트를 듣는 화면. GO 버튼 위에 듣는 중 표시와 듣기 끄기 버튼이 보임">

공연 모드에서 트리거가 스탠바이가 되면 GO 버튼 위에 **듣는 중**이라고 나옵니다. 위 그림에서 1은 듣는 멘트와 들은 말, 2는 바로 시작하는 GO, 3은 듣기 끄기입니다.

- **언제든 GO가 먼저입니다.** GO를 누르면 멘트를 기다리지 않고 바로 다음 곡을 시작합니다.
- **끄기:** **듣기 끄기**나 키보드 **T**를 누릅니다. 듣는 중에 **STOP**을 눌러도 꺼집니다. 다시 켤 때까지 꺼져 있습니다.
- **앞 곡이 나오는 동안에는 듣지 않습니다.** 노랫소리에 잘못 시작하는 일을 막기 위해서입니다. 배경 음악을 깔고 멘트를 할 때는 **듣기 시작**을 "차례가 오면 바로"로 바꿉니다.
- **두 번 시작되지 않습니다.** 멘트로 시작한 뒤 1.5초 동안은 GO를 눌러도 다음 큐로 넘어가지 않습니다.
- **멘트 고르기:** 다섯 글자가 넘고, 그 전에는 하지 않을 말이 좋습니다. "신랑 입장"과 "신부 입장"처럼 짧은 말은 놓치거나 서로 헷갈리기 쉬우니 "신부가 입장하겠습니다"처럼 길게 정합니다. "봄날입니다"와 "봄비입니다"처럼 한두 글자만 다른 말은 구별하지 못할 수 있습니다.
- **한국어만 알아듣습니다.** 영어 제목은 "렛 잇 비"처럼 소리 나는 대로 적습니다.

> 멘트를 놓칠 수 있습니다. 공연 때는 꼭 GO를 누를 사람이 화면을 함께 보고 있어야 합니다. 쓰실 마이크로 그 자리에서 먼저 시험해 주십시오.

### 9. 다음 곡 소개를 듣고 시작하기: 오토큐

**오토큐**를 켜면 앱이 다음 곡을 미리 알고 있다가, 진행자가 그 곡을 소개하고 말을 멈출 때 시작합니다. 멘트를 미리 정하지 않아도 됩니다. 맥용 베타에도 들어 있지만, 맥에서 말을 알아듣는지는 아직 확인하지 못했습니다.

<img src="docs/images/step9-auto.png" width="820" alt="1. 오토큐 켜기, 2. 함께 들을 말 적기, 3. 오토큐 시험">

1. 아래쪽 **오토큐**를 누릅니다. 까맣게 바뀌면 켜진 것입니다.
2. 곡을 누르고 **함께 들을 말**에 가수, 순서 이름, 다르게 부르는 이름을 적습니다. 비워 두면 큐 이름만으로 알아듣습니다.
3. **오토큐 시험**을 누르고 진행자처럼 말해 봅니다. 시험 중에는 곡이 시작되지 않습니다.

<img src="docs/images/step9-listen.png" width="820" alt="공연 모드에서 다음 곡 소개를 듣고 초록색으로 바뀐 화면">

공연 모드에서 1에 들은 말과 판단이 나옵니다. 소개로 들으면 초록색이 되고, 말이 멈추면 시작합니다. 2의 GO는 언제든 바로 됩니다. 3으로 듣기를 끕니다.

| 진행자의 말 | 오토큐 |
|---|---|
| "이어서 들으실 곡은 벚꽃 엔딩입니다" | 말이 멈추면 시작합니다 |
| "그럼 다음 순서, 큰 박수로 맞아 주십시오" | 조금 더 기다렸다가 시작합니다 |
| "벚꽃 엔딩 하면 생각나는 사람이 있어요" | 시작하지 않습니다 |
| "이따가 봄날도 들려드릴 거예요" | 시작하지 않습니다 |
| "다음 곡은, 어, 잠시만요" | 시작하지 않습니다 |

- **잘못 시작했을 때:** 15초 안에 **Esc**나 **STOP**을 누르면 곡이 멈추고 그 곡이 다시 스탠바이로 돌아갑니다. 듣기는 꺼지고, **T**를 누르면 다시 듣습니다.
- **확실하지 않으면** 시작하지 않고 GO를 기다립니다. **설정**의 **오토큐 정도**를 "신중하게"로 바꾸면 더 확실할 때만, 더 오래 기다렸다가 시작합니다.
- **곡이 나오는 동안에는 듣지 않습니다.** 다만 **반복**으로 틀어 둔 곡은 배경 음악으로 보고, 나오는 중에도 듣습니다.
- **준비 시간이 필요한 순서**는 큐의 **시작 전 대기(초)**에 시간을 적거나 **오토큐로 시작하지 않음**에 표시합니다.
- **영어 제목**은 자주 쓰는 낱말이면 알아듣습니다. 이름에 한글이 없으면 함께 들을 말에 "어 싸우전드 이어스"처럼 들리는 대로 적습니다.
- **트리거와 함께** 쓸 수 있습니다. 트리거가 스탠바이일 때는 정해 둔 멘트만 듣습니다.

> 오토큐는 놓치거나 잘못 시작할 수 있습니다. 공연 때는 꼭 GO와 STOP을 누를 사람이 화면을 함께 보고 있어야 합니다.

### 10. 큐시트 만들기

지금 큐 목록으로 **큐시트**를 자동으로 만들어 A4 PDF로 저장합니다. 스태프에게 나누어 주거나, 적어 가며 볼 수 있습니다.

편집 모드 아래쪽 **큐시트**를 누르면 번호, 시각, 길이, 순서, 메모, 시작 신호, 음향 설정이 채워진 큐시트가 보입니다.

<img src="docs/images/step10-sheet.png" width="820" alt="1. 행사 정보 적기, 2. 종이와 내용 고르기, 3. 예정 시간 적기, 4. A4 PDF로 저장">

1. 행사 이름, 날짜, 시작 시각, 장소를 적습니다. 관객 입장 음악이 먼저 나온다면 **이 시각에 시작할 큐**에서 공연을 여는 큐를 고릅니다.
2. 내용과 A4 방향, 글자 크기, 손으로 적을 칸(조명, 영상, 무대, 비고)을 고릅니다.
3. 멘트나 배경 음악처럼 앱이 길이를 알 수 없는 순서는 **예정 시간**에 "3:20"처럼 분:초로 적습니다. 뒤의 시각이 함께 맞춰집니다.
4. **A4 PDF로 저장**을 누르면 다운로드 폴더에 저장됩니다. **파일 열기**로 바로 열어 인쇄합니다.

- **모든 큐**는 음향 담당용, **순서만**은 곡과 메모만 남긴 스태프와 출연자용입니다.
- 시각은 앞 순서의 길이를 더한 예상입니다. 곡이 나오는 도중에 GO로 누르는 페이드와 정지는 시각을 비워 둡니다.
- 적은 내용은 **라이브러리**에 저장할 때 큐 목록과 함께 저장됩니다.

### 11. 곡마다 다른 소리 크기 맞추기

MR은 만든 곳마다 소리 크기가 달라서, 그대로 틀면 어떤 곡은 크고 어떤 곡은 작습니다. **음량 맞춤**을 켜면 곡마다 크기를 재어 비슷하게 맞춰서 틉니다.

<img src="docs/images/step11-level.png" width="820" alt="1. 자동으로 맞추기 켜기, 2. 맞출 크기 고르기, 3. 자동 값과 직접 조절, 4. 들어 보기">

1. 편집 모드 아래쪽 **음량 맞춤**을 누르고 **곡마다 다른 소리 크기 자동으로 맞추기**를 켭니다. 나중에 넣는 곡도 자동으로 재어 맞춥니다.
2. **맞출 크기**는 보통으로 두면 됩니다. 전체가 작아지면 스피커나 믹서에서 올립니다.
3. **자동**은 앱이 정한 값입니다. 더 크거나 작게 하고 싶은 곡은 **직접 조절(dB)**에 적으면 자동 값에 더해집니다. **맞추기** 표시를 끄면 그 곡은 원래 크기로 나옵니다.
4. **듣기**를 누르면 그 곡에서 소리가 큰 대목을 6초 들어 봅니다.

- **원본 파일은 바꾸지 않습니다.** 끄면 바로 원래 크기로 돌아갑니다.
- 조용한 곡은 소리가 찢어지지 않는 데까지만 올립니다. 그래서 모자라는 곡은 목록에 몇 dB 작은지 알려 줍니다.
- 예전에 직접 조절해 둔 볼륨이 있으면 알려 주고, 한 번에 0으로 돌릴 수 있습니다.
- 페이드와 볼륨 곡선은 맞춘 크기를 기준으로 그대로 움직입니다.
- 소리는 내 컴퓨터 안에서만 잽니다. 45분이 넘는 파일은 재지 않습니다.

## 버튼과 단축키

| 버튼 | 키보드 | 하는 일 |
|---|---|---|
| **GO** | 스페이스바 | 스탠바이에 있는 큐를 시작하고 다음 큐로 넘어갑니다 |
| **PAUSE** | P | 잠깐 멈추고, 다시 누르면 이어집니다 |
| **STOP** | Esc | 한 번 누르면 서서히, 두 번 누르면 바로 모두 멈춥니다 |
| 큐 고르기 | ↑ ↓ | 다음에 시작할 큐를 바꿉니다 |
| 듣기 끄기 | T | 오토큐와 트리거의 듣기를 끄고 켭니다 |

## 큐 종류

| 큐 | 쓰는 때 |
|---|---|
| **오디오** | 곡을 틀 때. 반복, 페이드 인, 시작과 끝 위치, 속도, 구간별 볼륨 곡선을 정할 수 있습니다 |
| **페이드** | 재생 중인 곡의 볼륨을 서서히 바꾸거나 줄이면서 끝낼 때 |
| **정지** | 고른 곡이나 전체를 멈출 때 |
| **대기** | 정한 시간만큼 기다렸다가 다음 큐로 이어 갈 때 |
| **트리거** | 정해 둔 멘트가 들리면 다음 큐를 시작할 때 |
| **메모** | 소리 없이 순서만 적어 둘 때 |
| **섹션** | 1부, 2부처럼 목록을 나눌 때 |

## 안 될 때

- **소리가 나지 않을 때:** 아래쪽 **출력**에서 스피커나 오디오 장치를 고르고, **마스터** 볼륨과 윈도우 볼륨을 확인합니다.
- **스페이스바가 듣지 않을 때:** 글자를 적는 칸이 선택되어 있을 수 있습니다. 빈 곳을 한 번 누른 뒤 다시 해 보십시오.
- **창 대신 브라우저가 열릴 때:** PC에 WebView2가 없는 경우입니다. [마이크로소프트 공식 페이지](https://developer.microsoft.com/en-us/microsoft-edge/webview2/)에서 받아 설치한 뒤 다시 엽니다.
- **오토큐나 트리거가 듣지 못할 때:** **설정**의 "멘트를 들을 마이크"를 확인합니다. 윈도우 **설정 > 개인 정보 및 보안 > 마이크**에서 데스크톱 앱의 마이크 사용이 켜져 있어야 합니다. 맥은 **시스템 설정 > 개인정보 보호 및 보안 > 마이크**에서 GoPause를 켭니다.
- **블루투스 헤드셋 소리가 나빠질 때:** 많은 블루투스 헤드셋은 마이크를 켜면 듣는 소리의 품질이 떨어집니다. 오토큐와 트리거에는 다른 마이크를 고릅니다.
- **WMA가 들어가지 않을 때:** 윈도우 N 에디션은 "미디어 기능 팩"이 필요합니다. MP3나 WAV로 바꿔 넣어도 됩니다.

문의나 오류는 위쪽 **Issues**에 남겨 주십시오. 맨 아래 상태줄에 보이는 버전 번호를 함께 적어 주시면 찾기 쉽습니다.

## 알아 두실 점

- **곡이 저장되는 곳:** 넣은 곡은 내 컴퓨터의 `음악\GoPause\라이브러리`(맥은 `음악/GoPause/라이브러리`) 폴더에 복사됩니다. 원래 파일은 그대로 있고, 곡이나 목록을 인터넷으로 보내지 않습니다.
- **마이크를 여는 때:** 두 가지 때에 마이크를 엽니다.
  1. **켤 때 잠깐 (윈도우용만):** 윈도우가 스피커 이름을 알려 줄 때 마이크 권한을 요구해서, 아주 잠깐 열었다가 바로 닫습니다.
  2. **오토큐나 트리거를 쓸 때:** 공연 모드에서 오토큐가 켜져 있거나 트리거가 스탠바이인 동안과 시험 단추를 누른 동안 엽니다. 둘 다 쓰지 않으면 열지 않습니다. 맥은 마이크를 처음 쓸 때 허락을 묻습니다.
- **마이크 소리의 처리:** 앱 안에 든 작은 AI가 내 컴퓨터 안에서만 알아듣고 판단합니다. 소리나 알아들은 글을 파일로 저장하지 않고, 인터넷으로 보내지 않습니다. 인터넷이 없어도 됩니다.
- **새 버전 알림:** 켤 때 한 번 이 페이지에서 최신 버전 번호만 확인하고, 새 버전이 있으면 편집 모드 맨 아래에 알려 줍니다. 스스로 바뀌지 않습니다. 인터넷이 없어도 평소처럼 켜집니다.
- **언어:** 한국어와 영어가 있습니다. 오른쪽 아래 **설정**에서 바꿉니다.
- **오토큐를 시험한 것:** 만든 음성으로 읽은 진행자 대본 184편을 썼습니다. 결혼식, 콘서트, 교회, 학교 행사 등이고, 개발에 쓴 대본과는 따로 쓴 것입니다.
  - 조용할 때 시작해야 할 91번 중 80번을 알맞게 시작했고 10번은 놓쳤습니다. 시작하면 안 되는 대본 93편 중 8편에서 잘못 시작했습니다.
  - 울림과 잡음을 섞으면 76번 맞고 4편에서 잘못 시작했습니다. 울림이 큰 곳에서는 67번 맞고 6편에서 잘못 시작했습니다.
  - 같은 대본에서 제목이 들리면 바로 시작하는 트리거는 31번 맞고 37편에서 잘못 시작했습니다.
  - 말이 끝나고 시작하기까지 보통 1.1초에서 1.6초였습니다.
  - 실제 진행자의 목소리, 공연장, 실제 윈도우 PC에서 1.27.0을 켠 시험은 아직 하지 못했습니다.
- **트리거를 시험한 것:** 트리거는 윈도우 창과 같은 크롬 엔진 화면에서, 마이크 대신 소리 파일을 넣어 시험했습니다.
  - 만든 음성 멘트 200번에 울림, 음악, 소음을 섞었을 때 192~198번 알아들었습니다. 말이 끝나고 곡이 시작되기까지 보통 0.3초, 열에 아홉은 0.6초 안이었습니다.
  - 사람이 글을 읽은 녹음에서는 조용할 때 200번 중 193번, 음악과 울림을 섞었을 때 60번 중 52번 알아들었습니다.
  - 노래, 웅성거림, 음악 위의 말 2.4시간을 들려주고 멘트 220개와 견주었을 때 잘못 시작할 만한 일은 없었습니다. 한국어 노래로는 시험하지 못했습니다.
  - 공연장에서는 아직 시험하지 못했습니다. 다른 기능은 1.23.0 때 GitHub의 윈도우 컴퓨터에서 시험했고, 실제 스피커 소리는 들어 보지 못했습니다.
- **음량 맞춤을 시험한 것:** 크기를 재는 값이 ffmpeg의 표준 측정(ITU-R BS.1770)과 0.1dB 안에서 같았습니다. 서로 다른 음악 60곡에서 -21부터 -6 LUFS까지 벌어졌던 크기가 맞춘 뒤 55곡은 1dB 안으로 모였고, 8곡은 소리가 찢어지지 않게 덜 올렸습니다. 사람 귀와 실제 스피커로는 아직 들어 보지 못했습니다.
- **큐시트를 시험한 것:** 곡 300개와 긴 메모가 든 목록까지, PDF에 빠진 줄이 없는지, 글자가 여백 밖으로 나가지 않는지, 이어진 큐의 시각이 실제로 시작하는 때와 맞는지 크롬 엔진 화면에서 시험했습니다. 실제 윈도우의 저장과 실제 프린터는 아직 시험하지 못했습니다.
- **맥용 베타에서 시험한 것:** GitHub의 애플 실리콘 가상 맥(macOS 15)에서 재생, 페이드, 단축키 같은 기본 기능 59가지와 음량 맞춤, 큐시트 PDF 저장이 되는 것을 보았습니다.
- **맥용 베타에서 확인하지 못한 것:** 오토큐와 트리거가 마이크로 말을 알아듣는 일은 가상 맥에서 두 번 시험했지만 확인하지 못했습니다. 인텔 맥은 앱이 켜지는 것까지만 보았습니다. 실제 맥, 실제 스피커, 다른 macOS 버전에서는 아직 시험하지 못했습니다. 공연에 쓰기 전에 꼭 쓰실 맥으로 먼저 들어 보십시오.

[XR18 무선 믹서 컨트롤러 앱](https://github.com/issuuta/smc-x18-bridge)을 쓰시면 컨트롤러의 재생 버튼으로 고퍼즈를 조작할 수 있습니다. 윈도우용과 맥용 베타 모두 됩니다. 맥용 두 앱을 함께 켠 시험은 가상 맥에서만 했습니다.

---

## 개발자용

- **구조:** 화면은 `web-source.html` 한 파일이고, Go로 만든 exe가 이 화면을 WebView2 창에 띄웁니다. 곡 폴더를 다루는 작은 서버는 `127.0.0.1:47831`에서만 열려서 다른 기기에서는 접속할 수 없습니다.
- **직접 만들기:** 리눅스(또는 WSL)에 Go 1.24 이상, Python 3, LLVM(`llvm-rc`, `llvm-cvtres`), git을 깔고 `./get-deps.sh`와 `./build.sh`를 차례로 실행합니다.
- **맥용:** 같은 `web-source.html`과 Go 서버를 Electron 창에 담았습니다. 리눅스에서 `mac/package.sh`로 묶고 `mac/zip.sh`로 임시 서명과 ZIP을 만듭니다. 맥에서는 `mac/finish.sh`로 dmg를 만들 수 있습니다. WMA 변환기는 `mac/build-wma2wav.sh`로 만든 ffmpeg 최소판입니다.
- **영어 문구:** `i18n_en.py`에 넣고 `python3 i18n_apply.py`를 실행하면 화면 파일에 들어갑니다.
- **트리거:** `trigger/`에 있습니다. 마이크 소리를 멜 필터로 바꾸고, 스트리밍 Zipformer 모델 [ko-kws-zipformer-tiny](https://huggingface.co/kairess/ko-kws-zipformer-tiny)(9.3MB, Apache-2.0)를 [ONNX Runtime Web](https://github.com/microsoft/onnxruntime)(MIT)으로 돌립니다. 알아들은 글과 멘트를 자모로 견주어 비슷한 정도가 정한 값(보통 75%)을 넘으면 시작합니다. 모델과 실행기는 `./get-trigger.sh`로 받고, 받은 파일이 맞는지 해시로 확인합니다.
- **오토큐:** 트리거와 같은 모델로 받아쓴 말을 멈춤마다 끊고, 큐 이름과 소리가 비슷한 곳에 다음, 지난, 나중 큐 표시를 답니다(`trigger/cue.js`). 그 글을 문맥 AI(`app/trigger/ctx.int8.onnx.gz`, 푼 크기 14.6MB)가 읽어 "지금 시작할 말"인지 0에서 1로 답하고, 멈춤 길이와 함께 시작을 정합니다(`trigger/auto.js`). 문맥 AI는 [KoELECTRA-small-v3](https://github.com/monologg/KoELECTRA)(Apache-2.0)를 이 앱을 위해 AI로 쓴 진행자 대본으로 더 학습한 것입니다.
- **음량 맞춤:** `loud/loud.js`가 ITU-R BS.1770-4 방식으로 크기(LUFS)와 표본 사이 봉우리(dBTP)를 재고, 보통 -18 LUFS에 맞춥니다. 올릴 때는 봉우리가 -1dBTP를 넘지 않게 합니다. 0.1초마다의 값을 저장해 두어 다시 재지 않습니다.
- **큐시트:** `sheet/`에 있습니다. 큐 목록으로 예정 시각을 셈하고(`plan.js`), 쪽을 나누어(`sheet.js`) 같은 그리기 목록으로 미리 보기와 PDF(`pdf.js`)를 만듭니다. PDF에는 쓴 글자의 모양만 넣습니다. 글꼴은 [Pretendard](https://github.com/orioncactus/pretendard)와 [Noto Sans](https://fonts.google.com/noto)의 한자(모두 SIL OFL 1.1)이고 `./get-sheet-fonts.sh`로 받습니다.
- **쓰는 라이브러리:** go-webview2, go-winloader, golang.org/x/sys, onnxruntime-web. 자세한 고지는 [`THIRD-PARTY-NOTICES.txt`](THIRD-PARTY-NOTICES.txt)에, 맥용은 [`mac/THIRD-PARTY-NOTICES-MAC.txt`](mac/THIRD-PARTY-NOTICES-MAC.txt)에 있습니다.

Claude와 함께 만들었습니다.

## English

GoPause is a free cue-based music player for live shows on Windows, with a macOS beta. Put your tracks in order, then press one GO button (or the space bar) during the show.

- Auto Go (Korean speech only): listens for the host introducing the next song and starts it when they pause
- Trigger cues (Korean speech only): the next cue starts when GoPause hears a line you set. Recognition runs on your computer, offline
- Audio, fade, stop, wait, trigger, memo and section cues, with loops, fade-ins, trims, speed and per-track volume curves
- Volume matching: measures each track (ITU-R BS.1770) and evens out the loudness on playback, without changing your files
- Cue sheets: builds a printable A4 PDF from your cue list, with clock times, start signals, sound settings and blank columns for lights, video and stage
- A dark show mode with large notes for the current and next cue, and an edit mode for setup
- Output device selection, saved events and a local song library
- Korean and English interface. Switch it in Settings.
- Checks this repository once at launch and shows a small notice when a newer release exists. It never updates itself.

Windows 10/11 (64-bit) or macOS 12 or later (Apple silicon and Intel). Your songs stay on your computer. On Windows, the app briefly opens the microphone at launch because Windows only reveals speaker names that way. On both systems it opens the microphone while Auto Go or a trigger cue is listening in Show mode, or while you test a line. Audio is processed on your computer, never saved and never sent anywhere. The build is not code-signed, so Windows shows a warning the first time you open it. On a Mac, unzip the download, drag GoPause into Applications, open it once and click Done, then go to System Settings > Privacy & Security and click Open Anyway. Version 1.27.0 has not yet been tested on a physical Windows PC, in a venue or with real speakers. The macOS version is a beta: playback, fades, volume matching and cue sheets were tested on a virtual Apple silicon Mac running macOS 15, but we could not confirm that Auto Go and trigger cues hear speech on a Mac, and on Intel we only confirmed that the app opens. Please rehearse on your own setup first.

## 라이선스 · License

[MIT](LICENSE) © 2026 issuuta. 누구나 쓰고 고치고 나눌 수 있습니다. 문제가 생겨도 만든 사람은 책임지지 않습니다.

QLab은 Figure 53의 상표이고, 고퍼즈는 그 회사와 관계없는 개인 프로젝트입니다. GoPause is not affiliated with or endorsed by Figure 53.

고퍼즈의 "오토큐"는 다음 큐를 시작하는 기능의 이름입니다. 프롬프터 제품 Autocue와 그 회사와는 관계가 없습니다. The "오토큐" (Auto Go) feature is not related to Autocue teleprompter products or their maker.
