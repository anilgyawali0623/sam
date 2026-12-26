import { useState, useEffect, useRef } from "react";
import { STEPS, ENDING, FLOWER_WORD } from "./content.js";

function Panda({happy}) {
  return (
    <svg className="panda" viewBox="0 0 200 190" role="img" aria-label="A cute panda">
      <circle cx="50" cy="45" r="27" fill="#222"/><circle cx="150" cy="45" r="27" fill="#222"/>
      <ellipse cx="100" cy="105" rx="80" ry="72" fill="#fff" stroke="#222" strokeWidth="3"/>
      <g fill="#222">
        <ellipse cx="66" cy="95" rx="20" ry="25" transform="rotate(35 66 95)"/>
        <ellipse cx="134" cy="95" rx="20" ry="25" transform="rotate(-35 134 95)"/>
        <ellipse cx="100" cy="122" rx="11" ry="8"/>
      </g>
      {happy
        ? <path d="M59 96q10-13 20 0M121 96q10-13 20 0" stroke="#fff" strokeWidth="5" fill="none"/>
        : <g fill="#fff"><circle cx="70" cy="91" r="7"/><circle cx="130" cy="91" r="7"/></g>}
      <circle cx="45" cy="128" r="11" fill="#ff8fb1" opacity=".75"/>
      <circle cx="155" cy="128" r="11" fill="#ff8fb1" opacity=".75"/>
      <path d="M84 137q16 20 32 0" stroke="#222" strokeWidth="4" fill="none" strokeLinecap="round"/>
    </svg>
  );
}

// The house gets built as she answers
function House({n}) {
  const p = n / STEPS.length;
  return (
    <svg className="house" viewBox="0 0 100 110" role="img" aria-label="A house being built">
      <path d="M5 104h90" stroke="currentColor" strokeWidth="4"/>
      {p > 0 && <rect x="18" y="80" width="64" height="24" fill="#ffc2d4"/>}
      {p > .25 && <rect x="18" y="54" width="64" height="26" fill="#ffd9a8"/>}
      {p > .45 && <path d="M10 56L50 22l40 34z" fill="#ff7fa8"/>}
      {p > .65 && <rect x="42" y="82" width="16" height="22" fill="#5b4b8a"/>}
      {p > .8 && <path d="M27 61h14v13H27zM59 61h14v13H59z" fill="#8fd3ff"/>}
      {p === 1 && <text x="50" y="18" textAnchor="middle" fontSize="18">💖</text>}
    </svg>
  );
}

