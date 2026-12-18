# 공기업 전기직 기출(_src/W*.js · E*.js · R*.js · S*.js)과 문제 그림(img/) -> 암호화(past.enc · enc/*.enc)
#
#   python build_lock.py            잠금 굽기 (past.enc + enc/)
#   python build_lock.py --plain    평문 미리보기용 _src/_plain.js 만 만들기 (past.html?plain=1, 이 PC 에서만)
#   python build_lock.py --check    문항 검사만 (굽지 않음) — 전사 행이 done 전에 돌린다
#
# 공유압 마스터 build_lock.py 를 본떠 만듦(2026-12-18). 다른 점:
#   · 회차 파일 = 전사 행 하나: W1~W11(위포트, group 'wp') · E1~E8(에듀윌 전력·발전, 'ep')
#     · R1~R8(에듀윌 철도·교통, 'er') · S1~S10(서원각, 'sw'). 파일 이름과 key 가 같아야 한다.
#   · 문항의 그림은 q.img = '<접두어>-<번호>.png' 로 바로 적는다(img/ 아래). crop 변환 없음.
#   · 정답 a 는 1부터(①=1), 둘 이상이면 [2,4]. 보기는 4개 또는 5개.
#
# 왜 잠그나: 시중 교재(위포트·에듀윌·서원각)에서 옮긴 문항·그림이라 공개 저장소에 평문으로 올리면 안 된다.
#   GitHub Pages 는 화면에 암호 칸을 둬도 파일 주소로 받아지므로 파일 자체를 AES-GCM 으로 암호화하고
#   브라우저(past.html)에서 WebCrypto 로 푼다. 암호·학생 주간 코드·학기 교사 코드는 _weekly/secret.json 공용.
#
# 주의: _src/ 와 img/ 는 .gitignore 에 있다. 절대 커밋하지 말 것. 암호를 이 파일에 적지 말 것.
import io, os, re, json, gzip, base64, sys, secrets, subprocess
from datetime import date

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "_src")
IMG = os.path.join(HERE, "img")
ENC = os.path.join(HERE, "enc")
OUT = os.path.join(HERE, "past.enc")
ITER = 200_000
FILE_RE = re.compile(r"^([WERS])(\d+)\.js$")
GROUP = {"W": "wp", "E": "ep", "R": "er", "S": "sw"}
GORD = {"wp": 0, "ep": 1, "er": 2, "sw": 3}


def src_files():
    fs = [f for f in os.listdir(SRC) if FILE_RE.match(f)] if os.path.isdir(SRC) else []
    return sorted(fs, key=lambda f: (GORD[GROUP[f[0]]], int(FILE_RE.match(f).group(2))))


def load_exams():
    files = src_files()
    if not files:
        raise SystemExit("_src/ 에 회차 파일(W1.js · E1.js · R1.js · S1.js …)이 없습니다")
    js = "global.window=global;" + "".join(
        "require(%s);" % json.dumps(os.path.join(SRC, f).replace("\\", "/")) for f in files
    ) + "process.stdout.write(JSON.stringify(EXAMS_P))"
    r = subprocess.run(["node", "-e", js], capture_output=True, text=True, encoding="utf-8")
    if r.returncode:
        raise SystemExit("node 평가 실패:\n" + r.stderr)
    exams = json.loads(r.stdout)
    exams.sort(key=lambda e: (GORD.get(e.get("group"), 9), int(re.sub(r"\D", "", e["key"]) or 0)))
    return files, exams


