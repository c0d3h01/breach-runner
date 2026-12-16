window.scoreRun = function (run, questions, triage, previous = {}) {
  const { collected, chips, missed, deaths, time } = run;
  const breakdown = {
    Closure: 500,
    Evidence: collected * 25,
    Analysis: (questions - missed.size) * 200,
    Survival: Math.max(0, 300 - deaths * 50),
    Triage: triage ? 400 : 0,
  };
  const points = Object.values(breakdown).reduce((sum, value) => sum + value);
  const stars = 1 + Number(!missed.size) + Number(collected === chips.length);
  const best = {
    points: Math.max(points, previous.points || 0),
    stars: Math.max(stars, previous.stars || 0),
    time: Math.min(time, previous.time ?? Infinity),
    deaths: Math.min(deaths, previous.deaths ?? Infinity),
  };
  return { points, stars, breakdown, best };
};
