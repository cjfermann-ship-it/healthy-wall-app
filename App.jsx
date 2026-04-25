
import { useState, useEffect } from "react";
import { motion } from "framer-motion";

const BASE_WALL = 100;
const LEVEL_SCALE = 1.15;
const STORAGE_KEY = "healthy-wall-app-v1";

const themes = ["🧱 Brick Wall", "🧊 Ice Wall", "🏰 Castle Wall", "🌋 Lava Wall"];

const actions = [
  { id: "exercise", label: "Exercise", damage: 20 },
  { id: "eat", label: "Eat Fruits/Vegetables", damage: 10 },
  { id: "meds", label: "Take Meds", damage: 15 },
];

export default function App() {
  const [level, setLevel] = useState(1);
  const [wallMax, setWallMax] = useState(BASE_WALL);
  const [wallHealth, setWallHealth] = useState(BASE_WALL);
  const [log, setLog] = useState([]);
  const [streak, setStreak] = useState(0);
  const [lastActionDate, setLastActionDate] = useState(null);

  const [startWeight, setStartWeight] = useState(200);
  const [currentWeight, setCurrentWeight] = useState(200);
  const [goalWeight, setGoalWeight] = useState(160);

  const [weighInput, setWeighInput] = useState("");
  const [showWeigh, setShowWeigh] = useState(false);
  const [celebration, setCelebration] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const data = JSON.parse(saved);
      Object.assign(window, data);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      level, wallMax, wallHealth, log, streak, lastActionDate,
      startWeight, currentWeight, goalWeight
    }));
  }, [level, wallMax, wallHealth, log, streak, lastActionDate, startWeight, currentWeight, goalWeight]);

  useEffect(() => {
    let scale = Math.pow(LEVEL_SCALE, level - 1);
    if (level % 5 === 0) scale *= 1.5;
    const nextMax = Math.round(BASE_WALL * scale);
    setWallMax(nextMax);
    setWallHealth(nextMax);
  }, [level]);

  const updateStreak = () => {
    const today = new Date().toISOString().slice(0,10);
    if (!lastActionDate) setStreak(1);
    else if (lastActionDate !== today) setStreak(s => s+1);
    setLastActionDate(today);
  };

  const doAction = (a) => {
    const dmg = a.damage + Math.min(streak*2, 20);
    setWallHealth(h => Math.max(h - dmg, 0));
    setLog(l => [`${a.label} (-${dmg})`, ...l]);
    updateStreak();
  };

  const weighIn = () => {
    const w = parseFloat(weighInput);
    if (isNaN(w)) return;
    const diff = currentWeight - w;
    if (diff > 0) {
      const dmg = Math.round(wallMax * Math.min(diff * 0.2, 0.6));
      setWallHealth(h => Math.max(h - dmg, 0));
      setCelebration(`🎉 Down ${diff.toFixed(1)} lbs!`);
      setTimeout(()=>setCelebration(""),2000);
    }
    setCurrentWeight(w);
    setWeighInput("");
    setShowWeigh(false);
  };

  const progress = ((startWeight - currentWeight)/(startWeight - goalWeight))*100;
  const theme = themes[(level-1)%themes.length];

  return (
    <div style={{padding:20,fontFamily:'sans-serif'}}>
      <h2>Break the Wall</h2>
      <div>Level {level} | Streak {streak} | {theme}</div>
      {celebration && <div>{celebration}</div>}

      <div style={{marginTop:10}}>
        Weight: {currentWeight} / {goalWeight}
        <div style={{background:'#ddd',height:10}}>
          <div style={{width:`${progress}%`,height:10,background:'green'}}></div>
        </div>
      </div>

      <div style={{marginTop:10}}>
        Wall: {wallHealth}/{wallMax}
        <div style={{height:100,background:'#ccc'}}>
          <motion.div animate={{height:`${(wallHealth/wallMax)*100}%`}}
            style={{background:'#555',height:'100%'}} />
        </div>
      </div>

      <div style={{marginTop:10}}>
        {actions.map(a => (
          <button key={a.id} onClick={()=>doAction(a)} style={{margin:5}}>
            {a.label}
          </button>
        ))}
      </div>

      <button onClick={()=>setShowWeigh(true)}>Weigh In</button>

      {showWeigh && (
        <div>
          <input value={weighInput} onChange={e=>setWeighInput(e.target.value)} />
          <button onClick={weighIn}>Submit</button>
        </div>
      )}

      <ul>
        {log.map((l,i)=><li key={i}>{l}</li>)}
      </ul>
    </div>
  );
}
