export function compact(points,max=300){if(points.length<=max)return points;const step=(points.length-1)/(max-1);return Array.from({length:max},(_,i)=>points[Math.round(i*step)])}
export function frameBudget(last,now,fps=20){return now-last>=1000/fps}
