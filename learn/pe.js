/* ══════════════════════════════════════════════════════════════
   learn/pe.js — 과목별 배우기 파일을 모으는 등록 창구 (pe-learn-em, 2026-12-19)
   ※ 파일 이름을 밑줄(_)로 시작하지 않습니다 — GitHub Pages(Jekyll)가 밑줄 파일을 내보내지 않습니다.

   과목마다 파일 하나: learn/em.js · circuit.js · machine.js · power.js · control.js · kec.js
   ※ 공동작업표의 그 과목 행만 자기 파일을 고칩니다(남의 과목 파일은 열지도 고치지도 않음).
   ※ 이 파일과 learn.html · index.html 의 틀은 모든 과목이 함께 씁니다 — 바꿀 일이 있으면 작업표 메모로.

   ▸ 과목 파일 모양
     PE.subject({
       id:'em', order:1, icon:'🧲', name:'전기자기학', row:'pe-learn-em',
       src:'바탕 자료 한 줄',
       chapters:[ {id:'01', name:'01 벡터', sub:'한 줄 소개'}, … ],
       learn:[ { sec:'01', t:'카드 제목', body:'HTML 본문', eq:['식', …], fig:'그림키', tip:'시험 포인트' }, … ],
       q:[ { sec:'01', q:'발문', ch:['보기1','보기2','보기3','보기4'], a:0(정답 보기 번호, 0부터), ex:'해설' }, … ],
       figs:{ 그림키:{ cap:'캡션', draw:function(){ var F=FIG; return F.svg(480,260, …); } } },
     });

   ▸ 수식은 past.html 과 같은 글자 표기(전사규칙.md 2장): ^{위} _{아래} \\frac{분자}{분모} \\sqrt{속} \\bar{x} \\dot{V}
     body 는 HTML 그대로 + 위 표기, eq·q·ch·ex 는 글자(자동으로 이스케이프) + 위 표기.
   ▸ 정답 유출 3원칙: 발문·그림 캡션에 정답 금지 · 채점 1회 · 발문은 한 값만.
     해설에 「①번」처럼 보기 번호를 쓰지 않습니다(화면이 보기를 섞음).
   ══════════════════════════════════════════════════════════════ */
(function(){
  window.FIGS = window.FIGS || {};
  var PE = window.PE = window.PE || { subjects: [] };
  PE.subject = function(o){
    o.chapters = o.chapters || []; o.learn = o.learn || []; o.q = o.q || [];
    if (o.figs) Object.keys(o.figs).forEach(function(k){
      if (window.FIGS[o.id + '.' + k]) console.warn('[learn] 그림 키 겹침: ' + o.id + '.' + k);
      window.FIGS[o.id + '.' + k] = o.figs[k];      // 과목 id 를 앞에 붙여 과목끼리 이름이 겹치지 않게
    });
    PE.subjects = PE.subjects.filter(function(s){ return s.id !== o.id; });
    PE.subjects.push(o);
    PE.subjects.sort(function(a,b){ return (a.order||99) - (b.order||99); });
  };
  PE.get = function(id){ return PE.subjects.filter(function(s){ return s.id === id; })[0]; };
})();