// Flowers fly in and bloom to spell the word
function FlowerName({word}) {
  const ref = useRef(null);
  useEffect(() => {
    let frame, stopped = false;
    const W = 360, H = 170;
    const draw = () => {
      if (stopped) return;
      const c = ref.current, g = c.getContext("2d");
      c.width = W * 2; c.height = H * 2; g.scale(2, 2);

      // 1. write the word invisibly and note where its pixels are
      let size = 150;
      const font = () => `700 ${size}px 'Baloo 2', sans-serif`;
      g.font = font();
      size = Math.min(size, size * (W - 24) / g.measureText(word).width);
      g.font = font(); g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(word, W / 2, H / 2);
      const data = g.getImageData(0, 0, W * 2, H * 2).data;
      const flowers = [];
      for (let y = 4; y < H; y += 8)
        for (let x = 4; x < W; x += 8)
          if (data[(y * 2 * W * 2 + x * 2) * 4 + 3] > 128)
            flowers.push({
              x, y, fromX: Math.random() * W, fromY: H + 20,
              delay: (x / W) * 2500 + Math.random() * 500,
              color: ["#ff5c8a","#ff8fb1","#c77dff","#ff9e6d","#f06ac0"][Math.floor(Math.random() * 5)],
              spin: Math.random() * 6,
            });

      // 2. animate one flower on each of those spots
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const start = performance.now();
      const tick = (now) => {
        const time = still ? 1e6 : now - start;
        g.clearRect(0, 0, W, H);
        flowers.forEach(f => {
          const t = Math.min(Math.max((time - f.delay) / 1200, 0), 1);
          if (!t) return;
          const e = 1 - Math.pow(1 - t, 3);
          const x = f.fromX + (f.x - f.fromX) * e;
          const y = f.fromY + (f.y - f.fromY) * e;
          const r = 3 * e + (t === 1 && !still ? Math.sin(now / 350 + f.spin) * 0.35 : 0);
          g.fillStyle = f.color;
          for (let p = 0; p < 5; p++) {
            const a = f.spin + (p * Math.PI * 2) / 5 + (1 - e) * 4;
            g.beginPath();
            g.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.8, 0, Math.PI * 2);
            g.fill();
          }
          g.fillStyle = "#ffe066";
          g.beginPath(); g.arc(x, y, r * 0.55, 0, Math.PI * 2); g.fill();
        });
        if (!still) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    document.fonts.load("700 100px 'Baloo 2'").then(draw, draw);
    return () => { stopped = true; cancelAnimationFrame(frame); };
  }, [word]);
  return <canvas ref={ref} role="img" aria-label={"Flowers spelling " + word} style={{width:"100%"}}/>;
}

function Envelope({onOpen}) {
  const [opening, setOpening] = useState(false);
  const open = () => {
    if (opening) return;
    setOpening(true);
    setTimeout(onOpen, 2300);
  };
  return (
    <div className="intro">
      <Panda happy={opening}/>
      <div className="say">{opening ? "Yay! Here we go… ✨" : "Smirti, I have something for you! Open it 💌"}</div>
      <button className={"env" + (opening ? " opening" : "")} onClick={open} aria-label="Open the envelope">
        <span className="letter">For you, Smirti 🌸</span>
        <span className="front"/>
        <span className="flap"/>
        <span className="seal">💖</span>
      </button>
      <p style={{color:"#fff"}}>Tap the envelope</p>
    </div>
  );
}

function Floaters() {
  return Array.from({length:12}, (_, i) => (
    <span key={i} className="float" style={{left:(i*29)%96+"%", animationDelay:-i*.9+"s"}}>
      {["💗","🌸","✨","🎋"][i%4]}
    </span>
  ));
}

export default function App() {
  const [opened, setOpened] = useState(false);
  const [answers, setAnswers] = useState([]);
  const [text, setText] = useState("");
  const [pos, setPos] = useState({x:0, y:0});
  const slot = useRef(null); // the No button's home spot, which never moves
  const [dodges, setDodges] = useState(0);
  const n = answers.length;
  const step = STEPS[n];
  const done = !step;

  const answer = (a) => {
    if (!a.trim()) return;
    setAnswers([...answers, a]);
    setText(""); setPos({x:0, y:0}); setDodges(0);
  };

  // Glide the No button to a random spot on screen, away from Yes and from where it was
  const run = (e) => {
    e.preventDefault();
    const home = slot.current.getBoundingClientRect();
    const yes = document.getElementById("yes").getBoundingClientRect();
    const oldX = home.left + pos.x, oldY = home.top + pos.y;
    const maxX = document.documentElement.clientWidth - home.width - 12;
    const maxY = window.innerHeight - home.height - 24;
    let x, y, tries = 0;
    do {
      x = 12 + Math.random() * (maxX - 12);
      y = 24 + Math.random() * (maxY - 24);
      tries++;
    } while (tries < 80 && (
      Math.hypot(x - oldX, y - oldY) < 120 ||
      (x < yes.right + 30 && x + home.width > yes.left - 30 &&
       y < yes.bottom + 30 && y + home.height > yes.top - 30)));
    setPos({x: x - home.left, y: y - home.top});
    setDodges(dodges + 1);
  };

  if (!opened) return <main><Floaters/><Envelope onOpen={() => setOpened(true)}/></main>;

  return (
    <main>
      <Floaters/>
      {done && Array.from({length:28}, (_, i) => (
        <span key={i} className="heart" style={{left:(i*37)%100+"%", animationDelay:(i%9)*.4+"s"}}>
          {["💖","🌸","✨","🎋"][i%4]}
        </span>
      ))}
      <div className="card">
        <div className="bar"><i style={{width:(n / STEPS.length) * 100 + "%"}}/></div>
        {done && <FlowerName word={FLOWER_WORD}/>}
        <div className="scene"><Panda happy={done}/><House n={n}/></div>
        <div key={"q" + n} className="say" aria-live="polite">{done ? ENDING : step.q}</div>

        {step?.type === "text" && (
          <div>
            <input value={text} placeholder="Type your reply…" aria-label="Your reply"
              onChange={e => setText(e.target.value)}
              onKeyDown={e => e.key === "Enter" && answer(text)}/>
            <button onClick={() => answer(text)}>Send 💌</button>
          </div>
        )}

        {step?.type === "yesno" && (
          <div key={"yn" + n}>
            <button id="yes" onClick={() => answer("Yes 💗")}
              style={{transform:`scale(${1 + Math.min(dodges, 8) * .04})`}}>Yes 💗</button>
            <span ref={slot} style={{display:"inline-block"}}>
              <button className="no" style={{transform:`translate(${pos.x}px, ${pos.y}px)`}}
                onPointerEnter={run} onPointerDown={run} onClick={run}>No 🙈</button>
            </span>
          </div>
        )}
      </div>
    </main>
  );
}