def check(files, exams):
    """문항 형식 검사. 문제가 있으면 목록을 돌려준다."""
    bad = []
    keys = [e.get("key") for e in exams]
    for k in {k for k in keys if keys.count(k) > 1}:
        bad.append("회차 key 겹침: %s" % k)
    fkeys = {f[:-3] for f in files}
    for e in exams:
        k = e.get("key")
        if k not in fkeys:
            bad.append("%s: 파일 이름과 key 가 다름(파일 %s)" % (k, sorted(fkeys)))
        if e.get("group") != GROUP.get(str(k)[:1]):
            bad.append("%s: group 은 %r 이어야 함" % (k, GROUP.get(str(k)[:1])))
        if not e.get("title"):
            bad.append("%s: title 없음" % k)
        nos = [q.get("no") for q in e.get("questions", [])]
        for n in {n for n in nos if nos.count(n) > 1}:
            bad.append("%s: 번호 %s 겹침" % (k, n))
        for q in e.get("questions", []):
            tag = "%s %s번" % (k, q.get("no"))
            c = q.get("c") or []
            if not str(q.get("q", "")).strip():
                bad.append(tag + ": 발문 q 없음")
            if len(c) not in (4, 5):
                bad.append(tag + ": 보기 %d개(4~5개여야 함)" % len(c))
            a = q.get("a")
            al = a if isinstance(a, list) else [a]
            if not al or not all(isinstance(x, int) and 1 <= x <= len(c) for x in al):
                bad.append(tag + ": 정답 a=%r 가 보기 범위 밖" % (a,))
            if not str(q.get("e", "")).strip():
                bad.append(tag + ": 해설 e 없음")
            if re.search(r"[①②③④⑤]\s*(번|이|가|은|는|을|를|과|와)?\s*(정답|옳|맞)", str(q.get("e", ""))):
                bad.append(tag + ": 해설에 보기 번호로 정답을 가리킴(보기 섞기 때문에 금지)")
            img = q.get("img")
            if img and not os.path.exists(os.path.join(IMG, img)):
                bad.append(tag + ": 그림 없음 img/" + img)
            for fld in ("q", "e", "box"):
                t = str(q.get(fld, "") or "")
                if t.count("{") != t.count("}"):
                    bad.append(tag + ": %s 의 {} 짝이 안 맞음(수식 표기)" % fld)
    return bad


def summary(exams):
    for e in exams:
        qs = e["questions"]
        dist = [0] * 5
        for q in qs:
            for x in (q["a"] if isinstance(q["a"], list) else [q["a"]]):
                if 1 <= x <= 5:
                    dist[x - 1] += 1
        print("  %-4s %3d문항  정답 분포 %s  %s" % (e["key"], len(qs), "/".join(map(str, dist)), e["title"]))


def write_plain(files):
    body = "/* 평문 미리보기 — build_lock.py --plain 이 만든 파일. 커밋 금지(_src/ 는 gitignore) */\n"
    for f in files:
        body += io.open(os.path.join(SRC, f), encoding="utf-8").read() + "\n"
    io.open(os.path.join(SRC, "_plain.js"), "w", encoding="utf-8").write(body)
    print("  _src/_plain.js — %d개 파일" % len(files))


