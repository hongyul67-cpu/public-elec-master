# 공기업 전기직 마스터

공기업 전기직(전기 전공) 필기 대비 — 기출 CBT(잠금) + 과목별 배우기.

- 주소 : https://hongyul67-cpu.github.io/public-elec-master/
- 대상 : 3학년 공기업 전기직 취업 준비(전기자기학·전기기기·회로이론·전력공학·제어공학·KEC)
- 만든 날 : 2026-12-18

## 구성

| 파일 | 내용 |
|---|---|
| `index.html` | 첫 화면 · 배우기(과목별 단원은 작업 중) |
| `past.html` | 기출 CBT — 책 네 권, 잠금(past.enc · enc/) |
| `build_lock.py` | `_src/*.js`(평문, 커밋 금지) → past.enc 굽기 · `--check` 검사 · `--plain` 미리보기 |
| `rubric.json` | 결과수집이 세특 문장·성취수준을 만들 때 쓰는 평가 루브릭 |

## 고칠 곳

`index.html` 위쪽의 `LEARN`(개념 카드)과 `QUESTIONS`(문항) 두 배열만 고치면 됩니다.
그 아래 코드는 대개 건드리지 않습니다.

## 원자료

위포트 「공기업 전기직 최신기출 600제」, 에듀윌 「공기업 전기직 기출끝장 780제」(전력·발전 430 · 철도·교통·에너지 350), 서원각 「공기업 전기일반」 기출예상문제.
시중 교재라 문항·그림은 **암호 잠금으로만 배포**합니다(평문 `_src/`·`img/` 는 .gitignore). 해설은 새로 썼습니다.

## 규약

제작 규약: https://github.com/hongyul67-cpu/links/blob/master/CONVENTIONS.md
