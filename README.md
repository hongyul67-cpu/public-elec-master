# 공기업 전기직 마스터

공기업 전기직(전기 전공) 필기 대비 — 기출 CBT(잠금) + 과목별 배우기.

- 주소 : https://hongyul67-cpu.github.io/public-elec-master/
- 대상 : 3학년 공기업 전기직 취업 준비(전기자기학·전기기기·회로이론·전력공학·제어공학·KEC)
- 만든 날 : 2026-12-18

## 구성

| 파일 | 내용 |
|---|---|
| `index.html` | 첫 화면 · 기출 CBT 바로가기 · 과목별 배우기 카드 |
| `learn.html` · `learn/` | 과목별 배우기 — 개념 카드·그림 → 장 확인 문제 → 과목 종합 20문항 (`learn.html#em`, `#em/03`) |
| `past.html` | 기출 CBT — 책 네 권, 잠금(past.enc · enc/) |
| `build_lock.py` | `_src/*.js`(평문, 커밋 금지) → past.enc 굽기 · `--check` 검사 · `--plain` 미리보기 |
| `rubric.json` | 결과수집이 세특 문장·성취수준을 만들 때 쓰는 평가 루브릭 |

## 고칠 곳

- **배우기** : `learn.html`(보여 주는 틀) + `learn/<과목>.js`(내용). 과목 파일은 그 과목 행만 고칩니다.

  | 파일 | 과목 | 작업표 행 |
  |---|---|---|
  | `learn/em.js` | 전기자기학 (8장 · 카드 39 · 확인 문제 44 · 그림 9) | pe-learn-em |
  | `learn/circuit.js` | 회로이론 | pe-learn-circuit |
  | `learn/machine.js` | 전기기기 | pe-learn-machine |
  | `learn/power.js` | 전력공학 | pe-learn-power |
  | `learn/control.js` · `learn/kec.js` | 제어공학 · KEC | pe-learn-control-kec |

  파일 모양·수식 표기는 `learn/_pe.js` 머리말, 본보기는 `learn/em.js`. 비어 있는 과목은 「준비 중」으로 보입니다.
  `index.html` 의 과목 카드는 이 파일들을 읽어 저절로 만들어집니다(숫자를 손으로 고치지 않음).
- 배우기는 **잠금 밖(공개)** — 내용은 모두 새로 쓴 설명·자작 문항이고, 책 문장·문항은 옮기지 않습니다.
  화면이 보기를 섞으므로 해설에 보기 번호를 쓰지 않습니다.

## 원자료

위포트 「공기업 전기직 최신기출 600제」, 에듀윌 「공기업 전기직 기출끝장 780제」(전력·발전 430 · 철도·교통·에너지 350), 서원각 「공기업 전기일반」 기출예상문제.
시중 교재라 문항·그림은 **암호 잠금으로만 배포**합니다(평문 `_src/`·`img/` 는 .gitignore). 해설은 새로 썼습니다.

## 규약

제작 규약: https://github.com/hongyul67-cpu/links/blob/master/CONVENTIONS.md