def main():
    files, exams = load_exams()
    bad = check(files, exams)
    summary(exams)
    if bad:
        print("\n  ⚠ 문항 검사 %d건:" % len(bad))
        for b in bad[:80]:
            print("    - " + b)
        raise SystemExit(1)
    if "--check" in sys.argv:
        print("  검사 통과 (굽지 않음)")
        return
    if "--plain" in sys.argv:
        write_plain(files)
        return

    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
    from cryptography.hazmat.primitives import hashes
    sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_weekly"))
    import weekly                                   # 도구 공용 주간 코드

    cfg = weekly.load()
    pw = cfg.get("teacher_pw")
    if not pw:
        raise SystemExit("교사용 암호가 없습니다 - _weekly/secret.json 에 teacher_pw 를 넣으세요")
    start = date.fromisoformat(cfg["epoch"])
    nweeks = cfg["weeks"]

    nq = sum(len(e["questions"]) for e in exams)
    payload = json.dumps({"v": 1, "exams": exams}, ensure_ascii=False, separators=(",", ":"))
    gz = gzip.compress(payload.encode("utf-8"), 9)

    # 1) 본문을 임의의 내용키(CK)로 한 번만 암호화
    CK = secrets.token_bytes(32)
    nonce = secrets.token_bytes(12)
    body = nonce + AESGCM(CK).encrypt(nonce, gz, None)

    # 2) 암호마다 CK 를 감싼다 (salt 공유 → 해제 시 PBKDF2 는 1회)
    salt = secrets.token_bytes(16)
    MASTER = base64.b64decode(cfg["secret"])

    def derive(p):
        return PBKDF2HMAC(algorithm=hashes.SHA256(), length=32,
                          salt=salt, iterations=ITER).derive(p.encode("utf-8"))

    def wrap(p, info):
        iv = secrets.token_bytes(12)
        blob = AESGCM(derive(p)).encrypt(iv, json.dumps(info).encode("utf-8"), None)
        return {"iv": base64.b64encode(iv).decode(), "blob": base64.b64encode(blob).decode()}

    ck_b64 = base64.b64encode(CK).decode()
    keys = [wrap(pw, {"ck": ck_b64, "exp": None, "role": "teacher", "label": "교사용",
                      "ms": base64.b64encode(MASTER).decode(),
                      "epoch": start.isoformat(), "weeks": nweeks, "prefix": cfg["prefix"]})]
    print("  키 감싸기 교사용 1개 + 학생용 %d주치 ..." % nweeks, end="", flush=True)
    for n, d0, d1, c in weekly.weeks(cfg):
        keys.append(wrap(c, {"ck": ck_b64, "nbf": d0.isoformat(), "exp": d1.isoformat(),
                             "role": "student", "label": d0.isoformat()}))
    sems = weekly.teacher_sems(cfg)                      # 학기 교사 코드 — 시크릿 없이 그 학기 학생 코드 표만
    for c, info in sems:
        keys.append(wrap(c, dict(info, ck=ck_b64)))
    print(" 완료 (+ 학기 교사 코드 %d학기 %s ~ %s)" % (len(sems), sems[0][1]["sem"], sems[-1][1]["sem"]))
    secrets.SystemRandom().shuffle(keys)

    # 3) 그림도 같은 CK 로. 문항이 실제로 쓰는 것만 굽는다(빌드마다 CK 가 바뀌므로 enc/ 를 비우고 새로).
    build_id = secrets.token_hex(4)
    used = sorted({q["img"] for e in exams for q in e["questions"] if q.get("img")})
    if os.path.isdir(ENC):
        for f in os.listdir(ENC):
            os.remove(os.path.join(ENC, f))
    else:
        os.makedirs(ENC)
    for nm in used:
        iv = secrets.token_bytes(12)
        io.open(os.path.join(ENC, nm + ".enc"), "wb").write(
            iv + AESGCM(CK).encrypt(iv, io.open(os.path.join(IMG, nm), "rb").read(), None))

    io.open(OUT, "w", encoding="utf-8").write(json.dumps({
        "v": 2, "cipher": "AES-GCM", "gz": True, "build": build_id,
        "rounds": [{"key": e["key"], "title": e["title"], "n": len(e["questions"]), "group": e["group"]}
                   for e in exams],
        "n": nq,
        "kdf": {"name": "PBKDF2", "hash": "SHA-256", "iter": ITER,
                "salt": base64.b64encode(salt).decode()},
        "data": base64.b64encode(body).decode(),
        "keys": keys,
    }, ensure_ascii=False))

    print("  %d회차 · %d문항 · 원본 %dKB -> gzip %dKB -> past.enc %dKB"
          % (len(exams), nq, len(payload.encode("utf-8")) // 1024, len(gz) // 1024,
             os.path.getsize(OUT) // 1024))
    print("  문제 그림 %d장 -> enc/  (빌드 표식 %s)" % (len(used), build_id))
    cur = weekly.this_week(cfg)
    if cur:
        print("  이번 주 학생 코드: %s %s   (%s ~ %s)" % (cur[3][:4], cur[3][4:], cur[1], cur[2]))


if __name__ == "__main__":
    main()
