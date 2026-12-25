# 모바일앱개발 실습 | Album Lab

[강의 교재](https://zeusk302-png.github.io/mobile-app-lab/)　[강사용 발표 화면](https://zeusk302-png.github.io/mobile-app-lab/present.html)

1월 11~15일, 저녁 6시부터 10시까지 Kotlin과 Jetpack Compose로 음반 등록 앱을 고칩니다. 웹 교재에서 일차별 수업과 발표 화면을 열 수 있습니다.

첫 화면에서 **파란 오후**와 금액 **999**를 찾으세요. 한 번에 하나씩 금액을 바꾸고 **등록**을 누르세요. 이 앱은 가격을 검사하고 안내 문구만 보여 줍니다. 실제 음반을 저장하거나 판매하지 않습니다.

## 강의 교재와 발표 자료

20개 교시에 각각 동작 원리를 설명하는 Three.js 그림이 있습니다. 해당 그림이 화면에 보이면 자동으로 재생됩니다. 학생은 강의를 보면서 Android Studio와 실습용 앱만 사용하면 됩니다.

- [정수와 문자열의 덧셈](https://zeusk302-png.github.io/mobile-app-lab/#principle-5)
- [함수 호출과 반환값](https://zeusk302-png.github.io/mobile-app-lab/#syntax-7)
- [등록 버튼과 상태 변화 발표 화면](https://zeusk302-png.github.io/mobile-app-lab/present.html?day=3#visual-11)

발표 자료는 한 교시 세 장씩 총 60장입니다. 화살표 키로 이동하고 M으로 목차를 엽니다. 동작 줄이기 설정을 켜거나 WebGL 2를 쓸 수 없는 환경에서는 정지 그림과 단계별 설명을 함께 볼 수 있습니다.

## 처음 열 때

1. Android Studio의 Clone Repository 또는 Get from VCS에서 `https://github.com/zeusk302-png/mobile-app-lab.git`을 복제합니다. Windows에서는 `C:\Lab\AlbumLab`처럼 짧은 영문 경로를 권장합니다.
2. 이미 복제한 폴더를 다시 열 때는 Android Studio의 **Open**에서 `settings.gradle.kts`가 들어 있는 **AlbumLab** 폴더를 엽니다. 한 단계 아래의 `app`만 열면 빌드 설정을 찾을 수 없습니다.
3. 첫 동기화가 끝나면 실행 대상에서 **app**과 강사가 준비한 가상 기기 또는 실습용 안드로이드 기기를 선택합니다. 초록색 **Run ▶**을 누릅니다.
4. **판매 가격(원)**의 999를 지우고 1000을 입력한 다음 **등록**을 누르세요. 안내가 말하는 최저가와 앱의 판정이 어긋나는지 확인합니다.
5. 다음 금액을 입력하면 이전 결과가 사라집니다. **등록**을 다시 누르세요. 결과가 키보드에 가리면 뒤로 가기로 키보드를 내리거나 화면을 위로 밀어 보세요.

## 고칠 파일은 한 개입니다

`app/src/main/java/kr/albumlab/AlbumScreen.kt`

Android Studio의 프로젝트 창에서 **app/src/main/java/kr/albumlab/AlbumScreen.kt**를 엽니다. 검색 결과가 여러 개 나오면 **app** 안의 파일을 선택합니다. 파일 안에서 Ctrl+F로 다음 위치를 찾을 수 있습니다.

| 표식 | 찾을 이름 | 확인할 내용 |
| --- | --- | --- |
| [1] | ALBUM_TITLE | 따옴표 사이에 적힌 음반명 |
| [2] | SAMPLE_PRICE, MIN_PRICE, checkPrice | 처음 넣어 준 값과 등록 가능 여부를 결정하는 조건 |
| [3] | PRICE_HINT, SUCCESS_MESSAGE, fontSize | 가격 힌트, 통과 문구, 제목 크기 |
| [4] | onClick | 등록을 누른 순간 실행할 코드 |

수정한 뒤 **Ctrl+S → Stop ■ → Run ▶** 순서로 확인합니다. 방금 쓴 금액이 그대로 남아 있다면 앱을 종료하고 다시 시작하세요. 화면에 값을 직접 입력하는 동작과 소스의 처음 값을 바꾸는 작업은 서로 다릅니다.

## 날짜별 실습 파일

1~2일차는 앱에 있는 코드를 이어서 수정합니다. 3일차 심화반과 4일차 전체 수업에서는 저장소에 포함된 아래 파일로 시작합니다.

| 수업 | 교체할 때 가져올 파일 | 첫 실행에서 확인할 동작 |
| --- | --- | --- |
| 3일차 심화 | `exercises/day3-button/AlbumScreen.kt` | 가격에 관계없이 버튼을 눌렀다는 문구만 표시됩니다. |
| 4일차 공통 | `exercises/day4-bug/AlbumScreen.kt` | 1,000원일 때도 거절되는 오류가 다시 나타납니다. |

기존 작업은 프로젝트 밖에 복사해 두세요. 강사 시연에 맞춰 해당 파일의 내용으로 **app** 안의 `AlbumScreen.kt`를 교체합니다. 5일차에는 직접 고친 4일차 파일을 사용합니다. 마지막에는 실행 모습을 보여 주고 수정한 `AlbumScreen.kt`만 강사에게 제출합니다.

## 멈췄을 때

- **입력할 때** 금액은 숫자만 적습니다. 안내 문구의 `1,000원`을 시험하려면 입력칸에는 `1000`을 넣습니다. 나머지 형식은 강사가 요청하는 검사 시간에 시험합니다.
- **코드가 빨갛게 보일 때** 마지막으로 고친 줄의 큰따옴표와 괄호를 확인합니다. Ctrl+Z로 마지막 수정 한 번만 되돌린 뒤 다시 실행할 수 있습니다.
- **실행할 기기가 없거나 동기화가 계속될 때** 강사에게 첫 오류를 보여 주세요. 준비가 끝날 때까지 강사 화면에서 코드와 실행 결과를 함께 보세요.
- **파일을 제출할 때** 수정한 `AlbumScreen.kt`의 사본을 제출용 폴더에 저장합니다. 같은 폴더 안에서 복제하면 같은 이름의 함수가 두 번 생겨 빌드가 멈춥니다.

## 실습실 사전 준비

강사는 수업 전에 각 PC에서 프로젝트를 한 번 열어 첫 다운로드와 빌드를 마칩니다. 실습 중에는 프로젝트에서 지정한 버전을 그대로 사용합니다.

| 항목 | 이 프로젝트의 설정 |
| --- | --- |
| Android SDK | Platform 36, Build Tools 36.0.0, Platform Tools |
| Android 기기 | API 24 이상. 물리 기기 또는 미리 생성한 가상 기기 |
| 빌드 | JDK 17 기준, Gradle Wrapper 8.13, Android Gradle Plugin 8.13.2 |
| Kotlin과 화면 | Kotlin 2.3.10, Compose Compiler 2.3.10, Compose BOM 2025.12.01 |

Android Studio의 SDK Manager에서 필요한 SDK를 미리 설치합니다. 앱 자체에는 인터넷 연결이 필요하지 않습니다. 첫 동기화 때는 Gradle과 라이브러리를 내려받을 인터넷이 필요합니다. 강사가 명령줄에서 점검할 때는 JDK와 SDK가 연결된 PowerShell에서 `.\gradlew.bat :app:assembleDebug`를 실행합니다.

- [Android Gradle Plugin 8.13 공식 호환 정보](https://developer.android.com/build/releases/agp-8-13-0-release-notes)
- [Kotlin과 Gradle 호환 정보](https://kotlinlang.org/docs/gradle-configure-project.html)
- [Compose 설정 안내](https://developer.android.com/develop/ui/compose/setup-compose-dependencies-and-compiler)

Gradle Wrapper는 [Gradle 8.13 공식 저장소](https://github.com/gradle/gradle/tree/v8.13.0)에서 가져왔습니다. 관련 고지는 `gradle/wrapper/LICENSE.txt`와 `NOTICE.txt`에 있습니다.

## 교재를 수정할 때

저장소 최상위 폴더에서 Python 3으로 아래 명령을 실행합니다. 실습 앱의 Gradle 빌드와는 별개입니다.

- 본문, 문법, 응용 사례, 3D 장면은 각각 `lessons.json`, `basics.json`, `cases.json`, `scenes.json`에 들어 있습니다. 모두 `book` 폴더에서 수정합니다.
- `python -B book/render.py`로 교재와 발표 자료를 다시 만듭니다. 발표 자료의 기존 숫자 ID 40개는 직접 편집하며, 교시별 그림 20개는 자동으로 교체됩니다.
- 3D 그림이나 값이 달라졌다면 Playwright와 Chrome이 설치된 환경에서 `python -B book/posters.py`를 실행해 정지 그림도 갱신합니다.
- 배포 시 브라우저는 저장소에 포함된 [Three.js 0.180.0](docs/vendor/three-license.txt)을 사용합니다. `book/three-exports.js`의 내보내기 목록을 esbuild 0.25.11로 묶었습니다.
